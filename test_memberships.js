const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
  const { data: user } = await supabase.auth.admin.listUsers();
  const barber = user.users.find(u => u.email === 'barber-a@test.local');
  const { data: members } = await supabase.from('organization_members').select('*').eq('user_id', barber.id);
  console.log('Barber memberships:', members);
}
run();
