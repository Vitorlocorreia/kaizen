import * as React from 'react'
import { DollarSign, CalendarCheck, Users, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface DashboardOverviewGridProps {
  revenue?: string | number
  appointmentsCount?: number | string
  averageTicket?: string | number
  occupancyRate?: string | number
  revenueDelta?: number
  appointmentsDelta?: number
  ticketDelta?: number
  occupancyDelta?: number
  isLoading?: boolean
  className?: string
}

export function DashboardOverviewGrid({
  revenue = 'R$ 0,00',
  appointmentsCount = 0,
  averageTicket = 'R$ 0,00',
  occupancyRate = '0%',
  revenueDelta,
  appointmentsDelta,
  ticketDelta,
  occupancyDelta,
  isLoading = false,
  className,
}: DashboardOverviewGridProps) {
  if (isLoading) {
    return (
      <div className={cn('grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3', className)}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="p-5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] animate-pulse space-y-2.5"
          >
            <div className="h-3.5 w-24 bg-[var(--border)] rounded-[var(--radius-xs)]" />
            <div className="h-7 w-32 bg-[var(--border)]/70 rounded-[var(--radius-xs)]" />
            <div className="h-3 w-28 bg-[var(--border)]/40 rounded-[var(--radius-xs)]" />
          </div>
        ))}
      </div>
    )
  }

  const items = [
    {
      label: 'Receita do Período',
      value: revenue,
      description: 'Faturamento consolidado',
      delta: revenueDelta,
      icon: DollarSign,
      isPrimary: true,
    },
    {
      label: 'Atendimentos',
      value: appointmentsCount,
      description: 'Volume operacional',
      delta: appointmentsDelta,
      icon: CalendarCheck,
    },
    {
      label: 'Ticket Médio',
      value: averageTicket,
      description: 'Média por cliente',
      delta: ticketDelta,
      icon: TrendingUp,
    },
    {
      label: 'Taxa de Ocupação',
      value: occupancyRate,
      description: 'Capacidade utilizada',
      delta: occupancyDelta,
      icon: Users,
    },
  ]

  return (
    <div
      className={cn(
        'rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)]/70 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 overflow-hidden',
        className
      )}
    >
      {items.map((item, idx) => {
        const Icon = item.icon
        const hasDelta = item.delta !== undefined && item.delta !== 0

        return (
          <div
            key={idx}
            className={cn(
              'p-4 sm:p-5 flex flex-col justify-between transition-colors hover:bg-[var(--surface-subtle)]/30',
              item.isPrimary && 'relative'
            )}
          >
            {/* Linha Superior: Rótulo e Ícone Discreto */}
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-[var(--foreground-muted)] uppercase tracking-wider">
                {item.label}
              </span>
              <Icon className={cn('h-4 w-4 stroke-[1.75]', item.isPrimary ? 'text-[var(--primary)]' : 'text-[var(--foreground-subtle)]')} />
            </div>

            {/* Linha Principal: Valor em Destaque Editorial */}
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-2xl font-bold tracking-tight text-foreground sm:text-[26px] leading-none">
                {item.value}
              </span>
            </div>

            {/* Linha Inferior: Descrição e Delta */}
            <div className="flex items-center justify-between text-[11px] text-[var(--foreground-subtle)] mt-1">
              <span className="truncate">{item.description}</span>
              {hasDelta && (
                <span
                  className={cn(
                    'inline-flex items-center font-semibold text-[10px] px-1.5 py-0.5 rounded-[var(--radius-xs)]',
                    item.delta! > 0
                      ? 'bg-[var(--success-soft)] text-[var(--success)]'
                      : 'bg-[var(--danger-soft)] text-[var(--danger)]'
                  )}
                >
                  {item.delta! > 0 ? (
                    <ArrowUpRight className="h-2.5 w-2.5 mr-0.5" />
                  ) : (
                    <ArrowDownRight className="h-2.5 w-2.5 mr-0.5" />
                  )}
                  {Math.abs(item.delta!)}%
                </span>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
