import { addMinutes, isAfter, isBefore, parseISO } from 'date-fns'
import { formatInTimeZone, toDate } from 'date-fns-tz'
import type { SupabaseClient } from '@supabase/supabase-js'

export async function calculateAvailableTimeSlots(
  supabase: SupabaseClient,
  branchId: string,
  employeeId: string,
  serviceId: string,
  dateIso: string
) {
  // 1. Fetch dependencies
  const { data: branch } = await supabase.from('branches').select('timezone').eq('id', branchId).single()
  const tz = branch?.timezone || 'UTC'

  const { data: service } = await supabase.from('services').select('duration_minutes').eq('id', serviceId).single()
  const duration = service?.duration_minutes || 30

  const localDayStart = toDate(dateIso + 'T00:00:00', { timeZone: tz })
  const localDayEnd = toDate(dateIso + 'T23:59:59', { timeZone: tz })
  const dayOfWeek = parseInt(formatInTimeZone(localDayStart, tz, 'i'))

  // 2. Fetch Business Hours & Schedule
  const [hoursReq, schedReq, timeOffReq, apptReq, settingsReq] = await Promise.all([
    supabase.from('branch_business_hours').select('*').eq('branch_id', branchId).eq('day_of_week', dayOfWeek),
    supabase.from('employee_schedules').select('*').eq('employee_id', employeeId).eq('day_of_week', dayOfWeek),
    supabase.from('employee_time_offs').select('*').eq('employee_id', employeeId)
      .lte('start_time', localDayEnd.toISOString())
      .gte('end_time', localDayStart.toISOString()),
    supabase.from('appointments').select('scheduled_at, end_time')
      .eq('employee_id', employeeId)
      .in('status', ['scheduled', 'confirmed', 'checked_in', 'in_progress'])
      .gte('end_time', localDayStart.toISOString())
      .lte('scheduled_at', localDayEnd.toISOString()),
    supabase.from('branch_settings').select('slot_interval').eq('branch_id', branchId).maybeSingle()
  ])

  console.log('[DEBUG] getPublicTimeSlots:', { dateIso, dayOfWeek, tz, hoursCount: hoursReq.data?.length, schedCount: schedReq.data?.length, apptCount: apptReq.data?.length })

  const hours = hoursReq.data || []
  const schedules = schedReq.data || []
  const timeOffs = timeOffReq.data || []
  const appointments = apptReq.data || []
  const slotInterval = settingsReq.data?.slot_interval || 30

  if (hours.length === 0 || schedules.length === 0) {
    return { data: [] } // closed or not working
  }

  // 3. Generate slots within local day using slotInterval
  const slots: string[] = []
  let currentLocalTime = toDate(dateIso + 'T00:00:00', { timeZone: tz })
  const endOfDayLocal = toDate(dateIso + 'T23:59:59', { timeZone: tz })

  const toLocalTimeString = (date: Date) => formatInTimeZone(date, tz, 'HH:mm:ss')

  while (currentLocalTime <= endOfDayLocal) {
    const slotStartStr = toLocalTimeString(currentLocalTime)
    const slotEnd = addMinutes(currentLocalTime, duration)
    const slotEndStr = toLocalTimeString(slotEnd)

    if (formatInTimeZone(slotEnd, tz, 'yyyy-MM-dd') !== dateIso) {
      break;
    }

    const inBusinessHours = hours.some((h: any) => slotStartStr >= h.open_time && slotEndStr <= h.close_time)
    const inEmployeeSchedule = schedules.some((s: any) => slotStartStr >= s.start_time && slotEndStr <= s.end_time)

    const overlapsTimeOff = timeOffs.some((toff: any) => {
      const toffStart = parseISO(toff.start_time)
      const toffEnd = parseISO(toff.end_time)
      return isBefore(currentLocalTime, toffEnd) && isAfter(slotEnd, toffStart)
    })

    const overlapsAppointment = appointments.some((appt: any) => {
      const apptStart = parseISO(appt.scheduled_at)
      const apptEnd = parseISO(appt.end_time)
      return isBefore(currentLocalTime, apptEnd) && isAfter(slotEnd, apptStart)
    })

    if (inBusinessHours && inEmployeeSchedule && !overlapsTimeOff && !overlapsAppointment) {
      slots.push(currentLocalTime.toISOString())
    }

    currentLocalTime = addMinutes(currentLocalTime, slotInterval)
  }

  return { data: slots }
}
