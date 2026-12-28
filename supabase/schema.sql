-- =============================================================================
-- Momin bin Khurram — Portfolio Website Database Schema (Supabase / PostgreSQL)
-- Run this script once in the Supabase SQL Editor to create all tables,
-- indexes, triggers, Row Level Security (RLS) policies, and storage bucket.
-- =============================================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. ENUM TYPES
-- -----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE publish_status AS ENUM ('draft', 'published', 'unpublished');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE media_kind AS ENUM ('image', 'video');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE availability_kind AS ENUM ('available', 'limited', 'booked');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE skill_level AS ENUM ('Beginner', 'Intermediate', 'Advanced', 'Expert');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- -----------------------------------------------------------------------------
-- 2. ADMIN USERS TABLE (Strict authorization allowlist)
-- No public registration. Insert your own Supabase Auth user UUID after signup.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Security-definer helper for RLS checks
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- -----------------------------------------------------------------------------
-- 3. UPDATED_AT TRIGGER HELPER
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 4. PROFILE SETTINGS (Single-row site & designer profile)
-- Note: Do NOT store or publish private residential address here.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profile_settings (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  full_name text NOT NULL,
  professional_title text NOT NULL,
  hero_headline text NOT NULL,
  hero_subheadline text NOT NULL,
  intro_summary text NOT NULL,
  about_content text NOT NULL,
  design_philosophy text NOT NULL,
  experience_years text NOT NULL DEFAULT '4+ Years',
  location text NOT NULL DEFAULT 'Lahore, Pakistan',
  email text NOT NULL,
  phone text,
  show_phone boolean NOT NULL DEFAULT false,
  profile_image_url text,
  availability_status availability_kind NOT NULL DEFAULT 'available',
  availability_text text NOT NULL DEFAULT 'Available for Freelance & Studio Roles',
  show_availability boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 5. EXPERIENCE ENTRIES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.experience_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company text NOT NULL,
  location text NOT NULL DEFAULT '',
  role text NOT NULL,
  period_label text NOT NULL,
  highlights text[] NOT NULL DEFAULT '{}',
  sort_order int NOT NULL DEFAULT 0,
  status publish_status NOT NULL DEFAULT 'published',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 6. EDUCATION ENTRIES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.education_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  degree text NOT NULL,
  institution text NOT NULL,
  location text NOT NULL DEFAULT '',
  period_label text NOT NULL,
  description text NOT NULL DEFAULT '',
  sort_order int NOT NULL DEFAULT 0,
  status publish_status NOT NULL DEFAULT 'published',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 7. SKILLS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL DEFAULT 'Design',
  proficiency skill_level NOT NULL DEFAULT 'Intermediate',
  proficiency_score int NOT NULL DEFAULT 75 CHECK (proficiency_score BETWEEN 0 AND 100),
  sort_order int NOT NULL DEFAULT 0,
  status publish_status NOT NULL DEFAULT 'published',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 8. SOCIAL LINKS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text NOT NULL,
  label text NOT NULL,
  url text NOT NULL,
  is_visible boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 9. PORTFOLIO CATEGORIES (Main Folders)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  index_label text NOT NULL DEFAULT '01',
  description text NOT NULL DEFAULT '',
  cover_image_url text,
  cover_alt text NOT NULL DEFAULT '',
  is_visible boolean NOT NULL DEFAULT true,
  status publish_status NOT NULL DEFAULT 'draft',
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_categories_status_sort
  ON public.categories (status, is_visible, sort_order);

-- -----------------------------------------------------------------------------
-- 10. PORTFOLIO SUBCATEGORIES (Nested Niche Folders)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.subcategories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  name text NOT NULL,
  slug text NOT NULL,
  description text NOT NULL DEFAULT '',
  cover_image_url text,
  cover_alt text NOT NULL DEFAULT '',
  is_visible boolean NOT NULL DEFAULT true,
  status publish_status NOT NULL DEFAULT 'draft',
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (category_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_subcategories_category_sort
  ON public.subcategories (category_id, status, is_visible, sort_order);

-- -----------------------------------------------------------------------------
-- 11. PROJECTS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  short_description text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  client_name text,
  project_date text,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  subcategory_id uuid REFERENCES public.subcategories(id) ON DELETE SET NULL,
  cover_image_url text,
  cover_alt text NOT NULL DEFAULT '',
  is_featured boolean NOT NULL DEFAULT false,
  layout_variant text NOT NULL DEFAULT 'grid' CHECK (layout_variant IN ('grid', 'masonry', 'wide')),
  tags text[] NOT NULL DEFAULT '{}',
  external_url text,
  status publish_status NOT NULL DEFAULT 'draft',
  sort_order int NOT NULL DEFAULT 0,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_status_featured
  ON public.projects (status, is_featured, sort_order);
CREATE INDEX IF NOT EXISTS idx_projects_category
  ON public.projects (category_id, subcategory_id, status, sort_order);

-- -----------------------------------------------------------------------------
-- 12. PROJECT MEDIA (Multiple Images & Videos per Project)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.project_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  media_type media_kind NOT NULL DEFAULT 'image',
  url text NOT NULL,
  thumbnail_url text,
  alt_text text NOT NULL DEFAULT '',
  caption text NOT NULL DEFAULT '',
  is_external_embed boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_project_media_project_sort
  ON public.project_media (project_id, sort_order);

-- -----------------------------------------------------------------------------
-- 13. MEDIA LIBRARY ASSETS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name text NOT NULL,
  storage_path text UNIQUE,
  public_url text NOT NULL,
  mime_type text NOT NULL,
  file_size bigint NOT NULL DEFAULT 0,
  width int,
  height int,
  media_type media_kind NOT NULL DEFAULT 'image',
  folder text NOT NULL DEFAULT 'general',
  alt_text text NOT NULL DEFAULT '',
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 14. CONTACT MESSAGES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (char_length(email) BETWEEN 5 AND 160),
  phone text CHECK (phone IS NULL OR char_length(phone) <= 40),
  subject text NOT NULL DEFAULT 'Portfolio Inquiry' CHECK (char_length(subject) <= 200),
  message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 4000),
  is_read boolean NOT NULL DEFAULT false,
  is_archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 15. ACTIVITY LOGS (Recent Updates for Admin Overview)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  entity_title text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created
  ON public.activity_logs (created_at DESC);

-- -----------------------------------------------------------------------------
-- 16. TRIGGERS FOR updated_at
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'profile_settings',
    'experience_entries',
    'education_entries',
    'skills',
    'social_links',
    'categories',
    'subcategories',
    'projects',
    'media_assets'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END $$;

-- -----------------------------------------------------------------------------
-- 17. ROW LEVEL SECURITY (RLS) POLICIES
-- -----------------------------------------------------------------------------
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subcategories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- admin_users: Non-recursive self-read policy (prevents RLS recursion via is_admin())
DROP POLICY IF EXISTS "admin_users_select_self" ON public.admin_users;
CREATE POLICY "admin_users_select_self" ON public.admin_users
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "admin_users_manage_admin" ON public.admin_users;

-- profile_settings: Public read, admin write
DROP POLICY IF EXISTS "profile_public_read" ON public.profile_settings;
CREATE POLICY "profile_public_read" ON public.profile_settings
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "profile_admin_all" ON public.profile_settings;
CREATE POLICY "profile_admin_all" ON public.profile_settings
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- experience_entries: Public reads published only, admin full access
DROP POLICY IF EXISTS "experience_public_read" ON public.experience_entries;
CREATE POLICY "experience_public_read" ON public.experience_entries
  FOR SELECT TO anon, authenticated
  USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "experience_admin_all" ON public.experience_entries;
CREATE POLICY "experience_admin_all" ON public.experience_entries
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- education_entries: Public reads published only, admin full access
DROP POLICY IF EXISTS "education_public_read" ON public.education_entries;
CREATE POLICY "education_public_read" ON public.education_entries
  FOR SELECT TO anon, authenticated
  USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "education_admin_all" ON public.education_entries;
CREATE POLICY "education_admin_all" ON public.education_entries
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- skills: Public reads published only, admin full access
DROP POLICY IF EXISTS "skills_public_read" ON public.skills;
CREATE POLICY "skills_public_read" ON public.skills
  FOR SELECT TO anon, authenticated
  USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "skills_admin_all" ON public.skills;
CREATE POLICY "skills_admin_all" ON public.skills
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- social_links: Public reads visible only, admin full access
DROP POLICY IF EXISTS "social_public_read" ON public.social_links;
CREATE POLICY "social_public_read" ON public.social_links
  FOR SELECT TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "social_admin_all" ON public.social_links;
CREATE POLICY "social_admin_all" ON public.social_links
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- categories: Public reads published + visible only, admin full access
DROP POLICY IF EXISTS "categories_public_read" ON public.categories;
CREATE POLICY "categories_public_read" ON public.categories
  FOR SELECT TO anon, authenticated
  USING ((status = 'published' AND is_visible = true) OR public.is_admin());

DROP POLICY IF EXISTS "categories_admin_all" ON public.categories;
CREATE POLICY "categories_admin_all" ON public.categories
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- subcategories: Public reads published + visible under published category
DROP POLICY IF EXISTS "subcategories_public_read" ON public.subcategories;
CREATE POLICY "subcategories_public_read" ON public.subcategories
  FOR SELECT TO anon, authenticated
  USING (
    public.is_admin()
    OR (
      status = 'published'
      AND is_visible = true
      AND EXISTS (
        SELECT 1 FROM public.categories c
        WHERE c.id = category_id
          AND c.status = 'published'
          AND c.is_visible = true
      )
    )
  );

DROP POLICY IF EXISTS "subcategories_admin_all" ON public.subcategories;
CREATE POLICY "subcategories_admin_all" ON public.subcategories
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- projects: Public reads published projects ONLY; drafts/unpublished strictly private
DROP POLICY IF EXISTS "projects_public_read" ON public.projects;
CREATE POLICY "projects_public_read" ON public.projects
  FOR SELECT TO anon, authenticated
  USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "projects_admin_all" ON public.projects;
CREATE POLICY "projects_admin_all" ON public.projects
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- project_media: Public reads media only for published projects
DROP POLICY IF EXISTS "project_media_public_read" ON public.project_media;
CREATE POLICY "project_media_public_read" ON public.project_media
  FOR SELECT TO anon, authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id
        AND p.status = 'published'
    )
  );

DROP POLICY IF EXISTS "project_media_admin_all" ON public.project_media;
CREATE POLICY "project_media_admin_all" ON public.project_media
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- media_assets: Strictly admin-only (public accesses uploaded files directly via Storage URL)
DROP POLICY IF EXISTS "media_assets_admin_all" ON public.media_assets;
CREATE POLICY "media_assets_admin_all" ON public.media_assets
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- contact_messages: Anyone can INSERT; ONLY admin can read/update/delete
DROP POLICY IF EXISTS "contact_messages_public_insert" ON public.contact_messages;
CREATE POLICY "contact_messages_public_insert" ON public.contact_messages
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "contact_messages_admin_read" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_read" ON public.contact_messages
  FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "contact_messages_admin_update" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_update" ON public.contact_messages
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "contact_messages_admin_delete" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_delete" ON public.contact_messages
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- activity_logs: Strictly admin-only
DROP POLICY IF EXISTS "activity_logs_admin_all" ON public.activity_logs;
CREATE POLICY "activity_logs_admin_all" ON public.activity_logs
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 17b. LEAST-PRIVILEGE TABLE GRANTS (Required on modern Supabase projects)
-- RLS policies above strictly enforce published-only anon reads & admin writes.
-- -----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON
  public.profile_settings,
  public.experience_entries,
  public.education_entries,
  public.skills,
  public.social_links,
  public.categories,
  public.subcategories,
  public.projects,
  public.project_media
TO anon;

GRANT INSERT ON public.contact_messages TO anon;

GRANT SELECT ON public.admin_users TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.profile_settings,
  public.experience_entries,
  public.education_entries,
  public.skills,
  public.social_links,
  public.categories,
  public.subcategories,
  public.projects,
  public.project_media,
  public.media_assets,
  public.contact_messages,
  public.activity_logs
TO authenticated;

-- -----------------------------------------------------------------------------
-- 18. SUPABASE STORAGE BUCKET & POLICIES (portfolio-media)
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio-media',
  'portfolio-media',
  true,
  52428800, -- 50 MB max per asset
  ARRAY[
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/webp',
    'image/gif',
    'image/svg+xml',
    'video/mp4',
    'video/webm',
    'video/quicktime'
  ]
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "portfolio_media_public_read" ON storage.objects;
CREATE POLICY "portfolio_media_public_read" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'portfolio-media');

DROP POLICY IF EXISTS "portfolio_media_admin_insert" ON storage.objects;
CREATE POLICY "portfolio_media_admin_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'portfolio-media' AND public.is_admin());

DROP POLICY IF EXISTS "portfolio_media_admin_update" ON storage.objects;
CREATE POLICY "portfolio_media_admin_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'portfolio-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'portfolio-media' AND public.is_admin());

DROP POLICY IF EXISTS "portfolio_media_admin_delete" ON storage.objects;
CREATE POLICY "portfolio_media_admin_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'portfolio-media' AND public.is_admin());
