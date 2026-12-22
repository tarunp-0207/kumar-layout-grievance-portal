-- =============================================================================
-- Kumar Layout (Thalaghattapura) Association - Digital Grievance Management System
-- Migration 002: Row Level Security (RLS), Privilege Guards & Storage Policies
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. SECURITY DEFINER ROLE HELPERS (avoids recursive RLS lookups)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_user_role(p_uid UUID DEFAULT auth.uid())
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = p_uid AND is_active = TRUE;
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((SELECT role = 'admin' AND is_active = TRUE FROM public.profiles WHERE id = auth.uid()), FALSE);
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((SELECT role = 'staff' AND is_active = TRUE FROM public.profiles WHERE id = auth.uid()), FALSE);
$$;

CREATE OR REPLACE FUNCTION public.is_resident()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((SELECT role = 'resident' AND is_active = TRUE FROM public.profiles WHERE id = auth.uid()), FALSE);
$$;

-- -----------------------------------------------------------------------------
-- 2. ENABLE RLS ON ALL TABLES
-- -----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grievance_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grievances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grievance_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grievance_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grievance_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. PREVENT UNAUTHORIZED ROLE/VERIFICATION ESCALATION ON PROFILES
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.guard_profile_updates()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Non-admins cannot alter role, verification_status, email, or is_active
  IF NOT public.is_admin() THEN
    NEW.role := OLD.role;
    NEW.verification_status := OLD.verification_status;
    NEW.is_active := OLD.is_active;
    NEW.email := OLD.email;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_profile_updates ON public.profiles;
CREATE TRIGGER trg_guard_profile_updates
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_updates();

-- -----------------------------------------------------------------------------
-- 4. PROFILES POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (
    id = auth.uid()
    OR public.is_admin()
    OR (
      public.is_staff()
      AND (
        role = 'staff'
        OR EXISTS (
          SELECT 1 FROM public.grievances g
          WHERE g.resident_id = profiles.id AND g.assigned_staff_id = auth.uid()
        )
      )
    )
  );

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (id = auth.uid() OR public.is_admin());

-- Note: INSERT into profiles happens via handle_new_user() SECURITY DEFINER trigger.
DROP POLICY IF EXISTS "profiles_insert_admin" ON public.profiles;
CREATE POLICY "profiles_insert_admin" ON public.profiles
  FOR INSERT WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5. GRIEVANCE CATEGORIES POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "categories_read_all" ON public.grievance_categories;
CREATE POLICY "categories_read_all" ON public.grievance_categories
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "categories_admin_manage" ON public.grievance_categories;
CREATE POLICY "categories_admin_manage" ON public.grievance_categories
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 6. SYSTEM SETTINGS POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "settings_read_public" ON public.system_settings;
CREATE POLICY "settings_read_public" ON public.system_settings
  FOR SELECT USING (
    key IN ('association_info', 'contact_info', 'sla_targets', 'guidelines')
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "settings_admin_manage" ON public.system_settings;
CREATE POLICY "settings_admin_manage" ON public.system_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 7. GRIEVANCES POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "grievances_select_scoped" ON public.grievances;
CREATE POLICY "grievances_select_scoped" ON public.grievances
  FOR SELECT USING (
    resident_id = auth.uid()
    OR (public.is_staff() AND assigned_staff_id = auth.uid())
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "grievances_insert_resident" ON public.grievances;
CREATE POLICY "grievances_insert_resident" ON public.grievances
  FOR INSERT WITH CHECK (
    resident_id = auth.uid()
    AND (public.is_resident() OR public.is_admin())
    AND status = 'Submitted'
    AND assigned_staff_id IS NULL
  );

DROP POLICY IF EXISTS "grievances_update_scoped" ON public.grievances;
CREATE POLICY "grievances_update_scoped" ON public.grievances
  FOR UPDATE USING (
    public.is_admin()
    OR (public.is_staff() AND assigned_staff_id = auth.uid())
  )
  WITH CHECK (
    public.is_admin()
    OR (
      public.is_staff()
      AND assigned_staff_id = auth.uid()
      AND status IN ('Acknowledged', 'In Progress', 'Pending External Action', 'Resolved')
    )
  );

DROP POLICY IF EXISTS "grievances_delete_admin" ON public.grievances;
CREATE POLICY "grievances_delete_admin" ON public.grievances
  FOR DELETE USING (public.is_admin());

-- Guard staff from reassigning grievances or modifying protected columns
CREATE OR REPLACE FUNCTION public.guard_grievance_updates()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    -- Only admin can reassign staff, change priority, or modify grievance_number/resident_id
    NEW.grievance_number := OLD.grievance_number;
    NEW.resident_id := OLD.resident_id;
    NEW.assigned_staff_id := OLD.assigned_staff_id;
    NEW.priority := OLD.priority;
    NEW.target_resolution_date := OLD.target_resolution_date;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_grievance_updates ON public.grievances;
CREATE TRIGGER trg_guard_grievance_updates
  BEFORE UPDATE ON public.grievances
  FOR EACH ROW EXECUTE FUNCTION public.guard_grievance_updates();

-- -----------------------------------------------------------------------------
-- 8. GRIEVANCE ASSIGNMENTS POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "assignments_select_scoped" ON public.grievance_assignments;
CREATE POLICY "assignments_select_scoped" ON public.grievance_assignments
  FOR SELECT USING (
    public.is_admin()
    OR (public.is_staff() AND staff_id = auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.grievances g
      WHERE g.id = grievance_assignments.grievance_id AND g.resident_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "assignments_insert_admin" ON public.grievance_assignments;
CREATE POLICY "assignments_insert_admin" ON public.grievance_assignments
  FOR INSERT WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 9. GRIEVANCE UPDATES POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "updates_select_scoped" ON public.grievance_updates;
CREATE POLICY "updates_select_scoped" ON public.grievance_updates
  FOR SELECT USING (
    public.is_admin()
    OR (
      is_public = TRUE
      AND EXISTS (
        SELECT 1 FROM public.grievances g
        WHERE g.id = grievance_updates.grievance_id AND g.resident_id = auth.uid()
      )
    )
    OR (
      public.is_staff()
      AND EXISTS (
        SELECT 1 FROM public.grievances g
        WHERE g.id = grievance_updates.grievance_id AND g.assigned_staff_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "updates_insert_scoped" ON public.grievance_updates;
CREATE POLICY "updates_insert_scoped" ON public.grievance_updates
  FOR INSERT WITH CHECK (
    updated_by = auth.uid()
    AND (
      public.is_admin()
      OR (
        public.is_staff()
        AND EXISTS (
          SELECT 1 FROM public.grievances g
          WHERE g.id = grievance_updates.grievance_id AND g.assigned_staff_id = auth.uid()
        )
      )
      OR (
        is_public = TRUE
        AND EXISTS (
          SELECT 1 FROM public.grievances g
          WHERE g.id = grievance_updates.grievance_id AND g.resident_id = auth.uid()
        )
      )
    )
  );

-- -----------------------------------------------------------------------------
-- 10. GRIEVANCE ATTACHMENTS POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "attachments_select_scoped" ON public.grievance_attachments;
CREATE POLICY "attachments_select_scoped" ON public.grievance_attachments
  FOR SELECT USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.grievances g
      WHERE g.id = grievance_attachments.grievance_id
        AND (g.resident_id = auth.uid() OR (public.is_staff() AND g.assigned_staff_id = auth.uid()))
    )
  );

DROP POLICY IF EXISTS "attachments_insert_scoped" ON public.grievance_attachments;
CREATE POLICY "attachments_insert_scoped" ON public.grievance_attachments
  FOR INSERT WITH CHECK (
    uploaded_by = auth.uid()
    AND (
      public.is_admin()
      OR (
        attachment_kind = 'evidence'
        AND EXISTS (
          SELECT 1 FROM public.grievances g
          WHERE g.id = grievance_attachments.grievance_id AND g.resident_id = auth.uid()
        )
      )
      OR (
        attachment_kind = 'resolution'
        AND public.is_staff()
        AND EXISTS (
          SELECT 1 FROM public.grievances g
          WHERE g.id = grievance_attachments.grievance_id AND g.assigned_staff_id = auth.uid()
        )
      )
    )
  );

-- -----------------------------------------------------------------------------
-- 11. NOTIFICATIONS POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "notifications_select_own" ON public.notifications;
CREATE POLICY "notifications_select_own" ON public.notifications
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "notifications_update_own" ON public.notifications;
CREATE POLICY "notifications_update_own" ON public.notifications
  FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "notifications_insert_admin" ON public.notifications;
CREATE POLICY "notifications_insert_admin" ON public.notifications
  FOR INSERT WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 12. COMMUNITY NOTICES POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "notices_read_published" ON public.community_notices;
CREATE POLICY "notices_read_published" ON public.community_notices
  FOR SELECT USING (is_published = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "notices_admin_manage" ON public.community_notices;
CREATE POLICY "notices_admin_manage" ON public.community_notices
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 13. FEEDBACK POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "feedback_select_scoped" ON public.feedback;
CREATE POLICY "feedback_select_scoped" ON public.feedback
  FOR SELECT USING (
    resident_id = auth.uid()
    OR public.is_admin()
    OR (
      public.is_staff()
      AND EXISTS (
        SELECT 1 FROM public.grievances g
        WHERE g.id = feedback.grievance_id AND g.assigned_staff_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "feedback_insert_resident" ON public.feedback;
CREATE POLICY "feedback_insert_resident" ON public.feedback
  FOR INSERT WITH CHECK (
    resident_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.grievances g
      WHERE g.id = feedback.grievance_id
        AND g.resident_id = auth.uid()
        AND g.status IN ('Resolved', 'Closed')
    )
  );

-- -----------------------------------------------------------------------------
-- 14. PRIVATE STORAGE BUCKET FOR COMPLAINT PHOTOGRAPHS
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'grievance-attachments',
  'grievance-attachments',
  FALSE,
  5242880, -- 5 MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Storage path convention: <grievance_id>/<kind>_<uuid>.<ext>
DROP POLICY IF EXISTS "storage_grievance_select" ON storage.objects;
CREATE POLICY "storage_grievance_select" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'grievance-attachments'
    AND (
      public.is_admin()
      OR EXISTS (
        SELECT 1 FROM public.grievances g
        WHERE g.id::text = split_part(name, '/', 1)
          AND (
            g.resident_id = auth.uid()
            OR (public.is_staff() AND g.assigned_staff_id = auth.uid())
          )
      )
    )
  );

DROP POLICY IF EXISTS "storage_grievance_insert" ON storage.objects;
CREATE POLICY "storage_grievance_insert" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'grievance-attachments'
    AND auth.role() = 'authenticated'
    AND (
      public.is_admin()
      OR EXISTS (
        SELECT 1 FROM public.grievances g
        WHERE g.id::text = split_part(name, '/', 1)
          AND (
            g.resident_id = auth.uid()
            OR (public.is_staff() AND g.assigned_staff_id = auth.uid())
          )
      )
    )
  );

DROP POLICY IF EXISTS "storage_grievance_delete_admin" ON storage.objects;
CREATE POLICY "storage_grievance_delete_admin" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'grievance-attachments' AND public.is_admin()
  );
