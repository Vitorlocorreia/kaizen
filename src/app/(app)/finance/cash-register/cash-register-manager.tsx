'use client'

import * as React from 'react'
import { useTenant } from '@/lib/tenant'
import { Loader2 } from 'lucide-react'
import {
  getCurrentCashRegister,
  openCashRegister,
  closeCashRegister,
  getCashRegisterTransactions,
} from '@/lib/finance/cash-register-actions'
import { CashRegisterHeader } from '@/components/finance/CashRegisterHeader'
import { OpenCashRegisterCard } from '@/components/finance/OpenCashRegisterCard'
import { ActiveCashRegisterPanel } from '@/components/finance/ActiveCashRegisterPanel'
import { CloseCashRegisterDialog } from '@/components/finance/CloseCashRegisterDialog'
import { CashRegisterTransactionsFeed } from '@/components/finance/CashRegisterTransactionsFeed'
import { toast } from '@/components/ui/toast'

export function CashRegisterManager() {
  const { activeBranch } = useTenant()
  const [loading, setLoading] = React.useState(true)
  const [actionLoading, setActionLoading] = React.useState(false)
  const [cashRegister, setCashRegister] = React.useState<any>(null)
  const [transactions, setTransactions] = React.useState<any[]>([])
  const [error, setError] = React.useState<string | null>(null)
  const [openCloseModal, setOpenCloseModal] = React.useState(false)

  const loadCashRegister = React.useCallback(async () => {
    if (!activeBranch) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const register = await getCurrentCashRegister(activeBranch.id)
      setCashRegister(register)
      if (register) {
        const txs = await getCashRegisterTransactions(register.id)
        setTransactions(txs || [])
      } else {
        setTransactions([])
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [activeBranch])

  React.useEffect(() => {
    loadCashRegister()
  }, [loadCashRegister])

  const handleOpen = async (initialCashCents: number) => {
    if (!activeBranch) return
    try {
      setActionLoading(true)
      setError(null)
      await openCashRegister(activeBranch.id, initialCashCents)
      toast.add({
        title: 'Caixa aberto com sucesso',
        description: 'O turno operacional foi iniciado para esta filial.',
      } as any)
      await loadCashRegister()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  const handleConfirmClose = async (actualCashCents: number) => {
    if (!cashRegister) return
    try {
      setActionLoading(true)
      setError(null)
      await closeCashRegister(cashRegister.id, actualCashCents)
      toast.add({
        title: 'Turno encerrado',
        description: 'O caixa foi fechado e conciliado com sucesso.',
      } as any)
      setOpenCloseModal(false)
      setCashRegister(null)
      setTransactions([])
      await loadCashRegister()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--primary)] mb-2" />
        <span className="text-xs text-[var(--foreground-muted)]">Carregando status do caixa...</span>
      </div>
    )
  }

  if (!activeBranch) {
    return (
      <div className="p-6 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] text-center text-xs text-[var(--foreground-muted)]">
        Selecione uma filial ativa no seletor para gerenciar o caixa.
      </div>
    )
  }

  // Agregações do Turno
  const totalCashCents = transactions
    .filter((t) => t.payment_method === 'cash' && t.type === 'payment')
    .reduce((acc, t) => acc + t.amount_cents, 0)

  const totalPixCents = transactions
    .filter((t) => t.payment_method === 'pix' && t.type === 'payment')
    .reduce((acc, t) => acc + t.amount_cents, 0)

  const totalCreditCents = transactions
    .filter((t) => t.payment_method === 'credit' && t.type === 'payment')
    .reduce((acc, t) => acc + t.amount_cents, 0)

  const totalDebitCents = transactions
    .filter((t) => t.payment_method === 'debit' && t.type === 'payment')
    .reduce((acc, t) => acc + t.amount_cents, 0)

  const totalRefundsCents = transactions
    .filter((t) => t.type === 'refund')
    .reduce((acc, t) => acc + t.amount_cents, 0)

  const expectedCashCents = (cashRegister?.initial_cash_cents || 0) + totalCashCents

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full pb-14">
      {/* 1. Header do Caixa com Status e Filial */}
      <CashRegisterHeader
        branchName={activeBranch.name}
        isOpen={Boolean(cashRegister)}
        openedAt={cashRegister?.opened_at}
      />

      {/* 2. Conteúdo Principal */}
      {!cashRegister ? (
        <OpenCashRegisterCard
          onOpen={handleOpen}
          loading={actionLoading}
          error={error}
        />
      ) : (
        <div className="space-y-6">
          <ActiveCashRegisterPanel
            initialCashCents={cashRegister.initial_cash_cents}
            totalCashCents={totalCashCents}
            totalPixCents={totalPixCents}
            totalCreditCents={totalCreditCents}
            totalDebitCents={totalDebitCents}
            totalRefundsCents={totalRefundsCents}
            onInitiateClose={() => setOpenCloseModal(true)}
          />

          <CashRegisterTransactionsFeed transactions={transactions} />

          <CloseCashRegisterDialog
            open={openCloseModal}
            onOpenChange={setOpenCloseModal}
            expectedCashCents={expectedCashCents}
            onConfirmClose={handleConfirmClose}
            loading={actionLoading}
            error={error}
          />
        </div>
      )}
    </div>
  )
}
