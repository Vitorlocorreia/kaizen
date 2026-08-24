'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { randomUUID, createHash } from 'crypto'
import { calculateAvailableTimeSlots } from '@/lib/scheduling/engine'
import { addMinutes } from 'date-fns'

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

function normalizePhone(phone: string) {
  return phone.replace(/\D/g, '')
}

export async function resolvePublicOrg(slug: string) {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('organizations')
    .select(`
      id, name, timezone, status, public_booking_enabled,
      tenant_branding ( logo_url, hero_url, primary_color, secondary_color, theme_preset )
    `)
    .eq('slug', slug)
    .single()

  if (error || !data) {
    throw new Error('Organization not found')
  }

  // Public Booking rules from Sprint 9
  if (data.status !== 'active' || !data.public_booking_enabled) {
    throw new Error('Public booking is currently disabled for this organization.')
  }

  return {
    ...data,
    branding: Array.isArray(data.tenant_branding) ? data.tenant_branding[0] : data.tenant_branding
  }
}


export async function listPublicBranches(orgId: string) {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('branches')
    .select('id, name, slug, address, city, state, timezone')
    .eq('organization_id', orgId)
    .eq('active', true)
    .order('name')

  if (error) throw new Error('Failed to load branches')
  return data
}

export async function listPublicServices(orgId: string, branchId: string) {
  const supabase = createAdminClient()
  const { data: branch, error: branchErr } = await supabase
    .from('branches')
    .select('id')
    .eq('id', branchId)
    .eq('organization_id', orgId)
    .single()
  
  if (branchErr || !branch) throw new Error('Invalid branch context')

  const { data, error } = await supabase
    .from('services')
    .select(`
      id, name, description, duration_minutes, price,
      service_branches!inner(branch_id, active, price_override)
    `)
    .eq('organization_id', orgId)
    .eq('active', true)
    .eq('booking_enabled', true)
    .eq('service_branches.branch_id', branchId)
    .eq('service_branches.active', true)
    .order('name')

  if (error) throw new Error('Failed to load services')
  
  return data.map(s => ({
    id: s.id,
    name: s.name,
    description: s.description,
    duration_minutes: s.duration_minutes,
    price: s.service_branches[0]?.price_override ?? s.price
  }))
}

export async function listPublicProfessionals(orgId: string, branchId: string, serviceId: string) {
  const supabase = createAdminClient()
  
  const { data, error } = await supabase
    .from('employee_profiles')
    .select(`
      id, name, display_name, profile_photo_url, bio,
      employee_branches!inner(branch_id),
      employee_services!inner(service_id)
    `)
    .eq('organization_id', orgId)
    .eq('status', 'active')
    .eq('booking_enabled', true)
    .eq('employee_branches.branch_id', branchId)
    .eq('employee_services.service_id', serviceId)
    .order('name')

  if (error) throw new Error('Failed to load professionals')

  return data.map(p => ({
    id: p.id,
    name: p.display_name || p.name,
    profile_photo_url: p.profile_photo_url,
    bio: p.bio
  }))
}

export async function getPublicTimeSlots(orgId: string, branchId: string, serviceId: string, employeeId: string, dateStr: string) {
  const supabase = createAdminClient()
  
  const { data: context, error: contextErr } = await supabase
    .from('employee_profiles')
    .select(`
      id,
      employee_branches!inner(branch_id),
      employee_services!inner(service_id)
    `)
    .eq('id', employeeId)
    .eq('organization_id', orgId)
    .eq('employee_branches.branch_id', branchId)
    .eq('employee_services.service_id', serviceId)
    .single()

  if (contextErr || !context) {
    throw new Error('Invalid scheduling context')
  }

  return calculateAvailableTimeSlots(supabase, branchId, employeeId, serviceId, dateStr)
}

export async function createPublicAppointment(
  orgId: string,
  payload: {
    branch_id: string
    service_id: string
    employee_id: string
    scheduled_at: string
    client_name: string
    client_phone: string
  }
) {
  const supabase = createAdminClient()
  const phoneNormalized = normalizePhone(payload.client_phone)

  if (!payload.client_name || !phoneNormalized) {
    return { error: 'Nome e telefone são obrigatórios.' }
  }

  // 1. Rate Limiting (Business rule): max 3 active/future appointments for this phone
  const { count, error: countErr } = await supabase
    .from('appointments')
    .select('id', { count: 'exact', head: true })
    .eq('organization_id', orgId)
    .in('status', ['scheduled', 'confirmed', 'checked_in'])
    .gte('scheduled_at', new Date().toISOString())
    // Note: We need a way to filter by phone. If we link by customer_id, we need the customer first.
    // For simplicity, we can fetch customer_id by phone, then check.
  
  // Actually, we must find or create customer first.
  let customerId = null
  const { data: existingCustomers } = await supabase
    .from('customers')
    .select('id, name')
    .eq('organization_id', orgId)
    .eq('normalized_phone', phoneNormalized)
    .limit(1)

  if (existingCustomers && existingCustomers.length > 0) {
    customerId = existingCustomers[0].id
    
    // Check rate limit using customer_id
    const { count: apptCount } = await supabase
      .from('appointments')
      .select('id', { count: 'exact', head: true })
      .eq('customer_id', customerId)
      .in('status', ['scheduled', 'confirmed', 'checked_in'])
      .gte('scheduled_at', new Date().toISOString())

    if (apptCount !== null && apptCount >= 3) {
      return { error: 'Limite de agendamentos simultâneos atingido.' }
    }
  } else {
    // Create new customer
    const { data: newCustomer, error: createCustErr } = await supabase
      .from('customers')
      .insert({
        organization_id: orgId,
        name: payload.client_name,
        phone: payload.client_phone,
        normalized_phone: phoneNormalized
      })
      .select('id')
      .single()
      
    if (createCustErr || !newCustomer) {
      return { error: 'Erro ao registrar cliente.' }
    }
    customerId = newCustomer.id
  }

  // 2. Derive Server-side data securely
  // Get branch
  const { data: branch } = await supabase
    .from('branches')
    .select('id')
    .eq('id', payload.branch_id)
    .eq('organization_id', orgId)
    .eq('active', true)
    .single()
  if (!branch) return { error: 'Invalid branch context.' }

  // Get service
  const { data: service } = await supabase
    .from('services')
    .select('id, duration_minutes, price')
    .eq('id', payload.service_id)
    .eq('organization_id', orgId)
    .single()
  if (!service) return { error: 'Invalid service context.' }

  // Get service overrides
  const { data: serviceBranch } = await supabase
    .from('service_branches')
    .select('price_override')
    .eq('service_id', payload.service_id)
    .eq('branch_id', payload.branch_id)
    .single()

  const finalPrice = serviceBranch?.price_override ?? service?.price ?? 0
  const finalDuration = service.duration_minutes

  // Calculate end_time
  const scheduledAtDate = new Date(payload.scheduled_at)
  const endTimeDate = addMinutes(scheduledAtDate, finalDuration)

  // Validate employee
  const { data: employee } = await supabase
    .from('employee_profiles')
    .select('id')
    .eq('id', payload.employee_id)
    .eq('organization_id', orgId)
    .eq('status', 'active')
    .single()
  if (!employee) return { error: 'Invalid professional context.' }

  // 3. Generate token
  const rawToken = randomUUID()
  const tokenHash = hashToken(rawToken)

  // 4. Create appointment
  const { error: insertErr } = await supabase.from('appointments').insert({
    organization_id: orgId,
    branch_id: payload.branch_id,
    employee_id: payload.employee_id,
    customer_id: customerId,
    service_id: payload.service_id,
    client_name: payload.client_name, // Always use what was typed
    client_phone: payload.client_phone,
    scheduled_at: scheduledAtDate.toISOString(),
    end_time: endTimeDate.toISOString(),
    duration_minutes: finalDuration,
    price_cents: finalPrice,
    status: 'scheduled',
    manage_token_hash: tokenHash
  })

  if (insertErr) {
    if (insertErr.code === '23P01' || insertErr.message.includes('prevent_double_booking') || insertErr.message.includes('overlaps')) {
      return { error: 'Este horário acabou de ser ocupado. Escolha outro horário.' }
    }
    return { error: 'Falha ao agendar: ' + insertErr.message }
  }

  // Set secure customer session upon booking
  try {
    const { setCustomerSession } = await import('./customer/actions')
    await setCustomerSession(orgId, customerId, payload.client_name, phoneNormalized)
  } catch (sessErr) {
    // Non-blocking for booking creation
    console.error('Error setting customer session:', sessErr)
  }

  // TODO: Implement external abuse protection (e.g. IP Rate Limiting via Redis)
  return { success: true, token: rawToken }
}

export async function getPublicAppointment(rawToken: string) {
  const supabase = createAdminClient()
  const tokenHash = hashToken(rawToken)

  const { data, error } = await supabase
    .from('appointments')
    .select(`
      id, status, scheduled_at, end_time, price_cents, client_name,
      organizations(id, name, slug),
      branches(name, address, city, state),
      services(name, duration_minutes),
      employee_profiles(name, display_name)
    `)
    .eq('manage_token_hash', tokenHash)
    .single()

  if (error || !data) {
    return { error: 'Agendamento não encontrado.' }
  }

  return { data }
}

export async function cancelPublicAppointment(rawToken: string) {
  const supabase = createAdminClient()
  const tokenHash = hashToken(rawToken)

  const { data, error } = await supabase
    .from('appointments')
    .select('id, status, scheduled_at')
    .eq('manage_token_hash', tokenHash)
    .single()

  if (error || !data) return { error: 'Agendamento não encontrado.' }
  if (data.status === 'cancelled') return { error: 'Este agendamento já está cancelado.' }

  // Check future rule: no cancellation less than X hours before.
  // For MVP: allow cancel anytime before start.
  if (new Date(data.scheduled_at) < new Date()) {
    return { error: 'Não é possível cancelar um agendamento passado.' }
  }

  const { error: updateErr } = await supabase
    .from('appointments')
    .update({ status: 'cancelled' })
    .eq('id', data.id)

  if (updateErr) return { error: 'Erro ao cancelar: ' + updateErr.message }

  return { success: true }
}
