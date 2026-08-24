const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
  const { data, error } = await supabase.rpc('query_logs', { query: "SELECT pg_get_functiondef('check_business_hours'::regproc);" });
  console.log(data, error);
}
run();
