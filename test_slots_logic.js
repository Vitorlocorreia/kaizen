const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const { toDate, formatInTimeZone } = require('date-fns-tz');
const { addMinutes, parseISO, isBefore, isAfter } = require('date-fns');

async function run() {
  const dateIso = '2026-08-18';
  const tz = 'America/Sao_Paulo';
  const duration = 30;
  
  const localDayStart = toDate(dateIso + 'T00:00:00', { timeZone: tz });
  const localDayEnd = toDate(dateIso + 'T23:59:59', { timeZone: tz });
  const dayOfWeek = localDayStart.getDay();
  
  const hours = [{ open_time: '09:00:00', close_time: '18:00:00' }];
  const schedules = [{ start_time: '09:00:00', end_time: '18:00:00' }];
  const timeOffs = [];
  const appointments = [];
  const slotInterval = 30;

  const slots = [];
  let currentLocalTime = toDate(dateIso + 'T00:00:00', { timeZone: tz });
  const endOfDayLocal = toDate(dateIso + 'T23:59:59', { timeZone: tz });

  const toLocalTimeString = (date) => formatInTimeZone(date, tz, 'HH:mm');

  while (currentLocalTime <= endOfDayLocal) {
    const slotStartStr = toLocalTimeString(currentLocalTime);
    const slotEnd = addMinutes(currentLocalTime, duration);
    const slotEndStr = toLocalTimeString(slotEnd);

    if (formatInTimeZone(slotEnd, tz, 'yyyy-MM-dd') !== dateIso) break;

    const inBusinessHours = hours.some(h => slotStartStr >= h.open_time && slotEndStr <= h.close_time);
    const inEmployeeSchedule = schedules.some(s => slotStartStr >= s.start_time && slotEndStr <= s.end_time);

    if (inBusinessHours && inEmployeeSchedule) {
      slots.push(currentLocalTime.toISOString());
    }
    currentLocalTime = addMinutes(currentLocalTime, slotInterval);
  }

  console.log('Slots generated:', slots.length);
  if (slots.length > 0) {
    console.log('First slot:', slots[0]);
  }
}
run();
