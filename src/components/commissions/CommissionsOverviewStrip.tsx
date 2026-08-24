'use client'

import * as React from 'react'
import { DollarSign, CheckCircle2, Clock, Percent, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface CommissionsOverviewStripProps {
  pendingAmountCents: number
  paidAmountCents: number
  totalBaseAmountCents: number
  pendingCount: number
  paidCount: number
  averageRatePercentage?: number
  className?: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

export function CommissionsOverviewStrip({
  pendingAmountCents,
  paidAmountCents,
  totalBaseAmountCents,
  pendingCount,
  paidCount,
  averageRatePercentage = 50,
  className,
}: CommissionsOverviewStripProps) {
  const items = [
    {
      label: 'Pendente a Repassar',
      value: formatCurrency(pendingAmountCents),
      subtext: `${pendingCount} ${pendingCount === 1 ? 'repasse pendente' : 'repasses pendentes'}`,
      icon: Clock,
      color: 'text-amber-600 dark:text-amber-400',
      highlight: true,
    },
    {
      label: 'Total Liquidado / Pago',
      value: formatCurrency(paidAmountCents),
      subtext: `${paidCount} ${paidCount === 1 ? 'comissão paga' : 'comissões pagas'}`,
      icon: CheckCircle2,
      color: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Volume Base de Serviços',
      value: formatCurrency(totalBaseAmountCents),
      subtext: 'Faturamento gerador de repasse',
      icon: TrendingUp,
      color: 'text-[var(--foreground-muted)]',
    },
    {
      label: 'Taxa Média de Repasse',
      value: `${averageRatePercentage.toFixed(0)}%`,
      subtext: 'Percentual padrão configurado',
      icon: Percent,
      color: 'text-[var(--primary)]',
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
            className="p-4 sm:p-5 flex flex-col justify-between transition-colors hover:bg-[var(--surface-subtle)]/30"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-semibold text-[var(--foreground-muted)] uppercase tracking-wider truncate">
                {item.label}
              </span>
              <Icon className={cn('h-4 w-4 shrink-0 stroke-[2]', item.color)} />
            </div>

            <div className="flex items-baseline gap-1.5 mb-1 min-w-0">
              <span
                className={cn(
                  'text-xl sm:text-2xl font-bold tracking-tight text-foreground truncate',
                  item.highlight && 'text-amber-600 dark:text-amber-400'
                )}
              >
                {item.value}
              </span>
            </div>

            <span className="text-[11px] text-[var(--foreground-subtle)] truncate">
              {item.subtext}
            </span>
          </div>
        )
      })}
    </div>
  )
}
