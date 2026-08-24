'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { requirePermission, getCurrentOrgId } from '@/lib/permissions'

export interface CustomerAttachmentItem {
  id: string
  organization_id: string
  customer_id: string
  file_url: string
  file_name?: string | null
  file_size_bytes?: number | null
  category: 'cut_reference' | 'beard_reference' | 'before_after' | 'general'
  caption?: string | null
  created_by?: string | null
  created_at: string
}

export async function listCustomerAttachments(customerId: string): Promise<{ data?: CustomerAttachmentItem[]; error?: string }> {
  try {
    const orgId = await getCurrentOrgId()
    try {
      await requirePermission(orgId, 'customers.view')
    } catch (e: any) {
      if (e.message.includes('Missing permission')) {
        await requirePermission(orgId, 'customers.view.own')
      } else {
        return { error: e.message }
      }
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from('customer_attachments')
      .select('*')
      .eq('organization_id', orgId)
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })

    if (error) return { error: error.message }
    return { data: data as CustomerAttachmentItem[] }
  } catch (err: any) {
    return { error: err.message || 'Erro ao carregar fotos do cliente.' }
  }
}

export async function uploadCustomerAttachment(customerId: string, formData: FormData) {
  try {
    const orgId = await getCurrentOrgId()
    try {
      await requirePermission(orgId, 'customers.manage')
    } catch (e: any) {
      return { error: e.message }
    }

    const file = formData.get('file') as File | null
    const caption = formData.get('caption') as string | null
    const category = (formData.get('category') as string) || 'cut_reference'

    if (!file || file.size === 0) {
      return { error: 'Nenhum arquivo de imagem foi selecionado.' }
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // 1. Gerar nome de arquivo único
    const fileExt = file.name.split('.').pop() || 'jpg'
    const fileName = `${orgId}/${customerId}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`

    // 2. Upload para o bucket
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const { error: uploadErr } = await supabase.storage
      .from('customer-photos')
      .upload(fileName, buffer, {
        contentType: file.type || 'image/jpeg',
        upsert: true,
      })

    if (uploadErr) {
      return { error: `Erro no upload: ${uploadErr.message}` }
    }

    // 3. Obter URL pública
    const { data: { publicUrl } } = supabase.storage
      .from('customer-photos')
      .getPublicUrl(fileName)

    // 4. Inserir em customer_attachments
    const { data: inserted, error: dbErr } = await supabase
      .from('customer_attachments')
      .insert({
        organization_id: orgId,
        customer_id: customerId,
        file_url: publicUrl,
        file_name: file.name,
        file_size_bytes: file.size,
        category,
        caption: caption?.trim() || null,
        created_by: user?.id,
      })
      .select()
      .single()

    if (dbErr) {
      return { error: `Erro ao registrar anexo: ${dbErr.message}` }
    }

    revalidatePath(`/customers/${customerId}`)
    return { data: inserted, success: true }
  } catch (err: any) {
    return { error: err.message || 'Erro inesperado ao salvar foto.' }
  }
}

export async function deleteCustomerAttachment(attachmentId: string, customerId: string) {
  try {
    const orgId = await getCurrentOrgId()
    try {
      await requirePermission(orgId, 'customers.manage')
    } catch (e: any) {
      return { error: e.message }
    }

    const supabase = await createClient()
    const { error } = await supabase
      .from('customer_attachments')
      .delete()
      .eq('id', attachmentId)
      .eq('organization_id', orgId)
      .eq('customer_id', customerId)

    if (error) return { error: error.message }

    revalidatePath(`/customers/${customerId}`)
    return { success: true }
  } catch (err: any) {
    return { error: err.message || 'Erro ao excluir foto.' }
  }
}
