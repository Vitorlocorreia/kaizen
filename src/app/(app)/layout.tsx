import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TenantProvider, Organization, Branch } from '@/lib/tenant'
import { Sidebar } from '@/components/layout/sidebar'
import { MobileHeader } from '@/components/layout/mobile-header'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch organizations the user belongs to
  const { data: members } = await supabase
    .from('organization_members')
    .select('organizations(id, name, slug)')
    .eq('user_id', user.id)

  const organizations = (members?.map((m: any) => m.organizations) || []) as Organization[]

  // If no orgs, force onboarding
  if (organizations.length === 0) {
    redirect('/onboarding')
  }

  const orgIds = organizations.map(o => o.id)

  // Fetch branches for all these organizations
  const { data: branchesData } = await supabase
    .from('branches')
    .select('id, organization_id, name, slug')
    .in('organization_id', orgIds)
    .eq('active', true)
    .order('name')

  const initialBranches: Record<string, Branch[]> = {}
  orgIds.forEach(id => { initialBranches[id] = [] })

  if (branchesData) {
    branchesData.forEach((b) => {
      if (initialBranches[b.organization_id]) {
        initialBranches[b.organization_id].push(b)
      }
    })
  }

  return (
    <TenantProvider organizations={organizations} initialBranches={initialBranches}>
      <div className="flex min-h-screen flex-col lg:flex-row bg-background">
        {/* Mobile Header (visible only on mobile/tablet < lg) */}
        <MobileHeader />

        {/* Desktop Sidebar (visible on lg+) */}
        <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
          <Sidebar />
        </aside>

        {/* Main Content Workspace */}
        <main className="flex-1 bg-[var(--surface-subtle)]/40 p-3 sm:p-6 overflow-y-auto max-h-screen">
          {children}
        </main>
      </div>
    </TenantProvider>
  )
}
