'use client'

import * as React from 'react'
import { Wallet, CreditCard, Banknote, ArrowDownRight, ArrowUpRight, ReceiptText, CalendarX } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'

export interface CashRegisterTransactionsFeedProps {
  transactions?: Array<{
    id: string
    created_at: string
    type: string
    payment_method: string
    amount_cents: number
  }>
  className?: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

function getMethodLabel(method: string) {
  switch (method) {
    case 'pix':
      return { label: 'PIX', icon: Wallet, color: 'text-emerald-600' }
    case 'credit':
      return { label: 'Cartão Crédito', icon: CreditCard, color: 'text-[var(--primary)]' }
    case 'debit':
      return { label: 'Cartão Débito', icon: CreditCard, color: 'text-blue-600' }
    case 'cash':
      return { label: 'Dinheiro', icon: Banknote, color: 'text-amber-600' }
    default:
      return { label: method, icon: ReceiptText, color: 'text-foreground' }
  }
}

export function CashRegisterTransactionsFeed({
  transactions = [],
  className,
}: CashRegisterTransactionsFeedProps) {
  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 px-4 text-center rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/30">
        <ReceiptText className="h-8 w-8 text-[var(--foreground-subtle)] mb-2 stroke-[1.5]" />
        <h4 className="text-xs font-semibold text-foreground">
          Nenhuma movimentação neste turno
        </h4>
        <p className="text-[11px] text-[var(--foreground-muted)] max-w-xs mt-0.5">
          Conforme os atendimentos forem finalizados no caixa, as vendas aparecerão aqui.
        </p>
      </div>
    )
  }

  return (
    <div className={cn('rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs p-5 space-y-4', className)}>
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]/70">
        <div className="space-y-0.5">
          <h3 className="text-sm font-bold tracking-tight text-foreground flex items-center gap-2">
            <ReceiptText className="h-4 w-4 text-[var(--primary)]" />
            <span>Movimentações Deste Turno</span>
          </h3>
          <p className="text-xs text-[var(--foreground-muted)]">
            Transações vinculadas exclusivamente a este caixa aberto.
          </p>
        </div>

        <span className="text-[11px] font-semibold text-[var(--foreground-subtle)]">
          {transactions.length} vendas
        </span>
      </div>

      <div className="divide-y divide-[var(--border-subtle)]/70">
        {transactions.map((tx) => {
          const isRefund = tx.type === 'refund'
          const methodInfo = getMethodLabel(tx.payment_method)
          const MethodIcon = methodInfo.icon

          return (
            <div
              key={tx.id}
              className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] shrink-0">
                  <MethodIcon className={cn('h-3.5 w-3.5', methodInfo.color)} />
                </div>

                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground truncate">
                      {methodInfo.label}
                    </span>
                    <span className="text-[10px] text-[var(--foreground-subtle)]">
                      {isRefund ? '• Estorno' : '• Pagamento'}
                    </span>
                  </div>
                  <div className="text-[10px] text-[var(--foreground-muted)]">
                    {format(new Date(tx.created_at), "HH:mm:ss 'às' dd/MM", { locale: ptBR })}
                  </div>
                </div>
              </div>

              <div
                className={cn(
                  'font-bold text-sm text-right shrink-0',
                  isRefund ? 'text-[var(--danger)]' : 'text-foreground'
                )}
              >
                {isRefund ? `-${formatCurrency(tx.amount_cents)}` : formatCurrency(tx.amount_cents)}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
