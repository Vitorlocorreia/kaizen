import { createClient } from '@/lib/supabase/server'
import { getCurrentOrgId, requirePermission, hasPermission, AppRole } from '@/lib/permissions'
import { CommissionsManager } from './commissions-manager'
import { redirect } from 'next/navigation'

export default async function CommissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ branch?: string; employee?: string; start?: string; end?: string }>
}) {
  const orgId = await getCurrentOrgId()
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  // 1. Obter role do usuário
  const { data: member } = await supabase
    .from('organization_members')
    .select('role')
    .eq('organization_id', orgId)
    .eq('user_id', user.id)
    .single()

  const role = (member?.role || 'professional') as AppRole
  const isManager = ['owner', 'manager'].includes(role)

  // 2. Validar permissão de acordo com o papel
  if (isManager) {
    await requirePermission(orgId, 'commissions.view')
  } else {
    await requirePermission(orgId, 'commissions.view.own')
  }

  // 3. Se não for gestor, filtra pelo seu próprio perfil de profissional
  let employeeProfileId = null
  if (!isManager) {
    const { data: profile } = await supabase
      .from('employee_profiles')
      .select('id')
      .eq('organization_id', orgId)
      .eq('user_id', user.id)
      .maybeSingle()

    if (profile) {
      employeeProfileId = profile.id
    }
  }

  return (
    <CommissionsManager
      isManager={isManager}
      currentEmployeeProfileId={employeeProfileId}
    />
  )
}
