'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { requirePermission, getCurrentOrgId } from '@/lib/permissions'
import { z } from 'zod'

const BranchSettingsSchema = z.object({
  slot_interval: z.coerce.number()
    .min(5, "Mínimo 5 minutos")
    .max(60, "Máximo 60 minutos")
    .refine(val => val % 5 === 0, "Deve ser múltiplo de 5")
})

export async function getBranchSettings(branchId: string) {
  const orgId = await getCurrentOrgId()
  try {
    await requirePermission(orgId, 'branches.view')
  } catch (e: any) {
    return { error: e.message }
  }

  const supabase = await createClient()

  // First verify branch belongs to org
  const { data: branch } = await supabase
    .from('branches')
    .select('id')
    .eq('id', branchId)
    .eq('organization_id', orgId)
    .single()

  if (!branch) {
    return { error: 'Filial não encontrada ou sem permissão' }
  }

  const { data, error } = await supabase
    .from('branch_settings')
    .select('slot_interval')
    .eq('branch_id', branchId)
    .maybeSingle()

  if (error) return { error: error.message }
  
  // Return default 30 if not set yet
  return { data: data || { slot_interval: 30 } }
}

export async function saveBranchSettings(branchId: string, formData: FormData) {
  const orgId = await getCurrentOrgId()
  try {
    await requirePermission(orgId, 'branches.manage')
  } catch (e: any) {
    return { error: e.message }
  }

  const supabase = await createClient()

  // Verify branch belongs to org
  const { data: branch } = await supabase
    .from('branches')
    .select('id')
    .eq('id', branchId)
    .eq('organization_id', orgId)
    .single()

  if (!branch) {
    return { error: 'Filial não encontrada ou sem permissão' }
  }

  const rawData = {
    slot_interval: formData.get('slot_interval')
  }

  const validated = BranchSettingsSchema.safeParse(rawData)
  if (!validated.success) {
    return { error: 'Dados inválidos', details: validated.error.flatten().fieldErrors }
  }

  const { error } = await supabase.from('branch_settings').upsert({
    branch_id: branchId,
    slot_interval: validated.data.slot_interval,
    updated_at: new Date().toISOString()
  }, { onConflict: 'branch_id' })

  if (error) return { error: error.message }
  
  revalidatePath(`/settings/branches/${branchId}/settings`)
  revalidatePath('/calendar')
  return { success: true }
}
