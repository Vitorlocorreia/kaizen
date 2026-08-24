import { createClient } from '@/lib/supabase/server'
import { CalendarView } from '@/components/calendar/CalendarView'
import { redirect } from 'next/navigation'

export const metadata = {
  title: 'Agenda — Kaizen',
  description: 'Visualize e gerencie os agendamentos da unidade.',
}

export default async function CalendarPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get user's orgs
  const { data: members } = await supabase
    .from('organization_members')
    .select('organization_id')
    .eq('user_id', user.id)

  const orgIds = members?.map((m: any) => m.organization_id) || []
  
  if (orgIds.length === 0) {
    redirect('/onboarding')
  }

  // Get active services for the organizations
  const { data: services } = await supabase
    .from('services')
    .select('id, name, duration_minutes, price, organization_id')
    .in('organization_id', orgIds)
    .order('name')

  // Get employees profiles
  const { data: employees } = await supabase
    .from('employee_profiles')
    .select('id, name, organization_id')
    .in('organization_id', orgIds)
    .order('name')

  return (
    <div className="flex flex-col h-full">
      <CalendarView 
        services={services || []} 
        employees={employees || []} 
      />
    </div>
  )
}
