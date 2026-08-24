export type ProviderDeliveryStatus = 'success' | 'failed'

export interface ProviderResult {
  status: ProviderDeliveryStatus
  providerMessageId?: string
  errorCode?: string
  errorMessage?: string
}

export interface NotificationProvider {
  send(input: {
    recipient: string
    content: string
    idempotencyKey: string
  }): Promise<ProviderResult>
}
