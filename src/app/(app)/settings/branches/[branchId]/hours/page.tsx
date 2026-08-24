import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { BusinessHoursForm } from './form'

export default async function BranchHoursPage({ params }: { params: Promise<{ branchId: string }> }) {
  const resolvedParams = await params
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: branch, error: branchErr } = await supabase
    .from('branches')
    .select('*, organizations(id, name)')
    .eq('id', resolvedParams.branchId)
    .single()

  if (branchErr || !branch) {
    redirect('/settings/branches')
  }

  // Fetch existing hours
  const { data: hours } = await supabase
    .from('branch_business_hours')
    .select('*')
    .eq('branch_id', resolvedParams.branchId)
    .order('day_of_week')
    .order('open_time')

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Horário de Funcionamento</h1>
        <p className="text-muted-foreground">
          Configure os horários de operação da unidade {branch.name}.
        </p>
      </div>

      <div className="bg-white p-6 rounded-lg shadow border">
        <BusinessHoursForm 
          branchId={resolvedParams.branchId} 
          organizationId={branch.organization_id} 
          initialHours={hours || []} 
        />
      </div>
    </div>
  )
}
