const { toDate, formatInTimeZone } = require('date-fns-tz');
const tz = 'America/Sao_Paulo';
const localDayStart = toDate('2026-08-18T00:00:00', { timeZone: tz });
const dayOfWeek = parseInt(formatInTimeZone(localDayStart, tz, 'i'));
console.log('dayOfWeek:', dayOfWeek);
