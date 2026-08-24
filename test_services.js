const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
  const { data, error } = await supabase.from('services').select('id, name, booking_enabled');
  console.log('Services:', data);
  const { data: sb } = await supabase.from('service_branches').select('*');
  console.log('Service Branches:', sb);
}
run();
