'use client'

import * as React from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Lock, AlertCircle, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react'
import { formatCurrency, parseCurrency } from '@/lib/utils'
import { cn } from '@/lib/utils'

export interface CloseCashRegisterDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  expectedCashCents: number
  onConfirmClose: (actualCashCents: number) => Promise<void>
  loading?: boolean
  error?: string | null
}

export function CloseCashRegisterDialog({
  open,
  onOpenChange,
  expectedCashCents,
  onConfirmClose,
  loading = false,
  error,
}: CloseCashRegisterDialogProps) {
  const [actualDisplay, setActualDisplay] = React.useState('')

  React.useEffect(() => {
    if (open) {
      setActualDisplay('')
    }
  }, [open])

  const actualCents = actualDisplay ? parseCurrency(actualDisplay) : null
  const differenceCents = actualCents !== null ? actualCents - expectedCashCents : 0
  const isMatch = actualCents !== null && differenceCents === 0
  const isDivergent = actualCents !== null && differenceCents !== 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (actualCents === null) return
    await onConfirmClose(actualCents)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Lock className="h-4 w-4 text-[var(--primary)]" />
              <span>Fechamento & Conferência de Turno</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Conte o dinheiro físico presente na gaveta e informe o valor real para conciliação.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-3">
            {error && (
              <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--danger-soft)] text-[var(--danger)] text-xs font-medium">
                {error}
              </div>
            )}

            {/* Saldo Esperado pelo Sistema */}
            <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--surface-subtle)]/70 border border-[var(--border-subtle)] flex items-center justify-between text-xs">
              <span className="text-[var(--foreground-muted)] font-medium">
                Saldo Esperado (Sistema):
              </span>
              <span className="font-bold text-sm text-foreground">
                {formatCurrency(expectedCashCents)}
              </span>
            </div>

            {/* Input de Saldo Real Contado */}
            <div className="space-y-1.5">
              <Label htmlFor="actual-cash" className="text-xs font-semibold">
                Valor Contado na Gaveta (R$) *
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--foreground-muted)]">
                  R$
                </span>
                <Input
                  id="actual-cash"
                  value={actualDisplay}
                  onChange={(e) => setActualDisplay(e.target.value)}
                  placeholder="0,00"
                  required
                  autoFocus
                  className="pl-9 h-11 text-base font-bold"
                />
              </div>
            </div>

            {/* Auditoria de Diferença em Tempo Real */}
            {actualCents !== null && (
              <div
                className={cn(
                  'p-3.5 rounded-[var(--radius-sm)] border text-xs space-y-1 transition-all',
                  isMatch
                    ? 'border-emerald-200 bg-emerald-50/50 text-emerald-950 dark:bg-emerald-950/20 dark:border-emerald-900/50 dark:text-emerald-200'
                    : 'border-amber-200 bg-amber-50/50 text-amber-950 dark:bg-amber-950/20 dark:border-amber-900/50 dark:text-amber-200'
                )}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  {isMatch ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Caixa Bateu Perfeitamente (Diferença: R$ 0,00)</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                      <span>
                        {differenceCents > 0 ? 'Sobra de Caixa' : 'Quebra de Caixa (Falta)'}:{' '}
                        {differenceCents > 0 ? '+' : ''}
                        {formatCurrency(differenceCents)}
                      </span>
                    </>
                  )}
                </div>
                <p className="text-[11px] text-[var(--foreground-muted)] leading-relaxed">
                  {isMatch
                    ? 'O valor físico informado é idêntico ao esperado pelo sistema.'
                    : 'A divergência será documentada no histórico de auditoria de fechamento.'}
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading || actualCents === null}
              className="gap-1.5 bg-red-600 hover:bg-red-700 text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Fechando...</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  <span>Confirmar Fechamento</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
