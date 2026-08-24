import { createClient } from '@/lib/supabase/server'
import { SetupChecklist } from '@/components/setup-checklist'
import { getOrganizationReadiness } from '@/lib/onboarding/actions'
import { ExecutiveDashboardView } from '@/components/dashboard/ExecutiveDashboardView'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Dashboard — Kaizen',
  description: 'Visão geral executiva e operacional da unidade.',
}

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: membership } = await supabase
    .from('organization_members')
    .select('organization_id')
    .limit(1)
    .single()

  const orgId = membership?.organization_id

  if (!orgId) {
    return (
      <ExecutiveDashboardView />
    )
  }

  const { data: org } = await supabase
    .from('organizations')
    .select('status')
    .eq('id', orgId)
    .single()

  let readiness = null
  if (org?.status === 'setup') {
    readiness = await getOrganizationReadiness(orgId)
  }

  return (
    <div className="flex flex-col gap-6">
      {org?.status === 'setup' && readiness && (
        <SetupChecklist readiness={readiness} orgId={orgId} />
      )}
      <ExecutiveDashboardView
        initialReadiness={readiness}
        orgStatus={org?.status}
        orgId={orgId}
      />
    </div>
  )
}
