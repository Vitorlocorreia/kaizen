'use server'

import { createClient } from '@/lib/supabase/server'
import { requirePermission } from '@/lib/permissions'
import { BusinessHoursSchema } from '@/lib/schemas/scheduling'
import { revalidatePath } from 'next/cache'

export async function saveBusinessHours(orgId: string, branchId: string, hours: any[]) {
  try {
    await requirePermission(orgId, 'branches.manage')

    // Validate using Zod
    const validatedHours = hours.map(h => BusinessHoursSchema.parse({
      branch_id: branchId,
      day_of_week: h.day_of_week,
      open_time: h.open_time,
      close_time: h.close_time
    }))

    const supabase = await createClient()

    // Delete existing hours
    const { error: delError } = await supabase
      .from('branch_business_hours')
      .delete()
      .eq('branch_id', branchId)

    if (delError) {
      return { error: 'Failed to clear old hours: ' + delError.message }
    }

    if (validatedHours.length > 0) {
      const { error: insError } = await supabase
        .from('branch_business_hours')
        .insert(validatedHours.map(vh => ({
          organization_id: orgId,
          ...vh
        })))

      if (insError) {
        return { error: 'Failed to save new hours: ' + insError.message }
      }
    }

    revalidatePath(`/settings/branches/${branchId}/hours`)
    return { success: true }
  } catch (e: any) {
    return { error: e.message }
  }
}
