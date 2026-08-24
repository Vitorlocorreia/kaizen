import { createClient } from './supabase/server';

export type AppRole = 'owner' | 'manager' | 'receptionist' | 'professional';

export type Action =
  | 'organization.view'
  | 'organization.manage'
  | 'organization.delete'
  | 'branches.view'
  | 'branches.manage'
  | 'team.view'
  | 'team.invite'
  | 'team.update'
  | 'team.deactivate'
  | 'services.view'
  | 'services.create'
  | 'services.update'
  | 'services.archive'
  | 'appointments.view'
  | 'appointments.view.own'
  | 'appointments.manage'
  | 'customers.view'
  | 'customers.view.own'
  | 'customers.manage'
  | 'finance.view'
  | 'finance.create_checkout'
  | 'finance.edit'
  | 'dre.view'
  | 'commissions.view'
  | 'commissions.view.own'
  | 'commissions.edit'
  | 'gamification.view.own'
  | 'loyalty.view.own'
  | 'loyalty.manage'
  | 'cashback.view.own'
  | 'cashback.manage'
  | 'cashback.manual_edit'
  | 'pricing.edit'
  | 'employees.manage'
  | 'permissions.edit'
  | 'analytics.view';

const RolePermissions: Record<AppRole, Action[]> = {
  owner: [
    'organization.view',
    'organization.manage',
    'organization.delete',
    'branches.view',
    'branches.manage',
    'team.view',
    'team.invite',
    'team.update',
    'team.deactivate',
    'services.view',
    'services.create',
    'services.update',
    'services.archive',
    'appointments.view',
    'appointments.manage',
    'customers.view',
    'customers.manage',
    'finance.view',
    'finance.create_checkout',
    'finance.edit',
    'dre.view',
    'commissions.view',
    'commissions.edit',
    'loyalty.manage',
    'cashback.manage',
    'cashback.manual_edit',
    'pricing.edit',
    'employees.manage',
    'permissions.edit',
    'analytics.view',
  ],
  manager: [
    'organization.view',
    'branches.view',
    'branches.manage',
    'team.view',
    'team.invite',
    'team.update',
    'team.deactivate',
    'services.view',
    'services.create',
    'services.update',
    'services.archive',
    'appointments.view',
    'appointments.manage',
    'customers.view',
    'customers.manage',
    'finance.view',
    'finance.create_checkout',
    'finance.edit', // Manager can edit finance/refunds
    'dre.view',
    'commissions.view',
    'commissions.edit',
    'loyalty.manage',
    'cashback.manage',
    'cashback.manual_edit',
    'pricing.edit',
    'employees.manage',
    'analytics.view',
  ],
  receptionist: [
    'organization.view',
    'branches.view',
    'team.view',
    'services.view',
    'appointments.view',
    'appointments.manage',
    'customers.view',
    'customers.manage',
    'finance.create_checkout', // Checkouts only
    'loyalty.manage', // Reedeming points
    'cashback.manage',
    'analytics.view',
  ],
  professional: [
    'organization.view',
    'branches.view',
    'team.view',
    'services.view',
    'appointments.view.own',
    'customers.view.own',
    'commissions.view.own',
    'gamification.view.own',
  ],
};

export function hasPermission(role: AppRole, action: Action): boolean {
  return RolePermissions[role].includes(action);
}

/**
 * Validates the currently authenticated user has the specified permission
 * within the given organization context.
 */
export async function requirePermission(organizationId: string, action: Action) {
  const supabase = await createClient();

  // 1. Authenticate user
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    throw new Error('Unauthorized');
  }

  // 2. Fetch user's membership strictly from DB (no frontend spoofing)
  const { data: membership, error: membershipError } = await supabase
    .from('organization_members')
    .select('role')
    .eq('organization_id', organizationId)
    .eq('user_id', user.id)
    .single();

  if (membershipError || !membership) {
    throw new Error('Forbidden: Not a member of this organization');
  }

  // 3. Validate permission
  const hasAccess = hasPermission(membership.role as AppRole, action);
  if (!hasAccess) {
    throw new Error(`Forbidden: Missing permission ${action}`);
  }

  return { user, role: membership.role as AppRole };
}

/**
 * Derives the organization context from the authenticated session.
 * For the MVP, returns the first organization the user belongs to.
 */
export async function getCurrentOrgId(): Promise<string> {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  
  if (authError || !user) {
    throw new Error('Unauthorized');
  }

  const { data: membership, error } = await supabase
    .from('organization_members')
    .select('organization_id')
    .eq('user_id', user.id)
    .limit(1)
    .single();

  if (error || !membership) {
    throw new Error('No organization found for user');
  }

  return membership.organization_id;
}

