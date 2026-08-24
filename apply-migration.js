const fs = require('fs');
const { Client } = require('pg');
const url = 'postgres://postgres.wtryhdmfpvadkcnqaxiv:nuqa2p19a1lGFt6R@aws-0-ca-central-1.pooler.supabase.com:6543/postgres';
const client = new Client(url);

client.connect().then(() => {
  const sql = fs.readFileSync('supabase/migrations/20260817000000_sprint7_analytics.sql', 'utf8');
  return client.query(sql);
}).then(() => {
  console.log('Success');
  client.end();
}).catch((err) => {
  console.error(err);
  process.exit(1);
});
