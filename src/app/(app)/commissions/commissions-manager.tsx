'use client'

import * as React from 'react'
import { useTenant } from '@/lib/tenant'
import { getCommissions, markCommissionPaid } from '@/lib/finance/commission-actions'
import { CommissionsPageHeader } from '@/components/commissions/CommissionsPageHeader'
import { CommissionsOverviewStrip } from '@/components/commissions/CommissionsOverviewStrip'
import { CommissionsList } from '@/components/commissions/CommissionsList'
import { Loader2 } from 'lucide-react'
import { toast } from '@/components/ui/toast'

export interface CommissionsManagerProps {
  isManager: boolean
  currentEmployeeProfileId: string | null
}

export function CommissionsManager({
  isManager,
  currentEmployeeProfileId,
}: CommissionsManagerProps) {
  const { activeBranch } = useTenant()
  const [loading, setLoading] = React.useState(true)
  const [actionLoading, setActionLoading] = React.useState<string | null>(null)
  const [commissions, setCommissions] = React.useState<any[]>([])
  const [error, setError] = React.useState<string | null>(null)

  const loadCommissions = React.useCallback(async () => {
    if (!activeBranch) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const data = await getCommissions(activeBranch.id, currentEmployeeProfileId)
      setCommissions(data || [])
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [activeBranch, currentEmployeeProfileId])

  React.useEffect(() => {
    loadCommissions()
  }, [loadCommissions])

  const handleMarkPaid = async (id: string) => {
    try {
      setActionLoading(id)
      setError(null)
      await markCommissionPaid(id)
      toast.add({
        title: 'Comissão liquidada com sucesso',
        description: 'O repasse foi marcado como pago e contabilizado.',
      } as any)
      await loadCommissions()
    } catch (err: any) {
      setError(err.message)
      toast.add({
        title: 'Erro ao liquidar',
        description: err.message,
        variant: 'destructive',
      } as any)
    } finally {
      setActionLoading(null)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--primary)] mb-2" />
        <span className="text-xs text-[var(--foreground-muted)]">Carregando comissões...</span>
      </div>
    )
  }

  if (!activeBranch) {
    return (
      <div className="p-6 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] text-center text-xs text-[var(--foreground-muted)]">
        Selecione uma filial no seletor para visualizar as comissões.
      </div>
    )
  }

  // Cálculos da Faixa de Métricas
  const pendingComms = commissions.filter(
    (c) => c.status === 'pending' && (c.type === 'commission' || !c.type)
  )
  const paidComms = commissions.filter(
    (c) => c.status === 'paid' && (c.type === 'commission' || !c.type)
  )

  const pendingAmountCents = pendingComms.reduce((acc, c) => acc + c.amount_cents, 0)
  const paidAmountCents = paidComms.reduce((acc, c) => acc + c.amount_cents, 0)

  const totalBaseAmountCents = commissions.reduce(
    (acc, c) => acc + (c.base_amount_cents || c.amount_cents * 2),
    0
  )

  const averageRate =
    commissions.length > 0
      ? commissions.reduce((acc, c) => acc + (Number(c.commission_percentage) || 50), 0) /
        commissions.length
      : 50

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full pb-14">
      {/* 1. Header Editorial */}
      <CommissionsPageHeader
        isManager={isManager}
        branchName={activeBranch.name}
      />

      {/* 2. Faixa Integrada de Métricas */}
      <CommissionsOverviewStrip
        pendingAmountCents={pendingAmountCents}
        paidAmountCents={paidAmountCents}
        totalBaseAmountCents={totalBaseAmountCents}
        pendingCount={pendingComms.length}
        paidCount={paidComms.length}
        averageRatePercentage={averageRate}
      />

      {/* 3. Feed de Comissões com Filtros e Ação */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs p-5">
        <CommissionsList
          commissions={commissions}
          isManager={isManager}
          onMarkPaid={handleMarkPaid}
          actionLoading={actionLoading}
        />
      </div>
    </div>
  )
}
