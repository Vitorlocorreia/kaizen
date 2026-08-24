"use client"

import { useState, useEffect } from "react"
import { useTenant } from "@/lib/tenant"
import { DateRange } from "@/components/analytics/DateRangePicker"
import { subDays } from "date-fns"
import { Clock, CalendarX, CalendarOff, Zap } from "lucide-react"
import { DatePickerWithRange } from "@/components/analytics/DateRangePicker"
import { MetricCard } from "@/components/analytics/MetricCard"
import { fetchSchedulingAnalytics } from "../actions"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function AnalyticsSchedulingPage() {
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
        const data = await fetchSchedulingAnalytics(activeBranch.id, {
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

  // Process hot hours for chart
  const daysOfWeek = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
  const chartData = metrics?.hot_hours?.map((h: any) => ({
    name: `${daysOfWeek[h.day_of_week]} ${String(h.hour).padStart(2, '0')}:00`,
    count: h.count
  })).slice(0, 10) || []

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h3 className="text-lg font-medium">Agenda (Scheduling Engine)</h3>
        <DatePickerWithRange date={dateRange} setDate={setDateRange} />
      </div>

      {loading && <div className="text-muted-foreground animate-pulse">Carregando métricas...</div>}

      {!loading && metrics && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="Taxa de Cancelamento"
              value={metrics.cancel_rate}
              formatAsPercentage
              icon={<CalendarX className="w-4 h-4 text-red-500" />}
              reverseColors
            />
            <MetricCard
              title="Taxa de No-Show"
              value={metrics.no_show_rate}
              formatAsPercentage
              icon={<CalendarOff className="w-4 h-4 text-amber-500" />}
              reverseColors
            />
            <MetricCard
              title="Taxa de Ocupação Real"
              value={metrics.occupancy_rate}
              formatAsPercentage
              icon={<Zap className="w-4 h-4 text-emerald-500" />}
            />
            <MetricCard
              title="Horas Ocupadas"
              value={(metrics.booked_minutes / 60).toFixed(1)}
              icon={<Clock className="w-4 h-4" />}
              description={`De ${(metrics.available_minutes / 60).toFixed(1)} horas disponíveis`}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="col-span-1 md:col-span-2">
              <CardHeader>
                <CardTitle>Top 10 Horários de Pico (Hot Hours)</CardTitle>
              </CardHeader>
              <CardContent className="h-[300px]">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Agendamentos" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    Sem dados suficientes
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
