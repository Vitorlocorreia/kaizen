'use client'

import * as React from 'react'
import { StatusBadge, UIStatus } from '@/components/ui/status-badge'
import { Button } from '@/components/ui/button'
import { Clock, User, Scissors, Calendar } from 'lucide-react'
import Link from 'next/link'
import { OperationalAppointmentItem } from '@/app/(app)/dashboard/actions'
import { cn } from '@/lib/utils'

export interface OperationalQueueCardProps {
  appointments: OperationalAppointmentItem[]
  isLoading?: boolean
  className?: string
}

export function OperationalQueueCard({
  appointments,
  isLoading = false,
  className,
}: OperationalQueueCardProps) {
  if (isLoading) {
    return (
      <div className="space-y-3 p-1">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-between p-3 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-subtle)]/40 animate-pulse"
          >
            <div className="space-y-2 flex-1">
              <div className="h-4 w-28 bg-[var(--border)] rounded-[var(--radius-xs)]" />
              <div className="h-3 w-40 bg-[var(--border)]/60 rounded-[var(--radius-xs)]" />
            </div>
            <div className="h-6 w-16 bg-[var(--border)] rounded-[var(--radius-xs)]" />
          </div>
        ))}
      </div>
    )
  }

  if (appointments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 px-4 text-center rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/30">
        <Clock className="h-8 w-8 text-[var(--foreground-subtle)] mb-2 stroke-[1.5]" />
        <h4 className="text-xs font-semibold text-foreground">
          Nenhum agendamento para este período
        </h4>
        <p className="text-[11px] text-[var(--foreground-muted)] max-w-xs mt-0.5">
          Não há atendimentos registrados para a data selecionada.
        </p>
        <Link href="/agenda" className="mt-3">
          <Button variant="outline" size="sm" className="h-7 text-xs gap-1.5 font-medium">
            <Calendar className="h-3.5 w-3.5" />
            <span>Abrir Agenda</span>
          </Button>
        </Link>
      </div>
    )
  }

  // Identificar primeiro agendamento futuro para a tag "PRÓXIMO"
  let hasFoundNext = false

  return (
    <div className={cn('flex flex-col gap-2.5 max-h-[380px] overflow-y-auto pr-1', className)}>
      {appointments.map((appt) => {
        const isLive = appt.status === 'in_service' || appt.status === 'in_progress'
        let timelineTag = ''

        if (isLive) {
          timelineTag = 'AGORA'
        } else if (!hasFoundNext && (appt.status === 'scheduled' || appt.status === 'confirmed')) {
          timelineTag = 'PRÓXIMO'
          hasFoundNext = true
        }

        return (
          <div
            key={appt.id}
            className={cn(
              'group relative flex items-center justify-between gap-3 p-3 rounded-[var(--radius-sm)] border transition-all',
              isLive
                ? 'bg-[var(--warning-soft)]/60 border-[var(--warning)]/50 shadow-xs'
                : timelineTag === 'PRÓXIMO'
                ? 'bg-[var(--surface)] border-[var(--primary)]/40 shadow-2xs'
                : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--border-strong)]'
            )}
          >
            {/* Lado Esquerdo: Horário + Detalhes do Cliente e Serviço */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {/* Badge de Horário com Tag Temporal */}
              <div
                className={cn(
                  'flex flex-col items-center justify-center w-13 h-11 rounded-[var(--radius-sm)] shrink-0 font-semibold text-xs border',
                  isLive
                    ? 'bg-[var(--warning)] text-white border-[var(--warning)]'
                    : 'bg-[var(--surface-subtle)] text-foreground border-[var(--border)]'
                )}
              >
                <span className="leading-none">{appt.formattedTime}</span>
                {timelineTag ? (
                  <span className={cn(
                    'text-[8px] uppercase tracking-wider font-bold mt-0.5 px-1 rounded-[2px]',
                    isLive ? 'bg-black/20 text-white' : 'bg-[var(--primary-soft)] text-[var(--primary)]'
                  )}>
                    {timelineTag}
                  </span>
                ) : (
                  <span className="text-[9px] font-normal opacity-75 mt-0.5">
                    {appt.durationMinutes}m
                  </span>
                )}
              </div>

              {/* Informações: Cliente, Serviço e Profissional */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-xs text-foreground truncate">
                    {appt.clientName}
                  </span>
                </div>

                <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[var(--foreground-muted)] truncate">
                  <span className="inline-flex items-center gap-1 truncate text-[var(--foreground-muted)]">
                    <Scissors className="h-3 w-3 shrink-0 text-[var(--foreground-subtle)]" />
                    <span className="truncate">{appt.serviceName}</span>
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 truncate text-[var(--foreground-muted)]">
                    <User className="h-3 w-3 shrink-0 text-[var(--foreground-subtle)]" />
                    <span className="truncate font-medium">{appt.professionalName}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Lado Direito: StatusBadge */}
            <div className="shrink-0">
              <StatusBadge
                status={appt.status as UIStatus}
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
