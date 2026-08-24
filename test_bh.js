const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
  const { data, error } = await supabase.from('branch_business_hours').select('*').eq('branch_id', 'c6eaf3e5-e276-48d3-bb5e-d16ab4adaf78');
  console.log('Business Hours:', data);
}
run();
