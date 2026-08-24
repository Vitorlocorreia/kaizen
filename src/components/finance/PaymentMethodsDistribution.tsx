'use client'

import * as React from 'react'
import { Wallet, CreditCard, Banknote, PieChart } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface PaymentMethodsDistributionProps {
  totalCashCents: number
  totalPixCents: number
  totalCreditCents: number
  totalDebitCents: number
  className?: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

export function PaymentMethodsDistribution({
  totalCashCents,
  totalPixCents,
  totalCreditCents,
  totalDebitCents,
  className,
}: PaymentMethodsDistributionProps) {
  const totalRevenue = totalCashCents + totalPixCents + totalCreditCents + totalDebitCents

  const methods = [
    {
      label: 'PIX',
      cents: totalPixCents,
      percentage: totalRevenue > 0 ? Math.round((totalPixCents / totalRevenue) * 100) : 0,
      icon: Wallet,
      color: 'bg-emerald-500',
      textColor: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Cartão de Crédito',
      cents: totalCreditCents,
      percentage: totalRevenue > 0 ? Math.round((totalCreditCents / totalRevenue) * 100) : 0,
      icon: CreditCard,
      color: 'bg-[var(--primary)]',
      textColor: 'text-[var(--primary)]',
    },
    {
      label: 'Cartão de Débito',
      cents: totalDebitCents,
      percentage: totalRevenue > 0 ? Math.round((totalDebitCents / totalRevenue) * 100) : 0,
      icon: CreditCard,
      color: 'bg-blue-500',
      textColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      label: 'Dinheiro (Espécie)',
      cents: totalCashCents,
      percentage: totalRevenue > 0 ? Math.round((totalCashCents / totalRevenue) * 100) : 0,
      icon: Banknote,
      color: 'bg-amber-500',
      textColor: 'text-amber-600 dark:text-amber-400',
    },
  ]

  return (
    <div className={cn('rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs p-5 space-y-4', className)}>
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]/70">
        <div className="space-y-0.5">
          <h3 className="text-sm font-bold tracking-tight text-foreground flex items-center gap-2">
            <PieChart className="h-4 w-4 text-[var(--primary)]" />
            <span>Distribuição por Forma de Pagamento</span>
          </h3>
          <p className="text-xs text-[var(--foreground-muted)]">
            Participação de cada método nos recebimentos do período.
          </p>
        </div>

        <span className="text-xs font-bold text-foreground">
          {formatCurrency(totalRevenue)}
        </span>
      </div>

      {/* Barra de Distribuição Segmentada */}
      {totalRevenue > 0 ? (
        <div className="h-3 w-full rounded-full bg-[var(--surface-subtle)] overflow-hidden flex shadow-inner">
          {methods.map(
            (m, i) =>
              m.percentage > 0 && (
                <div
                  key={i}
                  className={cn(m.color, 'h-full transition-all duration-500')}
                  style={{ width: `${m.percentage}%` }}
                  title={`${m.label}: ${m.percentage}% (${formatCurrency(m.cents)})`}
                />
              )
          )}
        </div>
      ) : null}

      {/* Grid com os Métodos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
        {methods.map((m, idx) => {
          const Icon = m.icon
          return (
            <div
              key={idx}
              className="p-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)]/70 bg-[var(--surface-subtle)]/30 flex flex-col justify-between space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[var(--foreground-muted)] truncate flex items-center gap-1.5">
                  <span className={cn('w-2 h-2 rounded-full', m.color)} />
                  {m.label}
                </span>
                <Icon className={cn('h-3.5 w-3.5', m.textColor)} />
              </div>

              <div>
                <div className="text-sm font-bold text-foreground">
                  {formatCurrency(m.cents)}
                </div>
                <div className="text-[10px] text-[var(--foreground-subtle)]">
                  {m.percentage}% do total
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
