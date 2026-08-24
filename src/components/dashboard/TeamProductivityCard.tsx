'use client'

import * as React from 'react'
import { Users, TrendingUp, DollarSign, Award } from 'lucide-react'
import { TeamProductivityItem } from '@/app/(app)/dashboard/actions'
import { cn } from '@/lib/utils'

export interface TeamProductivityCardProps {
  productivity: TeamProductivityItem[]
  isLoading?: boolean
  className?: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

export function TeamProductivityCard({
  productivity,
  isLoading = false,
  className,
}: TeamProductivityCardProps) {
  if (isLoading) {
    return (
      <div className="space-y-4 p-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="space-y-2 animate-pulse">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded-full bg-[var(--border)]" />
                <div className="h-4 w-28 bg-[var(--border)] rounded-[var(--radius-xs)]" />
              </div>
              <div className="h-4 w-20 bg-[var(--border)] rounded-[var(--radius-xs)]" />
            </div>
            <div className="h-2 w-full bg-[var(--border)]/50 rounded-full" />
          </div>
        ))}
      </div>
    )
  }

  if (productivity.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 px-4 text-center rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/30">
        <Users className="h-8 w-8 text-[var(--foreground-subtle)] mb-2 stroke-[1.5]" />
        <span className="text-xs font-semibold text-foreground">
          Sem produtividade no período
        </span>
        <span className="text-[11px] text-[var(--foreground-muted)] mt-0.5 max-w-xs">
          Os dados da equipe aparecerão aqui conforme os atendimentos forem realizados.
        </span>
      </div>
    )
  }

  // Obter o volume máximo para cálculo de barra relativa proporcional
  const maxAppointments = Math.max(...productivity.map((p) => p.appointmentsCount), 1)

  return (
    <div className={cn('flex flex-col gap-3.5', className)}>
      {productivity.map((emp, index) => {
        const rank = index + 1
        const isLeader = rank === 1
        const relativeBarWidth = Math.max(Math.round((emp.appointmentsCount / maxAppointments) * 100), 6)

        // Obter iniciais
        const initials = emp.employeeName
          .split(' ')
          .map((n) => n[0])
          .slice(0, 2)
          .join('')
          .toUpperCase()

        return (
          <div
            key={emp.employeeId}
            className="flex flex-col gap-2 p-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)]/80 bg-[var(--surface-subtle)]/30 hover:bg-[var(--surface-subtle)]/70 transition-colors"
          >
            {/* Linha Superior: Posição + Avatar + Nome + Métricas */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                {/* Ranking Badge */}
                <span
                  className={cn(
                    'flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold shrink-0',
                    isLeader
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-2xs'
                      : 'bg-[var(--border)] text-[var(--foreground-muted)]'
                  )}
                >
                  {rank}
                </span>

                {/* Avatar Inicial */}
                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[10px] font-semibold text-foreground shrink-0">
                  {initials}
                </div>

                {/* Nome do Profissional */}
                <span className="text-xs font-semibold text-foreground truncate">
                  {emp.employeeName}
                </span>
              </div>

              {/* Atendimentos e Receita */}
              <div className="flex items-center gap-2 shrink-0 text-right">
                <span className="text-xs font-semibold text-foreground">
                  {emp.appointmentsCount} {emp.appointmentsCount === 1 ? 'atend.' : 'atend.'}
                </span>
                <span className="text-[11px] font-medium text-[var(--foreground-muted)] hidden sm:inline">
                  • {formatCurrency(emp.revenueCents)}
                </span>
              </div>
            </div>

            {/* Linha Intermediária: Ticket Médio + Participação */}
            <div className="flex items-center justify-between text-[11px] text-[var(--foreground-muted)] px-0.5">
              <span>Ticket Médio: <strong className="text-foreground font-medium">{formatCurrency(emp.averageTicketCents)}</strong></span>
              <span className="font-semibold text-[var(--primary)]">{emp.percentageOfAppointments}% da unidade</span>
            </div>

            {/* Barra Proporcional de Volume Operacional */}
            <div className="relative w-full h-1.5 bg-[var(--border-subtle)] rounded-full overflow-hidden">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-500',
                  isLeader ? 'bg-[var(--primary)]' : 'bg-[var(--primary)]/70'
                )}
                style={{ width: `${relativeBarWidth}%` }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
