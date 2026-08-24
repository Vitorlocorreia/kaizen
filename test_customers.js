const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false } });
async function run() {
  await supabase.auth.signInWithPassword({ email: 'barber-a@test.local', password: 'password123' });
  const { data: c, error } = await supabase.from('customers').select('*');
  console.log('Error:', error);
  console.log('Customers count:', c ? c.length : 'null');
  if (c) {
    console.log('Customers:', c.map(x => x.name));
  }
}
run();
