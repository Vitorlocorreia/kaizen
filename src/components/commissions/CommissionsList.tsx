'use client'

import * as React from 'react'
import { StatusBadge, UIStatus } from '@/components/ui/status-badge'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  Percent,
  User,
  Scissors,
  CheckCircle2,
  Clock,
  Search,
  X,
  Loader2,
  DollarSign,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

export interface CommissionsListProps {
  commissions: any[]
  isManager: boolean
  onMarkPaid: (id: string) => Promise<void>
  actionLoading?: string | null
  className?: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

type FilterType = 'all' | 'pending' | 'paid'

export function CommissionsList({
  commissions = [],
  isManager,
  onMarkPaid,
  actionLoading,
  className,
}: CommissionsListProps) {
  const [filterType, setFilterType] = React.useState<FilterType>('all')
  const [searchQuery, setSearchQuery] = React.useState('')

  const filteredCommissions = React.useMemo(() => {
    return commissions.filter((c) => {
      // Filtro por status
      if (filterType === 'pending' && c.status !== 'pending') return false
      if (filterType === 'paid' && c.status !== 'paid') return false

      // Busca rápida
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim()
        const empName = c.employee_profiles?.name?.toLowerCase() || ''
        const srvName = c.appointments?.services?.name?.toLowerCase() || ''
        const amountStr = (c.amount_cents / 100).toFixed(2).replace('.', ',')
        if (!empName.includes(q) && !srvName.includes(q) && !amountStr.includes(q)) {
          return false
        }
      }

      return true
    })
  }, [commissions, filterType, searchQuery])

  const counts = React.useMemo(() => {
    return {
      all: commissions.length,
      pending: commissions.filter((c) => c.status === 'pending').length,
      paid: commissions.filter((c) => c.status === 'paid').length,
    }
  }, [commissions])

  return (
    <div className={cn('space-y-4', className)}>
      {/* Header do Extrato */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]/70">
        <div className="space-y-0.5">
          <h3 className="text-sm font-bold tracking-tight text-foreground flex items-center gap-2">
            <Percent className="h-4 w-4 text-[var(--primary)]" />
            <span>Extrato de Comissões do Período</span>
          </h3>
          <p className="text-xs text-[var(--foreground-muted)]">
            {isManager
              ? 'Listagem completa dos repasses gerados por cada atendimento realizado.'
              : 'Detalhamento dos seus atendimentos e valores de comissão correspondentes.'}
          </p>
        </div>

        <span className="text-[11px] font-semibold text-[var(--foreground-subtle)]">
          {filteredCommissions.length} de {commissions.length} registros
        </span>
      </div>

      {/* Barra de Filtros & Busca */}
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
            Todas ({counts.all})
          </button>

          <button
            type="button"
            onClick={() => setFilterType('pending')}
            className={cn(
              'px-2.5 py-1 rounded-[var(--radius-xs)] text-xs font-semibold whitespace-nowrap transition-all border',
              filterType === 'pending'
                ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30 shadow-2xs font-bold'
                : 'bg-[var(--surface)] text-[var(--foreground-muted)] border-[var(--border)] hover:text-foreground'
            )}
          >
            Pendentes ({counts.pending})
          </button>

          <button
            type="button"
            onClick={() => setFilterType('paid')}
            className={cn(
              'px-2.5 py-1 rounded-[var(--radius-xs)] text-xs font-semibold whitespace-nowrap transition-all border',
              filterType === 'paid'
                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 shadow-2xs font-bold'
                : 'bg-[var(--surface)] text-[var(--foreground-muted)] border-[var(--border)] hover:text-foreground'
            )}
          >
            Pagas ({counts.paid})
          </button>
        </div>

        {/* Input de Busca Rápida */}
        <div className="relative sm:w-60 shrink-0">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--foreground-muted)]" />
          <Input
            placeholder={isManager ? 'Buscar barbeiro ou serviço...' : 'Buscar serviço ou valor...'}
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

      {/* Tabela Desktop / Cards Mobile */}
      {filteredCommissions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 px-4 text-center rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/30">
          <Percent className="h-8 w-8 text-[var(--foreground-subtle)] mb-2 stroke-[1.5]" />
          <h4 className="text-xs font-semibold text-foreground">
            Nenhuma comissão encontrada
          </h4>
          <p className="text-[11px] text-[var(--foreground-muted)] max-w-xs mt-0.5 mb-2">
            As comissões geradas pelos atendimentos concluídos aparecerão aqui.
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
                  <th className="py-2.5 px-3">Data</th>
                  {isManager && <th className="py-2.5 px-3">Profissional</th>}
                  <th className="py-2.5 px-3">Serviço</th>
                  <th className="py-2.5 px-3 text-right">Valor Base</th>
                  <th className="py-2.5 px-3 text-center">Taxa %</th>
                  <th className="py-2.5 px-3 text-right">Comissão</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  {isManager && <th className="py-2.5 px-3 text-right">Ação</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]/70">
                {filteredCommissions.map((c) => {
                  const isPaid = c.status === 'paid'
                  const dateStr = c.appointments?.scheduled_at || c.created_at

                  return (
                    <tr
                      key={c.id}
                      className="hover:bg-[var(--surface-subtle)]/30 transition-colors"
                    >
                      <td className="py-3 px-3 text-[var(--foreground-muted)] font-medium">
                        {dateStr ? format(new Date(dateStr), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }) : '-'}
                      </td>

                      {isManager && (
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5 font-bold text-foreground">
                            <User className="h-3.5 w-3.5 text-[var(--primary)]" />
                            <span>{c.employee_profiles?.name || 'Profissional'}</span>
                          </div>
                        </td>
                      )}

                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5 text-foreground font-medium">
                          <Scissors className="h-3.5 w-3.5 text-[var(--foreground-muted)]" />
                          <span>{c.appointments?.services?.name || 'Serviço'}</span>
                        </div>
                      </td>

                      <td className="py-3 px-3 text-right font-medium text-[var(--foreground-muted)]">
                        {formatCurrency(c.base_amount_cents || c.amount_cents * 2)}
                      </td>

                      <td className="py-3 px-3 text-center font-bold text-[var(--primary)]">
                        {c.commission_percentage || 50}%
                      </td>

                      <td className="py-3 px-3 text-right">
                        <span className="font-bold text-sm text-foreground">
                          {formatCurrency(c.amount_cents)}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-center">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold',
                            isPaid
                              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20'
                              : 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20'
                          )}
                        >
                          {isPaid ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Pago</span>
                            </>
                          ) : (
                            <>
                              <Clock className="h-3 w-3" />
                              <span>Pendente</span>
                            </>
                          )}
                        </span>
                      </td>

                      {isManager && (
                        <td className="py-3 px-3 text-right">
                          {!isPaid ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onMarkPaid(c.id)}
                              disabled={actionLoading === c.id}
                              className="h-7 px-2.5 text-[11px] font-semibold gap-1 hover:border-emerald-600 hover:text-emerald-700"
                            >
                              {actionLoading === c.id ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <CheckCircle2 className="h-3 w-3" />
                              )}
                              <span>Pagar</span>
                            </Button>
                          ) : (
                            <span className="text-[11px] text-[var(--foreground-subtle)] font-medium">
                              Liquidado
                            </span>
                          )}
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Cards Mobile */}
          <div className="flex sm:hidden flex-col gap-2.5">
            {filteredCommissions.map((c) => {
              const isPaid = c.status === 'paid'
              const dateStr = c.appointments?.scheduled_at || c.created_at

              return (
                <div
                  key={c.id}
                  className="p-3.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] space-y-2.5 text-xs shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {isManager && (
                        <span className="font-bold text-sm text-foreground block">
                          {c.employee_profiles?.name || 'Profissional'}
                        </span>
                      )}
                      <span className="text-xs font-semibold text-[var(--foreground-muted)] flex items-center gap-1 mt-0.5">
                        <Scissors className="h-3 w-3 text-[var(--primary)]" />
                        <span>{c.appointments?.services?.name || 'Serviço'}</span>
                      </span>
                      <span className="text-[10px] text-[var(--foreground-subtle)] block mt-0.5">
                        {dateStr ? format(new Date(dateStr), "dd/MM/yy 'às' HH:mm", { locale: ptBR }) : '-'}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-base font-bold text-foreground block">
                        {formatCurrency(c.amount_cents)}
                      </span>
                      <span className="text-[10px] text-[var(--primary)] font-bold">
                        {c.commission_percentage || 50}% de {formatCurrency(c.base_amount_cents || c.amount_cents * 2)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold',
                        isPaid
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20'
                      )}
                    >
                      {isPaid ? 'Pago' : 'Pendente'}
                    </span>

                    {isManager && !isPaid && (
                      <Button
                        size="sm"
                        onClick={() => onMarkPaid(c.id)}
                        disabled={actionLoading === c.id}
                        className="h-8 px-3 text-xs font-semibold gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        {actionLoading === c.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        <span>Liquidar Repasse</span>
                      </Button>
                    )}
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
