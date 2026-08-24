import { NotificationProvider, ProviderResult } from './types'
import { randomUUID } from 'crypto'

export class WhatsAppMockProvider implements NotificationProvider {
  async send(input: {
    recipient: string
    content: string
    idempotencyKey: string
  }): Promise<ProviderResult> {
    // Simulating network delay
    await new Promise(resolve => setTimeout(resolve, 500))

    console.log(`[WhatsApp Mock] Sending message to ${input.recipient}`)
    console.log(`[WhatsApp Mock] Content: ${input.content}`)
    console.log(`[WhatsApp Mock] Idempotency Key: ${input.idempotencyKey}`)

    // For E2E tests, we can simulate a failure if the recipient equals "FAIL"
    if (input.recipient === 'FAIL') {
      return {
        status: 'failed',
        errorCode: 'ERR_NETWORK',
        errorMessage: 'Simulated temporary failure for retry tests.'
      }
    }

    if (input.recipient === 'PERMANENT_FAIL') {
      return {
        status: 'failed',
        errorCode: 'ERR_INVALID_NUMBER',
        errorMessage: 'Invalid phone number format.'
      }
    }

    return {
      status: 'success',
      providerMessageId: `mock_wa_${randomUUID()}`
    }
  }
}
