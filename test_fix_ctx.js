const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
  await supabase.from('employee_services').upsert({ employee_profile_id: '3a8aeed0-cd6f-4eb5-af92-407b1d919c8b', service_id: '186e8d93-1da1-4c4a-a8c6-2c0e5f1f9fb8' });
  await supabase.from('employee_branches').upsert({ employee_profile_id: '3a8aeed0-cd6f-4eb5-af92-407b1d919c8b', branch_id: 'c6eaf3e5-e276-48d3-bb5e-d16ab4adaf78' });
  console.log('Context fixed.');
}
run();
