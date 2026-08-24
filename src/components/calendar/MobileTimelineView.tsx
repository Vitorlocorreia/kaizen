'use client'

import * as React from 'react'
import { format, parseISO, isToday } from 'date-fns'
import { StatusBadge, UIStatus } from '@/components/ui/status-badge'
import { cn } from '@/lib/utils'
import { ChevronLeft, ChevronRight, User, Clock, Scissors, CalendarPlus } from 'lucide-react'

export interface MobileTimelineViewProps {
  selectedDate: Date
  employees: any[]
  appointments: any[]
  businessHours: any[]
  startHour: number
  endHour: number
  selectedEmployeeId: string | 'all'
  onSelectEmployee: (empId: string | 'all') => void
  selectedAppointmentId?: string | null
  onAppointmentClick?: (appointment: any) => void
  onNewAppointmentAtTime?: (timeStr: string, empId: string) => void
  className?: string
}

export function MobileTimelineView({
  selectedDate,
  employees,
  appointments,
  businessHours,
  startHour,
  endHour,
  selectedEmployeeId,
  onSelectEmployee,
  selectedAppointmentId,
  onAppointmentClick,
  onNewAppointmentAtTime,
  className,
}: MobileTimelineViewProps) {
  const pixelsPerHour = 90
  const totalHours = endHour - startHour + 1
  const hours = Array.from({ length: totalHours }, (_, i) => i + startHour)
  const isClosed = businessHours.length === 0

  // Se nenhum profissional estiver selecionado, foca no primeiro disponível
  const activeEmployee = React.useMemo(() => {
    if (employees.length === 0) return null
    if (selectedEmployeeId === 'all') return employees[0]
    return employees.find((e) => e.id === selectedEmployeeId) || employees[0]
  }, [employees, selectedEmployeeId])

  // Filtrar agendamentos do profissional ativo
  const activeAppointments = React.useMemo(() => {
    if (!activeEmployee) return []
    return appointments.filter((a) => a.employee_id === activeEmployee.id)
  }, [appointments, activeEmployee])

  // Navegação rápida entre profissionais (‹ Barbeiro Mateus ›)
  const handlePrevEmployee = () => {
    if (!activeEmployee || employees.length <= 1) return
    const idx = employees.findIndex((e) => e.id === activeEmployee.id)
    const prevIdx = idx > 0 ? idx - 1 : employees.length - 1
    onSelectEmployee(employees[prevIdx].id)
  }

  const handleNextEmployee = () => {
    if (!activeEmployee || employees.length <= 1) return
    const idx = employees.findIndex((e) => e.id === activeEmployee.id)
    const nextIdx = idx < employees.length - 1 ? idx + 1 : 0
    onSelectEmployee(employees[nextIdx].id)
  }

  // Ocupação do profissional ativo
  const totalMinutesInDay = (endHour - startHour) * 60
  const busyMinutes = activeAppointments.reduce(
    (sum, a) => sum + (a.duration_minutes || a.services?.duration_minutes || 30),
    0
  )
  const occupancyPercent =
    totalMinutesInDay > 0 ? Math.min(Math.round((busyMinutes / totalMinutesInDay) * 100), 100) : 0

  // Horário atual
  const [now, setNow] = React.useState(new Date())
  React.useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(timer)
  }, [])

  const isCurrentDay = isToday(selectedDate)
  const currentHour = now.getHours()
  const currentMin = now.getMinutes()
  const isTimeInView = isCurrentDay && currentHour >= startHour && currentHour <= endHour
  const currentTimeTop = isTimeInView
    ? (currentHour - startHour) * pixelsPerHour + (currentMin / 60) * pixelsPerHour
    : null

  return (
    <div
      className={cn(
        'flex flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs',
        className
      )}
    >
      {/* 1. Header do Profissional no Mobile com Seletor Rápido */}
      {employees.length > 0 && activeEmployee && (
        <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] p-2.5 shadow-2xs">
          <button
            type="button"
            onClick={handlePrevEmployee}
            disabled={employees.length <= 1}
            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--border)] bg-[var(--surface-subtle)] text-foreground disabled:opacity-30 active:scale-95 transition-transform"
            aria-label="Profissional anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--primary-soft)] text-xs font-bold text-[var(--primary)] shrink-0 border border-[var(--primary)]/20">
              {activeEmployee.name ? activeEmployee.name[0].toUpperCase() : 'P'}
            </div>
            <div className="text-center min-w-0">
              <span className="block truncate text-xs font-bold text-foreground">
                {activeEmployee.name}
              </span>
              <span className="block text-[10px] text-[var(--foreground-muted)] font-medium">
                {activeAppointments.length} agendamentos • {occupancyPercent}% ocupado
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleNextEmployee}
            disabled={employees.length <= 1}
            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--border)] bg-[var(--surface-subtle)] text-foreground disabled:opacity-30 active:scale-95 transition-transform"
            aria-label="Próximo profissional"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 2. Timeline Vertical com Horários e Cards Táteis */}
      <div className="relative overflow-x-hidden overflow-y-auto max-h-[calc(100vh-280px)]">
        {isClosed ? (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <p className="text-sm font-bold text-foreground">Unidade Fechada</p>
            <p className="mt-1 text-xs text-[var(--foreground-muted)]">
              Não há expediente configurado para esta data.
            </p>
          </div>
        ) : employees.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center text-xs text-[var(--foreground-muted)]">
            Nenhum profissional cadastrado na filial.
          </div>
        ) : (
          <div
            style={{ height: `${totalHours * pixelsPerHour}px` }}
            className="relative flex bg-[var(--surface)]"
          >
            {/* Régua de Horários Mobile Lateral */}
            <div className="w-14 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--surface-subtle)]/40 select-none">
              {hours.map((h) => (
                <div
                  key={h}
                  style={{ height: `${pixelsPerHour}px` }}
                  className="relative flex items-start justify-center pt-1.5 text-[11px] font-semibold text-[var(--foreground-muted)] border-b border-[var(--border-subtle)]/50"
                >
                  <span>{String(h).padStart(2, '0')}:00</span>
                </div>
              ))}
            </div>

            {/* Área de Linhas e Agendamentos */}
            <div className="relative flex-1">
              {/* Linhas de grade horária (Slots de 30min) */}
              {hours.map((h) => (
                <div
                  key={h}
                  style={{ height: `${pixelsPerHour}px` }}
                  className="relative border-b border-[var(--border-subtle)]/50"
                >
                  <div
                    style={{ height: `${pixelsPerHour / 2}px` }}
                    className="border-b border-dashed border-[var(--border-subtle)]/30"
                  />
                </div>
              ))}

              {/* Marcador da Hora Atual (Laser Vermelho) */}
              {currentTimeTop !== null && (
                <div
                  style={{ top: `${currentTimeTop}px` }}
                  className="pointer-events-none absolute left-0 right-0 z-30 flex items-center transition-all duration-300"
                >
                  <div className="flex h-4 items-center justify-center rounded-[var(--radius-xs)] bg-red-600 px-1 text-[9px] font-bold text-white shadow-xs">
                    {`${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}`}
                  </div>
                  <div className="h-[2px] flex-1 bg-red-600 shadow-2xs" />
                </div>
              )}

              {/* Cards de Agendamentos Mobile */}
              {activeAppointments.map((appt) => {
                const start = parseISO(appt.scheduled_at)
                const startH = start.getHours()
                const startM = start.getMinutes()
                const duration =
                  appt.duration_minutes || appt.services?.duration_minutes || 30
                const topOffset =
                  (startH - startHour) * pixelsPerHour + (startM / 60) * pixelsPerHour
                const height = Math.max((duration / 60) * pixelsPerHour, 44)
                const isSelected = selectedAppointmentId === appt.id

                return (
                  <div
                    key={appt.id}
                    onClick={() => onAppointmentClick?.(appt)}
                    style={{
                      top: `${topOffset}px`,
                      height: `${height - 3}px`,
                    }}
                    className={cn(
                      'absolute left-2 right-2 z-10 flex flex-col justify-between overflow-hidden rounded-[var(--radius-xs)] border p-2 text-xs transition-all shadow-2xs active:scale-[0.98]',
                      isSelected
                        ? 'ring-2 ring-[var(--primary)] border-[var(--primary)] bg-[var(--surface)] z-20 shadow-md'
                        : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-subtle)]/60'
                    )}
                  >
                    <div className="flex items-start justify-between gap-1 min-w-0">
                      <div className="min-w-0 flex-1 truncate">
                        <span className="font-bold text-foreground truncate inline-flex items-center gap-1.5 leading-tight">
                          <span className="text-[11px] font-semibold text-[var(--foreground-muted)] shrink-0">
                            {format(start, 'HH:mm')}
                          </span>
                          <span className="truncate">
                            {appt.services?.name || 'Serviço'}
                          </span>
                        </span>
                      </div>

                      <StatusBadge
                        status={appt.status as UIStatus}
                        showIcon={false}
                        className="text-[9px] px-1 py-0 h-4 shrink-0 font-bold"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-1 text-[11px] mt-0.5 min-w-0">
                      <span className="text-[var(--foreground-muted)] truncate font-medium">
                        {appt.client_name || 'Cliente'}
                      </span>
                      <span className="text-[10px] text-[var(--foreground-subtle)] shrink-0 font-semibold">
                        {duration}m
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
