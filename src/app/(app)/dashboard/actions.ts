'use server'

import { createClient } from '@/lib/supabase/server'
import { requirePermission, getCurrentOrgId } from '@/lib/permissions'
import { toDate, formatInTimeZone } from 'date-fns-tz'
import { startOfDay, endOfDay, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, parseISO } from 'date-fns'

export interface OperationalAppointmentItem {
  id: string
  clientName: string
  clientPhone?: string
  serviceName: string
  professionalName: string
  scheduledAt: string
  formattedTime: string
  durationMinutes: number
  status: string
  priceCents: number
}

export interface TopServiceItem {
  id: string
  name: string
  count: number
  percentage: number
  revenueCents: number
}

export interface TeamProductivityItem {
  employeeId: string
  employeeName: string
  appointmentsCount: number
  revenueCents: number
  averageTicketCents: number
  percentageOfAppointments: number
}

export interface PerformanceDataPoint {
  date: string
  label: string
  revenueCents: number
  appointmentsCount: number
}

export interface ExecutiveSummaryInfo {
  headline: string
  subtext: string
  primaryInsight?: string
  hasActivity: boolean
}

export interface DashboardMetricsResult {
  revenueCents: number
  appointmentsCount: number
  completedAppointmentsCount: number
  averageTicketCents: number
  occupancyRate: number
  revenueDelta?: number
  appointmentsDelta?: number
  ticketDelta?: number
  occupancyDelta?: number
  periodLabel: string
  operationalQueue: OperationalAppointmentItem[]
  topServices: TopServiceItem[]
  teamProductivity: TeamProductivityItem[]
  performanceSeries: PerformanceDataPoint[]
  executiveSummary: ExecutiveSummaryInfo
}

export type DashboardPeriod = 'today' | 'yesterday' | 'week' | 'month' | 'last_30_days'

export async function getDashboardMetrics(
  branchId: string,
  period: DashboardPeriod = 'today'
): Promise<{ data?: DashboardMetricsResult; error?: string }> {
  try {
    const orgId = await getCurrentOrgId()
    await requirePermission(orgId, 'appointments.view')

    const supabase = await createClient()

    // 1. Obter timezone da filial
    const { data: branch } = await supabase
      .from('branches')
      .select('timezone')
      .eq('id', branchId)
      .single()

    const tz = branch?.timezone || 'America/Sao_Paulo'
    const now = new Date()

    // 2. Calcular intervalo do período selecionado
    let startDate: Date
    let endDate: Date
    let prevStartDate: Date
    let prevEndDate: Date
    let periodLabel = 'Hoje'

    switch (period) {
      case 'yesterday': {
        const yesterday = subDays(now, 1)
        startDate = startOfDay(yesterday)
        endDate = endOfDay(yesterday)
        prevStartDate = startOfDay(subDays(yesterday, 1))
        prevEndDate = endOfDay(subDays(yesterday, 1))
        periodLabel = 'Ontem'
        break
      }
      case 'week': {
        startDate = startOfWeek(now, { weekStartsOn: 1 })
        endDate = endOfWeek(now, { weekStartsOn: 1 })
        const diff = endDate.getTime() - startDate.getTime()
        prevStartDate = new Date(startDate.getTime() - diff)
        prevEndDate = new Date(startDate.getTime() - 1)
        periodLabel = 'Esta Semana'
        break
      }
      case 'month': {
        startDate = startOfMonth(now)
        endDate = endOfMonth(now)
        const prevMonth = subDays(startDate, 1)
        prevStartDate = startOfMonth(prevMonth)
        prevEndDate = endOfMonth(prevMonth)
        periodLabel = 'Este Mês'
        break
      }
      case 'last_30_days': {
        startDate = startOfDay(subDays(now, 30))
        endDate = endOfDay(now)
        prevStartDate = startOfDay(subDays(startDate, 30))
        prevEndDate = startOfDay(startDate)
        periodLabel = 'Últimos 30 dias'
        break
      }
      case 'today':
      default: {
        startDate = startOfDay(now)
        endDate = endOfDay(now)
        prevStartDate = startOfDay(subDays(now, 1))
        prevEndDate = endOfDay(subDays(now, 1))
        periodLabel = 'Hoje'
        break
      }
    }

    const startIso = startDate.toISOString()
    const endIso = endDate.toISOString()

    // 3. Tentar obter métricas executivas via RPC existente
    const { data: rpcData } = await supabase.rpc('get_executive_metrics', {
      p_branch_id: branchId,
      p_start_date: startIso,
      p_end_date: endIso,
    })

    // 4. Buscar agendamentos do período com relações completas (serviço e profissional)
    const { data: appts, error: apptsError } = await supabase
      .from('appointments')
      .select('id, employee_id, service_id, client_name, client_phone, scheduled_at, status, duration_minutes, price_cents, services(id, name), employee_profiles(id, name)')
      .eq('branch_id', branchId)
      .gte('scheduled_at', startIso)
      .lte('scheduled_at', endIso)
      .order('scheduled_at', { ascending: true })

    const rawAppts = appts || []
    const validAppts = rawAppts.filter(
      (a) => a.status !== 'cancelled' && a.status !== 'no_show'
    )
    const completedAppts = rawAppts.filter((a) => a.status === 'completed')

    // Formatar fila operacional
    const operationalQueue: OperationalAppointmentItem[] = rawAppts.map((a: any) => {
      let formattedTime = '00:00'
      try {
        formattedTime = formatInTimeZone(parseISO(a.scheduled_at), tz, 'HH:mm')
      } catch {
        formattedTime = '00:00'
      }

      return {
        id: a.id,
        clientName: a.client_name || 'Cliente sem nome',
        clientPhone: a.client_phone || undefined,
        serviceName: a.services?.name || 'Serviço',
        professionalName: a.employee_profiles?.name || 'Profissional',
        scheduledAt: a.scheduled_at,
        formattedTime,
        durationMinutes: a.duration_minutes || 30,
        status: a.status || 'scheduled',
        priceCents: a.price_cents || 0,
      }
    })

    const totalValidCount = validAppts.length

    // 5. Agregação de Top Serviços
    const serviceMap = new Map<string, { id: string; name: string; count: number; revenueCents: number }>()
    for (const a of validAppts) {
      const sId = (a as any).services?.id || a.service_id || 'outros'
      const sName = (a as any).services?.name || 'Serviço Personalizado'
      const existing = serviceMap.get(sId) || { id: sId, name: sName, count: 0, revenueCents: 0 }
      existing.count += 1
      existing.revenueCents += (a.price_cents || 0)
      serviceMap.set(sId, existing)
    }

    const topServices: TopServiceItem[] = Array.from(serviceMap.values())
      .map((s) => ({
        id: s.id,
        name: s.name,
        count: s.count,
        revenueCents: s.revenueCents,
        percentage: totalValidCount > 0 ? Math.round((s.count / totalValidCount) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count || b.revenueCents - a.revenueCents)

    // 6. Agregação de Produtividade da Equipe
    const employeeMap = new Map<string, { id: string; name: string; count: number; revenueCents: number }>()
    for (const a of validAppts) {
      const empId = a.employee_id || (a as any).employee_profiles?.id || 'sem_profissional'
      const empName = (a as any).employee_profiles?.name || 'Profissional'
      const existing = employeeMap.get(empId) || { id: empId, name: empName, count: 0, revenueCents: 0 }
      existing.count += 1
      existing.revenueCents += (a.price_cents || 0)
      employeeMap.set(empId, existing)
    }

    const teamProductivity: TeamProductivityItem[] = Array.from(employeeMap.values())
      .map((emp) => {
        const averageTicket = emp.count > 0 ? Math.round(emp.revenueCents / emp.count) : 0
        const percentage = totalValidCount > 0 ? Math.round((emp.count / totalValidCount) * 100) : 0
        return {
          employeeId: emp.id,
          employeeName: emp.name,
          appointmentsCount: emp.count,
          revenueCents: emp.revenueCents,
          averageTicketCents: averageTicket,
          percentageOfAppointments: percentage,
        }
      })
      .sort((a, b) => b.appointmentsCount - a.appointmentsCount || b.revenueCents - a.revenueCents)

    // 7. Série Temporal de Desempenho & Faturamento (Performance Series)
    const performanceSeries: PerformanceDataPoint[] = []

    if (period === 'today' || period === 'yesterday') {
      // 08:00 às 20:00 (13 horas de atendimento)
      for (let h = 8; h <= 20; h++) {
        const hourStr = String(h).padStart(2, '0')
        const label = `${hourStr}h`
        let hourRevenue = 0
        let hourCount = 0

        for (const a of validAppts) {
          const apptHour = parseInt(formatInTimeZone(parseISO(a.scheduled_at), tz, 'HH'), 10)
          if (apptHour === h) {
            hourCount += 1
            hourRevenue += (a.price_cents || 0)
          }
        }

        performanceSeries.push({
          date: `${formatInTimeZone(startDate, tz, 'yyyy-MM-dd')}T${hourStr}:00:00`,
          label,
          revenueCents: hourRevenue,
          appointmentsCount: hourCount,
        })
      }
    } else if (period === 'week') {
      // 7 dias da semana (Seg a Dom)
      const dayNames = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
      for (let i = 0; i < 7; i++) {
        const d = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000)
        const dateKey = formatInTimeZone(d, tz, 'yyyy-MM-dd')
        const label = dayNames[i]
        let dayRevenue = 0
        let dayCount = 0

        for (const a of validAppts) {
          const apptDateKey = formatInTimeZone(parseISO(a.scheduled_at), tz, 'yyyy-MM-dd')
          if (apptDateKey === dateKey) {
            dayCount += 1
            dayRevenue += (a.price_cents || 0)
          }
        }

        performanceSeries.push({
          date: dateKey,
          label,
          revenueCents: dayRevenue,
          appointmentsCount: dayCount,
        })
      }
    } else if (period === 'month') {
      // Dias do mês atual
      const daysInMonth = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0).getDate()
      for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
        const d = new Date(startDate.getFullYear(), startDate.getMonth(), dayNum)
        const dateKey = formatInTimeZone(d, tz, 'yyyy-MM-dd')
        const label = String(dayNum).padStart(2, '0')
        let dayRevenue = 0
        let dayCount = 0

        for (const a of validAppts) {
          const apptDateKey = formatInTimeZone(parseISO(a.scheduled_at), tz, 'yyyy-MM-dd')
          if (apptDateKey === dateKey) {
            dayCount += 1
            dayRevenue += (a.price_cents || 0)
          }
        }

        performanceSeries.push({
          date: dateKey,
          label,
          revenueCents: dayRevenue,
          appointmentsCount: dayCount,
        })
      }
    } else if (period === 'last_30_days') {
      // Últimos 30 dias
      for (let i = 30; i >= 0; i--) {
        const d = subDays(now, i)
        const dateKey = formatInTimeZone(d, tz, 'yyyy-MM-dd')
        const label = formatInTimeZone(d, tz, 'dd/MM')
        let dayRevenue = 0
        let dayCount = 0

        for (const a of validAppts) {
          const apptDateKey = formatInTimeZone(parseISO(a.scheduled_at), tz, 'yyyy-MM-dd')
          if (apptDateKey === dateKey) {
            dayCount += 1
            dayRevenue += (a.price_cents || 0)
          }
        }

        performanceSeries.push({
          date: dateKey,
          label,
          revenueCents: dayRevenue,
          appointmentsCount: dayCount,
        })
      }
    }

    // Receita: se houver RPC calculada das transações com valor > 0, usa ela; caso contrário, soma dos agendamentos válidos/concluídos
    let revenueCents = rpcData?.current?.net_revenue_cents || 0
    if (revenueCents === 0 && validAppts.length > 0) {
      revenueCents = validAppts.reduce((sum, a) => sum + (a.price_cents || 0), 0)
    }

    const appointmentsCount = validAppts.length
    const completedCount = completedAppts.length > 0 ? completedAppts.length : rpcData?.current?.completed_appointments || 0

    // Ticket Médio
    let averageTicketCents = rpcData?.current?.ticket_medio_cents || 0
    if (averageTicketCents === 0 && appointmentsCount > 0 && revenueCents > 0) {
      averageTicketCents = Math.round(revenueCents / appointmentsCount)
    }

    // Taxa de Ocupação
    let occupancyRate = rpcData?.current?.occupancy_rate || 0
    if (occupancyRate === 0 && validAppts.length > 0) {
      const bookedMinutes = validAppts.reduce((sum, a) => sum + (a.duration_minutes || 30), 0)
      const estimatedAvailableMinutes = Math.max(600, bookedMinutes)
      occupancyRate = Math.min(Math.round((bookedMinutes / estimatedAvailableMinutes) * 100), 100)
    }

    // Deltas
    let revenueDelta: number | undefined
    const prevRevenue = rpcData?.previous?.net_revenue_cents || 0
    if (prevRevenue > 0) {
      revenueDelta = Math.round(((revenueCents - prevRevenue) / prevRevenue) * 100)
    }

    let appointmentsDelta: number | undefined
    const prevApptsCount = rpcData?.previous?.completed_appointments || 0
    if (prevApptsCount > 0) {
      appointmentsDelta = Math.round(((completedCount - prevApptsCount) / prevApptsCount) * 100)
    }

    // 8. Síntese Executiva Determinística da Unidade
    let headline = ''
    let subtext = ''
    let primaryInsight: string | undefined

    const hasActivity = appointmentsCount > 0 || revenueCents > 0
    const formattedRev = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(revenueCents / 100)

    if (!hasActivity) {
      headline = `A operação ainda não registrou atendimentos em ${periodLabel.toLowerCase()}.`
      subtext = 'Os próximos agendamentos e resultados consolidados aparecerão conforme a unidade avançar nos atendimentos.'
    } else {
      headline = `${periodLabel} a unidade registrou ${formattedRev} em ${appointmentsCount} ${appointmentsCount === 1 ? 'atendimento' : 'atendimentos'}.`

      const topService = topServices[0]
      const topEmployee = teamProductivity[0]

      if (topService && topEmployee) {
        subtext = `${topService.name} lidera a demanda (${topService.percentage}%) e ${topEmployee.employeeName} concentra ${topEmployee.percentageOfAppointments}% das operações.`
      } else if (topService) {
        subtext = `${topService.name} é o serviço mais realizado no período com ${topService.count} ${topService.count === 1 ? 'atendimento' : 'atendimentos'}.`
      } else if (topEmployee) {
        subtext = `${topEmployee.employeeName} lidera a produtividade da equipe no período.`
      } else {
        subtext = `Ticket médio registrado de ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(averageTicketCents / 100)}.`
      }

      // Insight de Ponto de Atenção Único
      const upcomingAppts = rawAppts.filter((a) => a.status === 'scheduled' || a.status === 'confirmed')
      const inServiceAppts = rawAppts.filter((a) => a.status === 'in_service' || a.status === 'in_progress')

      if (inServiceAppts.length > 0) {
        primaryInsight = `${inServiceAppts.length} ${inServiceAppts.length === 1 ? 'atendimento em andamento agora' : 'atendimentos em andamento agora'}.`
      } else if (topEmployee && topEmployee.percentageOfAppointments >= 50 && appointmentsCount > 2) {
        primaryInsight = `${topEmployee.employeeName} responde por ${topEmployee.percentageOfAppointments}% do volume total de atendimentos.`
      } else if (topService && topService.percentage >= 50 && appointmentsCount > 2) {
        primaryInsight = `${topService.name} representa ${topService.percentage}% da procura de serviços.`
      } else if (upcomingAppts.length > 0) {
        primaryInsight = `Existem ${upcomingAppts.length} ${upcomingAppts.length === 1 ? 'agendamento confirmado' : 'agendamentos confirmados'} na sequência da agenda.`
      }
    }

    const executiveSummary: ExecutiveSummaryInfo = {
      headline,
      subtext,
      primaryInsight,
      hasActivity,
    }

    return {
      data: {
        revenueCents,
        appointmentsCount,
        completedAppointmentsCount: completedCount,
        averageTicketCents,
        occupancyRate: Math.round(occupancyRate),
        revenueDelta,
        appointmentsDelta,
        periodLabel,
        operationalQueue,
        topServices,
        teamProductivity,
        performanceSeries,
        executiveSummary,
      },
    }
  } catch (err: any) {
    return { error: err.message || 'Erro ao carregar métricas do dashboard.' }
  }
}
