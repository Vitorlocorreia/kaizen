'use client'

import * as React from 'react'
import { useTenant } from '@/lib/tenant'
import { DashboardPageHeader } from './DashboardPageHeader'
import { ExecutiveSummaryBar } from './ExecutiveSummaryBar'
import { DashboardOverviewGrid } from './DashboardOverviewGrid'
import { DashboardSection } from './DashboardSection'
import { PerformanceRevenueCard } from './PerformanceRevenueCard'
import { OperationalQueueCard } from './OperationalQueueCard'
import { TopServicesCard } from './TopServicesCard'
import { TeamProductivityCard } from './TeamProductivityCard'
import { EmptyState } from '@/components/ui/empty-state'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  BarChart3, 
  Clock, 
  Calendar, 
  Store, 
  Scissors, 
  Users, 
  ArrowRight,
  TrendingUp,
  AlertCircle,
  RefreshCw
} from 'lucide-react'
import Link from 'next/link'
import { getDashboardMetrics, DashboardMetricsResult, DashboardPeriod } from '@/app/(app)/dashboard/actions'

export interface ExecutiveDashboardViewProps {
  initialReadiness?: any
  orgStatus?: string
  orgId?: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

export function ExecutiveDashboardView({
  initialReadiness,
  orgStatus,
  orgId,
}: ExecutiveDashboardViewProps) {
  const { activeOrganization, activeBranch, branches } = useTenant()
  const [selectedPeriod, setSelectedPeriod] = React.useState<DashboardPeriod>('today')
  const [metrics, setMetrics] = React.useState<DashboardMetricsResult | null>(null)
  const [isLoading, setIsLoading] = React.useState<boolean>(true)
  const [error, setError] = React.useState<string | null>(null)

  const loadMetrics = React.useCallback(async () => {
    if (!activeBranch) return
    setIsLoading(true)
    setError(null)
    try {
      const res = await getDashboardMetrics(activeBranch.id, selectedPeriod)
      if (res.error) {
        setError(res.error)
      } else if (res.data) {
        setMetrics(res.data)
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar dados do dashboard.')
    } finally {
      setIsLoading(false)
    }
  }, [activeBranch, selectedPeriod])

  React.useEffect(() => {
    loadMetrics()
  }, [loadMetrics])

  // Estado: Sem Organização
  if (!activeOrganization) {
    return (
      <div className="py-12">
        <EmptyState
          title="Nenhuma organização encontrada"
          description="Você ainda não possui acesso a uma organização cadastrada no sistema."
          icon={AlertCircle}
        />
      </div>
    )
  }

  // Estado: Sem Filial Ativa
  if (!activeBranch) {
    return (
      <div className="space-y-6">
        <DashboardPageHeader
          organizationName={activeOrganization.name}
          selectedPeriod={selectedPeriod}
          onPeriodChange={(p) => setSelectedPeriod(p as DashboardPeriod)}
        />
        <div className="py-12">
          <EmptyState
            title="Nenhuma filial cadastrada"
            description="Cadastre uma filial para visualizar as métricas operacionais e o dashboard executivo da sua unidade."
            icon={Store}
            action={
              <Link href="/settings/branches">
                <Button variant="default" size="sm" className="gap-2">
                  <Store className="h-4 w-4" />
                  Cadastrar Filial
                </Button>
              </Link>
            }
          />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto pb-10">
      {/* 1. Header Executivo */}
      <DashboardPageHeader
        organizationName={activeOrganization.name}
        branchName={activeBranch.name}
        selectedPeriod={selectedPeriod}
        onPeriodChange={(p) => setSelectedPeriod(p as DashboardPeriod)}
      />

      {/* 2. Resumo Narrativo & Inteligência Executiva da Unidade */}
      <ExecutiveSummaryBar
        summary={metrics?.executiveSummary}
        isLoading={isLoading}
      />

      {/* 3. Bloco Executivo Editorial de KPIs */}
      {error ? (
        <div className="p-4 rounded-[var(--radius-md)] border border-[var(--danger)]/30 bg-[var(--danger-soft)] text-xs text-[var(--danger)] flex items-center justify-between">
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={loadMetrics} className="h-7 text-xs gap-1">
            <RefreshCw className="h-3 w-3" />
            Tentar novamente
          </Button>
        </div>
      ) : (
        <DashboardOverviewGrid
          revenue={formatCurrency(metrics?.revenueCents || 0)}
          appointmentsCount={metrics?.appointmentsCount ?? 0}
          averageTicket={formatCurrency(metrics?.averageTicketCents || 0)}
          occupancyRate={`${metrics?.occupancyRate ?? 0}%`}
          revenueDelta={metrics?.revenueDelta}
          appointmentsDelta={metrics?.appointmentsDelta}
          isLoading={isLoading}
        />
      )}

      {/* 3. Grade Principal Assimétrica: Analytics (2/3) + Operacional (1/3) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Coluna da Esquerda (2 colunas no Desktop): Performance & Analytics */}
        <div className="lg:col-span-2">
          <DashboardSection
            title="Desempenho e Faturamento"
            description={`Evolução da receita e dos atendimentos no período: ${metrics?.periodLabel || 'Hoje'}.`}
            action={
              <Badge variant="outline" className="text-[11px] font-medium text-[var(--foreground)] bg-[var(--surface-subtle)]">
                {metrics?.periodLabel || 'Hoje'}
              </Badge>
            }
            className="h-full min-h-[320px] flex flex-col justify-start"
            contentClassName="p-3 sm:p-4"
          >
            <PerformanceRevenueCard
              series={metrics?.performanceSeries || []}
              totalRevenueCents={metrics?.revenueCents || 0}
              totalAppointments={metrics?.appointmentsCount || 0}
              averageTicketCents={metrics?.averageTicketCents || 0}
              periodLabel={metrics?.periodLabel || 'Hoje'}
              isLoading={isLoading}
            />
          </DashboardSection>
        </div>

        {/* Coluna da Direita (1 coluna no Desktop): Operação do Dia / Próximos Atendimentos */}
        <div className="lg:col-span-1">
          <DashboardSection
            title="Operação em Tempo Real"
            description={`Fila de atendimentos de ${metrics?.periodLabel || 'Hoje'}.`}
            action={
              <Link href="/agenda">
                <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 text-[var(--primary)] hover:text-[var(--primary)] hover:bg-[var(--primary-soft)] px-2">
                  <span>Ver Agenda</span>
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </Link>
            }
            className="h-full min-h-[320px] flex flex-col justify-start"
            contentClassName="p-3 sm:p-4"
          >
            <OperationalQueueCard
              appointments={metrics?.operationalQueue || []}
              isLoading={isLoading}
            />
          </DashboardSection>
        </div>
      </div>

      {/* 4. Seção Secundária (Largura Total): Distribuição e Insights da Unidade */}
      <DashboardSection
        title="Distribuição e Produtividade"
        description="Participação dos serviços mais solicitados e rendimento por profissional da equipe."
        action={
          <Badge variant="outline" className="text-[11px] font-normal text-[var(--foreground-muted)]">
            Insights da Unidade
          </Badge>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Slot Serviços Reais */}
          <div className="flex flex-col p-4 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[var(--border-subtle)]/60">
              <div className="flex items-center gap-2">
                <Scissors className="h-4 w-4 text-[var(--primary)] stroke-[1.5]" />
                <span className="text-xs font-semibold text-foreground">Top Serviços Realizados</span>
              </div>
              <span className="text-[11px] text-[var(--foreground-muted)]">
                {metrics?.topServices?.length || 0} {metrics?.topServices?.length === 1 ? 'serviço' : 'serviços'}
              </span>
            </div>
            <TopServicesCard
              services={metrics?.topServices || []}
              isLoading={isLoading}
            />
          </div>

          {/* Slot Profissionais Reais */}
          <div className="flex flex-col p-4 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[var(--border-subtle)]/60">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[var(--primary)] stroke-[1.5]" />
                <span className="text-xs font-semibold text-foreground">Produtividade da Equipe</span>
              </div>
              <span className="text-[11px] text-[var(--foreground-muted)]">
                {metrics?.teamProductivity?.length || 0} {metrics?.teamProductivity?.length === 1 ? 'profissional' : 'profissionais'}
              </span>
            </div>
            <TeamProductivityCard
              productivity={metrics?.teamProductivity || []}
              isLoading={isLoading}
            />
          </div>
        </div>
      </DashboardSection>
    </div>
  )
}
