'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { requirePermission, getCurrentOrgId } from '@/lib/permissions'
import { z } from 'zod'

const TimeOffSchema = z.object({
  start_time: z.string().min(1),
  end_time: z.string().min(1),
  time_off_type: z.enum(['day_off', 'vacation', 'block']),
  reason: z.string().optional().nullable()
})

export async function listTimeOffs(employeeId: string) {
  const orgId = await getCurrentOrgId()
  try {
    // Org members can view
    await requirePermission(orgId, 'team.view')
  } catch (e: any) {
    return { error: e.message }
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('employee_time_offs')
    .select('id, start_time, end_time, time_off_type, reason, created_by')
    .eq('employee_id', employeeId)
    .order('start_time', { ascending: true })

  if (error) return { error: error.message }
  return { data }
}

export async function createTimeOff(employeeId: string, payload: any) {
  const orgId = await getCurrentOrgId()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  try {
    // Check if user has manager permissions, OR is the employee
    const { data: employeeProfile } = await supabase
      .from('employee_profiles')
      .select('user_id')
      .eq('id', employeeId)
      .single()
      
    if (employeeProfile?.user_id !== user?.id) {
      await requirePermission(orgId, 'employees.manage')
    }
  } catch (e: any) {
    return { error: e.message }
  }

  const rawData = {
    start_time: payload.start_time,
    end_time: payload.end_time,
    time_off_type: payload.time_off_type || 'block',
    reason: payload.reason
  }

  const validated = TimeOffSchema.safeParse(rawData)
  if (!validated.success) {
    return { error: 'Dados inválidos', details: validated.error.flatten().fieldErrors }
  }

  const { data: branch } = await supabase.from('branches').select('id').eq('organization_id', orgId).limit(1).single()
  const branchId = branch?.id

  if (!branchId) {
    return { error: 'Nenhuma filial encontrada para a organização' }
  }

  const { error } = await supabase.from('employee_time_offs').insert({
    organization_id: orgId,
    branch_id: branchId,
    employee_id: employeeId,
    start_time: validated.data.start_time,
    end_time: validated.data.end_time,
    time_off_type: validated.data.time_off_type,
    reason: validated.data.reason,
    created_by: user?.id
  })

  if (error) {
    console.error("SUPABASE ERROR ON INSERT:", error)
    return { error: error.message }
  }
  
  revalidatePath(`/team/${employeeId}/time-off`)
  revalidatePath('/calendar')
  return { success: true }
}

export async function deleteTimeOff(employeeId: string, timeOffId: string) {
  const orgId = await getCurrentOrgId()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  try {
    // Check if user has manager permissions, OR is the employee
    const { data: employeeProfile } = await supabase
      .from('employee_profiles')
      .select('user_id')
      .eq('id', employeeId)
      .single()
      
    if (employeeProfile?.user_id !== user?.id) {
      await requirePermission(orgId, 'employees.manage')
    }
  } catch (e: any) {
    return { error: e.message }
  }

  // RLS will block if employee tries to delete time_off created by a manager
  const { error } = await supabase
    .from('employee_time_offs')
    .delete()
    .eq('id', timeOffId)
    .eq('employee_id', employeeId)

  if (error) return { error: error.message }
  
  revalidatePath(`/team/${employeeId}/time-off`)
  revalidatePath('/calendar')
  return { success: true }
}
