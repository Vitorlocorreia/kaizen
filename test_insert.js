const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
  const { data, error } = await supabase.from('appointments').insert({
    organization_id: '88b0809f-ba32-4d8a-97c2-1d7d270e3c57',
    branch_id: 'c6eaf3e5-e276-48d3-bb5e-d16ab4adaf78',
    employee_id: '3a8aeed0-cd6f-4eb5-af92-407b1d919c8b',
    service_id: '186e8d93-1da1-4c4a-a8c6-2c0e5f1f9fb8',
    customer_id: '1ea9ee8c-c5d6-44c3-b030-edf28b4847fa',
    scheduled_at: '2026-08-18T14:00:00Z',
    end_time: '2026-08-18T14:30:00Z',
    status: 'scheduled',
    client_name: 'Manual Test',
    client_phone: '11911111111',
    duration_minutes: 30,
    total_price: 5000
  });
  console.log('Error:', error);
}
run();
