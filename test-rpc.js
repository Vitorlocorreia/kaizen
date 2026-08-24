const { Client } = require('pg');
const url = 'postgres://postgres.wtryhdmfpvadkcnqaxiv:nuqa2p19a1lGFt6R@aws-0-ca-central-1.pooler.supabase.com:6543/postgres';
const client = new Client(url);

async function run() {
  await client.connect();
  
  // Need a branch ID
  const res = await client.query('SELECT id FROM branches LIMIT 1');
  if (res.rows.length === 0) {
    console.log("No branches found");
    return;
  }
  const branchId = res.rows[0].id;
  
  const queries = [
    `EXPLAIN ANALYZE SELECT get_executive_metrics('${branchId}'::uuid, now() - interval '30 days', now())`,
    `EXPLAIN ANALYZE SELECT get_crm_analytics('${branchId}'::uuid, now() - interval '30 days', now())`,
    `EXPLAIN ANALYZE SELECT get_finance_analytics('${branchId}'::uuid, now() - interval '30 days', now())`,
    `EXPLAIN ANALYZE SELECT get_scheduling_analytics('${branchId}'::uuid, now() - interval '30 days', now())`
  ];

  for (const q of queries) {
    console.log(`\n--- Running: ${q.split('(')[0]} ---`);
    const r = await client.query(q);
    for (const row of r.rows) {
      console.log(row['QUERY PLAN']);
    }
  }
  
  await client.end();
}

run().catch(console.error);
