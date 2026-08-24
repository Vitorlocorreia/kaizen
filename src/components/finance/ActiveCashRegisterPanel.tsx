'use client'

import * as React from 'react'
import {
  Banknote,
  Wallet,
  CreditCard,
  Lock,
  ArrowRight,
  TrendingUp,
  RotateCcw,
  DollarSign,
  AlertTriangle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface ActiveCashRegisterPanelProps {
  initialCashCents: number
  totalCashCents: number
  totalPixCents: number
  totalCreditCents: number
  totalDebitCents: number
  totalRefundsCents: number
  onInitiateClose: () => void
  className?: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

export function ActiveCashRegisterPanel({
  initialCashCents,
  totalCashCents,
  totalPixCents,
  totalCreditCents,
  totalDebitCents,
  totalRefundsCents,
  onInitiateClose,
  className,
}: ActiveCashRegisterPanelProps) {
  const expectedCashCents = initialCashCents + totalCashCents
  const digitalPayments = totalPixCents + totalCreditCents + totalDebitCents
  const grossTurnRevenue = totalCashCents + digitalPayments
  const netTurnRevenue = grossTurnRevenue - totalRefundsCents

  return (
    <div className={cn('grid grid-cols-1 lg:grid-cols-3 gap-6 items-start', className)}>
      {/* Coluna 1: Gaveta Física (Dinheiro em Espécie) */}
      <div className="lg:col-span-1 rounded-[var(--radius-md)] border-2 border-[var(--primary)]/30 bg-[var(--surface)] shadow-xs p-5 space-y-4 relative overflow-hidden">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]/70">
          <div className="space-y-0.5">
            <span className="text-[11px] font-bold text-[var(--primary)] uppercase tracking-wider">
              Gaveta Física
            </span>
            <h3 className="text-base font-bold text-foreground flex items-center gap-2">
              <Banknote className="h-4 w-4 text-[var(--primary)]" />
              <span>Dinheiro em Espécie</span>
            </h3>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs py-1">
            <span className="text-[var(--foreground-muted)]">Fundo Inicial (Troco):</span>
            <span className="font-semibold text-foreground">
              {formatCurrency(initialCashCents)}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs py-1">
            <span className="text-[var(--foreground-muted)]">(+) Vendas em Dinheiro:</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              +{formatCurrency(totalCashCents)}
            </span>
          </div>

          {/* Destaque do Saldo Esperado na Gaveta */}
          <div className="p-3.5 rounded-[var(--radius-sm)] bg-[var(--primary-soft)] border border-[var(--primary)]/20 space-y-1">
            <span className="text-[11px] font-bold text-[var(--primary)] uppercase tracking-wider block">
              Saldo Esperado na Gaveta
            </span>
            <div className="text-2xl font-bold tracking-tight text-[var(--primary)]">
              {formatCurrency(expectedCashCents)}
            </div>
            <span className="text-[10px] text-[var(--foreground-muted)] block">
              Valor que deve estar fisicamente presente na contagem.
            </span>
          </div>
        </div>

        {/* Botão de Fechamento */}
        <Button
          onClick={onInitiateClose}
          className="w-full h-11 text-xs font-semibold gap-2 shadow-xs"
        >
          <Lock className="h-4 w-4" />
          <span>Fechar Turno do Caixa</span>
        </Button>
      </div>

      {/* Coluna 2 & 3: Recebimentos Digitais & Totais do Turno */}
      <div className="lg:col-span-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]/70">
          <div className="space-y-0.5">
            <span className="text-[11px] font-bold text-[var(--foreground-muted)] uppercase tracking-wider">
              Movimentação do Turno
            </span>
            <h3 className="text-base font-bold text-foreground">
              Recebimentos & Totais
            </h3>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-[var(--foreground-subtle)] block">
              Líquido do Turno
            </span>
            <span className="text-base font-bold text-foreground">
              {formatCurrency(netTurnRevenue)}
            </span>
          </div>
        </div>

        {/* Grid de Métodos Digitais */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-subtle)]/40 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--foreground-muted)] flex items-center gap-1.5">
                <Wallet className="h-3.5 w-3.5 text-emerald-600" />
                <span>PIX</span>
              </span>
            </div>
            <div className="text-lg font-bold text-foreground">
              {formatCurrency(totalPixCents)}
            </div>
            <span className="text-[10px] text-[var(--foreground-subtle)] block">
              Recebimento instantâneo
            </span>
          </div>

          <div className="p-3.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-subtle)]/40 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--foreground-muted)] flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 text-[var(--primary)]" />
                <span>Cartão Crédito</span>
              </span>
            </div>
            <div className="text-lg font-bold text-foreground">
              {formatCurrency(totalCreditCents)}
            </div>
            <span className="text-[10px] text-[var(--foreground-subtle)] block">
              Maquininha / POS
            </span>
          </div>

          <div className="p-3.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-subtle)]/40 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--foreground-muted)] flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 text-blue-600" />
                <span>Cartão Débito</span>
              </span>
            </div>
            <div className="text-lg font-bold text-foreground">
              {formatCurrency(totalDebitCents)}
            </div>
            <span className="text-[10px] text-[var(--foreground-subtle)] block">
              Maquininha / POS
            </span>
          </div>
        </div>

        {/* Resumo Consolidado */}
        <div className="p-3.5 rounded-[var(--radius-sm)] bg-[var(--surface-subtle)]/60 border border-[var(--border-subtle)] flex items-center justify-between flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-4">
            <div>
              <span className="text-[10px] text-[var(--foreground-subtle)] block">Total Digital:</span>
              <span className="font-bold text-foreground">{formatCurrency(digitalPayments)}</span>
            </div>
            <div>
              <span className="text-[10px] text-[var(--foreground-subtle)] block">Total Espécie:</span>
              <span className="font-bold text-foreground">{formatCurrency(totalCashCents)}</span>
            </div>
            {totalRefundsCents > 0 && (
              <div>
                <span className="text-[10px] text-[var(--danger)] block">Estornos:</span>
                <span className="font-bold text-[var(--danger)]">-{formatCurrency(totalRefundsCents)}</span>
              </div>
            )}
          </div>

          <div className="text-right">
            <span className="text-[10px] text-[var(--foreground-subtle)] block">Faturamento Bruto:</span>
            <span className="font-bold text-base text-foreground">{formatCurrency(grossTurnRevenue)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
