'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { requirePermission, getCurrentOrgId } from '@/lib/permissions'
import { z } from 'zod'

const CustomerSchema = z.object({
  name: z.string().min(2, "O nome deve ter pelo menos 2 caracteres"),
  phone: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
})

function normalizePhone(phone?: string | null) {
  if (!phone) return null
  const cleaned = phone.replace(/\D/g, '')
  return cleaned.length > 0 ? cleaned : null
}

export async function listCustomers(query?: string, segment?: string) {
  const orgId = await getCurrentOrgId()
  try {
    await requirePermission(orgId, 'customers.view')
  } catch (e: any) {
    if (e.message.includes('Missing permission')) {
      await requirePermission(orgId, 'customers.view.own')
    } else {
      return { error: e.message }
    }
  }

  const supabase = await createClient()

  let request = supabase
    .from('customers')
    .select('id, name, phone, created_at, updated_at, total_visits, total_revenue, last_visit_date, last_reactivation_at')
    .eq('organization_id', orgId)
    .is('deleted_at', null)
    .order('name', { ascending: true })
    .limit(50)

  if (query) {
    const normalized = normalizePhone(query)
    if (normalized) {
      request = request.or(`name.ilike.%${query}%,normalized_phone.ilike.%${normalized}%`)
    } else {
      request = request.ilike('name', `%${query}%`)
    }
  }

  if (segment) {
    const now = new Date()
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString()

    if (segment === 'new') {
      request = request.eq('total_visits', 0)
    } else if (segment === 'active') {
      request = request.gte('last_visit_date', thirtyDaysAgo)
    } else if (segment === 'at_risk') {
      request = request.lt('last_visit_date', thirtyDaysAgo).gte('last_visit_date', sixtyDaysAgo)
    } else if (segment === 'inactive') {
      request = request.lt('last_visit_date', sixtyDaysAgo)
    } else if (segment === 'vip') {
      request = request.gte('total_visits', 10)
    }
  }

  const { data, error } = await request

  if (error) return { error: error.message }
  return { data }
}

export async function getCustomer(customerId: string) {
  const orgId = await getCurrentOrgId()
  try {
    await requirePermission(orgId, 'customers.view')
  } catch (e: any) {
    if (e.message.includes('Missing permission')) {
      await requirePermission(orgId, 'customers.view.own')
    } else {
      return { error: e.message }
    }
  }

  const supabase = await createClient()

  const { data: customer, error } = await supabase
    .from('customers')
    .select(`
      id, name, phone, created_at, updated_at,
      total_visits, total_revenue, last_visit_date, last_reactivation_at,
      appointments(id, scheduled_at, status, services(name), employee_profiles(name))
    `)
    .eq('id', customerId)
    .eq('organization_id', orgId)
    .is('deleted_at', null)
    .single()

  if (error) return { error: error.message }
  return { data: customer }
}

export async function createCustomer(payload: { name: string, phone?: string, notes?: string }) {
  const orgId = await getCurrentOrgId()
  try {
    await requirePermission(orgId, 'customers.manage')
  } catch (e: any) {
    return { error: e.message }
  }

  const supabase = await createClient()
  const rawData = {
    name: payload.name,
    phone: payload.phone,
    notes: payload.notes,
  }

  const validated = CustomerSchema.safeParse(rawData)
  if (!validated.success) {
    return { error: 'Dados inválidos', details: validated.error.flatten().fieldErrors }
  }

  const normalized_phone = normalizePhone(validated.data.phone)

  if (normalized_phone) {
    const { data: existing } = await supabase
      .from('customers')
      .select('id, name')
      .eq('organization_id', orgId)
      .eq('normalized_phone', normalized_phone)
      .is('deleted_at', null)
      .maybeSingle()

    if (existing) {
      return { error: `Telefone já cadastrado para o cliente: ${existing.name}` }
    }
  }

  const { data, error } = await supabase.from('customers').insert({
    organization_id: orgId,
    name: validated.data.name,
    phone: validated.data.phone,
    normalized_phone,
    notes: validated.data.notes
  }).select().single()

  if (error) return { error: error.message }
  
  revalidatePath('/customers')
  return { data }
}

export async function updateCustomer(customerId: string, formData: FormData) {
  const orgId = await getCurrentOrgId()
  try {
    await requirePermission(orgId, 'customers.manage')
  } catch (e: any) {
    return { error: e.message }
  }

  const supabase = await createClient()
  const rawData = {
    name: formData.get('name'),
    phone: formData.get('phone'),
    notes: formData.get('notes'),
  }

  const validated = CustomerSchema.safeParse(rawData)
  if (!validated.success) {
    return { error: 'Dados inválidos', details: validated.error.flatten().fieldErrors }
  }

  const normalized_phone = normalizePhone(validated.data.phone)

  if (normalized_phone) {
    const { data: existing } = await supabase
      .from('customers')
      .select('id, name')
      .eq('organization_id', orgId)
      .eq('normalized_phone', normalized_phone)
      .is('deleted_at', null)
      .neq('id', customerId)
      .maybeSingle()

    if (existing) {
      return { error: `Telefone já cadastrado para o cliente: ${existing.name}` }
    }
  }

  const { data, error } = await supabase.from('customers').update({
    name: validated.data.name,
    phone: validated.data.phone,
    normalized_phone,
    notes: validated.data.notes,
    updated_at: new Date().toISOString()
  }).eq('id', customerId).eq('organization_id', orgId).select().single()

  if (error) return { error: error.message }
  
  revalidatePath('/customers')
  revalidatePath(`/customers/${customerId}`)
  return { data }
}

export async function archiveCustomer(customerId: string) {
  const orgId = await getCurrentOrgId()
  try {
    await requirePermission(orgId, 'customers.manage')
  } catch (e: any) {
    return { error: e.message }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { error } = await supabase.from('customers').update({
    deleted_at: new Date().toISOString(),
    deleted_by: user?.id,
    updated_at: new Date().toISOString()
  }).eq('id', customerId).eq('organization_id', orgId)

  if (error) return { error: error.message }
  
  revalidatePath('/customers')
  return { success: true }
}

export async function restoreCustomer(customerId: string) {
  const orgId = await getCurrentOrgId()
  try {
    await requirePermission(orgId, 'customers.manage')
  } catch (e: any) {
    return { error: e.message }
  }

  const supabase = await createClient()
  
  const { error } = await supabase.from('customers').update({
    deleted_at: null,
    deleted_by: null,
    updated_at: new Date().toISOString()
  }).eq('id', customerId).eq('organization_id', orgId)

  if (error) return { error: error.message }
  
  revalidatePath('/customers')
  return { success: true }
}

export interface CustomerBaseMetrics {
  totalCustomers: number
  activeCustomers: number
  atRiskCustomers: number
  vipCustomers: number
  newCustomers: number
  inactiveCustomers: number
  averageTicketCents: number
  totalRevenueCents: number
}

export async function getCustomerBaseMetrics(): Promise<{ data?: CustomerBaseMetrics; error?: string }> {
  try {
    const orgId = await getCurrentOrgId()
    try {
      await requirePermission(orgId, 'customers.view')
    } catch (e: any) {
      if (e.message.includes('Missing permission')) {
        await requirePermission(orgId, 'customers.view.own')
      } else {
        return { error: e.message }
      }
    }

    const supabase = await createClient()
    const now = new Date()
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString()

    const { data: customers, error } = await supabase
      .from('customers')
      .select('id, total_visits, total_revenue, last_visit_date')
      .eq('organization_id', orgId)
      .is('deleted_at', null)

    if (error) return { error: error.message }

    const list = customers || []
    const totalCustomers = list.length
    let activeCustomers = 0
    let atRiskCustomers = 0
    let vipCustomers = 0
    let newCustomers = 0
    let inactiveCustomers = 0
    let totalRevenue = 0
    let totalVisits = 0

    for (const c of list) {
      const visits = c.total_visits || 0
      const rev = c.total_revenue || 0
      totalRevenue += rev
      totalVisits += visits

      if (visits === 0) {
        newCustomers += 1
      } else if (c.last_visit_date) {
        if (c.last_visit_date >= thirtyDaysAgo) {
          activeCustomers += 1
        } else if (c.last_visit_date >= sixtyDaysAgo) {
          atRiskCustomers += 1
        } else {
          inactiveCustomers += 1
        }
      } else {
        newCustomers += 1
      }

      if (visits >= 10) {
        vipCustomers += 1
      }
    }

    const averageTicketCents = totalVisits > 0 ? Math.round(totalRevenue / totalVisits) : 0

    return {
      data: {
        totalCustomers,
        activeCustomers,
        atRiskCustomers,
        vipCustomers,
        newCustomers,
        inactiveCustomers,
        averageTicketCents,
        totalRevenueCents: totalRevenue,
      },
    }
  } catch (err: any) {
    return { error: err.message || 'Erro ao carregar métricas da base de clientes.' }
  }
}
