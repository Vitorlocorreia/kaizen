import { createAdminClient } from '@/lib/supabase/admin'
import { format, formatInTimeZone } from 'date-fns-tz'
import { ptBR } from 'date-fns/locale'

export interface NotificationPayload {
  customer_name?: string
  branch_name?: string
  service_name?: string
  professional_name?: string
  appointment_date?: string
  appointment_time?: string
  manage_booking_url?: string
}

export function renderTemplate(template: string, payload: NotificationPayload): string {
  let rendered = template
  const allowedKeys: (keyof NotificationPayload)[] = [
    'customer_name',
    'branch_name',
    'service_name',
    'professional_name',
    'appointment_date',
    'appointment_time',
    'manage_booking_url'
  ]

  for (const key of allowedKeys) {
    const value = payload[key] || ''
    // Replace all occurrences of {{key}}
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g')
    rendered = rendered.replace(regex, value)
  }

  return rendered
}

export async function processNotificationBatch(workerId: string) {
  const supabase = createAdminClient()
  
  // 1. Claim jobs atomically using Postgres RPC
  const { data: jobs, error: claimError } = await supabase.rpc('claim_notification_jobs', {
    p_batch_size: 50,
    p_worker_id: workerId,
    p_lease_timeout_minutes: 10
  })

  if (claimError) {
    console.error('[Notification Worker] Error claiming jobs:', claimError)
    return { processed: 0, errors: 1 }
  }

  if (!jobs || jobs.length === 0) {
    return { processed: 0, errors: 0 }
  }

  let successCount = 0
  let errorCount = 0

  // 2. Process each job
  const { WhatsAppMockProvider } = await import('./providers/whatsapp')
  const provider = new WhatsAppMockProvider()

  for (const job of jobs) {
    try {
      // 3. Re-validate appointment context if necessary
      // (For reminders, ensure appointment isn't cancelled and time matches)
      if (job.event_type.startsWith('appointment.')) {
        const { data: appointment } = await supabase
          .from('appointments')
          .select('status, scheduled_at')
          .eq('id', job.appointment_id)
          .single()

        if (!appointment) {
          await markJobFailed(job.id, 'APPOINTMENT_NOT_FOUND', 'Appointment no longer exists', true)
          continue
        }

        if (appointment.status === 'cancelled' && job.event_type !== 'appointment.cancelled') {
          // If the job is not a cancellation notification, and the appointment is cancelled, we skip it
          await supabase.from('notification_jobs').update({ status: 'cancelled' }).eq('id', job.id)
          continue
        }
      }

      // 4. Send via Provider
      const startTime = Date.now()
      const result = await provider.send({
        recipient: job.recipient,
        content: job.rendered_content,
        idempotencyKey: job.idempotency_key
      })
      const durationMs = Date.now() - startTime

      // 5. Log Attempt
      await supabase.from('notification_delivery_attempts').insert({
        organization_id: job.organization_id,
        notification_job_id: job.id,
        provider: job.channel === 'whatsapp' ? 'whatsapp_mock' : 'unknown',
        provider_message_id: result.providerMessageId,
        attempt_number: job.attempt_count,
        status: result.status,
        error_code: result.errorCode,
        error_message: result.errorMessage,
        duration_ms: durationMs
      })

      // 6. Update Job Status
      if (result.status === 'success') {
        await supabase.from('notification_jobs').update({
          status: 'sent',
          processed_at: new Date().toISOString()
        }).eq('id', job.id)
        successCount++
      } else {
        const isPermanentError = result.errorCode === 'ERR_INVALID_NUMBER' // Simplified check
        await markJobFailed(job.id, result.errorCode || 'UNKNOWN_ERROR', result.errorMessage || 'Unknown error', isPermanentError, job.attempt_count, job.max_attempts)
        errorCount++
      }

    } catch (err) {
      console.error(`[Notification Worker] Unhandled error processing job ${job.id}:`, err)
      await markJobFailed(job.id, 'INTERNAL_ERROR', String(err), false, job.attempt_count, job.max_attempts)
      errorCount++
    }
  }

  return { processed: successCount, errors: errorCount }
}

async function markJobFailed(jobId: string, errorCode: string, errorMessage: string, isPermanent: boolean, currentAttempts: number = 1, maxAttempts: number = 5) {
  const supabase = createAdminClient()
  
  if (isPermanent || currentAttempts >= maxAttempts) {
    await supabase.from('notification_jobs').update({
      status: 'failed'
    }).eq('id', jobId)
  } else {
    // Calculate exponential backoff
    // 1m, 5m, 15m, 1h, 6h
    let delayMinutes = 1
    if (currentAttempts === 2) delayMinutes = 5
    if (currentAttempts === 3) delayMinutes = 15
    if (currentAttempts === 4) delayMinutes = 60
    if (currentAttempts >= 5) delayMinutes = 360

    const nextAttempt = new Date(Date.now() + delayMinutes * 60000)

    await supabase.from('notification_jobs').update({
      status: 'retry',
      next_attempt_at: nextAttempt.toISOString(),
      locked_by: null, // Release lock for next attempt
      locked_at: null
    }).eq('id', jobId)
  }
}
