'use server'

import { createClient } from '@/lib/supabase/server'
import { requirePermission } from '@/lib/permissions'
import { revalidatePath } from 'next/cache'

export async function createCategory(orgId: string, formData: FormData) {
  try {
    await requirePermission(orgId, 'services.create')
    const name = formData.get('name') as string
    
    if (!name) return { error: 'Nome é obrigatório' }

    const supabase = await createClient()
    const { error } = await supabase
      .from('service_categories')
      .insert({ organization_id: orgId, name })

    if (error) return { error: error.message }
    
    revalidatePath('/services', 'page')
    return { success: true }
  } catch (error: any) {
    return { error: error.message }
  }
}

export async function createService(orgId: string, formData: FormData) {
  try {
    await requirePermission(orgId, 'services.create')
    
    const category_id = formData.get('category_id') as string
    const name = formData.get('name') as string
    const duration_minutes = parseInt(formData.get('duration_minutes') as string, 10)
    const price = parseInt(formData.get('price') as string, 10) * 100 // Convert to cents

    if (!name || isNaN(duration_minutes) || isNaN(price)) {
      return { error: 'Dados inválidos' }
    }

    const supabase = await createClient()
    const { data: service, error } = await supabase
      .from('services')
      .insert({
        organization_id: orgId,
        category_id,
        name,
        duration_minutes,
        price,
      })
      .select('id')
      .single()

    if (error) return { error: error.message }
    
    // Also attach to the branch if branch_id was provided
    const branch_id = formData.get('branch_id') as string
    if (branch_id) {
      await supabase.from('service_branches').insert({
        service_id: service.id,
        branch_id
      })
    }
    
    revalidatePath('/services', 'page')
    return { success: true }
  } catch (error: any) {
    return { error: error.message }
  }
}
