import { test, expect } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

const ORG_ID = '88b0809f-ba32-4d8a-97c2-1d7d270e3c57';
const BRANCH_ID = 'c6eaf3e5-e276-48d3-bb5e-d16ab4adaf78';
const EMPLOYEE_ID = '3a8aeed0-cd6f-4eb5-af92-407b1d919c8b'; // Barber A
const SERVICE_ID = '186e8d93-1da1-4c4a-a8c6-2c0e5f1f9fb8';

const TEST_RUN_OFFSET_DAYS = Math.floor(Math.random() * 1000) + 10;
const generateDate = (hour: number, minute: number = 0) => {
  const d = new Date('2026-08-20T00:00:00.000Z');
  d.setUTCDate(d.getUTCDate() + TEST_RUN_OFFSET_DAYS);
  d.setUTCHours(hour, minute, 0, 0);
  return d.toISOString();
};

test.describe.serial('Sprint 6: Quality Gate Advanced Finance', () => {
  let customerId: string;
  let appointmentId: string;
  let transactionId: string;

  test.beforeAll(async () => {
    // Cleanup
    await supabase.from('appointments').update({ status: 'canceled' }).ilike('client_name', 'S6ADV-%');
    await supabase.from('customers').delete().ilike('name', 'S6ADV-%');
    await supabase.from('cash_registers').delete().eq('status', 'open');

    // Setup Customer
    const randomPhone = `119888${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`;
    const { data: cust, error: custErr } = await supabase.from('customers').insert({
      organization_id: ORG_ID,
      name: 'S6ADV-Test Customer',
      phone: randomPhone,
      normalized_phone: randomPhone
    }).select().single();
    if (custErr) throw custErr;
    customerId = cust!.id;
  });

  test.afterAll(async () => {
    await supabase.from('cash_registers').delete().eq('branch_id', BRANCH_ID).eq('status', 'open');
  });

  test('Transactions Ledger Immutable (UPDATE/DELETE blocked)', async () => {
    const { data: user } = await supabase.from('employee_profiles').select('user_id').eq('id', EMPLOYEE_ID).single();
    const userId = user!.user_id;

    await supabase.from('cash_registers').update({ status: 'closed' }).eq('branch_id', BRANCH_ID).eq('status', 'open');

    // Open cash register
    await supabase.from('cash_registers').insert({
      organization_id: ORG_ID,
      branch_id: BRANCH_ID,
      opened_by: userId,
      initial_cash_cents: 0,
      expected_cash_cents: 0,
      status: 'open'
    });

    // Create appt
    const { data: appt, error: apptErr } = await supabase.from('appointments').insert({
      organization_id: ORG_ID,
      branch_id: BRANCH_ID,
      employee_id: EMPLOYEE_ID,
      service_id: SERVICE_ID,
      customer_id: customerId,
      client_name: 'S6ADV-Immutable',
      status: 'scheduled',
      scheduled_at: generateDate(14, 0),
      end_time: generateDate(14, 30),
      duration_minutes: 30,
      price_cents: 5000 
    }).select().single();
    
    if (apptErr || !appt) {
      console.log('--- INSERT FAILED ---');
      console.log('apptErr:', apptErr);
      console.log('appt:', appt);
    }
    
    expect(apptErr).toBeNull();
    
    appointmentId = appt!.id;

    // Checkout
    const { data: checkoutRes } = await supabase.rpc('process_appointment_checkout', {
      p_appointment_id: appointmentId,
      p_discount_cents: 0,
      p_addition_cents: 0,
      p_payment_method: 'cash',
      p_user_id: userId
    });

    expect(checkoutRes.success).toBe(true);
    transactionId = checkoutRes.transaction_id;

    // Attempt to UPDATE transaction
    const { error: updateErr } = await supabase.from('transactions')
      .update({ amount_cents: 10000 })
      .eq('id', transactionId);

    expect(updateErr).not.toBeNull();
    expect(updateErr!.message).toContain('append-only');

    // Attempt to DELETE transaction
    const { error: deleteErr } = await supabase.from('transactions')
      .delete()
      .eq('id', transactionId);

    expect(deleteErr).not.toBeNull();
    expect(deleteErr!.message).toContain('append-only');
  });

  test('Money Integrity: Negative math rejected during checkout', async () => {
    const { data: user } = await supabase.from('employee_profiles').select('user_id').eq('id', EMPLOYEE_ID).single();
    
    const { data: appt, error: apptErr } = await supabase.from('appointments').insert({
      organization_id: ORG_ID,
      branch_id: BRANCH_ID,
      employee_id: EMPLOYEE_ID,
      service_id: SERVICE_ID,
      client_name: 'S6ADV-Negative',
      status: 'scheduled',
      scheduled_at: generateDate(16, 0),
      end_time: generateDate(16, 30),
      duration_minutes: 30,
      price_cents: 5000 
    }).select().single();
    expect(apptErr).toBeNull();

    // Discount > Price (final_price < 0)
    const { error: checkoutErr } = await supabase.rpc('process_appointment_checkout', {
      p_appointment_id: appt!.id,
      p_discount_cents: 6000,
      p_addition_cents: 0,
      p_payment_method: 'cash',
      p_user_id: user!.user_id
    });

    expect(checkoutErr).not.toBeNull();
    expect(checkoutErr!.message).toContain('Final price cannot be negative');
  });

  test('Commission Rules Idempotency & Fallbacks', async () => {
    const { data: user } = await supabase.from('employee_profiles').select('user_id').eq('id', EMPLOYEE_ID).single();
    
    // Clear rules
    await supabase.from('employee_commission_rules').delete().eq('employee_profile_id', EMPLOYEE_ID);

    // Rule 1: Default (Service = NULL) 20%
    await supabase.from('employee_commission_rules').insert({
      organization_id: ORG_ID,
      employee_profile_id: EMPLOYEE_ID,
      commission_percentage: 20
    });

    const { data: appt1, error: apptErr } = await supabase.from('appointments').insert({
      organization_id: ORG_ID,
      branch_id: BRANCH_ID,
      employee_id: EMPLOYEE_ID,
      service_id: SERVICE_ID,
      client_name: 'S6ADV-Comm1',
      status: 'scheduled',
      scheduled_at: generateDate(17, 0),
      end_time: generateDate(17, 30),
      duration_minutes: 30,
      price_cents: 10000 
    }).select().single();
    
    if (apptErr || !appt1) {
      console.log('--- INSERT FAILED ---');
      console.log('apptErr:', apptErr);
      console.log('appt1:', appt1);
    }
    
    expect(apptErr).toBeNull();

    await supabase.rpc('process_appointment_checkout', {
      p_appointment_id: appt1!.id,
      p_discount_cents: 0,
      p_addition_cents: 0,
      p_payment_method: 'cash',
      p_user_id: user!.user_id
    });

    const { data: comm1 } = await supabase.from('commissions').select('*').eq('appointment_id', appt1!.id).single();
    expect(comm1!.commission_percentage).toBe(20);
    expect(comm1!.amount_cents).toBe(Math.round(appt1!.price_cents * 0.20));

    // Change Rule to 50%
    await supabase.from('employee_commission_rules').update({ commission_percentage: 50 }).eq('employee_profile_id', EMPLOYEE_ID);

    // Assert historical commission not changed
    const { data: historicalComm } = await supabase.from('commissions').select('*').eq('appointment_id', appt1!.id).single();
    expect(historicalComm!.commission_percentage).toBe(20);
    expect(historicalComm!.amount_cents).toBe(Math.round(appt1!.price_cents * 0.20));
  });
});
