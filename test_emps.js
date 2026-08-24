const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
  const { data, error } = await supabase.from('employee_profiles').select('id, name');
  console.log('Employees:', data);
  const { data: es } = await supabase.from('employee_services').select('*');
  console.log('Employee Services:', es);
}
run();
