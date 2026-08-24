'use client'

import * as React from 'react'
import {
  TrendingUp,
  Receipt,
  RotateCcw,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export interface FinanceOverviewStripProps {
  netRevenueCents: number
  grossRevenueCents: number
  averageTicketCents: number
  totalRefundCents: number
  refundCount: number
  paymentCount: number
  className?: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

export function FinanceOverviewStrip({
  netRevenueCents,
  grossRevenueCents,
  averageTicketCents,
  totalRefundCents,
  refundCount,
  paymentCount,
  className,
}: FinanceOverviewStripProps) {
  const items = [
    {
      label: 'Receita Líquida',
      value: formatCurrency(netRevenueCents),
      subtext: `Bruto: ${formatCurrency(grossRevenueCents)}`,
      icon: DollarSign,
      color: 'text-[var(--primary)]',
      highlight: true,
    },
    {
      label: 'Ticket Médio',
      value: formatCurrency(averageTicketCents),
      subtext: `${paymentCount} ${paymentCount === 1 ? 'pagamento' : 'pagamentos'}`,
      icon: Receipt,
      color: 'text-[var(--foreground-muted)]',
    },
    {
      label: 'Volume Faturado',
      value: formatCurrency(grossRevenueCents),
      subtext: 'Entradas totais do período',
      icon: TrendingUp,
      color: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Estornos (Refunds)',
      value: formatCurrency(totalRefundCents),
      subtext: `${refundCount} ${refundCount === 1 ? 'devolução' : 'devoluções'}`,
      icon: RotateCcw,
      color: 'text-[var(--danger)]',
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
                  item.highlight && 'text-[var(--primary)]'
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
