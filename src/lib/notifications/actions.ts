'use server'

import { createClient } from '@/lib/supabase/server'
import { requirePermission, getCurrentOrgId } from '@/lib/permissions'
import { revalidatePath } from 'next/cache'

export async function getNotificationSettings() {
  const supabase = await createClient()
  const { data: user } = await supabase.auth.getUser()
  if (!user.user) throw new Error('Unauthorized')

  const orgId = await getCurrentOrgId()
  if (!orgId) throw new Error('No organization context')

  // We enforce that only authorized roles can view/edit settings
  await requirePermission(orgId, 'organization.manage')

  const { data, error } = await supabase
    .from('notification_settings')
    .select('*')
    .eq('organization_id', orgId)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      return null
    }
    throw new Error('Failed to load notification settings')
  }

  return data
}

export async function updateNotificationSettings(settings: {
  booking_confirmation_enabled?: boolean
  appointment_reminder_enabled?: boolean
  appointment_reminder_hours?: number
  cancellation_notification_enabled?: boolean
  reschedule_notification_enabled?: boolean
  reactivation_enabled?: boolean
}) {
  const supabase = await createClient()

  const orgId = await getCurrentOrgId()
  if (!orgId) throw new Error('No organization context')

  await requirePermission(orgId, 'organization.manage')

  const { error } = await supabase
    .from('notification_settings')
    .update(settings)
    .eq('organization_id', orgId)

  if (error) throw new Error('Failed to update settings')

  revalidatePath('/settings/notifications')
}

export async function getNotificationTemplates() {
  const supabase = await createClient()

  const orgId = await getCurrentOrgId()
  if (!orgId) throw new Error('No organization context')

  await requirePermission(orgId, 'organization.manage')

  const { data, error } = await supabase
    .from('notification_templates')
    .select('*')
    .eq('organization_id', orgId)
    .order('event_type')

  if (error) throw new Error('Failed to load templates')
  return data
}

export async function saveNotificationTemplate(
  eventType: string,
  content: string,
  name: string
) {
  const supabase = await createClient()

  const orgId = await getCurrentOrgId()
  if (!orgId) throw new Error('No organization context')

  await requirePermission(orgId, 'organization.manage')

  // Allowlist validation
  const allowedPlaceholders = [
    'customer_name',
    'branch_name',
    'service_name',
    'professional_name',
    'appointment_date',
    'appointment_time',
    'manage_booking_url'
  ]

  const matches = content.match(/\{\{([^}]+)\}\}/g) || []
  for (const match of matches) {
    const key = match.replace(/\{\{|\}\}/g, '').trim()
    if (!allowedPlaceholders.includes(key)) {
      return { error: `Placeholder inválido detectado: ${key}` }
    }
  }

  // Upsert template
  const { error } = await supabase
    .from('notification_templates')
    .upsert(
      {
        organization_id: orgId,
        event_type: eventType,
        channel: 'whatsapp',
        name,
        content,
        is_active: true
      },
      { onConflict: 'organization_id, event_type, channel' }
    )

  if (error) return { error: 'Failed to save template' }

  revalidatePath('/settings/notifications')
  return { success: true }
}

export async function getNotificationHistory(params: {
  page?: number
  limit?: number
  status?: string
}) {
  const supabase = await createClient()

  const orgId = await getCurrentOrgId()
  if (!orgId) throw new Error('No organization context')

  await requirePermission(orgId, 'organization.manage') // Or another permission for viewing history

  const page = params.page || 1
  const limit = params.limit || 50
  const offset = (page - 1) * limit

  let query = supabase
    .from('notification_jobs')
    .select(`
      id,
      event_type,
      recipient,
      status,
      created_at,
      processed_at,
      attempt_count,
      customers ( name ),
      notification_delivery_attempts ( status, error_message )
    `, { count: 'exact' })
    .eq('organization_id', orgId)

  if (params.status) {
    query = query.eq('status', params.status)
  }

  query = query.order('created_at', { ascending: false })
               .range(offset, offset + limit - 1)

  const { data, error, count } = await query

  if (error) throw new Error('Failed to load history')

  return { data, count }
}
