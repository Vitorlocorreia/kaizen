import { createClient } from '@/lib/supabase/server'
import { OrganizationForm } from './organization-form'

export default async function OrganizationSettingsPage() {
  const supabase = await createClient()
  
  // Actually, we could use the TenantProvider Context but this is a server component.
  // We don't have the "active" organization in the URL. So we will fetch the first organization the user has access to.
  // This is a known limitation when not storing active org in a cookie. For now we will rely on a wrapper client component to provide the ID, or we fetch it here.
  
  // Let's create a Client Component wrapper that passes the activeOrganization to the form, 
  // or we can just render the form and the form itself uses the TenantContext.
  
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Configurações da Barbearia</h3>
        <p className="text-sm text-muted-foreground">
          Gerencie o nome, link e informações principais.
        </p>
      </div>
      
      <OrganizationFetcher />
    </div>
  )
}

import { OrganizationFetcher } from './organization-fetcher'
