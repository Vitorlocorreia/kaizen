const { Client } = require('pg');
const url = 'postgres://postgres.wtryhdmfpvadkcnqaxiv:nuqa2p19a1lGFt6R@aws-0-ca-central-1.pooler.supabase.com:6543/postgres';
const client = new Client(url);
client.connect().then(() => client.query('SELECT enum_range(NULL::appointment_status)')).then(r => { console.log(r.rows); client.end() });
