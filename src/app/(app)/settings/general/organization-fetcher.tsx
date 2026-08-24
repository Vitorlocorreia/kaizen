'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useTenant } from '@/lib/tenant'
import { OrganizationForm } from './organization-form'
import { Skeleton } from '@/components/ui/skeleton'

export function OrganizationFetcher() {
  const { activeOrganization } = useTenant()
  const [orgData, setOrgData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadOrg() {
      if (!activeOrganization) return
      
      setLoading(true)
      const supabase = createClient()
      const { data } = await supabase
        .from('organizations')
        .select('*')
        .eq('id', activeOrganization.id)
        .single()
        
      setOrgData(data)
      setLoading(false)
    }
    loadOrg()
  }, [activeOrganization])

  if (!activeOrganization) return <p>Nenhuma organização selecionada.</p>
  if (loading) return <div className="space-y-4 max-w-xl"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>
  if (!orgData) return <p>Erro ao carregar dados.</p>

  return <OrganizationForm organization={orgData} />
}
