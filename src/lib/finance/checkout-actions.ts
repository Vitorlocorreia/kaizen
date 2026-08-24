'use server'

import { createClient } from '@/lib/supabase/server';
import { requirePermission, getCurrentOrgId } from '@/lib/permissions';
import { revalidatePath } from 'next/cache';

export async function processCheckout(params: {
  appointmentId: string;
  discountCents: number;
  additionCents: number;
  paymentMethod: 'cash' | 'pix' | 'credit' | 'debit';
}) {
  const orgId = await getCurrentOrgId();
  const { user } = await requirePermission(orgId, 'finance.create_checkout');
  const supabase = await createClient();

  const { data, error } = await supabase.rpc('process_appointment_checkout', {
    p_appointment_id: params.appointmentId,
    p_discount_cents: params.discountCents,
    p_addition_cents: params.additionCents,
    p_payment_method: params.paymentMethod,
    p_user_id: user.id
  });

  if (error) {
    console.error('Error processing checkout:', error);
    throw new Error(error.message || 'Failed to process checkout');
  }

  revalidatePath('/agenda');
  revalidatePath('/finance');
  
  return data;
}

export async function processRefund(params: {
  appointmentId: string;
}) {
  const orgId = await getCurrentOrgId();
  // Refund requires a higher permission, or at least we can use finance.edit
  const { user } = await requirePermission(orgId, 'finance.edit');
  const supabase = await createClient();

  const { data, error } = await supabase.rpc('process_appointment_refund', {
    p_appointment_id: params.appointmentId,
    p_user_id: user.id
  });

  if (error) {
    console.error('Error processing refund:', error);
    throw new Error(error.message || 'Failed to process refund');
  }

  revalidatePath('/agenda');
  revalidatePath('/finance');
  
  return data;
}
