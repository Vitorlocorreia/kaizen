/**
 * Seed de usuários de autenticação para desenvolvimento local e testes.
 * Usa a API Admin do Supabase (service_role) para criar usuários confirmados.
 */

const SUPABASE_URL = 'http://127.0.0.1:54321';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU';

const testUsers = [
  'owner-a@test.local',
  'manager-a@test.local',
  'receptionist-a@test.local',
  'professional-a@test.local',
  'owner-b@test.local',
  'manager-b@test.local',
  'professional-c@test.local',
];

async function ensureUser(email, password = 'password123') {
  // Try to create first
  const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': SERVICE_ROLE_KEY,
      'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
    },
    body: JSON.stringify({
      email,
      password,
      email_confirm: true,
    }),
  });

  const data = await res.json();

  if (!res.ok) {
    // If already exists, reset password
    const listRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
      headers: {
        'apikey': SERVICE_ROLE_KEY,
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
      },
    });
    const { users } = await listRes.json();
    const existing = users?.find(u => u.email === email);
    if (existing) {
      await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${existing.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SERVICE_ROLE_KEY,
          'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
        },
        body: JSON.stringify({ password, email_confirm: true }),
      });
      console.log(`🔄 Senha redefinida: ${email}`);
      return existing;
    }
  }

  console.log(`✅ Criado: ${email}`);
  return data;
}

async function main() {
  console.log('🔑 Provisionando usuários de teste no Supabase local...\n');
  for (const email of testUsers) {
    await ensureUser(email);
  }
  console.log('\n✨ Todos os usuários de teste provisionados!');
}

main().catch(console.error);
