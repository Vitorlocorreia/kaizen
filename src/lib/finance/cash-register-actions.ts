'use server'

import { createClient } from '@/lib/supabase/server';
import { requirePermission, getCurrentOrgId } from '@/lib/permissions';
import { revalidatePath } from 'next/cache';

export async function openCashRegister(branchId: string, initialCashCents: number) {
  const orgId = await getCurrentOrgId();
  const { user } = await requirePermission(orgId, 'finance.create_checkout');
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('cash_registers')
    .insert({
      organization_id: orgId,
      branch_id: branchId,
      opened_by: user.id,
      initial_cash_cents: initialCashCents,
      expected_cash_cents: initialCashCents,
      status: 'open'
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') { // Unique constraint violation on idx_cash_registers_one_open_per_branch
      throw new Error('Já existe um caixa aberto para esta unidade.');
    }
    console.error('Error opening cash register:', error);
    throw new Error('Falha ao abrir caixa.');
  }

  revalidatePath('/finance/cash-register');
  return data;
}

export async function closeCashRegister(cashRegisterId: string, actualCashCents: number) {
  const orgId = await getCurrentOrgId();
  const { user } = await requirePermission(orgId, 'finance.create_checkout');
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('cash_registers')
    .update({
      closed_by: user.id,
      closed_at: new Date().toISOString(),
      actual_cash_cents: actualCashCents,
      status: 'closed'
    })
    .eq('id', cashRegisterId)
    .eq('organization_id', orgId)
    .eq('status', 'open')
    .select()
    .single();

  if (error) {
    console.error('Error closing cash register:', error);
    throw new Error('Falha ao fechar caixa.');
  }

  revalidatePath('/finance/cash-register');
  return data;
}

export async function getCurrentCashRegister(branchId: string) {
  const orgId = await getCurrentOrgId();
  const { user } = await requirePermission(orgId, 'finance.create_checkout'); // Or finance.view? We will stick to checkout for now.
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('cash_registers')
    .select('*')
    .eq('branch_id', branchId)
    .eq('organization_id', orgId)
    .eq('status', 'open')
    .maybeSingle();

  if (error) {
    console.error('Error fetching cash register:', error);
    return null;
  }

  return data;
}

export async function getCashRegisterTransactions(cashRegisterId: string) {
  const orgId = await getCurrentOrgId();
  const { user } = await requirePermission(orgId, 'finance.create_checkout');
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('cash_register_id', cashRegisterId)
    .eq('organization_id', orgId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching transactions:', error);
    return [];
  }

  return data;
}
