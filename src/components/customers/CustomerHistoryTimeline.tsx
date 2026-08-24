'use client'

import * as React from 'react'
import { Calendar, Clock, Scissors, UserCheck, CalendarX } from 'lucide-react'
import { StatusBadge, UIStatus } from '@/components/ui/status-badge'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'

export interface CustomerHistoryTimelineProps {
  appointments?: Array<{
    id: string
    scheduled_at: string
    status: string
    services?: { name: string } | null
    employee_profiles?: { name: string } | null
  }>
  className?: string
}

function mapApptStatus(status: string): { uiStatus: UIStatus; label: string } {
  switch (status) {
    case 'completed':
      return { uiStatus: 'completed', label: 'Concluído' }
    case 'in_service':
      return { uiStatus: 'in_service', label: 'Em Atendimento' }
    case 'confirmed':
      return { uiStatus: 'confirmed', label: 'Confirmado' }
    case 'scheduled':
      return { uiStatus: 'scheduled', label: 'Agendado' }
    case 'cancelled':
      return { uiStatus: 'cancelled', label: 'Cancelado' }
    case 'no_show':
      return { uiStatus: 'cancelled', label: 'Não Compareceu' }
    default:
      return { uiStatus: 'neutral', label: status }
  }
}

export function CustomerHistoryTimeline({
  appointments = [],
  className,
}: CustomerHistoryTimelineProps) {
  if (appointments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 px-4 text-center rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/30">
        <CalendarX className="h-8 w-8 text-[var(--foreground-subtle)] mb-2 stroke-[1.5]" />
        <h4 className="text-xs font-semibold text-foreground">
          Nenhum agendamento registrado
        </h4>
        <p className="text-[11px] text-[var(--foreground-muted)] max-w-xs mt-0.5">
          Os atendimentos deste cliente aparecerão aqui conforme forem agendados ou concluídos.
        </p>
      </div>
    )
  }

  // Ordenar decrescente por data
  const sorted = [...appointments].sort(
    (a, b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime()
  )

  return (
    <div className={cn('flex flex-col divide-y divide-[var(--border-subtle)]/70', className)}>
      {sorted.map((appt) => {
        const { uiStatus, label } = mapApptStatus(appt.status)
        const dateObj = new Date(appt.scheduled_at)

        return (
          <div
            key={appt.id}
            className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 hover:bg-[var(--surface-subtle)]/30 px-2 -mx-2 rounded-[var(--radius-xs)] transition-colors"
          >
            {/* Lado Esquerdo: Ícone + Serviço + Profissional */}
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--foreground-muted)] shrink-0 mt-0.5">
                <Scissors className="h-3.5 w-3.5" />
              </div>

              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-xs text-foreground truncate">
                    {appt.services?.name || 'Serviço'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--foreground-muted)]">
                  <span>com {appt.employee_profiles?.name || 'Profissional'}</span>
                </div>
              </div>
            </div>

            {/* Lado Direito: Data/Hora + Status */}
            <div className="flex items-center gap-3 shrink-0 text-right">
              <div className="space-y-0.5 hidden sm:block">
                <div className="text-xs font-medium text-foreground">
                  {format(dateObj, "dd 'de' MMM, yyyy", { locale: ptBR })}
                </div>
                <div className="text-[11px] text-[var(--foreground-muted)] flex items-center justify-end gap-1">
                  <Clock className="h-3 w-3" />
                  <span>{format(dateObj, 'HH:mm')}</span>
                </div>
              </div>

              <StatusBadge
                status={uiStatus}
                label={label}
                showIcon={false}
                className="text-[10px] px-2 py-0.5 h-5 font-medium"
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
