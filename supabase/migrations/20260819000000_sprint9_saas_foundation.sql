-- Migration Sprint 9: Onboarding & SaaS Administration

-- 1. Status enum for organizations
CREATE TYPE public.organization_status AS ENUM ('setup', 'active', 'suspended');

-- Update organizations table
ALTER TABLE public.organizations 
ADD COLUMN status organization_status NOT NULL DEFAULT 'setup',
ADD COLUMN description TEXT,
ADD COLUMN contact_email TEXT,
ADD COLUMN contact_phone TEXT;

-- Enhance organizations slug with global unique constraint (already has unique, but adding check for characters)
ALTER TABLE public.organizations
ADD CONSTRAINT organizations_slug_check CHECK (slug ~ '^[a-z0-9-]+$');

-- 2. tenant_branding table
CREATE TABLE public.tenant_branding (
    organization_id UUID PRIMARY KEY REFERENCES public.organizations(id) ON DELETE CASCADE,
    logo_url TEXT,
    hero_url TEXT,
    primary_color VARCHAR(7) DEFAULT '#000000',
    secondary_color VARCHAR(7) DEFAULT '#FFFFFF',
    theme_preset TEXT DEFAULT 'modern',
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT primary_color_hex_check CHECK (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
    CONSTRAINT secondary_color_hex_check CHECK (secondary_color ~ '^#[0-9A-Fa-f]{6}$'),
    CONSTRAINT theme_preset_check CHECK (theme_preset IN ('modern', 'warm', 'minimal'))
);
ALTER TABLE public.tenant_branding ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER set_tenant_branding_updated_at BEFORE UPDATE ON tenant_branding FOR EACH ROW EXECUTE FUNCTION update_modified_column();

CREATE POLICY "Enable public read for tenant_branding" ON tenant_branding FOR SELECT USING (true);
CREATE POLICY "Enable manage for owners and managers" ON tenant_branding FOR ALL USING (
  EXISTS (
    SELECT 1 FROM organization_members
    WHERE organization_members.organization_id = tenant_branding.organization_id
    AND organization_members.user_id = auth.uid()
    AND organization_members.role IN ('owner', 'manager')
  )
);

-- Trigger to auto-create tenant_branding for new organizations
CREATE OR REPLACE FUNCTION trigger_create_default_tenant_branding()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.tenant_branding (organization_id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_organization_created_branding
  AFTER INSERT ON organizations
  FOR EACH ROW
  EXECUTE FUNCTION trigger_create_default_tenant_branding();

-- Seed branding for existing orgs
INSERT INTO tenant_branding (organization_id)
SELECT id FROM organizations ON CONFLICT DO NOTHING;

-- 3. organization_invites table
CREATE TABLE public.organization_invites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    role app_role NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    accepted_at TIMESTAMPTZ,
    accepted_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    revoked_at TIMESTAMPTZ,
    created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.organization_invites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable view for org managers" ON organization_invites FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM organization_members
    WHERE organization_members.organization_id = organization_invites.organization_id
    AND organization_members.user_id = auth.uid()
    AND organization_members.role IN ('owner', 'manager')
  )
);
-- Notice: Insert and Update will be restricted and handled purely by SECURITY DEFINER RPCs

-- 4. public_slug in branches
ALTER TABLE public.branches
ADD COLUMN public_slug TEXT,
ADD COLUMN business_hours JSONB DEFAULT '[]'::jsonb;
-- Ensure branch public slug is lower-cased and unique per org
ALTER TABLE public.branches
ADD CONSTRAINT branch_slug_check CHECK (public_slug ~ '^[a-z0-9-]+$'),
ADD CONSTRAINT branch_slug_org_unique UNIQUE (organization_id, public_slug);

-- 5. Public booking setting in settings (if not existing)
-- To allow toggling public booking, let's add it to organizations or a settings table
ALTER TABLE public.organizations
ADD COLUMN public_booking_enabled BOOLEAN NOT NULL DEFAULT true;

-- 6. RPC: get_organization_readiness
CREATE OR REPLACE FUNCTION get_organization_readiness(p_org_id UUID)
RETURNS JSON AS $$
DECLARE
    v_has_branch BOOLEAN := false;
    v_has_hours BOOLEAN := false;
    v_has_service BOOLEAN := false;
    v_has_professional BOOLEAN := false;
    v_has_schedule BOOLEAN := false;
    v_public_booking BOOLEAN := false;
BEGIN
    -- Check Branch
    SELECT EXISTS(SELECT 1 FROM branches WHERE organization_id = p_org_id AND active = true) INTO v_has_branch;
    
    -- Check Hours (Branch with non-empty business hours)
    SELECT EXISTS(SELECT 1 FROM branches WHERE organization_id = p_org_id AND active = true AND jsonb_array_length(COALESCE(business_hours, '[]'::jsonb)) > 0) INTO v_has_hours;

    -- Check Service
    SELECT EXISTS(SELECT 1 FROM services WHERE organization_id = p_org_id AND active = true) INTO v_has_service;

    -- Check Professional (associated with at least one service)
    SELECT EXISTS(
        SELECT 1 FROM employee_profiles ep
        JOIN employee_services es ON es.employee_profile_id = ep.id
        WHERE ep.organization_id = p_org_id AND ep.status = 'active'
    ) INTO v_has_professional;

    -- Check Schedule (Professional with a schedule)
    SELECT EXISTS(
        SELECT 1 FROM employee_schedules es
        JOIN employee_profiles ep ON es.employee_id = ep.id
        WHERE ep.organization_id = p_org_id AND ep.status = 'active'
    ) INTO v_has_schedule;

    -- Check Public Booking Config
    SELECT public_booking_enabled INTO v_public_booking FROM organizations WHERE id = p_org_id;

    RETURN json_build_object(
        'branch', v_has_branch,
        'business_hours', v_has_hours,
        'service', v_has_service,
        'professional', v_has_professional,
        'professional_schedule', v_has_schedule,
        'public_booking', v_public_booking,
        'ready', (v_has_branch AND v_has_hours AND v_has_service AND v_has_professional AND v_has_schedule)
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. RPC: activate_organization
CREATE OR REPLACE FUNCTION activate_organization(p_org_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    v_readiness JSON;
    v_is_ready BOOLEAN;
BEGIN
    -- Verify role
    IF NOT EXISTS (
        SELECT 1 FROM organization_members
        WHERE organization_id = p_org_id AND user_id = auth.uid() AND role IN ('owner', 'manager')
    ) THEN
        RAISE EXCEPTION 'Not authorized to activate organization';
    END IF;

    v_readiness := get_organization_readiness(p_org_id);
    v_is_ready := (v_readiness->>'ready')::BOOLEAN;

    IF NOT v_is_ready THEN
        RAISE EXCEPTION 'Organization does not meet minimum readiness requirements';
    END IF;

    UPDATE organizations SET status = 'active' WHERE id = p_org_id;
    RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 8. Invite RPCs
CREATE OR REPLACE FUNCTION create_invite(
    p_org_id UUID,
    p_email TEXT,
    p_role app_role,
    p_token_hash TEXT
) RETURNS UUID AS $$
DECLARE
    v_invite_id UUID;
BEGIN
    -- Verify caller is owner or manager
    IF NOT EXISTS (
        SELECT 1 FROM organization_members
        WHERE organization_id = p_org_id AND user_id = auth.uid() AND role IN ('owner', 'manager')
    ) THEN
        RAISE EXCEPTION 'Not authorized to invite';
    END IF;

    INSERT INTO organization_invites (
        organization_id, email, role, token_hash, expires_at, created_by
    ) VALUES (
        p_org_id, p_email, p_role, p_token_hash, NOW() + INTERVAL '7 days', auth.uid()
    ) RETURNING id INTO v_invite_id;

    RETURN v_invite_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION redeem_invite(p_token_hash TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    v_invite RECORD;
BEGIN
    -- Find invite
    SELECT * INTO v_invite FROM organization_invites WHERE token_hash = p_token_hash;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Invalid token';
    END IF;

    IF v_invite.revoked_at IS NOT NULL THEN
        RAISE EXCEPTION 'Token revoked';
    END IF;

    IF v_invite.accepted_at IS NOT NULL THEN
        RAISE EXCEPTION 'Token already used';
    END IF;

    IF v_invite.expires_at < NOW() THEN
        RAISE EXCEPTION 'Token expired';
    END IF;

    -- Ensure auth user email matches invite email
    IF (SELECT email FROM auth.users WHERE id = auth.uid()) != v_invite.email THEN
        RAISE EXCEPTION 'Email mismatch';
    END IF;

    -- Create membership
    INSERT INTO organization_members (organization_id, user_id, role)
    VALUES (v_invite.organization_id, auth.uid(), v_invite.role)
    ON CONFLICT (organization_id, user_id) DO UPDATE SET role = EXCLUDED.role;

    -- Mark accepted
    UPDATE organization_invites 
    SET accepted_at = NOW(), accepted_by = auth.uid()
    WHERE id = v_invite.id;

    RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 9. Storage Setup
INSERT INTO storage.buckets (id, name, public) VALUES ('tenant-assets', 'tenant-assets', true) ON CONFLICT DO NOTHING;

-- Storage Policies
-- Read is public
CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'tenant-assets');

-- Insert/Update/Delete requires auth and proper folder matching the user's organization
CREATE POLICY "Upload isolated by organization" ON storage.objects FOR INSERT 
WITH CHECK (
  bucket_id = 'tenant-assets' AND
  auth.role() = 'authenticated' AND
  (SELECT auth.uid()) IS NOT NULL AND
  -- Check MIME types
  (storage.extension(name) IN ('jpg', 'jpeg', 'png', 'webp')) AND
  -- Ensure the path starts with an organization_id the user is a manager/owner of
  (SPLIT_PART(name, '/', 1))::UUID IN (
      SELECT organization_id FROM organization_members 
      WHERE user_id = auth.uid() AND role IN ('owner', 'manager')
  )
);

CREATE POLICY "Update isolated by organization" ON storage.objects FOR UPDATE 
USING (
  bucket_id = 'tenant-assets' AND
  auth.role() = 'authenticated' AND
  (SPLIT_PART(name, '/', 1))::UUID IN (
      SELECT organization_id FROM organization_members 
      WHERE user_id = auth.uid() AND role IN ('owner', 'manager')
  )
);

CREATE POLICY "Delete isolated by organization" ON storage.objects FOR DELETE 
USING (
  bucket_id = 'tenant-assets' AND
  auth.role() = 'authenticated' AND
  (SPLIT_PART(name, '/', 1))::UUID IN (
      SELECT organization_id FROM organization_members 
      WHERE user_id = auth.uid() AND role IN ('owner', 'manager')
  )
);
