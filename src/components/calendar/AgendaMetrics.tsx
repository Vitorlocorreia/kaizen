'use client'

import * as React from 'react'
import { Calendar, CheckCircle2, Scissors, DollarSign, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface AgendaMetricsProps {
  appointments: any[]
  services: any[]
  className?: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

export function AgendaMetrics({ appointments, services, className }: AgendaMetricsProps) {
  const total = appointments.length

  const confirmedCount = appointments.filter(
    (a) => a.status === 'confirmed' || a.status === 'completed'
  ).length

  const inServiceCount = appointments.filter(
    (a) => a.status === 'in_service' || a.status === 'arrived' || a.status === 'checked_in'
  ).length

  // Mapa de preços dos serviços
  const servicePriceMap = React.useMemo(() => {
    const map = new Map<string, number>()
    services.forEach((s) => {
      if (s.id && typeof s.price === 'number') {
        map.set(s.id, s.price)
      }
    })
    return map
  }, [services])

  // Receita prevista da agenda
  const expectedRevenueCents = React.useMemo(() => {
    return appointments.reduce((sum, appt) => {
      if (appt.status === 'cancelled' || appt.status === 'no_show') return sum
      const price = servicePriceMap.get(appt.service_id) || 0
      return sum + price
    }, 0)
  }, [appointments, servicePriceMap])

  const confirmedPercent = total > 0 ? `${Math.round((confirmedCount / total) * 100)}% confirmados` : 'Sem agendamentos'
  const inServicePercent = total > 0 ? `${Math.round((inServiceCount / total) * 100)}% em atendimento` : 'Cadeiras livres'

  const items = [
    {
      label: 'Agendamentos do Dia',
      value: `${total} ${total === 1 ? 'atendimento' : 'atendimentos'}`,
      subtext: total === 0 ? 'Agenda livre hoje' : 'Volume total marcado',
      icon: Calendar,
      color: 'text-[var(--foreground-muted)]',
    },
    {
      label: 'Confirmados / Concluídos',
      value: `${confirmedCount}`,
      subtext: confirmedPercent,
      icon: CheckCircle2,
      color: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Em Cadeira / Espera',
      value: `${inServiceCount}`,
      subtext: inServicePercent,
      icon: Scissors,
      color: 'text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Receita Prevista',
      value: formatCurrency(expectedRevenueCents),
      subtext: 'Faturamento estimado',
      icon: DollarSign,
      color: 'text-[var(--primary)]',
      highlight: true,
    },
  ]

  return (
    <div
      className={cn(
        'rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)]/70 grid grid-cols-2 lg:grid-cols-4 overflow-hidden',
        className
      )}
    >
      {items.map((item, idx) => {
        const Icon = item.icon
        return (
          <div
            key={idx}
            className="p-3.5 sm:p-4 flex flex-col justify-between transition-colors hover:bg-[var(--surface-subtle)]/30"
          >
            <div className="flex items-center justify-between gap-1.5 mb-1.5">
              <span className="text-[11px] font-semibold text-[var(--foreground-muted)] uppercase tracking-wider truncate">
                {item.label}
              </span>
              <Icon className={cn('h-3.5 w-3.5 shrink-0 stroke-[2]', item.color)} />
            </div>

            <div className="flex items-baseline gap-1.5 mb-0.5 min-w-0">
              <span
                className={cn(
                  'text-lg sm:text-xl font-bold tracking-tight text-foreground truncate',
                  item.highlight && 'text-[var(--primary)]'
                )}
              >
                {item.value}
              </span>
            </div>

            <span className="text-[10px] text-[var(--foreground-subtle)] truncate">
              {item.subtext}
            </span>
          </div>
        )
      })}
    </div>
  )
}
