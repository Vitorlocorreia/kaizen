"use client"

import { useState, useEffect } from "react"
import { useTenant } from "@/lib/tenant"
import { DateRange } from "@/components/analytics/DateRangePicker"
import { subDays } from "date-fns"
import { Users, DollarSign, CalendarCheck, CalendarX, Activity } from "lucide-react"
import { DatePickerWithRange } from "@/components/analytics/DateRangePicker"
import { MetricCard } from "@/components/analytics/MetricCard"
import { fetchExecutiveMetrics } from "./actions"

export default function AnalyticsExecutivePage() {
  const { activeBranch } = useTenant()
  
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date()
  })

  const [metrics, setMetrics] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadMetrics() {
      if (!activeBranch || !dateRange?.from || !dateRange?.to) return
      
      setLoading(true)
      try {
        const data = await fetchExecutiveMetrics(activeBranch.id, {
          start: dateRange.from,
          end: dateRange.to
        })
        setMetrics(data)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    
    loadMetrics()
  }, [activeBranch, dateRange])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h3 className="text-lg font-medium">Visão Geral</h3>
        <DatePickerWithRange date={dateRange} setDate={setDateRange} />
      </div>

      {loading && <div className="text-muted-foreground animate-pulse">Carregando métricas...</div>}

      {!loading && metrics && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Receita Líquida"
            value={metrics.current.net_revenue_cents}
            previousValue={metrics.previous.net_revenue_cents}
            currentValueForDelta={metrics.current.net_revenue_cents}
            formatAsCurrency
            icon={<DollarSign className="w-4 h-4" />}
          />
          <MetricCard
            title="Ticket Médio"
            value={metrics.current.ticket_medio_cents}
            previousValue={metrics.previous.ticket_medio_cents}
            currentValueForDelta={metrics.current.ticket_medio_cents}
            formatAsCurrency
            icon={<Activity className="w-4 h-4" />}
          />
          <MetricCard
            title="Atendimentos Realizados"
            value={metrics.current.completed_appointments}
            previousValue={metrics.previous.completed_appointments}
            currentValueForDelta={metrics.current.completed_appointments}
            icon={<CalendarCheck className="w-4 h-4" />}
          />
          <MetricCard
            title="Taxa de Ocupação"
            value={metrics.current.occupancy_rate}
            previousValue={metrics.previous.occupancy_rate}
            currentValueForDelta={metrics.current.occupancy_rate}
            formatAsPercentage
            icon={<Activity className="w-4 h-4" />}
          />
          <MetricCard
            title="Novos Clientes"
            value={metrics.current.new_customers}
            previousValue={metrics.previous.new_customers}
            currentValueForDelta={metrics.current.new_customers}
            icon={<Users className="w-4 h-4" />}
          />
          <MetricCard
            title="Cancelamentos"
            value={metrics.current.cancellations}
            previousValue={metrics.previous.cancellations}
            currentValueForDelta={metrics.current.cancellations}
            icon={<CalendarX className="w-4 h-4" />}
            reverseColors
          />
        </div>
      )}
    </div>
  )
}
