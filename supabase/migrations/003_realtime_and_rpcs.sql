-- =============================================================================
-- Kumar Layout (Thalaghattapura) Association - Digital Grievance Management System
-- Migration 003: Privacy-Safe Public Tracking RPC, Reopen RPC & Realtime
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. PRIVACY-SAFE PUBLIC TRACKING RPC
-- Never returns resident name, email, phone, house number, or private photos.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.track_grievance_public(p_grievance_number TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_grievance RECORD;
  v_timeline JSONB;
BEGIN
  IF p_grievance_number IS NULL OR char_length(trim(p_grievance_number)) < 5 THEN
    RETURN NULL;
  END IF;

  SELECT
    g.grievance_number,
    c.name AS category_name,
    g.status,
    g.priority,
    g.created_at,
    g.updated_at,
    g.resolved_at,
    g.resolution_summary,
    g.privacy_preference
  INTO v_grievance
  FROM public.grievances g
  JOIN public.grievance_categories c ON c.id = g.category_id
  WHERE upper(g.grievance_number) = upper(trim(p_grievance_number))
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  -- Public timeline (only updates marked is_public = true, with no staff PII)
  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'old_status', u.old_status,
      'new_status', u.new_status,
      'remarks', CASE WHEN v_grievance.privacy_preference = 'private' THEN 'Status updated by association team.' ELSE u.remarks END,
      'created_at', u.created_at
    ) ORDER BY u.created_at ASC
  ), '[]'::jsonb)
  INTO v_timeline
  FROM public.grievance_updates u
  JOIN public.grievances g ON g.id = u.grievance_id
  WHERE upper(g.grievance_number) = upper(trim(p_grievance_number))
    AND u.is_public = TRUE;

  RETURN jsonb_build_object(
    'grievance_number', v_grievance.grievance_number,
    'category', v_grievance.category_name,
    'status', v_grievance.status,
    'priority', v_grievance.priority,
    'submitted_at', v_grievance.created_at,
    'last_updated_at', v_grievance.updated_at,
    'resolved_at', v_grievance.resolved_at,
    'resolution_summary', CASE
      WHEN v_grievance.privacy_preference = 'private' AND v_grievance.resolution_summary IS NOT NULL
        THEN 'This grievance has been resolved. Residents can sign in for full details.'
      ELSE v_grievance.resolution_summary
    END,
    'timeline', v_timeline
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.track_grievance_public(TEXT) TO anon, authenticated;

-- -----------------------------------------------------------------------------
-- 2. RESIDENT REOPEN GRIEVANCE RPC
-- Allows a resident to reopen ONLY their own Resolved complaint with a reason.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.reopen_grievance(p_grievance_id UUID, p_reason TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_grievance public.grievances;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_reason IS NULL OR char_length(trim(p_reason)) < 10 THEN
    RAISE EXCEPTION 'Please provide a clear explanation (at least 10 characters) for reopening this complaint.';
  END IF;

  SELECT * INTO v_grievance FROM public.grievances WHERE id = p_grievance_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Grievance not found';
  END IF;

  IF v_grievance.resident_id <> auth.uid() THEN
    RAISE EXCEPTION 'Not authorized to reopen this grievance';
  END IF;

  IF v_grievance.status <> 'Resolved' THEN
    RAISE EXCEPTION 'Only resolved grievances can be reopened';
  END IF;

  UPDATE public.grievances
  SET status = 'Reopened'::public.grievance_status
  WHERE id = p_grievance_id;

  INSERT INTO public.grievance_updates (
    grievance_id, updated_by, old_status, new_status, remarks, is_public
  ) VALUES (
    p_grievance_id,
    auth.uid(),
    'Resolved'::public.grievance_status,
    'Reopened'::public.grievance_status,
    'Reopened by resident: ' || trim(p_reason),
    TRUE
  );

  -- Notify active admins
  INSERT INTO public.notifications (user_id, grievance_id, title, message, type)
  SELECT p.id, p_grievance_id,
    'Complaint Reopened: ' || v_grievance.grievance_number,
    'Reason: ' || trim(p_reason),
    'reopened'
  FROM public.profiles p
  WHERE p.role = 'admin' AND p.is_active = TRUE;

  -- Notify assigned staff if any
  IF v_grievance.assigned_staff_id IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, grievance_id, title, message, type)
    VALUES (
      v_grievance.assigned_staff_id,
      p_grievance_id,
      'Assigned Complaint Reopened: ' || v_grievance.grievance_number,
      'Reason: ' || trim(p_reason),
      'reopened'
    );
  END IF;

  RETURN jsonb_build_object('success', TRUE, 'grievance_id', p_grievance_id, 'status', 'Reopened');
END;
$$;

GRANT EXECUTE ON FUNCTION public.reopen_grievance(UUID, TEXT) TO authenticated;

-- -----------------------------------------------------------------------------
-- 3. BROADCAST NOTICE NOTIFICATION RPC (Admin Only)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.broadcast_important_notice(p_notice_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_notice public.community_notices;
  v_count INTEGER;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Admin permission required';
  END IF;

  SELECT * INTO v_notice FROM public.community_notices WHERE id = p_notice_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Notice not found';
  END IF;

  INSERT INTO public.notifications (user_id, title, message, type)
  SELECT p.id, 'Important Notice: ' || v_notice.title, left(v_notice.description, 200), 'notice'
  FROM public.profiles p
  WHERE p.is_active = TRUE AND p.id <> auth.uid();

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

GRANT EXECUTE ON FUNCTION public.broadcast_important_notice(UUID) TO authenticated;

-- -----------------------------------------------------------------------------
-- 4. ENABLE SUPABASE REALTIME
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications; EXCEPTION WHEN duplicate_object THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.grievances; EXCEPTION WHEN duplicate_object THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.grievance_updates; EXCEPTION WHEN duplicate_object THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.community_notices; EXCEPTION WHEN duplicate_object THEN NULL; END;
  END IF;
END $$;
