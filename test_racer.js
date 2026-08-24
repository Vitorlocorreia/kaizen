const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
  const { data, error } = await supabase.from('appointments').select('*').eq('client_name', 'Racer 1');
  console.log('Racer 1:', data);
  const { data: d2 } = await supabase.from('appointments').select('*').eq('client_name', 'Racer 2');
  console.log('Racer 2:', d2);
}
run();
