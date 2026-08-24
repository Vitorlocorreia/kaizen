import { describe, it, expect, beforeAll } from 'vitest'
import { getClientAs } from './utils/auth-helpers'
import { SupabaseClient } from '@supabase/supabase-js'

describe('Permissions Matrix & requirePermission', () => {
  let ownerClient: SupabaseClient
  let receptionistClient: SupabaseClient
  let orgId: string

  beforeAll(async () => {
    ownerClient = await getClientAs('owner-a@test.local')
    receptionistClient = await getClientAs('receptionist-a@test.local')
    
    const { data: org } = await ownerClient.from('organizations').select('id').eq('slug', 'org-a').single()
    orgId = org!.id
  })

  it('Owner can update organization settings', async () => {
    const { error } = await ownerClient.from('organizations').update({ name: 'Org A Edited' }).eq('id', orgId)
    expect(error).toBeNull()
  })

  it('Receptionist CANNOT update organization settings', async () => {
    const { error, data } = await receptionistClient.from('organizations').update({ name: 'Hacked Name' }).eq('id', orgId).select()
    // Returns 0 rows affected because of RLS (check policy) or USING policy denies visibility of update
    expect(data).toHaveLength(0)
  })

  it('Employee cross-tenant relationship denied (Constraint Check)', async () => {
    // Attempting to assign an employee profile from org A to a branch in org B
    // We need branch B id
    const ownerBClient = await getClientAs('owner-b@test.local')
    const { data: branchB } = await ownerBClient.from('branches').select('id').limit(1).single()

    // Get employee profile A
    const { data: empA } = await ownerClient.from('employee_profiles').select('id').eq('organization_id', orgId).limit(1).single()

    // Owner A tries to assign Employee A to Branch B
    // Owner A shouldn't even be able to see branch B, so RLS on employee_branches might fail
    // But let's say they bypass RLS or trigger runs
    const { error, data, status } = await ownerClient.from('employee_branches').insert({
      employee_profile_id: empA!.id,
      branch_id: branchB!.id,
      is_primary: true
    }).select()

    console.log('CROSS TENANT INSERT RESULT:', { error, data, status, branchB, empA })
    expect(error).not.toBeNull()
    // It should fail due to foreign key or cross-tenant trigger
  })
})
