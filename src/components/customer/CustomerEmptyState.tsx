'use client'

import * as React from 'react'
import Link from 'next/link'
import { Calendar, History, ArrowRight, Scissors } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface CustomerEmptyStateProps {
  type: 'upcoming' | 'history'
  orgSlug: string
  className?: string
}

export function CustomerEmptyState({ type, orgSlug, className }: CustomerEmptyStateProps) {
  if (type === 'upcoming') {
    return (
      <div
        className={cn(
          'p-6 sm:p-8 rounded-[var(--radius-lg)] border border-dashed border-[var(--border)] bg-[var(--surface)] shadow-xs text-center space-y-4 max-w-xl mx-auto',
          className
        )}
      >
        <div className="w-12 h-12 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center mx-auto shadow-2xs">
          <Calendar className="h-6 w-6 stroke-[2]" />
        </div>

        <div className="space-y-1.5">
          <h3 className="font-serif font-bold text-lg sm:text-xl text-foreground">
            Sua próxima transformação começa aqui
          </h3>
          <p className="text-xs text-[var(--foreground-muted)] max-w-sm mx-auto leading-relaxed">
            Você não possui agendamentos futuros. Escolha uma unidade, encontre seu profissional favorito e reserve seu horário.
          </p>
        </div>

        <div className="pt-2">
          <Link
            href={`/${orgSlug}`}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-[var(--radius-sm)] bg-[#8B4513] hover:bg-[#7A3D11] text-white text-xs font-bold transition-all shadow-xs active:scale-95"
          >
            <Scissors className="h-3.5 w-3.5" />
            <span>Encontrar um horário</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'p-6 rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface)] text-center space-y-2 max-w-xl mx-auto',
        className
      )}
    >
      <History className="h-6 w-6 text-[var(--foreground-subtle)] mx-auto mb-1 stroke-[1.5]" />
      <h4 className="text-sm font-bold text-foreground">
        Sua história com a Kaizen está só começando
      </h4>
      <p className="text-xs text-[var(--foreground-muted)] max-w-xs mx-auto">
        Assim que você concluir seus primeiros atendimentos, eles ficarão registrados aqui no seu histórico de experiências.
      </p>
    </div>
  )
}
