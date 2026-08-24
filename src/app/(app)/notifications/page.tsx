import { getNotificationHistory } from '@/lib/notifications/actions'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export default async function NotificationsHistoryPage({ searchParams }: { searchParams: Promise<{ page?: string, status?: string }> }) {
  const resolvedParams = await searchParams
  const page = resolvedParams.page ? parseInt(resolvedParams.page) : 1
  const status = resolvedParams.status
  const { data: history, count } = await getNotificationHistory({ page, status })

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Histórico de Notificações</h1>
        <p className="text-muted-foreground">Log de todas as mensagens automáticas geradas pelo sistema.</p>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted text-muted-foreground border-b">
                <tr>
                  <th className="px-4 py-3 font-medium">Data/Hora</th>
                  <th className="px-4 py-3 font-medium">Evento</th>
                  <th className="px-4 py-3 font-medium">Cliente</th>
                  <th className="px-4 py-3 font-medium">Destino</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Tentativas</th>
                  <th className="px-4 py-3 font-medium">Info</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {history?.map((job) => {
                  let badgeVariant: any = 'default'
                  if (job.status === 'sent') badgeVariant = 'success'
                  if (job.status === 'failed') badgeVariant = 'destructive'
                  if (job.status === 'cancelled') badgeVariant = 'secondary'

                  return (
                    <tr key={job.id} className="hover:bg-muted/50 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                        {format(parseISO(job.created_at), "dd/MM HH:mm", { locale: ptBR })}
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {job.event_type.split('.')[1]}
                      </td>
                      <td className="px-4 py-3">
                        {(job.customers as any)?.name || 'N/A'}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">
                        {job.recipient}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={badgeVariant}>{job.status}</Badge>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {job.attempt_count}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground truncate max-w-[200px]">
                        {job.notification_delivery_attempts && job.notification_delivery_attempts.length > 0 
                          ? job.notification_delivery_attempts[0].error_message || 'OK' 
                          : '-'}
                      </td>
                    </tr>
                  )
                })}
                {(!history || history.length === 0) && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      Nenhuma notificação encontrada.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
