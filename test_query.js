const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
  const { data: user } = await supabase.from('employee_profiles').select('user_id, organization_id').eq('name', 'barber-a').single();
  const { data: member } = await supabase.from('organization_members').select('*').eq('user_id', user.user_id).single();
  console.log('Member role:', member.role);
  
  const { data: c } = await supabase.from('customers').select('*').eq('organization_id', user.organization_id);
  console.log('Total customers:', c.length);
}
run();
