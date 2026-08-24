'use client'

import * as React from 'react'
import { Users, UserCheck, AlertCircle, Crown, Receipt, DollarSign } from 'lucide-react'
import { CustomerBaseMetrics } from '@/app/(app)/customers/actions'
import { cn } from '@/lib/utils'

export interface CustomerBaseIntelligenceProps {
  metrics?: CustomerBaseMetrics
  isLoading?: boolean
  className?: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

export function CustomerBaseIntelligence({
  metrics,
  isLoading = false,
  className,
}: CustomerBaseIntelligenceProps) {
  if (isLoading) {
    return (
      <div className={cn('grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3', className)}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="p-4 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] animate-pulse space-y-2"
          >
            <div className="h-3 w-20 bg-[var(--border)] rounded-[var(--radius-xs)]" />
            <div className="h-6 w-16 bg-[var(--border)]/70 rounded-[var(--radius-xs)]" />
          </div>
        ))}
      </div>
    )
  }

  const items = [
    {
      label: 'Base Total',
      value: metrics?.totalCustomers ?? 0,
      description: 'Clientes cadastrados',
      icon: Users,
      color: 'text-[var(--foreground-muted)]',
    },
    {
      label: 'Ativos (30d)',
      value: metrics?.activeCustomers ?? 0,
      description: 'Frequência regular',
      icon: UserCheck,
      color: 'text-[var(--success)]',
    },
    {
      label: 'Em Risco (31-60d)',
      value: metrics?.atRiskCustomers ?? 0,
      description: 'Oportunidade de retorno',
      icon: AlertCircle,
      color: 'text-[var(--warning)]',
    },
    {
      label: 'Clientes VIP',
      value: metrics?.vipCustomers ?? 0,
      description: '10+ visitas realizadas',
      icon: Crown,
      color: 'text-[var(--primary)]',
    },
    {
      label: 'Ticket Médio',
      value: formatCurrency(metrics?.averageTicketCents ?? 0),
      description: 'Gasto médio por visita',
      icon: Receipt,
      color: 'text-[var(--foreground-muted)]',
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

            <div className="flex items-baseline gap-1.5 mb-0.5">
              <span className="text-xl font-bold tracking-tight text-foreground sm:text-2xl leading-none">
                {item.value}
              </span>
            </div>

            <span className="text-[10px] text-[var(--foreground-subtle)] truncate">
              {item.description}
            </span>
          </div>
        )
      })}
    </div>
  )
}
