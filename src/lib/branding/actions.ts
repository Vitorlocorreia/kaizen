'use server'

import { createClient } from '@/lib/supabase/server'
import { requirePermission } from '@/lib/permissions'
import { z } from 'zod'

const brandingSchema = z.object({
  organizationId: z.string().uuid(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid HEX color'),
  secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid HEX color'),
  themePreset: z.enum(['modern', 'warm', 'minimal']),
})

export async function updateTenantBranding(input: z.infer<typeof brandingSchema>) {
  const { organizationId, primaryColor, secondaryColor, themePreset } = brandingSchema.parse(input)
  
  await requirePermission(organizationId, 'organization.manage') // Owner/Manager

  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('tenant_branding')
    .update({
      primary_color: primaryColor,
      secondary_color: secondaryColor,
      theme_preset: themePreset
    })
    .eq('organization_id', organizationId)

  if (error) {
    console.error('Error updating branding:', error)
    throw new Error('Failed to update branding')
  }

  return true
}

export async function getTenantBranding(orgId: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('tenant_branding')
    .select('*')
    .eq('organization_id', orgId)
    .single()
    
  if (error) {
    // Return null if not found, let UI handle defaults
    return null
  }
  
  return data
}
