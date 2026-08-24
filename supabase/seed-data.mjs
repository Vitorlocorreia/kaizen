/**
 * Seed completo de dados de desenvolvimento local.
 * Schema baseado nas migrações reais do projeto.
 *
 * Cria:
 * - 1 organização (Barbearia Teste)
 * - 1 filial (Filial Centro)
 * - 3 membros (owner, manager, professional)
 * - 3 employee_profiles vinculados à filial via employee_branches
 * - Horários de funcionamento via branch_business_hours (Seg-Sáb 08:00-20:00)
 * - 1 categoria de serviço + 3 serviços
 */

const SUPABASE_URL = 'http://127.0.0.1:54321';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU';

const OWNER_ID    = 'f81fb21c-b4c5-4539-9147-7e9ac9565bb2'; // owner-a@test.local
const MANAGER_ID  = 'd2b24349-cc31-45dd-9230-ebb8753277a4'; // manager-b@test.local
const PROF_ID     = 'b2e1043d-0456-4686-9919-e2189975ed54'; // professional-c@test.local

const ORG_ID      = '11111111-1111-1111-1111-111111111111';
const BRANCH_ID   = '22222222-2222-2222-2222-222222222222';

const HEADERS = {
  'Content-Type': 'application/json',
  'apikey': SERVICE_ROLE_KEY,
  'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
  'Prefer': 'resolution=merge-duplicates,return=representation',
};

async function upsert(table, payload) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: HEADERS,
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = Array.isArray(data) ? data[0] : data;
    console.error(`  ❌ ${table}: ${err?.message || JSON.stringify(err)}`);
    return null;
  }
  return Array.isArray(data) ? data[0] : data;
}

async function main() {
  console.log('🌱 Iniciando seed completo...\n');

  // 1. Organization
  await upsert('organizations', {
    id: ORG_ID,
    name: 'Barbearia Teste',
    slug: 'barbearia-teste',
    is_active: true,
  });
  console.log('✅ Organização: Barbearia Teste');

  // 2. Branch (colunas reais: active, slug, timezone)
  await upsert('branches', {
    id: BRANCH_ID,
    organization_id: ORG_ID,
    name: 'Filial Centro',
    slug: 'filial-centro',
    active: true,
    timezone: 'America/Sao_Paulo',
  });
  console.log('✅ Filial: Filial Centro');

  // 3. Organization Members (sem coluna status)
  for (const [userId, role] of [[OWNER_ID, 'owner'], [MANAGER_ID, 'manager'], [PROF_ID, 'professional']]) {
    await upsert('organization_members', { organization_id: ORG_ID, user_id: userId, role });
  }
  console.log('✅ Membros da organização');

  // 4. Employee Profiles (status = 'active' é o default correto)
  const empOwner = await upsert('employee_profiles', {
    organization_id: ORG_ID,
    user_id: OWNER_ID,
    name: 'Dono da Barbearia',
    status: 'active',
    booking_enabled: true,
  });

  const empManager = await upsert('employee_profiles', {
    organization_id: ORG_ID,
    user_id: MANAGER_ID,
    name: 'Gerente Carlos',
    status: 'active',
    booking_enabled: true,
  });

  const empProf = await upsert('employee_profiles', {
    organization_id: ORG_ID,
    user_id: PROF_ID,
    name: 'Barbeiro Mateus',
    status: 'active',
    booking_enabled: true,
  });
  console.log('✅ Perfis de funcionários');

  // 5. Employee Branches (vínculo empregado ↔ filial)
  if (empOwner?.id) {
    await upsert('employee_branches', {
      employee_profile_id: empOwner.id,
      branch_id: BRANCH_ID,
      is_primary: true,
    });
  }
  if (empManager?.id) {
    await upsert('employee_branches', {
      employee_profile_id: empManager.id,
      branch_id: BRANCH_ID,
      is_primary: true,
    });
  }
  if (empProf?.id) {
    await upsert('employee_branches', {
      employee_profile_id: empProf.id,
      branch_id: BRANCH_ID,
      is_primary: true,
    });
  }
  console.log('✅ Vínculos funcionário↔filial');

  // 6. Business Hours: branch_business_hours (Seg=1 a Sáb=6)
  for (let day = 1; day <= 6; day++) {
    await upsert('branch_business_hours', {
      organization_id: ORG_ID,
      branch_id: BRANCH_ID,
      day_of_week: day,
      open_time: '08:00',
      close_time: '20:00',
    });
  }
  console.log('✅ Horários de funcionamento (Seg-Sáb 08h-20h)');

  // 7. Service Category (sort_order, não display_order)
  const cat = await upsert('service_categories', {
    organization_id: ORG_ID,
    name: 'Cabelo',
    sort_order: 1,
    active: true,
  });
  console.log('✅ Categoria: Cabelo');

  // 8. Services (price = centavos, active boolean)
  if (cat?.id) {
    for (const svc of [
      { name: 'Corte de Cabelo', description: 'Corte masculino clássico',   price: 4500, duration_minutes: 30 },
      { name: 'Corte + Barba',   description: 'Corte e aparação de barba',  price: 7000, duration_minutes: 60 },
      { name: 'Barba Completa',  description: 'Barba com navalha e toalha', price: 3500, duration_minutes: 45 },
    ]) {
      await upsert('services', {
        organization_id: ORG_ID,
        category_id: cat.id,
        active: true,
        booking_enabled: true,
        ...svc,
      });
    }
    console.log('✅ Serviços (3 serviços)');

    // 9. Service ↔ Branch link (service_branches)
    const svcListRes = await fetch(
      `${SUPABASE_URL}/rest/v1/services?organization_id=eq.${ORG_ID}&select=id`,
      { headers: HEADERS }
    );
    const svcs = await svcListRes.json();
    for (const s of svcs) {
      await upsert('service_branches', { service_id: s.id, branch_id: BRANCH_ID, active: true });
    }
    console.log('✅ Serviços vinculados à filial');
  }

  console.log('\n✨ Seed concluído!\n');
  console.log('👤 Logins:');
  console.log('  owner-a@test.local        / password123  (owner)');
  console.log('  manager-b@test.local      / password123  (manager)');
  console.log('  professional-c@test.local / password123  (professional)');
  console.log('\n🏢 Barbearia Teste → Filial Centro');
  console.log('🕗 Horários: Seg-Sáb 08:00-20:00');
  console.log('💈 Serviços: Corte, Corte+Barba, Barba Completa');
}

main().catch(console.error);
