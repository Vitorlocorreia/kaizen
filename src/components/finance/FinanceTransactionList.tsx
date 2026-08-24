'use client'

import * as React from 'react'
import { StatusBadge, UIStatus } from '@/components/ui/status-badge'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  Wallet,
  CreditCard,
  Banknote,
  ArrowDownRight,
  ArrowUpRight,
  ReceiptText,
  Search,
  Filter,
  X,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

export interface FinanceTransactionListProps {
  transactions?: Array<{
    id: string
    created_at: string
    type: string
    payment_method: string
    amount_cents: number
    status?: string
    appointment_id?: string | null
  }>
  className?: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

function getMethodInfo(method: string) {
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

type FilterType = 'all' | 'payment' | 'refund' | 'pix' | 'card' | 'cash'

export function FinanceTransactionList({
  transactions = [],
  className,
}: FinanceTransactionListProps) {
  const [filterType, setFilterType] = React.useState<FilterType>('all')
  const [searchQuery, setSearchQuery] = React.useState('')

  const filteredTransactions = React.useMemo(() => {
    return transactions.filter((tx) => {
      // Filtro por categoria/método
      if (filterType === 'payment' && tx.type !== 'payment') return false
      if (filterType === 'refund' && tx.type !== 'refund') return false
      if (filterType === 'pix' && tx.payment_method !== 'pix') return false
      if (filterType === 'card' && tx.payment_method !== 'credit' && tx.payment_method !== 'debit')
        return false
      if (filterType === 'cash' && tx.payment_method !== 'cash') return false

      // Busca por valor ou ID
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim()
        const amountStr = (tx.amount_cents / 100).toFixed(2).replace('.', ',')
        const methodStr = tx.payment_method.toLowerCase()
        const typeStr = tx.type.toLowerCase()
        if (!amountStr.includes(q) && !methodStr.includes(q) && !typeStr.includes(q)) {
          return false
        }
      }

      return true
    })
  }, [transactions, filterType, searchQuery])

  const counts = React.useMemo(() => {
    return {
      all: transactions.length,
      payment: transactions.filter((t) => t.type === 'payment').length,
      refund: transactions.filter((t) => t.type === 'refund').length,
      pix: transactions.filter((t) => t.payment_method === 'pix').length,
      card: transactions.filter((t) => t.payment_method === 'credit' || t.payment_method === 'debit')
        .length,
      cash: transactions.filter((t) => t.payment_method === 'cash').length,
    }
  }, [transactions])

  return (
    <div className={cn('space-y-4', className)}>
      {/* Header do Extrato */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]/70">
        <div className="space-y-0.5">
          <h3 className="text-sm font-bold tracking-tight text-foreground flex items-center gap-2">
            <ReceiptText className="h-4 w-4 text-[var(--primary)]" />
            <span>Extrato de Movimentações Recentes</span>
          </h3>
          <p className="text-xs text-[var(--foreground-muted)]">
            Histórico detalhado de pagamentos, estornos e formas de liquidação.
          </p>
        </div>

        <span className="text-[11px] font-semibold text-[var(--foreground-subtle)]">
          {filteredTransactions.length} de {transactions.length} registros
        </span>
      </div>

      {/* Barra de Filtros Rápidos & Busca */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Pílulas de Filtro */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <button
            type="button"
            onClick={() => setFilterType('all')}
            className={cn(
              'px-2.5 py-1 rounded-[var(--radius-xs)] text-xs font-semibold whitespace-nowrap transition-all border',
              filterType === 'all'
                ? 'bg-foreground text-background border-foreground shadow-2xs'
                : 'bg-[var(--surface)] text-[var(--foreground-muted)] border-[var(--border)] hover:text-foreground'
            )}
          >
            Todos ({counts.all})
          </button>

          <button
            type="button"
            onClick={() => setFilterType('payment')}
            className={cn(
              'px-2.5 py-1 rounded-[var(--radius-xs)] text-xs font-semibold whitespace-nowrap transition-all border',
              filterType === 'payment'
                ? 'bg-foreground text-background border-foreground shadow-2xs'
                : 'bg-[var(--surface)] text-[var(--foreground-muted)] border-[var(--border)] hover:text-foreground'
            )}
          >
            Pagamentos ({counts.payment})
          </button>

          <button
            type="button"
            onClick={() => setFilterType('refund')}
            className={cn(
              'px-2.5 py-1 rounded-[var(--radius-xs)] text-xs font-semibold whitespace-nowrap transition-all border',
              filterType === 'refund'
                ? 'bg-foreground text-background border-foreground shadow-2xs'
                : 'bg-[var(--surface)] text-[var(--foreground-muted)] border-[var(--border)] hover:text-foreground'
            )}
          >
            Estornos ({counts.refund})
          </button>

          <button
            type="button"
            onClick={() => setFilterType('pix')}
            className={cn(
              'px-2.5 py-1 rounded-[var(--radius-xs)] text-xs font-semibold whitespace-nowrap transition-all border',
              filterType === 'pix'
                ? 'bg-foreground text-background border-foreground shadow-2xs'
                : 'bg-[var(--surface)] text-[var(--foreground-muted)] border-[var(--border)] hover:text-foreground'
            )}
          >
            PIX ({counts.pix})
          </button>

          <button
            type="button"
            onClick={() => setFilterType('card')}
            className={cn(
              'px-2.5 py-1 rounded-[var(--radius-xs)] text-xs font-semibold whitespace-nowrap transition-all border',
              filterType === 'card'
                ? 'bg-foreground text-background border-foreground shadow-2xs'
                : 'bg-[var(--surface)] text-[var(--foreground-muted)] border-[var(--border)] hover:text-foreground'
            )}
          >
            Cartão ({counts.card})
          </button>

          <button
            type="button"
            onClick={() => setFilterType('cash')}
            className={cn(
              'px-2.5 py-1 rounded-[var(--radius-xs)] text-xs font-semibold whitespace-nowrap transition-all border',
              filterType === 'cash'
                ? 'bg-foreground text-background border-foreground shadow-2xs'
                : 'bg-[var(--surface)] text-[var(--foreground-muted)] border-[var(--border)] hover:text-foreground'
            )}
          >
            Dinheiro ({counts.cash})
          </button>
        </div>

        {/* Input de Busca Rápida */}
        <div className="relative sm:w-56 shrink-0">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--foreground-muted)]" />
          <Input
            placeholder="Buscar valor ou método..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 pr-7 h-8 text-xs bg-[var(--surface)]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--foreground-muted)] hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Lista / Tabela */}
      {filteredTransactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 px-4 text-center rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/30">
          <ReceiptText className="h-8 w-8 text-[var(--foreground-subtle)] mb-2 stroke-[1.5]" />
          <h4 className="text-xs font-semibold text-foreground">
            Nenhuma movimentação corresponde aos filtros
          </h4>
          <p className="text-[11px] text-[var(--foreground-muted)] max-w-xs mt-0.5 mb-2">
            Tente selecionar outra categoria ou limpar os termos de busca.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilterType('all')
              setSearchQuery('')
            }}
            className="text-xs font-bold text-[var(--primary)] hover:underline"
          >
            Limpar Filtros
          </button>
        </div>
      ) : (
        <>
          {/* Tabela Desktop */}
          <div className="hidden sm:block rounded-[var(--radius-sm)] border border-[var(--border)] overflow-hidden bg-[var(--surface)] shadow-2xs">
            <table className="w-full text-xs text-left">
              <thead className="bg-[var(--surface-subtle)]/70 text-[var(--foreground-muted)] font-semibold border-b border-[var(--border)]">
                <tr>
                  <th className="py-2.5 px-3">Data / Hora</th>
                  <th className="py-2.5 px-3">Tipo</th>
                  <th className="py-2.5 px-3">Forma de Pagamento</th>
                  <th className="py-2.5 px-3 text-right">Valor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]/70">
                {filteredTransactions.map((tx) => {
                  const isRefund = tx.type === 'refund'
                  const methodInfo = getMethodInfo(tx.payment_method)
                  const MethodIcon = methodInfo.icon

                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-[var(--surface-subtle)]/30 transition-colors"
                    >
                      <td className="py-3 px-3 text-[var(--foreground-muted)] font-medium">
                        {format(new Date(tx.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                      </td>

                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          {isRefund ? (
                            <>
                              <ArrowDownRight className="h-3.5 w-3.5 text-[var(--danger)]" />
                              <span className="text-[var(--danger)]">Estorno</span>
                            </>
                          ) : (
                            <>
                              <ArrowUpRight className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span className="text-foreground">Pagamento</span>
                            </>
                          )}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <div className="inline-flex items-center gap-1.5 text-foreground font-medium">
                          <MethodIcon className={cn('h-3.5 w-3.5', methodInfo.color)} />
                          <span>{methodInfo.label}</span>
                        </div>
                      </td>

                      <td className="py-3 px-3 text-right">
                        <span
                          className={cn(
                            'font-bold',
                            isRefund ? 'text-[var(--danger)]' : 'text-foreground'
                          )}
                        >
                          {isRefund
                            ? `-${formatCurrency(tx.amount_cents)}`
                            : formatCurrency(tx.amount_cents)}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Cards Mobile */}
          <div className="flex sm:hidden flex-col gap-2">
            {filteredTransactions.map((tx) => {
              const isRefund = tx.type === 'refund'
              const methodInfo = getMethodInfo(tx.payment_method)
              const MethodIcon = methodInfo.icon

              return (
                <div
                  key={tx.id}
                  className="p-3 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] flex items-center justify-between gap-2 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-1.5 font-semibold text-foreground">
                      <MethodIcon className={cn('h-3.5 w-3.5 shrink-0', methodInfo.color)} />
                      <span>{methodInfo.label}</span>
                      <span className="text-[10px] text-[var(--foreground-subtle)] font-normal">
                        • {isRefund ? 'Estorno' : 'Pagamento'}
                      </span>
                    </div>
                    <div className="text-[10px] text-[var(--foreground-subtle)]">
                      {format(new Date(tx.created_at), "dd/MM/yy 'às' HH:mm", { locale: ptBR })}
                    </div>
                  </div>

                  <div
                    className={cn(
                      'font-bold text-sm shrink-0',
                      isRefund ? 'text-[var(--danger)]' : 'text-foreground'
                    )}
                  >
                    {isRefund
                      ? `-${formatCurrency(tx.amount_cents)}`
                      : formatCurrency(tx.amount_cents)}
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
