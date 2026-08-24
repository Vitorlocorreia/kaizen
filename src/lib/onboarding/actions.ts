'use server'

import { createClient } from '@/lib/supabase/server'
import { requirePermission } from '@/lib/permissions'

export async function getOrganizationReadiness(orgId: string) {
  const supabase = await createClient()
  
  // Verify access (just standard RLS is usually fine, but let's be explicit if needed)
  // Actually, standard RPC will enforce RLS or Security Definer checks.
  
  const { data, error } = await supabase
    .rpc('get_organization_readiness', { p_org_id: orgId })

  if (error) {
    console.error('Error getting readiness:', error)
    throw new Error('Failed to load readiness checklist')
  }

  return data
}

export async function activateOrganization(orgId: string) {
  await requirePermission(orgId, 'organization.manage') // Manager can also do it based on requirements, but let's say owner/manager
  
  const supabase = await createClient()

  const { data, error } = await supabase
    .rpc('activate_organization', { p_org_id: orgId })

  if (error) {
    console.error('Error activating org:', error)
    throw new Error(error.message || 'Failed to activate organization')
  }

  return data
}
