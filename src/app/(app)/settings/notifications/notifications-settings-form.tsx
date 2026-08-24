'use client'

import { useState, useTransition } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { updateNotificationSettings, saveNotificationTemplate } from '@/lib/notifications/actions'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'

export function NotificationsSettingsForm({ initialSettings, templates }: { initialSettings: any, templates: any[] }) {
  const [isPending, startTransition] = useTransition()
  const [settings, setSettings] = useState(initialSettings || {
    booking_confirmation_enabled: true,
    appointment_reminder_enabled: true,
    appointment_reminder_hours: 24,
    cancellation_notification_enabled: true,
    reschedule_notification_enabled: true,
    reactivation_enabled: false
  })

  const [localTemplates, setLocalTemplates] = useState(templates || [])

  const handleSettingChange = (key: string, value: any) => {
    const newSettings = { ...settings, [key]: value }
    setSettings(newSettings)
    startTransition(() => {
      updateNotificationSettings(newSettings).then(() => {
        toast.success('Configurações atualizadas!')
      }).catch((e: any) => {
        toast.error('Erro ao atualizar', { description: e.message })
      })
    })
  }

  const handleSaveTemplate = async (eventType: string, content: string, name: string) => {
    try {
      const result = await saveNotificationTemplate(eventType, content, name)
      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success('Template salvo com sucesso!')
      }
    } catch (e: any) {
      toast.error('Erro ao salvar template', { description: e.message })
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Configurações Gerais</CardTitle>
          <CardDescription>Gerencie quais automações estão ativas.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Confirmação de Agendamento</Label>
              <p className="text-sm text-muted-foreground">Envia WhatsApp assim que o agendamento é criado.</p>
            </div>
            <Switch 
              checked={settings.booking_confirmation_enabled}
              onCheckedChange={(c) => handleSettingChange('booking_confirmation_enabled', c)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Lembrete de Agendamento</Label>
              <p className="text-sm text-muted-foreground">Envia lembrete antes do horário.</p>
            </div>
            <div className="flex items-center space-x-2">
              <Input 
                type="number" 
                className="w-20" 
                value={settings.appointment_reminder_hours} 
                onChange={(e) => handleSettingChange('appointment_reminder_hours', parseInt(e.target.value))}
                min={1} max={168}
              />
              <span className="text-sm">horas antes</span>
              <Switch 
                checked={settings.appointment_reminder_enabled}
                onCheckedChange={(c) => handleSettingChange('appointment_reminder_enabled', c)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Aviso de Cancelamento</Label>
              <p className="text-sm text-muted-foreground">Informa o cliente quando um horário é cancelado.</p>
            </div>
            <Switch 
              checked={settings.cancellation_notification_enabled}
              onCheckedChange={(c) => handleSettingChange('cancellation_notification_enabled', c)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Aviso de Reagendamento</Label>
              <p className="text-sm text-muted-foreground">Informa o cliente do novo horário.</p>
            </div>
            <Switch 
              checked={settings.reschedule_notification_enabled}
              onCheckedChange={(c) => handleSettingChange('reschedule_notification_enabled', c)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Reativação de Clientes (Marketing)</Label>
              <p className="text-sm text-muted-foreground">Campanhas automáticas para clientes inativos (exige consentimento).</p>
            </div>
            <Switch 
              checked={settings.reactivation_enabled}
              onCheckedChange={(c) => handleSettingChange('reactivation_enabled', c)}
            />
          </div>

        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Templates de Mensagem</CardTitle>
          <CardDescription>Variáveis permitidas: {`{{customer_name}}, {{branch_name}}, {{service_name}}, {{professional_name}}, {{appointment_date}}, {{appointment_time}}, {{manage_booking_url}}`}</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="appointment.created">
            <TabsList className="mb-4">
              <TabsTrigger value="appointment.created">Confirmação</TabsTrigger>
              <TabsTrigger value="appointment.reminder_due">Lembrete</TabsTrigger>
              <TabsTrigger value="appointment.cancelled">Cancelamento</TabsTrigger>
              <TabsTrigger value="appointment.rescheduled">Reagendamento</TabsTrigger>
            </TabsList>

            {['appointment.created', 'appointment.reminder_due', 'appointment.cancelled', 'appointment.rescheduled'].map((eventType) => {
              const tmpl = localTemplates.find(t => t.event_type === eventType) || { content: '' }
              
              return (
                <TabsContent key={eventType} value={eventType}>
                  <form action={async (formData) => {
                    const content = formData.get('content') as string
                    await handleSaveTemplate(eventType, content, eventType)
                  }}>
                    <Textarea 
                      name="content" 
                      defaultValue={tmpl.content} 
                      className="min-h-[200px] mb-4 font-mono text-sm" 
                      placeholder={`Olá {{customer_name}}, seu horário está confirmado para...`}
                    />
                    <Button type="submit">Salvar Template</Button>
                  </form>
                </TabsContent>
              )
            })}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
