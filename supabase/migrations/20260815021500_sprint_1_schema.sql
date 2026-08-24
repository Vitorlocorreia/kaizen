-- ==============================================================================
-- SPRINT 1: ORGANIZATIONS, BRANCHES, TEAM & SERVICES
-- ==============================================================================

-- 1. ENHANCE EXISTING TABLES

ALTER TABLE public.organizations
  ADD COLUMN phone text,
  ADD COLUMN email text,
  ADD COLUMN document text,
  ADD COLUMN locale text DEFAULT 'pt-BR',
  ADD COLUMN primary_color text,
  ADD COLUMN secondary_color text,
  ADD COLUMN accent_color text;

ALTER TABLE public.branches
  ADD COLUMN slug text NOT NULL DEFAULT gen_random_uuid()::text,
  ADD COLUMN email text,
  ADD COLUMN city text,
  ADD COLUMN state text,
  ADD COLUMN postal_code text,
  ADD COLUMN timezone text DEFAULT 'America/Sao_Paulo',
  ADD COLUMN active boolean NOT NULL DEFAULT true;

-- Remove the default from slug now that existing rows are populated
ALTER TABLE public.branches ALTER COLUMN slug DROP DEFAULT;

-- Add unique constraint for branch slugs per organization
ALTER TABLE public.branches ADD CONSTRAINT branches_org_slug_key UNIQUE (organization_id, slug);

-- 2. CREATE NEW TABLES

-- Invitation Status Enum
CREATE TYPE public.invitation_status AS ENUM ('pending', 'accepted', 'cancelled');
-- Employee Status Enum
CREATE TYPE public.employee_status AS ENUM ('active', 'inactive');

-- organization_invitations
CREATE TABLE public.organization_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  email text NOT NULL,
  role public.app_role NOT NULL,
  invited_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token_hash text NOT NULL,
  status public.invitation_status NOT NULL DEFAULT 'pending',
  expires_at timestamptz NOT NULL,
  accepted_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- employee_profiles
CREATE TABLE public.employee_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL, -- Nullable for employees without app access
  status public.employee_status NOT NULL DEFAULT 'active',
  name text NOT NULL,
  display_name text,
  bio text,
  profile_photo_url text,
  specialties text[], -- Array of strings
  booking_enabled boolean NOT NULL DEFAULT true,
  hire_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT employee_profiles_org_user_key UNIQUE NULLS NOT DISTINCT (organization_id, user_id)
);

-- employee_branches (Multi-branch relation)
CREATE TABLE public.employee_branches (
  employee_profile_id uuid NOT NULL REFERENCES public.employee_profiles(id) ON DELETE CASCADE,
  branch_id uuid NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (employee_profile_id, branch_id)
);

-- Ensure only one primary branch per employee
CREATE UNIQUE INDEX employee_primary_branch_idx 
  ON public.employee_branches(employee_profile_id) 
  WHERE is_primary = true;

-- service_categories
CREATE TABLE public.service_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- services
CREATE TABLE public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES public.service_categories(id) ON DELETE RESTRICT,
  name text NOT NULL,
  description text,
  duration_minutes integer NOT NULL CHECK (duration_minutes > 0),
  price integer NOT NULL CHECK (price >= 0), -- Cents
  cost_estimate integer CHECK (cost_estimate >= 0), -- Cents
  active boolean NOT NULL DEFAULT true,
  booking_enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- service_branches
CREATE TABLE public.service_branches (
  service_id uuid NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  branch_id uuid NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
  active boolean NOT NULL DEFAULT true,
  price_override integer CHECK (price_override >= 0), -- Override precedence: employee > branch > service
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (service_id, branch_id)
);

-- employee_services
CREATE TABLE public.employee_services (
  employee_profile_id uuid NOT NULL REFERENCES public.employee_profiles(id) ON DELETE CASCADE,
  service_id uuid NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  custom_duration_minutes integer CHECK (custom_duration_minutes > 0),
  custom_price integer CHECK (custom_price >= 0), -- Cents, takes highest precedence
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (employee_profile_id, service_id)
);

-- 3. CROSS-TENANT INTEGRITY CONSTRAINTS (TRIGGERS)

-- Trigger to check employee_branches cross-tenant
CREATE OR REPLACE FUNCTION check_employee_branch_tenant()
RETURNS trigger AS $$
DECLARE
  emp_org_id uuid;
  branch_org_id uuid;
BEGIN
  SELECT organization_id INTO emp_org_id FROM public.employee_profiles WHERE id = NEW.employee_profile_id;
  SELECT organization_id INTO branch_org_id FROM public.branches WHERE id = NEW.branch_id;
  
  IF emp_org_id != branch_org_id THEN
    RAISE EXCEPTION 'Cross-tenant violation: Employee and Branch belong to different organizations.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_employee_branch_tenant
BEFORE INSERT OR UPDATE ON public.employee_branches
FOR EACH ROW EXECUTE FUNCTION check_employee_branch_tenant();

-- Trigger to check services cross-tenant category
CREATE OR REPLACE FUNCTION check_service_category_tenant()
RETURNS trigger AS $$
DECLARE
  cat_org_id uuid;
BEGIN
  SELECT organization_id INTO cat_org_id FROM public.service_categories WHERE id = NEW.category_id;
  IF NEW.organization_id != cat_org_id THEN
    RAISE EXCEPTION 'Cross-tenant violation: Service and Category belong to different organizations.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_service_category_tenant
BEFORE INSERT OR UPDATE ON public.services
FOR EACH ROW EXECUTE FUNCTION check_service_category_tenant();

-- Trigger to check service_branches cross-tenant
CREATE OR REPLACE FUNCTION check_service_branch_tenant()
RETURNS trigger AS $$
DECLARE
  svc_org_id uuid;
  branch_org_id uuid;
BEGIN
  SELECT organization_id INTO svc_org_id FROM public.services WHERE id = NEW.service_id;
  SELECT organization_id INTO branch_org_id FROM public.branches WHERE id = NEW.branch_id;
  
  IF svc_org_id != branch_org_id THEN
    RAISE EXCEPTION 'Cross-tenant violation: Service and Branch belong to different organizations.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_service_branch_tenant
BEFORE INSERT OR UPDATE ON public.service_branches
FOR EACH ROW EXECUTE FUNCTION check_service_branch_tenant();

-- Trigger to check employee_services cross-tenant
CREATE OR REPLACE FUNCTION check_employee_service_tenant()
RETURNS trigger AS $$
DECLARE
  emp_org_id uuid;
  svc_org_id uuid;
BEGIN
  SELECT organization_id INTO emp_org_id FROM public.employee_profiles WHERE id = NEW.employee_profile_id;
  SELECT organization_id INTO svc_org_id FROM public.services WHERE id = NEW.service_id;
  
  IF emp_org_id != svc_org_id THEN
    RAISE EXCEPTION 'Cross-tenant violation: Employee and Service belong to different organizations.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_employee_service_tenant
BEFORE INSERT OR UPDATE ON public.employee_services
FOR EACH ROW EXECUTE FUNCTION check_employee_service_tenant();

-- 4. INDEXES

CREATE INDEX idx_org_invitations_org ON public.organization_invitations(organization_id);
CREATE INDEX idx_emp_profiles_org ON public.employee_profiles(organization_id);
CREATE INDEX idx_emp_profiles_user ON public.employee_profiles(user_id);
CREATE INDEX idx_svc_categories_org ON public.service_categories(organization_id);
CREATE INDEX idx_services_org ON public.services(organization_id);
CREATE INDEX idx_services_cat ON public.services(category_id);
CREATE INDEX idx_emp_branches_branch ON public.employee_branches(branch_id);
CREATE INDEX idx_svc_branches_branch ON public.service_branches(branch_id);
CREATE INDEX idx_emp_services_svc ON public.employee_services(service_id);

-- 5. RLS POLICIES

ALTER TABLE public.organization_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_services ENABLE ROW LEVEL SECURITY;

-- organization_invitations
CREATE POLICY "Members can view invitations" ON public.organization_invitations FOR SELECT USING (
  organization_id IN (SELECT public.user_organizations())
);
CREATE POLICY "Managers can manage invitations" ON public.organization_invitations FOR ALL USING (
  public.is_org_manager(organization_id)
);

-- employee_profiles
CREATE POLICY "Members can view employee profiles" ON public.employee_profiles FOR SELECT USING (
  organization_id IN (SELECT public.user_organizations())
);
CREATE POLICY "Managers can manage employee profiles" ON public.employee_profiles FOR ALL USING (
  public.is_org_manager(organization_id)
);

-- employee_branches
CREATE POLICY "Members can view employee branches" ON public.employee_branches FOR SELECT USING (
  employee_profile_id IN (SELECT id FROM public.employee_profiles WHERE organization_id IN (SELECT public.user_organizations()))
);
CREATE POLICY "Managers can manage employee branches" ON public.employee_branches FOR ALL USING (
  employee_profile_id IN (SELECT id FROM public.employee_profiles WHERE public.is_org_manager(organization_id))
);

-- service_categories
CREATE POLICY "Members can view categories" ON public.service_categories FOR SELECT USING (
  organization_id IN (SELECT public.user_organizations())
);
CREATE POLICY "Managers can manage categories" ON public.service_categories FOR ALL USING (
  public.is_org_manager(organization_id)
);

-- services
CREATE POLICY "Members can view services" ON public.services FOR SELECT USING (
  organization_id IN (SELECT public.user_organizations())
);
CREATE POLICY "Managers can manage services" ON public.services FOR ALL USING (
  public.is_org_manager(organization_id)
);

-- service_branches
CREATE POLICY "Members can view service branches" ON public.service_branches FOR SELECT USING (
  service_id IN (SELECT id FROM public.services WHERE organization_id IN (SELECT public.user_organizations()))
);
CREATE POLICY "Managers can manage service branches" ON public.service_branches FOR ALL USING (
  service_id IN (SELECT id FROM public.services WHERE public.is_org_manager(organization_id))
);

-- employee_services
CREATE POLICY "Members can view employee services" ON public.employee_services FOR SELECT USING (
  employee_profile_id IN (SELECT id FROM public.employee_profiles WHERE organization_id IN (SELECT public.user_organizations()))
);
CREATE POLICY "Managers can manage employee services" ON public.employee_services FOR ALL USING (
  employee_profile_id IN (SELECT id FROM public.employee_profiles WHERE public.is_org_manager(organization_id))
);

-- Add missing updated_at triggers
CREATE OR REPLACE FUNCTION public.update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_org_invitations_modtime BEFORE UPDATE ON public.organization_invitations FOR EACH ROW EXECUTE FUNCTION public.update_modified_column();
CREATE TRIGGER update_emp_profiles_modtime BEFORE UPDATE ON public.employee_profiles FOR EACH ROW EXECUTE FUNCTION public.update_modified_column();
CREATE TRIGGER update_svc_categories_modtime BEFORE UPDATE ON public.service_categories FOR EACH ROW EXECUTE FUNCTION public.update_modified_column();
CREATE TRIGGER update_services_modtime BEFORE UPDATE ON public.services FOR EACH ROW EXECUTE FUNCTION public.update_modified_column();
