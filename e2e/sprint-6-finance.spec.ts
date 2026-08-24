import { test, expect } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

const ORG_ID = '88b0809f-ba32-4d8a-97c2-1d7d270e3c57';
const ORG_SLUG = 'org-a';
const BRANCH_ID = 'c6eaf3e5-e276-48d3-bb5e-d16ab4adaf78';
const EMPLOYEE_ID = '3a8aeed0-cd6f-4eb5-af92-407b1d919c8b'; // Owner/Barber A
const SERVICE_ID = '186e8d93-1da1-4c4a-a8c6-2c0e5f1f9fb8';

test.describe.serial('Sprint 6: Financeiro Operacional & Comissões', () => {
  let customerId: string;
  let appointmentId: string;
  let cashRegisterId: string;
  let randomPhone: string;

  test.beforeAll(async () => {
    // Cleanup: Remove previous S6 tests to avoid conflicts
    await supabase.from('appointments').delete().ilike('client_name', 'S6-%');
    await supabase.from('cash_registers').delete().eq('status', 'open');
    await supabase.from('customers').delete().ilike('name', 'S6-%');
    await supabase.from('employee_commission_rules').delete().eq('employee_profile_id', EMPLOYEE_ID);

    // Setup: Create a customer
    randomPhone = `119999${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`;
    const { data: cust, error: custErr } = await supabase.from('customers').insert({
      organization_id: ORG_ID,
      name: 'S6-Test Customer',
      phone: randomPhone,
      normalized_phone: randomPhone
    }).select().single();
    if (custErr) throw custErr;
    customerId = cust!.id;

    // Setup: Commission Rule (50%)
    await supabase.from('employee_commission_rules').insert({
      organization_id: ORG_ID,
      employee_profile_id: EMPLOYEE_ID,
      service_id: SERVICE_ID,
      commission_percentage: 50.00
    });
  });

  test.afterAll(async () => {
    await supabase.from('cash_registers').delete().eq('branch_id', BRANCH_ID).eq('status', 'open');
  });

  test('Cash Register: Somente 1 caixa pode estar aberto simultaneamente', async () => {
    const { data: user } = await supabase.from('employee_profiles').select('user_id').eq('id', EMPLOYEE_ID).single();
    const userId = user!.user_id;

    // Fechar qualquer caixa aberto para esta filial antes do teste
    await supabase.from('cash_registers').update({ status: 'closed' }).eq('branch_id', BRANCH_ID).eq('status', 'open');

    // Tentativa 1 (Deve funcionar)
    const { error: err1 } = await supabase.from('cash_registers').insert({
      organization_id: ORG_ID,
      branch_id: BRANCH_ID,
      opened_by: userId,
      initial_cash_cents: 10000,
      expected_cash_cents: 10000,
      status: 'open'
    });
    expect(err1).toBeNull();

    // Tentativa 2 (Deve falhar)
    const { error: err2 } = await supabase.from('cash_registers').insert({
      organization_id: ORG_ID,
      branch_id: BRANCH_ID,
      opened_by: userId,
      initial_cash_cents: 5000,
      expected_cash_cents: 5000,
      status: 'open'
    });
    expect(err2).not.toBeNull();
    expect(err2!.code).toBe('23505'); // Unique constraint violation
  });

  test('ACID Checkout: Impede pagamento duplicado (race condition) e gera 1 comissão correta', async () => {
    const { data: user } = await supabase.from('employee_profiles').select('user_id').eq('id', EMPLOYEE_ID).single();
    const userId = user!.user_id;

    // Criar appointment
    const nextMonday = new Date();
    nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7 || 7) + (Math.floor(Math.random() * 50) * 7));
    nextMonday.setHours(10, 0, 0, 0);
    const endMonday = new Date(nextMonday.getTime() + 1800000);

    const { data: appt, error: apptErr } = await supabase.from('appointments').insert({
      organization_id: ORG_ID,
      branch_id: BRANCH_ID,
      employee_id: EMPLOYEE_ID,
      service_id: SERVICE_ID,
      customer_id: customerId,
      client_name: 'S6-Test Customer',
      client_phone: randomPhone,
      status: 'scheduled',
      scheduled_at: nextMonday.toISOString(),
      end_time: endMonday.toISOString(),
      duration_minutes: 30,
      price_cents: 10000 // 100 reais
    }).select().single();

    if (apptErr) throw apptErr;
    appointmentId = appt!.id;

    // Disparar 5 checkouts concorrentes
    const promises = Array.from({ length: 5 }).map(() => 
      supabase.rpc('process_appointment_checkout', {
        p_appointment_id: appointmentId,
        p_discount_cents: 20, // 20 centavos de desconto
        p_addition_cents: 0,
        p_payment_method: 'pix',
        p_user_id: userId
      })
    );

    const results = await Promise.all(promises);
    
    // Apenas 1 deve ter sucesso, os demais devem falhar com erro de "already paid"
    const successes = results.filter(r => !r.error);
    const failures = results.filter(r => r.error);

    if (failures.length > 0) {
      console.log('Checkout Failures:', failures.map(f => f.error));
    }

    expect(successes.length).toBe(1);
    expect(failures.length).toBe(4);
    expect(failures[0].error!.message).toContain('already paid or completed');

    // Verificar appointment
    const { data: updatedAppt } = await supabase.from('appointments').select('*').eq('id', appointmentId).single();
    expect(updatedAppt!.status).toBe('completed');
    expect(updatedAppt!.payment_status).toBe('paid');
    expect(updatedAppt!.final_price_cents).toBe(30); // 50 - 20

    // Verificar transactions
    const { data: txs } = await supabase.from('transactions').select('*').eq('appointment_id', appointmentId);
    expect(txs!.length).toBe(1);
    expect(txs![0].type).toBe('payment');
    expect(txs![0].amount_cents).toBe(30);

    // Verificar comissão gerada (deve ser 50% de 30 = 15)
    const { data: comms } = await supabase.from('commissions').select('*').eq('appointment_id', appointmentId);
    expect(comms!.length).toBe(1);
    expect(comms![0].base_amount_cents).toBe(30);
    expect(comms![0].commission_percentage).toBe(50);
    expect(comms![0].amount_cents).toBe(15);
    expect(comms![0].status).toBe('pending');

    // Verificar CRM
    const { data: customerData } = await supabase.from('customers').select('total_revenue').eq('id', customerId).single();
    expect(customerData!.total_revenue).toBe(30);
  });

  test('Refund: Reverte receita CRM e estorna comissão', async () => {
    const { data: user } = await supabase.from('employee_profiles').select('user_id').eq('id', EMPLOYEE_ID).single();
    const userId = user!.user_id;

    // Refund
    const { data, error } = await supabase.rpc('process_appointment_refund', {
      p_appointment_id: appointmentId,
      p_user_id: userId
    });

    expect(error).toBeNull();

    // Verifica appointment
    const { data: updatedAppt } = await supabase.from('appointments').select('status, payment_status').eq('id', appointmentId).single();
    expect(updatedAppt!.status).toBe('completed'); // Permanece completed!
    expect(updatedAppt!.payment_status).toBe('refunded'); // Mas pagamento estornado

    // Verifica transactions
    const { data: txs } = await supabase.from('transactions').select('*').eq('appointment_id', appointmentId).order('created_at', { ascending: true });
    expect(txs!.length).toBe(2);
    expect(txs![1].type).toBe('refund');
    expect(txs![1].amount_cents).toBe(30); // Valor estornado é positivo no ledger

    // Verifica comissão
    const { data: comms } = await supabase.from('commissions').select('status').eq('appointment_id', appointmentId).eq('type', 'commission').single();
    expect(comms!.status).toBe('cancelled'); // Pendente foi cancelada

    // Verifica CRM
    const { data: customerData } = await supabase.from('customers').select('total_revenue, total_visits').eq('id', customerId).single();
    expect(customerData!.total_revenue).toBe(0); // Voltou para 0
    expect(customerData!.total_visits).toBe(1); // Visita não foi apagada!
  });


});
