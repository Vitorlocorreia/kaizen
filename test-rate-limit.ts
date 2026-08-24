import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''; // Usually need service role for rpc, but let's try anon if it has EXECUTE

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkRateLimit(key: string, action: string, maxHits: number, windowSeconds: number) {
  const { data, error } = await supabase.rpc('check_rate_limit', {
    p_key: key,
    p_action: action,
    p_max_hits: maxHits,
    p_window_seconds: windowSeconds
  });
  if (error) {
    console.error('RPC Error:', error);
    return false;
  }
  return data as boolean;
}

async function runTest() {
  console.log('Running Concurrency Test...');
  const CONCURRENCY = 20;
  const LIMIT = 5;
  const KEY = `test_key_${Date.now()}`;
  const ACTION = 'login_attempt';

  console.log(`Firing ${CONCURRENCY} requests simultaneously for key: ${KEY}`);
  
  const promises = [];
  for (let i = 0; i < CONCURRENCY; i++) {
    promises.push(checkRateLimit(KEY, ACTION, LIMIT, 60));
  }

  const results = await Promise.all(promises);
  
  const allowed = results.filter(r => r === true).length;
  const rejected = results.filter(r => r === false).length;

  console.log(`\nResults:`);
  console.log(`Allowed: ${allowed} (Expected: ${LIMIT})`);
  console.log(`Rejected: ${rejected} (Expected: ${CONCURRENCY - LIMIT})`);

  if (allowed === LIMIT && rejected === CONCURRENCY - LIMIT) {
    console.log('\n✅ TEST PASSED: Atomic rate limiting is functioning correctly.');
  } else {
    console.log('\n❌ TEST FAILED: Concurrency leakage detected.');
  }
}

runTest();
