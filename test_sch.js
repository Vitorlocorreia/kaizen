const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
  const { data, error } = await supabase.from('employee_schedules').select('*').eq('employee_id', '3a8aeed0-cd6f-4eb5-af92-407b1d919c8b');
  console.log('Employee Schedules:', data);
}
run();
