const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
  const { data, error } = await supabase.from('branches').select('*').eq('organization_id', '88b0809f-ba32-4d8a-97c2-1d7d270e3c57');
  console.log('Error:', error);
  console.log('Branches:', data.length);
}
run();
