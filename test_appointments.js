const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
  const { data: user } = await supabase.from('employee_profiles').select('user_id').eq('name', 'barber-a').single();
  const { data: a } = await supabase.from('appointments').select('customer_id, employee_id(user_id)').eq('employee_id.user_id', user.user_id);
  console.log('Appointments:', a.length);
}
run();
