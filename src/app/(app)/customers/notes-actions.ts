'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { requirePermission, getCurrentOrgId } from '@/lib/permissions'
import { z } from 'zod'

const NoteSchema = z.object({
  content: z.string().min(1, "O conteúdo não pode estar vazio")
})

export async function addNote(customerId: string, formData: FormData) {
  const orgId = await getCurrentOrgId()
  try {
    // Receptionist+ can add notes
    await requirePermission(orgId, 'customers.manage')
  } catch (e: any) {
    return { error: e.message }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const rawData = {
    content: formData.get('content')
  }

  const validated = NoteSchema.safeParse(rawData)
  if (!validated.success) {
    return { error: 'Dados inválidos', details: validated.error.flatten().fieldErrors }
  }

  const { error } = await supabase.from('customer_notes').insert({
    organization_id: orgId,
    customer_id: customerId,
    content: validated.data.content,
    created_by: user?.id
  })

  if (error) return { error: error.message }
  
  revalidatePath(`/customers/${customerId}`)
  return { success: true }
}

export async function listNotes(customerId: string) {
  const orgId = await getCurrentOrgId()
  try {
    await requirePermission(orgId, 'customers.view')
  } catch (e: any) {
    return { error: e.message }
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('customer_notes')
    .select('id, content, created_at, created_by')
    .eq('customer_id', customerId)
    .eq('organization_id', orgId)
    .order('created_at', { ascending: false })

  if (error) return { error: error.message }
  return { data }
}
