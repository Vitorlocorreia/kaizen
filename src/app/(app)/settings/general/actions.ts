'use server'

import { createClient } from '@/lib/supabase/server'
import { requirePermission } from '@/lib/permissions'
import { z } from 'zod'
import { revalidatePath } from 'next/cache'

const orgSchema = z.object({
  name: z.string().min(2, "Nome deve ter no mínimo 2 caracteres"),
  slug: z.string().min(2, "Slug inválido").regex(/^[a-z0-9-]+$/, "Apenas letras minúsculas, números e hífens"),
  phone: z.string().optional(),
  email: z.string().email("E-mail inválido").optional().or(z.literal('')),
  document: z.string().optional(),
  locale: z.string().default('pt-BR'),
  primary_color: z.string().optional(),
})

export async function updateOrganization(orgId: string, formData: FormData) {
  try {
    await requirePermission(orgId, 'organization.manage')
    
    const parsed = orgSchema.parse({
      name: formData.get('name'),
      slug: formData.get('slug'),
      phone: formData.get('phone'),
      email: formData.get('email'),
      document: formData.get('document'),
      locale: formData.get('locale'),
      primary_color: formData.get('primary_color'),
    })

    const supabase = await createClient()

    const { error } = await supabase
      .from('organizations')
      .update(parsed)
      .eq('id', orgId)

    if (error) {
      if (error.code === '23505') {
        return { error: 'Este slug já está em uso por outra barbearia.' }
      }
      return { error: error.message }
    }

    revalidatePath('/', 'layout')
    return { success: true }
  } catch (error: any) {
    return { error: error.message }
  }
}
