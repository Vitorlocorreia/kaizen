'use client'

import * as React from 'react'
import { History, Calendar, CheckCircle, XCircle, MapPin, User } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { AppointmentItem } from './NextAppointmentHero'
import { CustomerEmptyState } from './CustomerEmptyState'
import { cn } from '@/lib/utils'

export interface BookingHistoryListProps {
  history: AppointmentItem[]
  orgSlug: string
  className?: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

export function BookingHistoryList({ history = [], orgSlug, className }: BookingHistoryListProps) {
  if (history.length === 0) {
    return <CustomerEmptyState type="history" orgSlug={orgSlug} className={className} />
  }

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
          Suas Experiências Anteriores
        </h3>
        <span className="text-[11px] font-semibold text-[var(--foreground-subtle)]">
          {history.length} {history.length === 1 ? 'atendimento' : 'atendimentos'}
        </span>
      </div>

      <div className="space-y-3">
        {history.map((item) => {
          const dateObj = parseISO(item.scheduled_at)
          const formattedDate = format(dateObj, "d 'de' MMMM 'de' yyyy", { locale: ptBR })
          const timeStr = format(dateObj, 'HH:mm')
          const isCancelled = item.status === 'cancelled'

          return (
            <div
              key={item.id}
              className="p-4 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-serif font-bold text-sm text-foreground">
                    {item.services?.name || 'Serviço'}
                  </h4>
                  <span
                    className={cn(
                      'px-2 py-0.5 rounded-full text-[9px] font-bold uppercase',
                      isCancelled
                        ? 'bg-red-500/10 text-red-700 dark:text-red-300'
                        : 'bg-[var(--surface-subtle)] text-[var(--foreground-muted)] border border-[var(--border-subtle)]'
                    )}
                  >
                    {isCancelled ? 'Cancelado' : 'Realizado'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--foreground-muted)]">
                  <span className="capitalize">{formattedDate} às {timeStr}</span>
                  <span>•</span>
                  <span>{item.employee_profiles?.display_name || item.employee_profiles?.name}</span>
                  <span>•</span>
                  <span>{item.branches?.name}</span>
                </div>
              </div>

              <div className="pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--border-subtle)] flex items-center justify-between sm:justify-end gap-3 shrink-0">
                <span className="font-bold text-foreground">
                  {formatCurrency(item.price_cents)}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
