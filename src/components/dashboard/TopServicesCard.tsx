'use client'

import * as React from 'react'
import { Scissors, TrendingUp, DollarSign } from 'lucide-react'
import { TopServiceItem } from '@/app/(app)/dashboard/actions'
import { cn } from '@/lib/utils'

export interface TopServicesCardProps {
  services: TopServiceItem[]
  isLoading?: boolean
  className?: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

export function TopServicesCard({
  services,
  isLoading = false,
  className,
}: TopServicesCardProps) {
  if (isLoading) {
    return (
      <div className="space-y-4 p-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="space-y-2 animate-pulse">
            <div className="flex justify-between items-center">
              <div className="h-4 w-32 bg-[var(--border)] rounded-[var(--radius-xs)]" />
              <div className="h-4 w-16 bg-[var(--border)] rounded-[var(--radius-xs)]" />
            </div>
            <div className="h-2 w-full bg-[var(--border)]/50 rounded-full" />
          </div>
        ))}
      </div>
    )
  }

  if (services.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 px-4 text-center rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/30">
        <Scissors className="h-8 w-8 text-[var(--foreground-subtle)] mb-2 stroke-[1.5]" />
        <span className="text-xs font-semibold text-foreground">
          Nenhum serviço registrado
        </span>
        <span className="text-[11px] text-[var(--foreground-muted)] mt-0.5 max-w-xs">
          Não há atendimentos para os serviços no período selecionado.
        </span>
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col gap-3.5', className)}>
      {services.map((service, index) => {
        const rank = index + 1
        const isTop = rank === 1

        return (
          <div
            key={service.id}
            className="flex flex-col gap-1.5 p-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)]/80 bg-[var(--surface-subtle)]/30 hover:bg-[var(--surface-subtle)]/70 transition-colors"
          >
            {/* Linha Superior: Posição + Nome + Volume + Receita */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                {/* Ranking Badge */}
                <span
                  className={cn(
                    'flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold shrink-0',
                    isTop
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-2xs'
                      : 'bg-[var(--border)] text-[var(--foreground-muted)]'
                  )}
                >
                  {rank}
                </span>

                <span className="text-xs font-semibold text-foreground truncate">
                  {service.name}
                </span>
              </div>

              {/* Métricas: Contagem e Receita */}
              <div className="flex items-center gap-2 shrink-0 text-right">
                <span className="text-xs font-semibold text-foreground">
                  {service.count} {service.count === 1 ? 'atend.' : 'atend.'}
                </span>
                <span className="text-[11px] font-medium text-[var(--foreground-muted)] hidden sm:inline">
                  • {formatCurrency(service.revenueCents)}
                </span>
                <span className="text-xs font-bold text-[var(--primary)] ml-1">
                  {service.percentage}%
                </span>
              </div>
            </div>

            {/* Barra Proporcional de Participação */}
            <div className="relative w-full h-1.5 bg-[var(--border-subtle)] rounded-full overflow-hidden">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-500',
                  isTop ? 'bg-[var(--primary)]' : 'bg-[var(--primary)]/70'
                )}
                style={{ width: `${Math.max(service.percentage, 4)}%` }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
