-- =============================================================================
-- SPRINT 3: Customers / CRM & Scheduling Operations
-- =============================================================================

-- ─────────────────────────────────────────────────────────────────────────────
-- 0. Extensions
-- ─────────────────────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS pg_trgm;


-- ─────────────────────────────────────────────────────────────────────────────
-- 1. CUSTOMERS — soft-delete + search indexes
-- ─────────────────────────────────────────────────────────────────────────────
ALTER TABLE customers
  ADD COLUMN IF NOT EXISTS deleted_at  TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS deleted_by  UUID REFERENCES auth.users(id) ON DELETE SET NULL;

-- Prevent reassigning organization_id after creation
CREATE OR REPLACE FUNCTION protect_customer_organization_id()
  RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  IF NEW.organization_id <> OLD.organization_id THEN
    RAISE EXCEPTION 'organization_id is immutable on customers';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_customer_org ON customers;
CREATE TRIGGER trg_protect_customer_org
  BEFORE UPDATE ON customers
  FOR EACH ROW EXECUTE FUNCTION protect_customer_organization_id();

-- Partial unique: same normalized_phone per org only for active (non-deleted) customers
DROP INDEX IF EXISTS uniq_customers_org_phone;
CREATE UNIQUE INDEX uniq_customers_org_active_phone
  ON customers(organization_id, normalized_phone)
  WHERE normalized_phone IS NOT NULL AND deleted_at IS NULL;

-- Trigram index for name search
CREATE INDEX IF NOT EXISTS idx_customers_name_trgm
  ON customers USING GIN (name gin_trgm_ops);

-- B-tree for phone lookup
CREATE INDEX IF NOT EXISTS idx_customers_normalized_phone
  ON customers(organization_id, normalized_phone);


-- ─────────────────────────────────────────────────────────────────────────────
-- 2. CUSTOMERS RLS
-- Role-based: owner/manager/receptionist = full list
-- employee = only via own appointments (enforced in Server Actions + policy)
-- ─────────────────────────────────────────────────────────────────────────────
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

-- Helper: current user role in an organization
CREATE OR REPLACE FUNCTION user_role_in_org(org_id UUID)
  RETURNS TEXT LANGUAGE sql SECURITY DEFINER STABLE SET search_path = ''
AS $$
  SELECT role::TEXT FROM public.organization_members
  WHERE organization_id = org_id AND user_id = auth.uid()
  LIMIT 1;
$$;

-- SELECT: staff can list; employees can only read customers linked to their appointments
DROP POLICY IF EXISTS "customers_select" ON customers;
CREATE POLICY "customers_select" ON customers FOR SELECT
  USING (
    -- Staff roles: owner / manager / receptionist
    user_role_in_org(organization_id) IN ('owner', 'manager', 'receptionist')
    OR
    -- Employees: only customers who appear in their own appointments
    (
      user_role_in_org(organization_id) = 'professional'
      AND id IN (
        SELECT a.customer_id
        FROM public.appointments a
        JOIN public.employee_profiles ep ON ep.id = a.employee_id
        WHERE ep.user_id = auth.uid()
          AND a.customer_id IS NOT NULL
      )
    )
  );

-- INSERT: receptionist and above
DROP POLICY IF EXISTS "customers_insert" ON customers;
CREATE POLICY "customers_insert" ON customers FOR INSERT
  WITH CHECK (
    user_role_in_org(organization_id) IN ('owner', 'manager', 'receptionist')
  );

-- UPDATE: receptionist and above; cannot reassign org (trigger handles that too)
DROP POLICY IF EXISTS "customers_update" ON customers;
CREATE POLICY "customers_update" ON customers FOR UPDATE
  USING (
    user_role_in_org(organization_id) IN ('owner', 'manager', 'receptionist')
    AND deleted_at IS NULL
  )
  WITH CHECK (
    user_role_in_org(organization_id) IN ('owner', 'manager', 'receptionist')
  );

-- No DELETE policy: soft-delete only (archived via UPDATE)


-- ─────────────────────────────────────────────────────────────────────────────
-- 3. CUSTOMER NOTES
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS customer_notes (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  customer_id     UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  content         TEXT NOT NULL CHECK (char_length(content) > 0),
  created_by      UUID NOT NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customer_notes_customer
  ON customer_notes(customer_id);

CREATE INDEX IF NOT EXISTS idx_customer_notes_org
  ON customer_notes(organization_id);

-- Immutability: cannot change org_id or customer_id
CREATE OR REPLACE FUNCTION protect_customer_notes_immutable()
  RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  IF NEW.organization_id <> OLD.organization_id THEN
    RAISE EXCEPTION 'organization_id is immutable on customer_notes';
  END IF;
  IF NEW.customer_id <> OLD.customer_id THEN
    RAISE EXCEPTION 'customer_id is immutable on customer_notes';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_customer_notes ON customer_notes;
CREATE TRIGGER trg_protect_customer_notes
  BEFORE UPDATE ON customer_notes
  FOR EACH ROW EXECUTE FUNCTION protect_customer_notes_immutable();

ALTER TABLE customer_notes ENABLE ROW LEVEL SECURITY;

-- Staff can read notes of their org
DROP POLICY IF EXISTS "customer_notes_select" ON customer_notes;
CREATE POLICY "customer_notes_select" ON customer_notes FOR SELECT
  USING (
    user_role_in_org(organization_id) IN ('owner', 'manager', 'receptionist')
  );

-- Receptionist+ can add notes
DROP POLICY IF EXISTS "customer_notes_insert" ON customer_notes;
CREATE POLICY "customer_notes_insert" ON customer_notes FOR INSERT
  WITH CHECK (
    user_role_in_org(organization_id) IN ('owner', 'manager', 'receptionist')
    AND created_by = auth.uid()
  );

-- Authors can edit their own notes
DROP POLICY IF EXISTS "customer_notes_update" ON customer_notes;
CREATE POLICY "customer_notes_update" ON customer_notes FOR UPDATE
  USING (created_by = auth.uid() AND user_role_in_org(organization_id) IN ('owner', 'manager', 'receptionist'))
  WITH CHECK (created_by = auth.uid());

-- Authors or managers+ can delete
DROP POLICY IF EXISTS "customer_notes_delete" ON customer_notes;
CREATE POLICY "customer_notes_delete" ON customer_notes FOR DELETE
  USING (
    created_by = auth.uid()
    OR user_role_in_org(organization_id) IN ('owner', 'manager')
  );


-- ─────────────────────────────────────────────────────────────────────────────
-- 4. BRANCH SETTINGS (slot_interval)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS branch_settings (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id      UUID NOT NULL UNIQUE REFERENCES branches(id) ON DELETE CASCADE,
  -- multiples of 5 between 5 and 60 minutes
  slot_interval  INT NOT NULL DEFAULT 30 CHECK (
                   slot_interval >= 5
                   AND slot_interval <= 60
                   AND slot_interval % 5 = 0
                 ),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Immutable branch_id
CREATE OR REPLACE FUNCTION protect_branch_settings_immutable()
  RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  IF NEW.branch_id <> OLD.branch_id THEN
    RAISE EXCEPTION 'branch_id is immutable on branch_settings';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_branch_settings ON branch_settings;
CREATE TRIGGER trg_protect_branch_settings
  BEFORE UPDATE ON branch_settings
  FOR EACH ROW EXECUTE FUNCTION protect_branch_settings_immutable();

ALTER TABLE branch_settings ENABLE ROW LEVEL SECURITY;

-- SELECT: org members
DROP POLICY IF EXISTS "branch_settings_select" ON branch_settings;
CREATE POLICY "branch_settings_select" ON branch_settings FOR SELECT
  USING (
    branch_id IN (
      SELECT b.id FROM public.branches b
      JOIN public.organization_members om ON om.organization_id = b.organization_id
      WHERE om.user_id = auth.uid()
    )
  );

-- INSERT: manager+ only
DROP POLICY IF EXISTS "branch_settings_insert" ON branch_settings;
CREATE POLICY "branch_settings_insert" ON branch_settings FOR INSERT
  WITH CHECK (
    branch_id IN (
      SELECT b.id FROM public.branches b
      JOIN public.organization_members om ON om.organization_id = b.organization_id
      WHERE om.user_id = auth.uid()
        AND om.role::TEXT IN ('owner', 'manager')
    )
  );

-- UPDATE: manager+ only; USING + WITH CHECK
DROP POLICY IF EXISTS "branch_settings_update" ON branch_settings;
CREATE POLICY "branch_settings_update" ON branch_settings FOR UPDATE
  USING (
    branch_id IN (
      SELECT b.id FROM public.branches b
      JOIN public.organization_members om ON om.organization_id = b.organization_id
      WHERE om.user_id = auth.uid()
        AND om.role::TEXT IN ('owner', 'manager')
    )
  )
  WITH CHECK (
    branch_id IN (
      SELECT b.id FROM public.branches b
      JOIN public.organization_members om ON om.organization_id = b.organization_id
      WHERE om.user_id = auth.uid()
        AND om.role::TEXT IN ('owner', 'manager')
    )
  );

-- No DELETE policy intentionally


-- ─────────────────────────────────────────────────────────────────────────────
-- 5. EMPLOYEE TIME OFFS — add created_by + type
-- ─────────────────────────────────────────────────────────────────────────────
ALTER TABLE employee_time_offs
  ADD COLUMN IF NOT EXISTS created_by     UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS time_off_type  TEXT NOT NULL DEFAULT 'block'
                             CHECK (time_off_type IN ('day_off', 'vacation', 'block')),
  ADD COLUMN IF NOT EXISTS reason         TEXT;

-- Backfill created_by for existing rows (use the employee's user_id where possible)
UPDATE employee_time_offs eto
SET created_by = ep.user_id
FROM public.employee_profiles ep
WHERE eto.employee_id = ep.id
  AND eto.created_by IS NULL;

-- Immutable employee_id
CREATE OR REPLACE FUNCTION protect_time_off_employee_id()
  RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  IF NEW.employee_id <> OLD.employee_id THEN
    RAISE EXCEPTION 'employee_id is immutable on employee_time_offs';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_time_off_employee ON employee_time_offs;
CREATE TRIGGER trg_protect_time_off_employee
  BEFORE UPDATE ON employee_time_offs
  FOR EACH ROW EXECUTE FUNCTION protect_time_off_employee_id();

ALTER TABLE employee_time_offs ENABLE ROW LEVEL SECURITY;

-- Helper: is user the employee profile owner?
CREATE OR REPLACE FUNCTION is_employee_self(emp_id UUID)
  RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.employee_profiles
    WHERE id = emp_id AND user_id = auth.uid()
  );
$$;

-- Helper: is employee in user's org with required role?
CREATE OR REPLACE FUNCTION employee_in_user_org_with_role(emp_id UUID, allowed_roles TEXT[])
  RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.employee_profiles ep
    JOIN public.organization_members om ON om.organization_id = ep.organization_id
    WHERE ep.id = emp_id
      AND om.user_id = auth.uid()
      AND om.role::TEXT = ANY(allowed_roles)
  );
$$;

-- SELECT: org members (needed for availability calc)
DROP POLICY IF EXISTS "time_offs_select" ON employee_time_offs;
CREATE POLICY "time_offs_select" ON employee_time_offs FOR SELECT
  USING (
    employee_in_user_org_with_role(employee_id, ARRAY['owner','manager','receptionist'])
    OR is_employee_self(employee_id)
  );

-- INSERT: manager+ or the employee themselves
DROP POLICY IF EXISTS "time_offs_insert" ON employee_time_offs;
CREATE POLICY "time_offs_insert" ON employee_time_offs FOR INSERT
  WITH CHECK (
    employee_in_user_org_with_role(employee_id, ARRAY['owner','manager'])
    OR is_employee_self(employee_id)
  );

-- UPDATE: manager+ only (employees cannot modify, only delete their own)
DROP POLICY IF EXISTS "time_offs_update" ON employee_time_offs;
CREATE POLICY "time_offs_update" ON employee_time_offs FOR UPDATE
  USING (employee_in_user_org_with_role(employee_id, ARRAY['owner','manager']))
  WITH CHECK (employee_in_user_org_with_role(employee_id, ARRAY['owner','manager']));

-- DELETE: manager+ can delete any; employee can ONLY delete their own created ones
DROP POLICY IF EXISTS "time_offs_delete" ON employee_time_offs;
CREATE POLICY "time_offs_delete" ON employee_time_offs FOR DELETE
  USING (
    employee_in_user_org_with_role(employee_id, ARRAY['owner','manager'])
    OR (
      is_employee_self(employee_id)
      AND created_by = auth.uid()
    )
  );


