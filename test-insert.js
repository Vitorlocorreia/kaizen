const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.test' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function run() {
  console.log("Using key:", process.env.SUPABASE_SERVICE_ROLE_KEY.substring(0, 20) + '...');
  
  const { data, error } = await supabase.from('organizations').insert({ 
    name: 'Test Setup Org', 
    slug: `test-setup-${Date.now()}` 
  }).select();

  console.log("Result:", data);
  if (error) {
    console.error("Error Details:");
    console.error(error);
  }
}

run();