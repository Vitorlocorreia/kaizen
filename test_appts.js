const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
  const { data } = await supabase.from('appointments').select('*').limit(1);
  if (data.length > 0) {
    console.log(Object.keys(data[0]));
  } else {
    console.log("No appointments");
  }
}
run();
