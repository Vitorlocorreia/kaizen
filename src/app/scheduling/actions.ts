'use server'

import { createClient } from '@/lib/supabase/server'
import { AppointmentSchema } from '@/lib/schemas/scheduling'
import { revalidatePath } from 'next/cache'
import { requirePermission } from '@/lib/permissions'
import { addMinutes, format, isAfter, isBefore, isEqual, parse, parseISO, startOfDay, endOfDay } from 'date-fns'
import { formatInTimeZone, toDate } from 'date-fns-tz'
import { calculateAvailableTimeSlots } from '@/lib/scheduling/engine'

export async function createAppointment(orgId: string, formData: FormData) {
  try {
    await requirePermission(orgId, 'appointments.manage')
  } catch (e: any) {
    return { error: e.message }
  }

  const supabase = await createClient()

  const rawData = {
    branch_id: formData.get('branch_id'),
    employee_id: formData.get('employee_id'),
    customer_id: formData.get('customer_id') || undefined,
    client_name: formData.get('client_name'),
    client_phone: formData.get('client_phone') || undefined,
    service_id: formData.get('service_id'),
    scheduled_at: formData.get('scheduled_at')
  }

  const validatedFields = AppointmentSchema.safeParse(rawData)
  if (!validatedFields.success) {
    return { error: 'Invalid fields', details: validatedFields.error.flatten().fieldErrors }
  }

  const { error } = await supabase.from('appointments').insert({
    organization_id: orgId,
    ...validatedFields.data
  })

  if (error) {
    console.error('Error creating appointment:', error)
    if (error.code === '23P01' || error.message.includes('prevent_double_booking') || error.message.includes('overlaps')) {
      return { error: 'Este horário acabou de ser ocupado ou bloqueado. Escolha outro horário.' }
    }
    if (error.message.includes('outside branch business hours')) {
      return { error: 'O horário selecionado está fora do horário de funcionamento da branch.' }
    }
    if (error.message.includes('outside employee schedule')) {
      return { error: 'O horário selecionado está fora da escala do profissional.' }
    }
    return { error: 'Falha ao agendar: ' + error.message }
  }

  revalidatePath('/calendar')
  return { success: true }
}

export async function updateAppointment(orgId: string, appointmentId: string, newScheduledAt: string) {
  try {
    await requirePermission(orgId, 'appointments.manage')
  } catch (e: any) {
    return { error: e.message }
  }

  const supabase = await createClient()

  // O Trigger cuidará de recalcular o end_time baseado na duração original do snapshot ou da service_id
  const { error } = await supabase.from('appointments').update({
    scheduled_at: newScheduledAt
  }).eq('id', appointmentId).eq('organization_id', orgId)

  if (error) {
    if (error.code === '23P01' || error.message.includes('prevent_double_booking') || error.message.includes('overlaps')) {
      return { error: 'Este horário não está disponível para remarcação.' }
    }
    return { error: 'Erro ao remarcar: ' + error.message }
  }

  revalidatePath('/calendar')
  return { success: true }
}

export async function cancelAppointment(orgId: string, appointmentId: string) {
  try {
    await requirePermission(orgId, 'appointments.manage')
  } catch (e: any) {
    return { error: e.message }
  }

  const supabase = await createClient()
  
  const { error } = await supabase.from('appointments').update({
    status: 'cancelled'
  }).eq('id', appointmentId).eq('organization_id', orgId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/agenda')
  revalidatePath('/calendar')
  return { success: true }
}

export async function updateAppointmentStatus(orgId: string, appointmentId: string, status: string) {
  try {
    await requirePermission(orgId, 'appointments.manage')
  } catch (e: any) {
    return { error: e.message }
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from('appointments')
    .update({ status })
    .eq('id', appointmentId)
    .eq('organization_id', orgId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/agenda')
  revalidatePath('/calendar')
  return { success: true }
}

export async function getAppointments(orgId: string, branchId: string, dateIso: string) {
  try {
    await requirePermission(orgId, 'appointments.view') // Will be extended for professional own view
  } catch (e: any) {
    return { error: e.message }
  }
  
  const supabase = await createClient()

  // For a simple daily view, we fetch by date. dateIso should be YYYY-MM-DD
  // We need to fetch the branch timezone to query accurately.
  const { data: branch } = await supabase.from('branches').select('timezone').eq('id', branchId).single()
  const tz = branch?.timezone || 'UTC'

  // Construct UTC boundaries for the local day
  const localDayStart = toDate(dateIso + 'T00:00:00', { timeZone: tz })
  const localDayEnd = toDate(dateIso + 'T23:59:59', { timeZone: tz })

  const { data, error } = await supabase.from('appointments')
    .select('*, services(name, duration_minutes), employee_profiles(name)')
    .eq('organization_id', orgId)
    .eq('branch_id', branchId)
    .gte('scheduled_at', localDayStart.toISOString())
    .lte('scheduled_at', localDayEnd.toISOString())
    .order('scheduled_at', { ascending: true })

  if (error) return { error: error.message }
  return { data }
}

export async function getCalendarViewData(orgId: string, branchId: string, dateIso: string) {
  try {
    await requirePermission(orgId, 'appointments.view')
  } catch (e: any) {
    return { error: e.message }
  }
  
  const supabase = await createClient()

  const { data: branch } = await supabase.from('branches').select('timezone').eq('id', branchId).single()
  const tz = branch?.timezone || 'UTC'

  const localDayStart = toDate(dateIso + 'T00:00:00', { timeZone: tz })
  const localDayEnd = toDate(dateIso + 'T23:59:59', { timeZone: tz })
  const dayOfWeek = parseInt(formatInTimeZone(localDayStart, tz, 'i'))

  const [apptReq, hoursReq, settingsReq] = await Promise.all([
    supabase.from('appointments')
      .select('*, services(name, duration_minutes), employee_profiles(name)')
      .eq('organization_id', orgId)
      .eq('branch_id', branchId)
      .gte('scheduled_at', localDayStart.toISOString())
      .lte('scheduled_at', localDayEnd.toISOString())
      .order('scheduled_at', { ascending: true }),
    supabase.from('branch_business_hours')
      .select('*')
      .eq('branch_id', branchId)
      .eq('day_of_week', dayOfWeek),
    supabase.from('branch_settings')
      .select('slot_interval')
      .eq('branch_id', branchId)
      .maybeSingle()
  ])

  return {
    data: {
      appointments: apptReq.data || [],
      businessHours: hoursReq.data || [],
      slotInterval: settingsReq.data?.slot_interval || 30
    }
  }
}

export async function getAvailableTimeSlots(orgId: string, branchId: string, employeeId: string, serviceId: string, dateIso: string) {
  const supabase = await createClient()
  return calculateAvailableTimeSlots(supabase, branchId, employeeId, serviceId, dateIso)
}
