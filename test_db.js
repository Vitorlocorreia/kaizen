const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
  const { data } = await supabase.from('employee_schedules').select('*').eq('employee_id', '3a8aeed0-cd6f-4eb5-af92-407b1d919c8b').eq('day_of_week', 2);
  console.log('Employee Schedule:', data);
  const { data: data2 } = await supabase.from('branch_business_hours').select('*').eq('branch_id', 'c6eaf3e5-e276-48d3-bb5e-d16ab4adaf78').eq('day_of_week', 2);
  console.log('Business Hours:', data2);
}
run();
