import { describe, it, expect, beforeAll } from 'vitest'
import { getClientAs } from './utils/auth-helpers'
import { SupabaseClient } from '@supabase/supabase-js'

describe('Storage & Cross-Tenant Isolation', () => {
  let orgA_Manager: SupabaseClient
  let orgB_Manager: SupabaseClient
  let orgAId: string
  let orgBId: string

  beforeAll(async () => {
    orgA_Manager = await getClientAs('manager-a@test.local')
    orgB_Manager = await getClientAs('owner-b@test.local') // Owner is also a manager
    
    // Get org A id
    const { data: orgA } = await orgA_Manager.from('organizations').select('id').eq('slug', 'org-a').single()
    orgAId = orgA!.id

    const { data: orgB } = await orgB_Manager.from('organizations').select('id').eq('slug', 'org-b').single()
    orgBId = orgB!.id

    // Setup: Upload a file to org B
    await orgB_Manager.storage.from('organizations').upload(`${orgBId}/test-b.txt`, 'secret data b', { upsert: true })
  })

  it('Cannot list files in another org bucket folder', async () => {
    const { data, error } = await orgA_Manager.storage.from('organizations').list(orgBId)
    // Supabase storage RLS usually returns empty list if denied
    expect(data).toHaveLength(0)
  })

  it('Cannot download file from another org', async () => {
    const { data, error } = await orgA_Manager.storage.from('organizations').download(`${orgBId}/test-b.txt`)
    expect(error).not.toBeNull() // Should be Unauthorized / not found
  })

  it('Cannot upload/overwrite file in another org', async () => {
    const { data, error } = await orgA_Manager.storage.from('organizations').upload(`${orgBId}/test-a-hacked.txt`, 'hacked')
    expect(error).not.toBeNull() // Should be denied by RLS policy
  })
})
