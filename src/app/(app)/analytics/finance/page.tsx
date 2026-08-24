"use client"

import { useState, useEffect } from "react"
import { useTenant } from "@/lib/tenant"
import { DateRange } from "@/components/analytics/DateRangePicker"
import { subDays } from "date-fns"
import { DollarSign, Percent } from "lucide-react"
import { DatePickerWithRange } from "@/components/analytics/DateRangePicker"
import { MetricCard } from "@/components/analytics/MetricCard"
import { fetchFinanceAnalytics } from "../actions"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function AnalyticsFinancePage() {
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
        const data = await fetchFinanceAnalytics(activeBranch.id, {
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
        <h3 className="text-lg font-medium">Financeiro</h3>
        <DatePickerWithRange date={dateRange} setDate={setDateRange} />
      </div>

      {loading && <div className="text-muted-foreground animate-pulse">Carregando métricas...</div>}

      {!loading && metrics && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="Receita Líquida"
              value={metrics.net_revenue_cents}
              formatAsCurrency
              icon={<DollarSign className="w-4 h-4 text-emerald-600" />}
            />
            <MetricCard
              title="Gross Payments"
              value={metrics.gross_payments_cents}
              formatAsCurrency
              icon={<DollarSign className="w-4 h-4" />}
            />
            <MetricCard
              title="Estornos (Refunds)"
              value={metrics.refunds_cents}
              formatAsCurrency
              icon={<DollarSign className="w-4 h-4 text-red-500" />}
              reverseColors
            />
            <MetricCard
              title="Comissões Pendentes"
              value={metrics.commissions_pending_cents}
              formatAsCurrency
              icon={<Percent className="w-4 h-4 text-amber-500" />}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Receita por Serviço</CardTitle>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.revenue_by_service} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" tickFormatter={(value) => `R$ ${value / 100}`} />
                    <YAxis dataKey="name" type="category" width={100} />
                    <Tooltip formatter={(value: any) => `R$ ${(Number(value) / 100).toFixed(2)}`} />
                    <Bar dataKey="revenue" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Receita por Profissional</CardTitle>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.revenue_by_professional} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" tickFormatter={(value) => `R$ ${value / 100}`} />
                    <YAxis dataKey="name" type="category" width={100} />
                    <Tooltip formatter={(value: any) => `R$ ${(Number(value) / 100).toFixed(2)}`} />
                    <Bar dataKey="revenue" fill="#10b981" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
