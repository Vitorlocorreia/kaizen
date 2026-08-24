import { getNotificationSettings, getNotificationTemplates } from '@/lib/notifications/actions'
import { NotificationsSettingsForm } from './notifications-settings-form'

export default async function NotificationsSettingsPage() {
  const settings = await getNotificationSettings()
  const templates = await getNotificationTemplates()

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Notificações e Automação</h1>
        <p className="text-muted-foreground">Configure as mensagens automáticas enviadas para seus clientes.</p>
      </div>

      <NotificationsSettingsForm initialSettings={settings} templates={templates} />
    </div>
  )
}
