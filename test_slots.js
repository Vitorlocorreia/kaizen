const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const { toDate, formatInTimeZone } = require('date-fns-tz');
const { addMinutes, parseISO, isBefore, isAfter } = require('date-fns');

async function calculateAvailableTimeSlots(supabase, branchId, employeeId, serviceId, dateIso) {
  const { data: branch } = await supabase.from('branches').select('timezone').eq('id', branchId).single();
  const tz = branch?.timezone || 'UTC';
  const { data: service } = await supabase.from('services').select('duration_minutes').eq('id', serviceId).single();
  const duration = service?.duration_minutes || 30;
  
  const localDayStart = toDate(dateIso + 'T00:00:00', { timeZone: tz });
  const localDayEnd = toDate(dateIso + 'T23:59:59', { timeZone: tz });
  const dayOfWeek = parseInt(formatInTimeZone(localDayStart, tz, 'i'));
  
  const [hoursReq, schedReq, apptReq] = await Promise.all([
    supabase.from('branch_business_hours').select('*').eq('branch_id', branchId).eq('day_of_week', dayOfWeek),
    supabase.from('employee_schedules').select('*').eq('employee_id', employeeId).eq('day_of_week', dayOfWeek),
    supabase.from('appointments').select('*').eq('employee_id', employeeId)
  ]);
  
  console.log('Hours:', hoursReq.data.length, 'Schedules:', schedReq.data.length, 'Appts:', apptReq.data.length);

  const hours = hoursReq.data || [];
  const schedules = schedReq.data || [];
  if (hours.length === 0 || schedules.length === 0) {
    console.log('Closed or not working!');
    return { data: [] };
  }
  console.log('Open and working!');
}
calculateAvailableTimeSlots(supabase, 'c6eaf3e5-e276-48d3-bb5e-d16ab4adaf78', '3a8aeed0-cd6f-4eb5-af92-407b1d919c8b', '186e8d93-1da1-4c4a-a8c6-2c0e5f1f9fb8', '2026-08-18').then(() => console.log('Done'));
