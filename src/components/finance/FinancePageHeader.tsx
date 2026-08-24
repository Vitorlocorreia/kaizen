'use client'

import * as React from 'react'
import Link from 'next/link'
import { Landmark, ArrowUpRight, DollarSign } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface FinancePageHeaderProps {
  isCashRegisterOpen?: boolean
  className?: string
}

export function FinancePageHeader({
  isCashRegisterOpen = false,
  className,
}: FinancePageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
      {/* Título & Identidade Editorial */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-[var(--radius-sm)] bg-[var(--primary-soft)] text-[var(--primary)] shrink-0 shadow-2xs">
            <DollarSign className="h-4 w-4 stroke-[2.5]" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Gestão Financeira
          </h1>
        </div>
        <p className="text-xs text-[var(--foreground-muted)]">
          Visão consolidada de faturamento líquido, métodos de recebimento e movimentações da unidade.
        </p>
      </div>

      {/* Atalho Estratégico: Caixa do Dia */}
      <div className="flex items-center gap-2.5 shrink-0">
        <Button
          asChild
          variant="outline"
          size="sm"
          className="h-9 px-3.5 text-xs font-semibold gap-2 border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-subtle)] shadow-2xs group"
        >
          <Link href="/finance/cash-register">
            <Landmark className="h-3.5 w-3.5 text-[var(--primary)] group-hover:scale-105 transition-transform" />
            <span>Caixa do Dia</span>
            <span
              className={`inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                isCashRegisterOpen
                  ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20'
                  : 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20'
              }`}
            >
              {isCashRegisterOpen ? 'Caixa Aberto' : 'Caixa Fechado'}
            </span>
          </Link>
        </Button>
      </div>
    </div>
  )
}
