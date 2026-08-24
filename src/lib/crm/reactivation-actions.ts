'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { requirePermission, getCurrentOrgId } from '@/lib/permissions'

export async function logReactivationAttempt(customerId: string) {
  const orgId = await getCurrentOrgId()
  try {
    await requirePermission(orgId, 'customers.manage')
  } catch (e: any) {
    return { error: e.message }
  }

  const supabase = await createClient()

  const { data: user } = await supabase.auth.getUser()
  if (!user.user) return { error: 'Not authenticated' }

  // Check cooldown (7 days)
  const { data: customer } = await supabase
    .from('customers')
    .select('last_reactivation_at')
    .eq('id', customerId)
    .single()

  if (customer?.last_reactivation_at) {
    const lastReactivation = new Date(customer.last_reactivation_at)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    if (lastReactivation > sevenDaysAgo) {
      return { error: 'O cliente já foi contatado nos últimos 7 dias. Aguarde o período de resfriamento.' }
    }
  }

  // Log note as CRM system event
  const { error: noteError } = await supabase.from('customer_notes').insert({
    organization_id: orgId,
    customer_id: customerId,
    content: 'Reativação via WhatsApp iniciada',
    created_by: user.user.id,
  })

  if (noteError) return { error: noteError.message }

  // Update last_reactivation_at
  const { error: updateError } = await supabase
    .from('customers')
    .update({ last_reactivation_at: new Date().toISOString() })
    .eq('id', customerId)

  if (updateError) return { error: updateError.message }

  revalidatePath(`/customers/${customerId}`)
  return { success: true }
}

export async function getPublicBookingLink() {
  const orgId = await getCurrentOrgId()
  const supabase = await createClient()
  const { data: org } = await supabase
    .from('organizations')
    .select('slug')
    .eq('id', orgId)
    .single()

  if (!org) return null
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  return `${base}/${org.slug}`
}
