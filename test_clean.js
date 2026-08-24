const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
  await supabase.from('appointments').delete().in('client_name', ['Racer 1', 'Racer 2', 'Spammer', 'Sneaky Customer', 'Master Customer']);
  await supabase.from('customers').delete().in('name', ['Racer 1', 'Racer 2', 'Spammer', 'Sneaky Customer', 'Master Customer']);
  console.log('Cleaned up DB.');
}
run();
