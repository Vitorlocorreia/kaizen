'use client'

import * as React from 'react'
import Link from 'next/link'
import { Calendar, Clock, MapPin, User, Scissors, ChevronRight } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { AppointmentItem } from './NextAppointmentHero'
import { cn } from '@/lib/utils'

export interface UpcomingAppointmentsListProps {
  appointments: AppointmentItem[]
  orgSlug: string
  className?: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

export function UpcomingAppointmentsList({
  appointments = [],
  orgSlug,
  className,
}: UpcomingAppointmentsListProps) {
  if (appointments.length === 0) return null

  return (
    <div className={cn('space-y-3.5', className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
          Outras Próximas Experiências
        </h3>
        <span className="text-[11px] font-semibold text-[var(--primary)]">
          {appointments.length} {appointments.length === 1 ? 'reserva' : 'reservas'}
        </span>
      </div>

      <div className="space-y-3">
        {appointments.map((item) => {
          const dateObj = parseISO(item.scheduled_at)
          const formattedDate = format(dateObj, "EEE, d 'de' MMM", { locale: ptBR })
          const timeStr = format(dateObj, 'HH:mm')

          return (
            <div
              key={item.id}
              className="p-4 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--primary)]/60 transition-all shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex flex-col items-center justify-center min-w-[50px] h-[50px] rounded-[var(--radius-sm)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-center shrink-0">
                  <span className="text-[9px] uppercase font-bold text-[var(--primary)]">
                    {format(dateObj, 'MMM', { locale: ptBR })}
                  </span>
                  <span className="text-base font-serif font-bold text-foreground leading-tight">
                    {format(dateObj, 'd')}
                  </span>
                </div>

                <div className="space-y-1">
                  <h4 className="font-serif font-bold text-sm text-foreground">
                    {item.services?.name || 'Serviço'}
                  </h4>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--foreground-muted)]">
                    <span className="font-semibold text-foreground">{timeStr}</span>
                    <span>•</span>
                    <span>{item.employee_profiles?.display_name || item.employee_profiles?.name}</span>
                    <span>•</span>
                    <span>{item.branches?.name}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--border-subtle)] text-xs">
                <span className="font-bold text-foreground">
                  {formatCurrency(item.price_cents)}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-700">
                  Agendado
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
