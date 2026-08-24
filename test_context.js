const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
  const { data: data2, error: error2 } = await supabase.from('employee_services').select('*').eq('profile_id', '3a8aeed0-cd6f-4eb5-af92-407b1d919c8b').eq('service_id', '186e8d93-1da1-4c4a-a8c6-2c0e5f1f9fb8');
  console.log('Employee Services:', data2, error2);
}
run();
