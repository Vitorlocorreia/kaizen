'use server'

import { createClient } from '@/lib/supabase/server'
import { requirePermission } from '@/lib/permissions'
import crypto from 'crypto'
import { z } from 'zod'

const createInviteSchema = z.object({
  organizationId: z.string().uuid(),
  email: z.string().email(),
  role: z.enum(['owner', 'manager', 'receptionist', 'professional'])
})

export async function createInvite(input: z.infer<typeof createInviteSchema>) {
  const { organizationId, email, role } = createInviteSchema.parse(input)
  
  // require permission (only owners/managers can invite)
  await requirePermission(organizationId, 'team.invite')

  // Generate a random token
  const token = crypto.randomBytes(32).toString('hex')
  // Generate SHA-256 hash
  const hash = crypto.createHash('sha256').update(token).digest('hex')

  const supabase = await createClient()
  
  const { data, error } = await supabase.rpc('create_invite', {
    p_org_id: organizationId,
    p_email: email,
    p_role: role,
    p_token_hash: hash
  })

  if (error) {
    console.error('Error creating invite:', error)
    throw new Error('Failed to create invite')
  }

  // Return the cleartext token ONLY to the creator (so they can send the link)
  // We NEVER store the cleartext token.
  return { token }
}

export async function redeemInvite(token: string) {
  if (!token || typeof token !== 'string') {
    throw new Error('Invalid token')
  }

  const hash = crypto.createHash('sha256').update(token).digest('hex')
  const supabase = await createClient()

  // Verify auth session
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('You must be logged in to redeem an invite')
  }

  const { data, error } = await supabase.rpc('redeem_invite', {
    p_token_hash: hash
  })

  if (error) {
    console.error('Error redeeming invite:', error)
    throw new Error(error.message || 'Failed to redeem invite')
  }

  return true
}
