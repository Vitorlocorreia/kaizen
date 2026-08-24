'use client'

import React, { useState, useEffect, useTransition, useMemo } from 'react'
import { useTenant } from '@/lib/tenant'
import { getCalendarViewData } from '@/app/scheduling/actions'
import { format, addDays, subDays } from 'date-fns'
import { AppointmentDialog } from './AppointmentDialog'
import { AppointmentDetailsDrawer } from './AppointmentDetailsDrawer'
import { AgendaPageHeader } from './AgendaPageHeader'
import { AgendaMetrics } from './AgendaMetrics'
import { AgendaToolbar } from './AgendaToolbar'
import { DesktopScheduleGrid } from './DesktopScheduleGrid'
import { MobileTimelineView } from './MobileTimelineView'
import { Loader2, Store } from 'lucide-react'

export function CalendarView({
  services,
  employees,
}: {
  services: any[]
  employees: any[]
}) {
  const { activeOrganization, activeBranch } = useTenant()
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [appointments, setAppointments] = useState<any[]>([])
  const [businessHours, setBusinessHours] = useState<any[]>([])
  const [, setSlotInterval] = useState(30)
  const [isPending, startTransition] = useTransition()

  // Filtros locais
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | 'all'>('all')
  const [selectedStatus, setSelectedStatus] = useState<string | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Modais e Drawer de Detalhes
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState<any | null>(null)

  const fetchCalendarData = () => {
    if (!activeOrganization || !activeBranch) {
      setAppointments([])
      setBusinessHours([])
      return
    }

    startTransition(async () => {
      const dateIso = format(selectedDate, 'yyyy-MM-dd')
      const { data, error } = await getCalendarViewData(activeOrganization.id, activeBranch.id, dateIso)
      if (data) {
        setAppointments(data.appointments || [])
        setBusinessHours(data.businessHours || [])
        setSlotInterval(data.slotInterval || 30)
      } else {
        console.error(error)
      }
    })
  }

  useEffect(() => {
    fetchCalendarData()
  }, [activeOrganization, activeBranch, selectedDate])

  const branchEmployees = employees.filter((e) => activeOrganization && e.organization_id === activeOrganization.id)

  const handlePrevDay = () => setSelectedDate((prev) => subDays(prev, 1))
  const handleNextDay = () => setSelectedDate((prev) => addDays(prev, 1))
  const handleToday = () => setSelectedDate(new Date())

  // Filtragem dos profissionais
  const filteredEmployees = useMemo(() => {
    if (selectedEmployeeId === 'all') return branchEmployees
    return branchEmployees.filter((e) => e.id === selectedEmployeeId)
  }, [branchEmployees, selectedEmployeeId])

  // Filtragem dos agendamentos
  const filteredAppointments = useMemo(() => {
    return appointments.filter((appt) => {
      if (selectedEmployeeId !== 'all' && appt.employee_id !== selectedEmployeeId) {
        return false
      }
      if (selectedStatus !== 'all' && appt.status !== selectedStatus) {
        return false
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const clientMatch = appt.client_name?.toLowerCase().includes(q)
        const serviceMatch = appt.services?.name?.toLowerCase().includes(q)
        if (!clientMatch && !serviceMatch) return false
      }
      return true
    })
  }, [appointments, selectedEmployeeId, selectedStatus, searchQuery])

  // Horário de funcionamento
  const isClosed = businessHours.length === 0
  let startHour = 8
  let endHour = 20
  if (!isClosed) {
    const minOpen = Math.min(...businessHours.map((h) => parseInt(h.open_time.split(':')[0])))
    const maxClose = Math.max(
      ...businessHours.map((h) => {
        const parts = h.close_time.split(':')
        return parseInt(parts[0]) + (parseInt(parts[1]) > 0 ? 1 : 0)
      })
    )
    startHour = Math.min(minOpen, 8)
    endHour = Math.max(maxClose, 20)
  }

  const handleOpenAppointmentDetails = (appt: any) => {
    setSelectedAppointment(appt)
    setIsDrawerOpen(true)
  }

  return (
    <div className="flex flex-col gap-2.5 sm:gap-4">
      {/* 1. Header Operacional */}
      <AgendaPageHeader
        onNewAppointment={() => {
          setSelectedAppointment(null)
          setIsDialogOpen(true)
        }}
      />

      {/* 2. Métricas Compactas */}
      <AgendaMetrics appointments={appointments} services={services} />

      {/* 3. Toolbar de Navegação e Filtros */}
      <AgendaToolbar
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        onPrevDay={handlePrevDay}
        onNextDay={handleNextDay}
        onToday={handleToday}
        employees={branchEmployees}
        selectedEmployeeId={selectedEmployeeId}
        onEmployeeChange={setSelectedEmployeeId}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* 4. Agenda Workspace */}
      {!activeBranch ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed border-border bg-[var(--surface)] p-6 text-center">
          <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface-subtle)] text-[var(--foreground-muted)]">
            <Store className="h-4 w-4" />
          </div>
          <p className="text-sm font-semibold text-foreground">Nenhuma filial selecionada</p>
          <p className="mt-1 text-xs text-[var(--foreground-muted)] max-w-xs">
            Selecione uma filial para visualizar a agenda.
          </p>
        </div>
      ) : (
        <div className="relative">
          {isPending && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-background/50 backdrop-blur-2xs rounded-[var(--radius-md)]">
              <Loader2 className="h-6 w-6 animate-spin text-[var(--accent-brand)]" />
            </div>
          )}

          {/* Desktop View: Grade Multi-coluna */}
          <div className="hidden lg:block">
            <DesktopScheduleGrid
              selectedDate={selectedDate}
              employees={filteredEmployees}
              appointments={filteredAppointments}
              businessHours={businessHours}
              startHour={startHour}
              endHour={endHour}
              selectedAppointmentId={selectedAppointment?.id}
              onAppointmentClick={handleOpenAppointmentDetails}
              onRescheduleSuccess={fetchCalendarData}
            />
          </div>

          {/* Mobile View: Timeline com Seletor de Profissional Ativo */}
          <div className="block lg:hidden">
            <MobileTimelineView
              selectedDate={selectedDate}
              employees={branchEmployees}
              appointments={filteredAppointments}
              businessHours={businessHours}
              startHour={startHour}
              endHour={endHour}
              selectedEmployeeId={selectedEmployeeId}
              onSelectEmployee={setSelectedEmployeeId}
              selectedAppointmentId={selectedAppointment?.id}
              onAppointmentClick={handleOpenAppointmentDetails}
            />
          </div>
        </div>
      )}

      {/* 5. Checkpoint 10.2D: Drawer Lateral (Desktop) & Bottom Sheet (Mobile) */}
      {isDrawerOpen && selectedAppointment && (
        <AppointmentDetailsDrawer
          open={isDrawerOpen}
          onClose={() => {
            setIsDrawerOpen(false)
            setSelectedAppointment(null)
          }}
          appointment={selectedAppointment}
          services={services}
          employees={branchEmployees}
          onStatusChangeSuccess={() => {
            fetchCalendarData()
          }}
          onReschedule={(appt) => {
            setIsDrawerOpen(false)
            setSelectedAppointment(appt)
            setIsDialogOpen(true)
          }}
        />
      )}

      {/* 6. Modal de Agendamento (Criação / Edição de Horário) */}
      {isDialogOpen && (
        <AppointmentDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          services={services.filter((s) => activeOrganization && s.organization_id === activeOrganization.id)}
          employees={branchEmployees}
          selectedDate={selectedDate}
          existingAppointment={selectedAppointment}
          onSuccess={() => {
            setIsDialogOpen(false)
            setSelectedAppointment(null)
            fetchCalendarData()
          }}
        />
      )}
    </div>
  )
}
