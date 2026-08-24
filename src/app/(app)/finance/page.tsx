import { createClient } from '@/lib/supabase/server'
import { getCurrentOrgId, requirePermission } from '@/lib/permissions'
import { FinancePageHeader } from '@/components/finance/FinancePageHeader'
import { FinanceOverviewStrip } from '@/components/finance/FinanceOverviewStrip'
import { PaymentMethodsDistribution } from '@/components/finance/PaymentMethodsDistribution'
import { FinanceTransactionList } from '@/components/finance/FinanceTransactionList'

export default async function FinanceDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ branch?: string; start?: string; end?: string }>
}) {
  const orgId = await getCurrentOrgId()
  await requirePermission(orgId, 'finance.view')

  const supabase = await createClient()
  const resolvedParams = await searchParams

  // Filtro de data: padrão mês atual
  const now = new Date()
  const defaultStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
  const defaultEnd = now.toISOString()

  const start = resolvedParams.start || defaultStart
  const end = resolvedParams.end || defaultEnd

  // 1. Buscar transações do período
  let txQuery = supabase
    .from('transactions')
    .select('*')
    .eq('organization_id', orgId)
    .gte('created_at', start)
    .lte('created_at', end)
    .order('created_at', { ascending: false })

  if (resolvedParams.branch) {
    txQuery = txQuery.eq('branch_id', resolvedParams.branch)
  }

  const { data: transactions } = await txQuery
  const txs = transactions || []

  // 2. Checar se há caixa aberto
  let registerQuery = supabase
    .from('cash_registers')
    .select('id')
    .eq('organization_id', orgId)
    .eq('status', 'open')

  if (resolvedParams.branch) {
    registerQuery = registerQuery.eq('branch_id', resolvedParams.branch)
  }

  const { data: openRegisters } = await registerQuery
  const isCashRegisterOpen = (openRegisters?.length || 0) > 0

  // 3. Agregações e Cálculos
  const payments = txs.filter((t) => t.type === 'payment')
  const refunds = txs.filter((t) => t.type === 'refund')

  const grossRevenueCents = payments.reduce((acc, t) => acc + t.amount_cents, 0)
  const totalRefundCents = refunds.reduce((acc, t) => acc + t.amount_cents, 0)
  const netRevenueCents = grossRevenueCents - totalRefundCents

  const paymentCount = payments.length
  const averageTicketCents = paymentCount > 0 ? Math.round(grossRevenueCents / paymentCount) : 0

  // Métodos de Pagamento
  const totalCashCents = payments
    .filter((t) => t.payment_method === 'cash')
    .reduce((acc, t) => acc + t.amount_cents, 0)

  const totalPixCents = payments
    .filter((t) => t.payment_method === 'pix')
    .reduce((acc, t) => acc + t.amount_cents, 0)

  const totalCreditCents = payments
    .filter((t) => t.payment_method === 'credit')
    .reduce((acc, t) => acc + t.amount_cents, 0)

  const totalDebitCents = payments
    .filter((t) => t.payment_method === 'debit')
    .reduce((acc, t) => acc + t.amount_cents, 0)

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full pb-14">
      {/* 1. Header Editorial */}
      <FinancePageHeader
        isCashRegisterOpen={isCashRegisterOpen}
      />

      {/* 2. Faixa Integrada de Indicadores Financeiros */}
      <FinanceOverviewStrip
        netRevenueCents={netRevenueCents}
        grossRevenueCents={grossRevenueCents}
        averageTicketCents={averageTicketCents}
        totalRefundCents={totalRefundCents}
        refundCount={refunds.length}
        paymentCount={paymentCount}
      />

      {/* 3. Distribuição por Forma de Pagamento */}
      <PaymentMethodsDistribution
        totalCashCents={totalCashCents}
        totalPixCents={totalPixCents}
        totalCreditCents={totalCreditCents}
        totalDebitCents={totalDebitCents}
      />

      {/* 4. Feed de Transações Recentes */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs p-5">
        <FinanceTransactionList transactions={txs} />
      </div>
    </div>
  )
}
