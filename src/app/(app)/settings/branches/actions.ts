'use server'

import { createClient } from '@/lib/supabase/server'
import { requirePermission } from '@/lib/permissions'
import { z } from 'zod'
import { revalidatePath } from 'next/cache'

const branchSchema = z.object({
  name: z.string().min(2, "Nome deve ter no mínimo 2 caracteres"),
  slug: z.string().min(2, "Slug inválido").regex(/^[a-z0-9-]+$/, "Apenas letras minúsculas, números e hífens"),
  phone: z.string().optional(),
  email: z.string().email("E-mail inválido").optional().or(z.literal('')),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postal_code: z.string().optional(),
  timezone: z.string().default('America/Sao_Paulo'),
  active: z.boolean().default(true),
})

export async function createBranch(orgId: string, formData: FormData) {
  try {
    await requirePermission(orgId, 'branches.manage')
    
    const parsed = branchSchema.parse({
      name: formData.get('name'),
      slug: formData.get('slug'),
      phone: formData.get('phone'),
      email: formData.get('email'),
      address: formData.get('address'),
      city: formData.get('city'),
      state: formData.get('state'),
      postal_code: formData.get('postal_code'),
      timezone: formData.get('timezone') || 'America/Sao_Paulo',
      active: formData.get('active') === 'true',
    })

    const supabase = await createClient()

    const { error } = await supabase
      .from('branches')
      .insert({
        organization_id: orgId,
        ...parsed,
      })

    if (error) {
      if (error.code === '23505') {
        return { error: 'Este slug já está em uso por outra unidade.' }
      }
      return { error: error.message }
    }

    revalidatePath('/', 'layout')
    return { success: true }
  } catch (error: any) {
    return { error: error.message }
  }
}

export async function updateBranch(orgId: string, branchId: string, formData: FormData) {
  try {
    await requirePermission(orgId, 'branches.manage')
    
    const parsed = branchSchema.parse({
      name: formData.get('name'),
      slug: formData.get('slug'),
      phone: formData.get('phone'),
      email: formData.get('email'),
      address: formData.get('address'),
      city: formData.get('city'),
      state: formData.get('state'),
      postal_code: formData.get('postal_code'),
      timezone: formData.get('timezone') || 'America/Sao_Paulo',
      active: formData.get('active') === 'true',
    })

    const supabase = await createClient()

    const { error } = await supabase
      .from('branches')
      .update(parsed)
      .eq('id', branchId)
      .eq('organization_id', orgId)

    if (error) {
      if (error.code === '23505') {
        return { error: 'Este slug já está em uso por outra unidade.' }
      }
      return { error: error.message }
    }

    revalidatePath('/', 'layout')
    return { success: true }
  } catch (error: any) {
    return { error: error.message }
  }
}
