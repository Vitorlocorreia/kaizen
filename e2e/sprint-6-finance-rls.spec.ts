import { test, expect } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Mocks based on seed data (similar to other E2E tests)
const ORG_A_ID = '88b0809f-ba32-4d8a-97c2-1d7d270e3c57';
const ORG_B_ID = '99c1910g-cb43-5e9b-08d3-2e8e381f4c68'; // Keep this invalid or use a real one, but it's only used for organization_id
const ORG_A_BRANCH_A = 'c6eaf3e5-e276-48d3-bb5e-d16ab4adaf78';
const ORG_A_BRANCH_B = '0bdfb084-550a-4798-bae1-db02b1b6792a';

// Helper to login and get a client
async function loginAs(email: string) {
  const client = createClient(supabaseUrl, supabaseKey);
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password: 'password123',
  });
  if (error) throw error;
  return { client, user: data.user! };
}

test.describe.serial('Sprint 6 - Security Gate Financeiro (RLS & RPCs)', () => {
  let ownerAClient: any;
  let ownerBClient: any;
  let managerAClient: any; // Manager at Branch A
  let receptionistAClient: any; // Receptionist at Branch A
  let professionalAClient: any; // Professional at Branch A
  let anonClient: any;
  
  let apptId: string;
  let profAProfileId: string;

  test.beforeAll(async () => {
    // Setup clients
    const ownerA = await loginAs('owner-a@test.local');
    ownerAClient = ownerA.client;

    const ownerB = await loginAs('owner-b@test.local');
    ownerBClient = ownerB.client;

    const managerA = await loginAs('manager-a@test.local');
    managerAClient = managerA.client;

    const receptionistA = await loginAs('receptionist-a@test.local');
    receptionistAClient = receptionistA.client;

    const professionalA = await loginAs('barber-a@test.local');
    professionalAClient = professionalA.client;

    anonClient = createClient(supabaseUrl, supabaseKey);

    // Get Employee Profile ID for Professional A
    const { data: profA } = await ownerAClient.from('employee_profiles').select('id').eq('user_id', professionalA.user.id).single();
    profAProfileId = profA.id;

    // Clean up past data
    const adminClient = createClient(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY!);
    await adminClient.from('cash_registers').delete().eq('status', 'open');
  });

  // ============================================================================
  // TRANSACTIONS
  // ============================================================================
  test('1-3. Owner lê apenas financeiro da sua própria org', async () => {
    // Owner A lê (success)
    const { data: txA, error: errA } = await ownerAClient.from('transactions').select('*');
    expect(errA).toBeNull();

    // Owner B lê txs de A (must be empty due to RLS)
    const { data: txB } = await ownerBClient.from('transactions').select('*').eq('organization_id', ORG_A_ID);
    expect(txB).toHaveLength(0);
  });

  test('3. Professional não lê transactions (ledger geral)', async () => {
    const { data, error } = await professionalAClient.from('transactions').select('*');
    expect(error).toBeNull();
    expect(data).toHaveLength(0); // Should be empty for prof
  });

  test('7. INSERT direto em transactions bloqueado para authenticated', async () => {
    const { error } = await ownerAClient.from('transactions').insert({
      organization_id: ORG_A_ID,
      branch_id: ORG_A_BRANCH_A,
      appointment_id: '11111111-1111-1111-1111-111111111111', // Fake
      type: 'payment',
      payment_method: 'pix',
      amount_cents: 1000,
      created_by: '11111111-1111-1111-1111-111111111111'
    });
    expect(error).not.toBeNull();
    // 42501 (RLS denied) or 23502 (Not null constraint due to RLS blocking returning) or something similar
  });

  test('8-9. UPDATE e DELETE em transactions bloqueado', async () => {
    // Tenta fazer delete de tudo
    const { error: delErr } = await ownerAClient.from('transactions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    expect(delErr).not.toBeNull();
    
    // Tenta update (vai dar erro do trigger e do RLS)
    const { error: updErr } = await ownerAClient.from('transactions').update({ amount_cents: 0 }).neq('id', '00000000-0000-0000-0000-000000000000');
    expect(updErr).not.toBeNull();
  });

  // ============================================================================
  // COMMISSIONS
  // ============================================================================
  test('4-5. Professional vê próprias commissions e não as de outros', async () => {
    const { data, error } = await professionalAClient.from('commissions').select('*');
    expect(error).toBeNull();
    // Verifica que todas retornadas (se houver) pertencem a ele
    if (data.length > 0) {
      for (const comm of data) {
        expect(comm.employee_profile_id).toBe(profAProfileId);
      }
    }
  });

  test('6. Professional não altera sua própria commission (UPDATE/DELETE bloqueados)', async () => {
    const { error } = await professionalAClient.from('commissions').update({ amount_cents: 99999 }).eq('employee_profile_id', profAProfileId);
    expect(error).not.toBeNull(); // Blocked by RLS (no UPDATE policy)
  });

  // ============================================================================
  // CASH REGISTERS & RPCs
  // ============================================================================
  let cashRegId: string;

  test('18. Receptionist tenta INSERT direto em cash_registers', async () => {
    const { error } = await receptionistAClient.from('cash_registers').insert({
      organization_id: ORG_A_ID,
      branch_id: ORG_A_BRANCH_A,
      opened_by: '11111111-1111-1111-1111-111111111111',
      initial_cash_cents: 1000
    });
    expect(error).not.toBeNull();
  });

  test('19. Manager tenta INSERT direto em cash_registers', async () => {
    const { error } = await managerAClient.from('cash_registers').insert({
      organization_id: ORG_A_ID,
      branch_id: ORG_A_BRANCH_A,
      opened_by: '11111111-1111-1111-1111-111111111111',
      initial_cash_cents: 1000
    });
    expect(error).not.toBeNull();
  });

  test('16. Receptionist abre caixa via open_cash_register (RPC)', async () => {
    const { data, error } = await receptionistAClient.rpc('open_cash_register', {
      p_branch_id: ORG_A_BRANCH_A,
      p_initial_cash_cents: 5000
    });
    expect(error).toBeNull();
    expect(data.success).toBe(true);
    cashRegId = data.cash_register_id;
  });

  test('15. Receptionist Branch A tenta operar caixa Branch B', async () => {
    // Supondo que receptionist A nao tem acesso a branch B (ver seed)
    // Tenta abrir caixa
    const { error } = await receptionistAClient.rpc('open_cash_register', {
      p_branch_id: ORG_A_BRANCH_B,
      p_initial_cash_cents: 1000
    });
    expect(error).not.toBeNull();
    expect(error.message).toContain('Unauthorized');
  });

  // ============================================================================
  // CHECKOUT & REFUND
  // ============================================================================
  test('20. Professional chama RPC de checkout', async () => {
    const { data: { user } } = await professionalAClient.auth.getUser();
    const { error } = await professionalAClient.rpc('process_appointment_checkout', {
      p_appointment_id: '22222222-2222-2222-2222-222222222222', // Fake user to trip unauthorized
      p_discount_cents: 0,
      p_addition_cents: 0,
      p_payment_method: 'pix',
      p_user_id: '22222222-2222-2222-2222-222222222222'
    });
    // Should fail authorization, not "Appointment not found"
    expect(error).not.toBeNull();
    expect(error.message).toContain('Unauthorized'); // Because auth.uid != p_user_id OR insufficient role
  });

  test('23. Usuário anon tenta executar RPC financeira', async () => {
    const { error } = await anonClient.rpc('open_cash_register', {
      p_branch_id: ORG_A_BRANCH_A,
      p_initial_cash_cents: 1000
    });
    expect(error).not.toBeNull();
    // PostgREST returns 404 or permission denied if no execute
  });

  // Fechar o caixa no final
  test('17. Receptionist fecha caixa via close_cash_register (RPC)', async () => {
    const { data, error } = await receptionistAClient.rpc('close_cash_register', {
      p_branch_id: ORG_A_BRANCH_A,
      p_actual_cash_cents: 6000
    });
    expect(error).toBeNull();
    expect(data.success).toBe(true);
  });

  // ============================================================================
  // CROSS-BRANCH RULES (Manager)
  // ============================================================================
  test('13-14. Manager Branch A tenta ler finance Branch B (mesma org)', async () => {
    // Tenta ver cash registers
    const { data, error } = await managerAClient.from('cash_registers').select('*').eq('branch_id', ORG_A_BRANCH_B);
    expect(error).toBeNull();
    expect(data).toHaveLength(0); // Should be empty due to RLS branch check
  });
});
