'use server'

import { createClient } from '@/lib/supabase/server';
import { requirePermission, getCurrentOrgId } from '@/lib/permissions';
import { revalidatePath } from 'next/cache';

export async function getCommissions(branchId: string, employeeProfileId?: string | null) {
  const orgId = await getCurrentOrgId();
  // We assume the caller has basic access. If they are filtering by employeeProfileId, it's either themselves or a manager.
  const supabase = await createClient();

  let query = supabase
    .from('commissions')
    .select(`
      *,
      employee_profiles(name),
      appointments(services(name), scheduled_at)
    `)
    .eq('organization_id', orgId)
    .eq('branch_id', branchId)
    .order('created_at', { ascending: false });

  if (employeeProfileId) {
    query = query.eq('employee_profile_id', employeeProfileId);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching commissions:', error);
    throw new Error('Falha ao buscar comissões.');
  }

  return data;
}

export async function markCommissionPaid(commissionId: string) {
  const orgId = await getCurrentOrgId();
  const { user } = await requirePermission(orgId, 'finance.edit'); // Only managers can pay
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('commissions')
    .update({ status: 'paid', updated_at: new Date().toISOString() })
    .eq('id', commissionId)
    .eq('organization_id', orgId)
    .select();

  if (error) {
    console.error('Error paying commission:', error);
    throw new Error('Falha ao pagar comissão.');
  }

  revalidatePath('/commissions');
  revalidatePath('/finance');
  
  return data;
}
