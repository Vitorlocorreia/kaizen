'use client'

import * as React from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import { BarChart3, TrendingUp, DollarSign, CalendarCheck, Receipt } from 'lucide-react'
import { PerformanceDataPoint } from '@/app/(app)/dashboard/actions'
import { cn } from '@/lib/utils'

export interface PerformanceRevenueCardProps {
  series: PerformanceDataPoint[]
  totalRevenueCents: number
  totalAppointments: number
  averageTicketCents: number
  periodLabel: string
  isLoading?: boolean
  className?: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload || !payload.length) return null

  const data = payload[0].payload as PerformanceDataPoint

  return (
    <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] p-2.5 shadow-md text-xs">
      <p className="font-semibold text-foreground mb-1.5 pb-1 border-b border-[var(--border-subtle)]/60">
        {data.label}
      </p>
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[var(--foreground-muted)] flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[var(--primary)]" />
            Receita:
          </span>
          <span className="font-bold text-foreground">
            {formatCurrency(data.revenueCents)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[var(--foreground-muted)] flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[var(--foreground-subtle)]" />
            Atendimentos:
          </span>
          <span className="font-semibold text-foreground">
            {data.appointmentsCount}
          </span>
        </div>
      </div>
    </div>
  )
}

export function PerformanceRevenueCard({
  series,
  totalRevenueCents,
  totalAppointments,
  averageTicketCents,
  periodLabel,
  isLoading = false,
  className,
}: PerformanceRevenueCardProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 p-2">
        <div className="h-[220px] w-full bg-[var(--surface-subtle)]/60 rounded-[var(--radius-md)] border border-dashed border-[var(--border)] animate-pulse" />
        <div className="grid grid-cols-3 gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-12 bg-[var(--surface-subtle)]/60 rounded-[var(--radius-sm)] border border-[var(--border)] animate-pulse"
            />
          ))}
        </div>
      </div>
    )
  }

  const hasData = series && series.length > 0 && (totalRevenueCents > 0 || totalAppointments > 0)

  if (!hasData) {
    return (
      <div className="flex flex-col items-center justify-center py-14 px-4 text-center rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/30">
        <BarChart3 className="h-10 w-10 text-[var(--foreground-subtle)] mb-2 stroke-[1.5]" />
        <h4 className="text-sm font-semibold text-foreground">
          Ainda não há movimentação neste período
        </h4>
        <p className="text-xs text-[var(--foreground-muted)] max-w-sm mt-1">
          Os dados de receita e atendimentos aparecerão aqui conforme a unidade registrar novas operações.
        </p>
      </div>
    )
  }

  const chartData = series.map((item) => ({
    ...item,
    revenue: item.revenueCents / 100,
  }))

  const maxRevenue = Math.max(...chartData.map((d) => d.revenue), 10)

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {/* Respiro Superior Editorial */}
      <div className="flex items-baseline justify-between px-1">
        <div>
          <span className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {formatCurrency(totalRevenueCents)}
          </span>
          <span className="text-xs text-[var(--foreground-muted)] ml-2">
            receita acumulada em {periodLabel.toLowerCase()}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[var(--foreground-muted)]">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-[var(--primary)]" />
          <span className="font-medium">Curva de Faturamento</span>
        </div>
      </div>

      {/* Área do Gráfico */}
      <div className="w-full h-[210px] sm:h-[230px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
          >
            <defs>
              <linearGradient id="performanceRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.22} />
                <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--border-subtle)"
              opacity={0.45}
            />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--foreground-muted)', fontSize: 11 }}
              interval="preserveStartEnd"
              dy={6}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--foreground-muted)', fontSize: 11 }}
              tickFormatter={(v) => `R$ ${v}`}
              domain={[0, Math.ceil(maxRevenue * 1.15)]}
              dx={-4}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="var(--primary)"
              strokeWidth={2.25}
              fillOpacity={1}
              fill="url(#performanceRevenueGrad)"
              activeDot={{ r: 5, fill: 'var(--primary)', stroke: 'var(--surface)', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Resumo Inferior Inline Integrado */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)]/70 text-xs text-[var(--foreground-muted)] px-1">
        <div className="flex items-center gap-1.5">
          <CalendarCheck className="h-3.5 w-3.5 text-[var(--foreground-subtle)]" />
          <span>Volume: <strong className="text-foreground font-semibold">{totalAppointments} atendimentos</strong></span>
        </div>
        <div className="flex items-center gap-1.5">
          <Receipt className="h-3.5 w-3.5 text-[var(--foreground-subtle)]" />
          <span>Ticket Médio: <strong className="text-foreground font-semibold">{formatCurrency(averageTicketCents)}</strong></span>
        </div>
      </div>
    </div>
  )
}
