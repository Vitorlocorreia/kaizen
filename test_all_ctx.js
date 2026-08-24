const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
  const { data: data1 } = await supabase.from('employee_branches').select('*');
  console.log('Employee Branches:', data1);
  const { data: data2 } = await supabase.from('employee_services').select('*');
  console.log('Employee Services:', data2);
  const { data: data3 } = await supabase.from('employee_schedules').select('*').eq('day_of_week', 2);
  console.log('Employee Schedules (day 2):', data3);
}
run();
