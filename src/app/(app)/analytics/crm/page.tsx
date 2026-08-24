"use client"

import { useState, useEffect } from "react"
import { useTenant } from "@/lib/tenant"
import { DateRange } from "@/components/analytics/DateRangePicker"
import { subDays } from "date-fns"
import { DatePickerWithRange } from "@/components/analytics/DateRangePicker"
import { MetricCard } from "@/components/analytics/MetricCard"
import { fetchCrmAnalytics } from "../actions"
import { Users, UserCheck, UserMinus, Crown, RefreshCcw } from "lucide-react"

export default function AnalyticsCrmPage() {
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
        const data = await fetchCrmAnalytics(activeBranch.id, {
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
        <h3 className="text-lg font-medium">CRM Analytics</h3>
        <DatePickerWithRange date={dateRange} setDate={setDateRange} />
      </div>

      {loading && <div className="text-muted-foreground animate-pulse">Carregando métricas...</div>}

      {!loading && metrics && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="Clientes Ativos (30d)"
              value={metrics.active}
              icon={<UserCheck className="w-4 h-4 text-emerald-600" />}
            />
            <MetricCard
              title="Em Risco (31-60d)"
              value={metrics.at_risk}
              icon={<Users className="w-4 h-4 text-amber-500" />}
            />
            <MetricCard
              title="Inativos (>60d)"
              value={metrics.inactive}
              icon={<UserMinus className="w-4 h-4 text-red-500" />}
              reverseColors
            />
            <MetricCard
              title="Novos (0 visitas completas)"
              value={metrics.new}
              icon={<Users className="w-4 h-4 text-blue-500" />}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <MetricCard
              title="Repeat Customer Rate"
              value={metrics.repeat_customer_rate}
              formatAsPercentage
              icon={<RefreshCcw className="w-4 h-4" />}
              description="Taxa de clientes únicos atendidos no período selecionado que já possuíam pelo menos uma visita anterior."
            />
            <MetricCard
              title="Clientes VIP"
              value={metrics.vip}
              icon={<Crown className="w-4 h-4 text-yellow-500" />}
              description="Clientes com 10 ou mais visitas concluídas."
            />
          </div>
        </div>
      )}
    </div>
  )
}
