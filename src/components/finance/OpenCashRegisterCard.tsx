'use client'

import * as React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Landmark, Sparkles, Loader2, Banknote, ShieldCheck } from 'lucide-react'
import { parseCurrency } from '@/lib/utils'

export interface OpenCashRegisterCardProps {
  onOpen: (cents: number) => Promise<void>
  loading?: boolean
  error?: string | null
}

const QUICK_VALUES = [
  { label: 'R$ 50', cents: 5000 },
  { label: 'R$ 100', cents: 10000 },
  { label: 'R$ 150', cents: 15000 },
  { label: 'R$ 200', cents: 20000 },
]

export function OpenCashRegisterCard({
  onOpen,
  loading = false,
  error,
}: OpenCashRegisterCardProps) {
  const [cashDisplay, setCashDisplay] = React.useState('100,00')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cents = parseCurrency(cashDisplay)
    onOpen(cents)
  }

  const handleQuickSelect = (cents: number) => {
    const formatted = (cents / 100).toFixed(2).replace('.', ',')
    setCashDisplay(formatted)
  }

  return (
    <div className="max-w-xl mx-auto w-full p-6 sm:p-8 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-sm space-y-6">
      <div className="space-y-1.5 text-center sm:text-left">
        <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-amber-500/10 text-amber-600 mb-2">
          <Banknote className="h-5 w-5" />
        </div>
        <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
          Abrir Turno do Caixa
        </h2>
        <p className="text-xs text-[var(--foreground-muted)]">
          Informe o valor em dinheiro físico disponível na gaveta para troco inicial.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--danger-soft)] text-[var(--danger)] text-xs font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="initial-cash" className="text-xs font-semibold">
            Saldo Inicial em Dinheiro (Fundo de Troco)
          </Label>

          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--foreground-muted)]">
              R$
            </span>
            <Input
              id="initial-cash"
              value={cashDisplay}
              onChange={(e) => setCashDisplay(e.target.value)}
              placeholder="0,00"
              required
              className="pl-9 h-11 text-base font-bold"
            />
          </div>

          {/* Atalhos Rápidos */}
          <div className="flex items-center gap-2 pt-1 flex-wrap">
            <span className="text-[11px] text-[var(--foreground-subtle)] mr-1">Sugestões:</span>
            {QUICK_VALUES.map((q) => (
              <button
                key={q.cents}
                type="button"
                onClick={() => handleQuickSelect(q.cents)}
                className="px-2.5 py-1 rounded-[var(--radius-xs)] border border-[var(--border)] bg-[var(--surface-subtle)]/60 text-xs font-semibold text-foreground hover:border-[var(--primary)] transition-colors"
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3 rounded-[var(--radius-xs)] bg-[var(--surface-subtle)]/50 border border-[var(--border-subtle)] text-[11px] text-[var(--foreground-muted)] flex items-start gap-2">
          <ShieldCheck className="h-4 w-4 text-[var(--primary)] shrink-0 mt-0.5" />
          <span>
            Ao abrir o caixa, todas as vendas e recebimentos em dinheiro, PIX e cartão desta unidade serão vinculados a este turno.
          </span>
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full h-11 text-sm font-semibold gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Abrindo Caixa...</span>
            </>
          ) : (
            <>
              <Landmark className="h-4 w-4" />
              <span>Confirmar Abertura de Caixa</span>
            </>
          )}
        </Button>
      </form>
    </div>
  )
}
