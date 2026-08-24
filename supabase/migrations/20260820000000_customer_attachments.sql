-- =============================================================================
-- SPRINT 10.4E: Customer Attachments & Style Photo Gallery
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.customer_attachments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  customer_id     UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  file_url        TEXT NOT NULL,
  file_name       TEXT,
  file_size_bytes INTEGER,
  category        TEXT NOT NULL DEFAULT 'cut_reference' CHECK (category IN ('cut_reference', 'beard_reference', 'before_after', 'general')),
  caption         TEXT,
  created_by      UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices de performance
CREATE INDEX IF NOT EXISTS idx_customer_attachments_customer
  ON public.customer_attachments(customer_id);

CREATE INDEX IF NOT EXISTS idx_customer_attachments_org
  ON public.customer_attachments(organization_id);

-- RLS
ALTER TABLE public.customer_attachments ENABLE ROW LEVEL SECURITY;

-- SELECT: membros da organização
DROP POLICY IF EXISTS "customer_attachments_select" ON public.customer_attachments;
CREATE POLICY "customer_attachments_select" ON public.customer_attachments FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM public.organization_members
      WHERE user_id = auth.uid()
    )
  );

-- INSERT: membros da organização
DROP POLICY IF EXISTS "customer_attachments_insert" ON public.customer_attachments;
CREATE POLICY "customer_attachments_insert" ON public.customer_attachments FOR INSERT
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM public.organization_members
      WHERE user_id = auth.uid()
    )
  );

-- DELETE: membros da organização
DROP POLICY IF EXISTS "customer_attachments_delete" ON public.customer_attachments;
CREATE POLICY "customer_attachments_delete" ON public.customer_attachments FOR DELETE
  USING (
    organization_id IN (
      SELECT organization_id FROM public.organization_members
      WHERE user_id = auth.uid()
    )
  );
