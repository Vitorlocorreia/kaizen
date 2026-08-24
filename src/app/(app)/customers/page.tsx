import * as React from 'react'
import { listCustomers, getCustomerBaseMetrics } from './actions'
import { CustomersPageHeader } from '@/components/customers/CustomersPageHeader'
import { CustomerBaseIntelligence } from '@/components/customers/CustomerBaseIntelligence'
import { CustomerSearchInput } from '@/components/customers/CustomerSearchInput'
import { CustomerSegmentTabs } from '@/components/customers/CustomerSegmentTabs'
import { CustomerList, CustomerItem } from '@/components/customers/CustomerList'

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; segment?: string }>
}) {
  const resolvedParams = await searchParams
  const query = resolvedParams.q || ''
  const segment = resolvedParams.segment || ''

  // Fetch em paralelo: métricas globais da base e listagem filtrada
  const [customersRes, metricsRes] = await Promise.all([
    listCustomers(query, segment),
    getCustomerBaseMetrics(),
  ])

  if (customersRes.error) {
    return (
      <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full">
        <CustomersPageHeader />
        <div className="p-4 rounded-[var(--radius-md)] bg-[var(--danger-soft)] text-[var(--danger)] text-sm font-medium">
          Erro ao carregar clientes: {customersRes.error}
        </div>
      </div>
    )
  }

  const customers: CustomerItem[] = (customersRes.data || []) as CustomerItem[]
  const metrics = metricsRes.data

  return (
    <div className="flex flex-col gap-5 sm:gap-6 max-w-7xl mx-auto w-full pb-10">
      {/* 1. Header Editorial */}
      <CustomersPageHeader />

      {/* 2. Faixa Integrada de Inteligência da Base */}
      <CustomerBaseIntelligence metrics={metrics} />

      {/* 3. Área de Operação: Busca Central + Segmentação */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-1">
        <div className="w-full sm:max-w-md">
          <CustomerSearchInput defaultValue={query} />
        </div>
        <CustomerSegmentTabs metrics={metrics} />
      </div>

      {/* 4. Lista Editorial Híbrida (Desktop Rows + Mobile Cards) */}
      <CustomerList
        customers={customers}
        query={query}
        segment={segment}
      />
    </div>
  )
}
