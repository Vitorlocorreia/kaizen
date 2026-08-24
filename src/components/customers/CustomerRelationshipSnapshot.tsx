'use client'

import * as React from 'react'
import { DollarSign, CalendarCheck, Receipt, Repeat, Scissors, UserCheck } from 'lucide-react'
import { differenceInDays } from 'date-fns'
import { cn } from '@/lib/utils'

export interface CustomerRelationshipSnapshotProps {
  customer: {
    total_visits: number
    total_revenue: number
    last_visit_date?: string | null
    created_at: string
    appointments?: Array<{
      id: string
      scheduled_at: string
      status: string
      services?: { name: string } | null
      employee_profiles?: { name: string } | null
    }>
  }
  className?: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

export function CustomerRelationshipSnapshot({
  customer,
  className,
}: CustomerRelationshipSnapshotProps) {
  const appointments = customer.appointments || []
  const completedAppts = appointments.filter((a) => a.status === 'completed')

  // 1. Ticket Médio
  const totalVisits = customer.total_visits || completedAppts.length
  const totalRevenue = customer.total_revenue || 0
  const avgTicketCents = totalVisits > 0 ? Math.round(totalRevenue / totalVisits) : 0

  // 2. Frequência Média de Retorno (em dias)
  let returnFrequencyStr = 'Sem histórico'
  if (completedAppts.length >= 2) {
    const sortedDates = completedAppts
      .map((a) => new Date(a.scheduled_at).getTime())
      .sort((a, b) => a - b)
    const firstVisit = sortedDates[0]
    const lastVisit = sortedDates[sortedDates.length - 1]
    const totalDays = differenceInDays(new Date(lastVisit), new Date(firstVisit))
    const avgDays = Math.round(totalDays / (completedAppts.length - 1))
    returnFrequencyStr = avgDays > 0 ? `A cada ${avgDays} dias` : 'Mesmo dia'
  } else if (totalVisits === 1) {
    returnFrequencyStr = '1ª visita recente'
  }

  // 3. Serviço Favorito
  const serviceCounts: Record<string, number> = {}
  appointments.forEach((a) => {
    const sName = a.services?.name
    if (sName) {
      serviceCounts[sName] = (serviceCounts[sName] || 0) + 1
    }
  })
  const favoriteService = Object.entries(serviceCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Nenhum'

  // 4. Barbeiro Preferido
  const employeeCounts: Record<string, number> = {}
  appointments.forEach((a) => {
    const eName = a.employee_profiles?.name
    if (eName) {
      employeeCounts[eName] = (employeeCounts[eName] || 0) + 1
    }
  })
  const favoriteEmployee = Object.entries(employeeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Nenhum'

  const items = [
    {
      label: 'LTV Acumulado',
      value: formatCurrency(totalRevenue),
      subtext: 'Faturamento total',
      icon: DollarSign,
      color: 'text-[var(--primary)]',
    },
    {
      label: 'Total de Visitas',
      value: `${totalVisits} ${totalVisits === 1 ? 'visita' : 'visitas'}`,
      subtext: 'Atendimentos realizados',
      icon: CalendarCheck,
      color: 'text-[var(--foreground-muted)]',
    },
    {
      label: 'Ticket Médio',
      value: formatCurrency(avgTicketCents),
      subtext: 'Média por atendimento',
      icon: Receipt,
      color: 'text-[var(--foreground-muted)]',
    },
    {
      label: 'Frequência Média',
      value: returnFrequencyStr,
      subtext: 'Ciclo de retorno estimado',
      icon: Repeat,
      color: 'text-[var(--foreground-muted)]',
    },
    {
      label: 'Preferências',
      value: favoriteService,
      subtext: `Com ${favoriteEmployee}`,
      icon: Scissors,
      color: 'text-[var(--primary)]',
      isPreference: true,
    },
  ]

  return (
    <div
      className={cn(
        'rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)]/70 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 overflow-hidden',
        className
      )}
    >
      {items.map((item, idx) => {
        const Icon = item.icon
        return (
          <div
            key={idx}
            className={cn(
              'p-3.5 sm:p-4 flex flex-col justify-between transition-colors hover:bg-[var(--surface-subtle)]/30',
              idx === 4 && 'col-span-2 sm:col-span-1'
            )}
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
                  'font-bold tracking-tight text-foreground truncate',
                  item.isPreference ? 'text-sm' : 'text-lg sm:text-xl'
                )}
                title={typeof item.value === 'string' ? item.value : undefined}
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
