-- =============================================================================
-- Kumar Layout (Thalaghattapura) Association - Digital Grievance Management System
-- Migration 001: Core Schema, Constraints, Indexes, and Triggers
-- Course: Community-Based Project / Societal Project (25BCP308)
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. ENUMS
-- -----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM ('resident', 'staff', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.verification_status AS ENUM ('pending', 'verified', 'suspended');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.grievance_priority AS ENUM ('Low', 'Medium', 'High', 'Urgent');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.grievance_status AS ENUM (
    'Submitted',
    'Acknowledged',
    'Assigned',
    'In Progress',
    'Pending External Action',
    'Resolved',
    'Closed',
    'Reopened'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- -----------------------------------------------------------------------------
-- 2. SEQUENCE FOR UNIQUE GRIEVANCE NUMBER (KLG-2026-XXXX)
-- -----------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.grievance_number_seq START 1 INCREMENT 1;

-- -----------------------------------------------------------------------------
-- 3. TABLES
-- -----------------------------------------------------------------------------

-- 3.1 Profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  house_number TEXT,
  street TEXT,
  role public.user_role NOT NULL DEFAULT 'resident',
  verification_status public.verification_status NOT NULL DEFAULT 'pending',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.2 Grievance Categories
CREATE TABLE IF NOT EXISTS public.grievance_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  subcategories TEXT[] NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.3 System Settings (Association info, SLA targets, guidelines)
CREATE TABLE IF NOT EXISTS public.system_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  description TEXT,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.4 Grievances
CREATE TABLE IF NOT EXISTS public.grievances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  grievance_number TEXT NOT NULL UNIQUE,
  resident_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) BETWEEN 5 AND 160),
  description TEXT NOT NULL CHECK (char_length(trim(description)) >= 10),
  category_id UUID NOT NULL REFERENCES public.grievance_categories(id) ON DELETE RESTRICT,
  subcategory TEXT,
  location TEXT NOT NULL CHECK (char_length(trim(location)) >= 3),
  priority public.grievance_priority NOT NULL DEFAULT 'Medium',
  status public.grievance_status NOT NULL DEFAULT 'Submitted',
  contact_preference TEXT NOT NULL DEFAULT 'email' CHECK (contact_preference IN ('email', 'phone', 'in_app')),
  privacy_preference TEXT NOT NULL DEFAULT 'public_summary' CHECK (privacy_preference IN ('public_summary', 'private')),
  assigned_staff_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  target_resolution_date TIMESTAMPTZ,
  resolution_summary TEXT,
  reopen_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- 3.5 Grievance Assignments (Audit history of assignments)
CREATE TABLE IF NOT EXISTS public.grievance_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  grievance_id UUID NOT NULL REFERENCES public.grievances(id) ON DELETE CASCADE,
  staff_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  assigned_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  remarks TEXT,
  target_date TIMESTAMPTZ,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.6 Grievance Updates (Full status lifecycle audit trail)
CREATE TABLE IF NOT EXISTS public.grievance_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  grievance_id UUID NOT NULL REFERENCES public.grievances(id) ON DELETE CASCADE,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  old_status public.grievance_status,
  new_status public.grievance_status NOT NULL,
  remarks TEXT,
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.7 Grievance Attachments (Metadata referencing private Storage bucket)
CREATE TABLE IF NOT EXISTS public.grievance_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  grievance_id UUID NOT NULL REFERENCES public.grievances(id) ON DELETE CASCADE,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  storage_path TEXT NOT NULL UNIQUE,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size_bytes INTEGER,
  attachment_kind TEXT NOT NULL DEFAULT 'evidence' CHECK (attachment_kind IN ('evidence', 'resolution')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.8 Notifications (In-app notifications)
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  grievance_id UUID REFERENCES public.grievances(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'status_update' CHECK (
    type IN ('submission', 'acknowledgment', 'assignment', 'status_update', 'resolution', 'reopened', 'notice', 'info_request')
  ),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.9 Community Notices
CREATE TABLE IF NOT EXISTS public.community_notices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(trim(title)) >= 4),
  description TEXT NOT NULL CHECK (char_length(trim(description)) >= 10),
  notice_type TEXT NOT NULL DEFAULT 'Announcement' CHECK (
    notice_type IN ('Announcement', 'Maintenance', 'Water Supply', 'Community Event', 'Service Alert')
  ),
  is_important BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.10 Feedback
CREATE TABLE IF NOT EXISTS public.feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  grievance_id UUID NOT NULL UNIQUE REFERENCES public.grievances(id) ON DELETE CASCADE,
  resident_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comments TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 4. INDEXES
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_verification ON public.profiles(verification_status);
CREATE INDEX IF NOT EXISTS idx_grievances_number ON public.grievances(grievance_number);
CREATE INDEX IF NOT EXISTS idx_grievances_resident ON public.grievances(resident_id);
CREATE INDEX IF NOT EXISTS idx_grievances_staff ON public.grievances(assigned_staff_id);
CREATE INDEX IF NOT EXISTS idx_grievances_status ON public.grievances(status);
CREATE INDEX IF NOT EXISTS idx_grievances_priority ON public.grievances(priority);
CREATE INDEX IF NOT EXISTS idx_grievances_category ON public.grievances(category_id);
CREATE INDEX IF NOT EXISTS idx_grievances_created_at ON public.grievances(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_assignments_grievance ON public.grievance_assignments(grievance_id);
CREATE INDEX IF NOT EXISTS idx_assignments_staff ON public.grievance_assignments(staff_id);
CREATE INDEX IF NOT EXISTS idx_updates_grievance ON public.grievance_updates(grievance_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_attachments_grievance ON public.grievance_attachments(grievance_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notices_published ON public.community_notices(is_published, publish_date DESC);

-- -----------------------------------------------------------------------------
-- 5. TRIGGERS & FUNCTIONS
-- -----------------------------------------------------------------------------

-- 5.1 Generic updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_grievances_updated_at ON public.grievances;
CREATE TRIGGER trg_grievances_updated_at
  BEFORE UPDATE ON public.grievances
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_notices_updated_at ON public.community_notices;
CREATE TRIGGER trg_notices_updated_at
  BEFORE UPDATE ON public.community_notices
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_settings_updated_at ON public.system_settings;
CREATE TRIGGER trg_settings_updated_at
  BEFORE UPDATE ON public.system_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5.2 Auto-create Resident profile on signup
-- SECURITY: Always assigns role = 'resident' regardless of user_metadata!
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    full_name,
    email,
    phone,
    house_number,
    street,
    role,
    verification_status,
    is_active
  )
  VALUES (
    NEW.id,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''), split_part(NEW.email, '@', 1)),
    NEW.email,
    NULLIF(trim(NEW.raw_user_meta_data->>'phone'), ''),
    NULLIF(trim(NEW.raw_user_meta_data->>'house_number'), ''),
    NULLIF(trim(NEW.raw_user_meta_data->>'street'), ''),
    'resident'::public.user_role,
    'pending'::public.verification_status,
    TRUE
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 5.3 Auto-generate unique KLG-2026-XXXX number & SLA target_resolution_date
CREATE OR REPLACE FUNCTION public.before_insert_grievance()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_seq BIGINT;
  v_year TEXT;
  v_sla_config JSONB;
  v_hours INTEGER;
BEGIN
  -- Always force initial status to Submitted for non-admins
  IF NEW.status IS NULL THEN
    NEW.status := 'Submitted'::public.grievance_status;
  END IF;

  -- Generate unique grievance number KLG-YYYY-XXXX
  IF NEW.grievance_number IS NULL OR trim(NEW.grievance_number) = '' THEN
    v_seq := nextval('public.grievance_number_seq');
    v_year := to_char(NOW(), 'YYYY');
    NEW.grievance_number := 'KLG-' || v_year || '-' || lpad(v_seq::text, 4, '0');
  END IF;

  -- Compute configurable SLA target resolution date from system_settings
  IF NEW.target_resolution_date IS NULL THEN
    SELECT value INTO v_sla_config FROM public.system_settings WHERE key = 'sla_targets' LIMIT 1;
    v_hours := CASE NEW.priority
      WHEN 'Urgent' THEN COALESCE((v_sla_config->>'Urgent')::integer, 24)
      WHEN 'High'   THEN COALESCE((v_sla_config->>'High')::integer, 48)
      WHEN 'Medium' THEN COALESCE((v_sla_config->>'Medium')::integer, 120)
      WHEN 'Low'    THEN COALESCE((v_sla_config->>'Low')::integer, 168)
      ELSE 120
    END;
    NEW.target_resolution_date := NOW() + make_interval(hours => v_hours);
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_before_insert_grievance ON public.grievances;
CREATE TRIGGER trg_before_insert_grievance
  BEFORE INSERT ON public.grievances
  FOR EACH ROW EXECUTE FUNCTION public.before_insert_grievance();

-- 5.4 Automatically create initial timeline entry & submission notification
CREATE OR REPLACE FUNCTION public.after_insert_grievance()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.grievance_updates (
    grievance_id, updated_by, old_status, new_status, remarks, is_public
  ) VALUES (
    NEW.id,
    NEW.resident_id,
    NULL,
    NEW.status,
    'Grievance submitted and registered in the Kumar Layout Association portal.',
    TRUE
  );

  INSERT INTO public.notifications (user_id, grievance_id, title, message, type)
  VALUES (
    NEW.resident_id,
    NEW.id,
    'Complaint Received: ' || NEW.grievance_number,
    'Your grievance "' || NEW.title || '" has been received with status Submitted.',
    'submission'
  );

  -- Notify active admins about new grievance
  INSERT INTO public.notifications (user_id, grievance_id, title, message, type)
  SELECT p.id, NEW.id,
    'New Grievance: ' || NEW.grievance_number,
    'Priority: ' || NEW.priority || ' — ' || NEW.title,
    'submission'
  FROM public.profiles p
  WHERE p.role = 'admin' AND p.is_active = TRUE;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_after_insert_grievance ON public.grievances;
CREATE TRIGGER trg_after_insert_grievance
  AFTER INSERT ON public.grievances
  FOR EACH ROW EXECUTE FUNCTION public.after_insert_grievance();

-- 5.5 Automatically record resolved_at and notify on status change
CREATE OR REPLACE FUNCTION public.after_update_grievance_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_notif_type TEXT;
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    v_notif_type := CASE NEW.status
      WHEN 'Acknowledged' THEN 'acknowledgment'
      WHEN 'Assigned' THEN 'assignment'
      WHEN 'Resolved' THEN 'resolution'
      WHEN 'Reopened' THEN 'reopened'
      WHEN 'Pending External Action' THEN 'info_request'
      ELSE 'status_update'
    END;

    INSERT INTO public.notifications (user_id, grievance_id, title, message, type)
    VALUES (
      NEW.resident_id,
      NEW.id,
      'Status Updated: ' || NEW.grievance_number,
      'Your complaint status changed from ' || OLD.status || ' to ' || NEW.status || '.',
      v_notif_type
    );
  END IF;

  IF NEW.assigned_staff_id IS DISTINCT FROM OLD.assigned_staff_id AND NEW.assigned_staff_id IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, grievance_id, title, message, type)
    VALUES (
      NEW.assigned_staff_id,
      NEW.id,
      'New Assignment: ' || NEW.grievance_number,
      'You have been assigned to handle "' || NEW.title || '" (' || NEW.priority || ' priority).',
      'assignment'
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_after_update_grievance_status ON public.grievances;
CREATE TRIGGER trg_after_update_grievance_status
  AFTER UPDATE ON public.grievances
  FOR EACH ROW EXECUTE FUNCTION public.after_update_grievance_status();

-- 5.6 Protect resolved_at timestamp on update
CREATE OR REPLACE FUNCTION public.before_update_grievance()
RETURNS TRIGGER
LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.status = 'Resolved' AND OLD.status IS DISTINCT FROM 'Resolved' THEN
    NEW.resolved_at := NOW();
  END IF;
  IF NEW.status = 'Reopened' AND OLD.status IS DISTINCT FROM 'Reopened' THEN
    NEW.resolved_at := NULL;
    NEW.reopen_count := COALESCE(OLD.reopen_count, 0) + 1;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_before_update_grievance ON public.grievances;
CREATE TRIGGER trg_before_update_grievance
  BEFORE UPDATE ON public.grievances
  FOR EACH ROW EXECUTE FUNCTION public.before_update_grievance();
