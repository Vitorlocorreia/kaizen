'use server'

import { createClient } from '@/lib/supabase/server'
import { requirePermission, AppRole } from '@/lib/permissions'
import { z } from 'zod'
import { revalidatePath } from 'next/cache'

const inviteSchema = z.object({
  email: z.string().email("E-mail inválido"),
  role: z.enum(['owner', 'manager', 'receptionist', 'professional']),
})

export async function inviteMember(orgId: string, formData: FormData) {
  try {
    const { user, role: currentUserRole } = await requirePermission(orgId, 'team.invite')
    
    const parsed = inviteSchema.parse({
      email: formData.get('email'),
      role: formData.get('role'),
    })

    // Additional security check: A manager cannot invite an owner
    if (currentUserRole !== 'owner' && parsed.role === 'owner') {
      return { error: 'Apenas proprietários podem convidar outros proprietários.' }
    }

    const supabase = await createClient()

    // Create a dummy token for MVP (in production, use crypto.randomBytes)
    const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
    // 7 days expiration
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()

    const { error } = await supabase
      .from('organization_invitations')
      .insert({
        organization_id: orgId,
        email: parsed.email,
        role: parsed.role,
        invited_by: user.id,
        token_hash: token, // In real scenario, hash the token
        expires_at: expiresAt
      })

    if (error) {
      return { error: error.message }
    }

    revalidatePath('/team', 'page')
    return { success: true, token } // Return token to display in development
  } catch (error: any) {
    return { error: error.message }
  }
}

export async function createEmployee(orgId: string, formData: FormData) {
  try {
    await requirePermission(orgId, 'team.update')
    
    const name = formData.get('name') as string
    
    if (!name || name.trim().length < 2) {
      return { error: "Nome é obrigatório e deve ter pelo menos 2 caracteres" }
    }

    const supabase = await createClient()

    const { error } = await supabase
      .from('employee_profiles')
      .insert({
        organization_id: orgId,
        name,
        display_name: formData.get('display_name') || null,
        specialties: [],
      })

    if (error) {
      return { error: error.message }
    }

    revalidatePath('/team', 'page')
    return { success: true }
  } catch (error: any) {
    return { error: error.message }
  }
}
