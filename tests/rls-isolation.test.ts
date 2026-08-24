import { describe, it, expect, beforeAll } from 'vitest'
import { getClientAs } from './utils/auth-helpers'
import { SupabaseClient } from '@supabase/supabase-js'

describe('RLS & Cross-Tenant Isolation', () => {
  let orgA_Manager: SupabaseClient
  let orgB_Owner: SupabaseClient
  let orgBId: string

  beforeAll(async () => {
    orgA_Manager = await getClientAs('manager-a@test.local')
    orgB_Owner = await getClientAs('owner-b@test.local')
    
    // Get org B id
    const { data: orgB } = await orgB_Owner.from('organizations').select('id').eq('slug', 'org-b').single()
    orgBId = orgB!.id
  })

  it('Cross-tenant SELECT denied', async () => {
    // manager A tries to read branches of org B
    const { data, error } = await orgA_Manager.from('branches').select('*').eq('organization_id', orgBId)
    expect(error).toBeNull() // RLS returns empty array instead of error for select
    expect(data).toHaveLength(0) // Must be hidden!
  })

  it('Cross-tenant INSERT denied', async () => {
    // manager A tries to insert a branch into org B
    const { error } = await orgA_Manager.from('branches').insert({
      organization_id: orgBId,
      name: 'Hacked Branch',
      slug: 'hacked-branch'
    })
    
    // RLS violations on insert return PGRST116 or 403 or silently fail depending on rules
    // But since we use check policies, it should error
    expect(error).not.toBeNull()
    expect(error?.code).toBe('42501') // new row violates row-level security policy
  })

  it('Cross-tenant UPDATE denied', async () => {
    // manager A tries to update branch of org B
    const { data: bBranches } = await orgB_Owner.from('branches').select('id')
    const bBranchId = bBranches![0].id

    const { error, data } = await orgA_Manager.from('branches')
      .update({ name: 'Hacked' })
      .eq('id', bBranchId)
      .select()
    
    // Update over RLS that isn't matched just returns empty, so no rows affected
    expect(data).toHaveLength(0)
  })

  it('Cross-tenant DELETE denied', async () => {
    const { data: bBranches } = await orgB_Owner.from('branches').select('id')
    const bBranchId = bBranches![0].id

    const { error, data } = await orgA_Manager.from('branches')
      .delete()
      .eq('id', bBranchId)
      .select()
    
    expect(data).toHaveLength(0) // No rows deleted
  })
})
