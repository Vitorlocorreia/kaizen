'use server';

import { createClient } from '@/lib/supabase/server';
import { requirePermission, getCurrentOrgId } from '@/lib/permissions';

export type DateRange = {
  start: Date;
  end: Date;
};

export async function fetchExecutiveMetrics(branchId: string, range: DateRange) {
  const orgId = await getCurrentOrgId();
  await requirePermission(orgId, 'analytics.view');

  const supabase = await createClient();
  
  const { data, error } = await supabase.rpc('get_executive_metrics', {
    p_branch_id: branchId,
    p_start_date: range.start.toISOString(),
    p_end_date: range.end.toISOString()
  });

  if (error) {
    throw new Error('Failed to fetch executive metrics: ' + error.message);
  }

  return data;
}

export async function fetchCrmAnalytics(branchId: string, range: DateRange) {
  const orgId = await getCurrentOrgId();
  await requirePermission(orgId, 'analytics.view');

  const supabase = await createClient();
  
  const { data, error } = await supabase.rpc('get_crm_analytics', {
    p_branch_id: branchId,
    p_start_date: range.start.toISOString(),
    p_end_date: range.end.toISOString()
  });

  if (error) {
    throw new Error('Failed to fetch CRM analytics: ' + error.message);
  }

  return data;
}

export async function fetchFinanceAnalytics(branchId: string, range: DateRange) {
  const orgId = await getCurrentOrgId();
  // Finance requires stricter permission
  await requirePermission(orgId, 'finance.view');

  const supabase = await createClient();
  
  const { data, error } = await supabase.rpc('get_finance_analytics', {
    p_branch_id: branchId,
    p_start_date: range.start.toISOString(),
    p_end_date: range.end.toISOString()
  });

  if (error) {
    throw new Error('Failed to fetch finance analytics: ' + error.message);
  }

  return data;
}

export async function fetchSchedulingAnalytics(branchId: string, range: DateRange) {
  const orgId = await getCurrentOrgId();
  await requirePermission(orgId, 'analytics.view');

  const supabase = await createClient();
  
  const { data, error } = await supabase.rpc('get_scheduling_analytics', {
    p_branch_id: branchId,
    p_start_date: range.start.toISOString(),
    p_end_date: range.end.toISOString()
  });

  if (error) {
    throw new Error('Failed to fetch scheduling analytics: ' + error.message);
  }

  return data;
}
