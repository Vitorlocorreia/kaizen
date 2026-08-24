'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createOrganization(formData: FormData) {
  const supabase = await createClient()
  
  const orgName = formData.get('orgName') as string
  const branchName = formData.get('branchName') as string

  if (!orgName || !branchName) {
    redirect('/onboarding?error=Missing fields')
  }

  const slug = orgName.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now()

  // Execute RPC to create org and make user owner
  const { data: orgId, error: orgError } = await supabase.rpc('create_organization', {
    org_name: orgName,
    org_slug: slug,
  })

  if (orgError || !orgId) {
    console.error('Onboarding Error:', orgError)
    redirect('/onboarding?error=Failed to create organization')
  }

  const branchSlug = branchName.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now()

  // Create branch
  const { error: branchError } = await supabase
    .from('branches')
    .insert({
      organization_id: orgId,
      name: branchName,
      slug: branchSlug,
    })

  if (branchError) {
    console.error('Branch Error:', branchError)
    redirect('/onboarding?error=Failed to create branch')
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}
