'use client'

import * as React from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  MouseSensor,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { format, setHours, setMinutes } from 'date-fns'
import { TimeRail } from './TimeRail'
import { ProfessionalHeader } from './ProfessionalHeader'
import { AppointmentCard } from './AppointmentCard'
import { DroppableTimeSlot } from './DroppableTimeSlot'
import { CurrentTimeIndicator } from './CurrentTimeIndicator'
import { updateAppointment } from '@/app/scheduling/actions'
import { useTenant } from '@/lib/tenant'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

export interface DesktopScheduleGridProps {
  selectedDate: Date
  employees: any[]
  appointments: any[]
  businessHours: any[]
  startHour: number
  endHour: number
  selectedAppointmentId?: string | null
  onAppointmentClick?: (appointment: any) => void
  onRescheduleSuccess?: () => void
  className?: string
}

export function DesktopScheduleGrid({
  selectedDate,
  employees,
  appointments,
  businessHours,
  startHour,
  endHour,
  selectedAppointmentId,
  onAppointmentClick,
  onRescheduleSuccess,
  className,
}: DesktopScheduleGridProps) {
  const { activeOrganization } = useTenant()
  const [activeAppointment, setActiveAppointment] = React.useState<any | null>(null)

  // Sensores com distância mínima de 5px
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  )

  const pixelsPerHour = 96
  const slotHeight = pixelsPerHour / 2 // 30 minutos = 48px
  const totalHours = endHour - startHour + 1
  const hours = Array.from({ length: totalHours }, (_, i) => i + startHour)
  const isClosed = businessHours.length === 0

  const handleDragStart = (event: DragStartEvent) => {
    const appt = appointments.find((a) => a.id === event.active.id)
    if (appt) {
      setActiveAppointment(appt)
    }
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveAppointment(null)

    if (!over || !activeOrganization) return

    const apptId = String(active.id)
    const targetData = over.data?.current as { employeeId: string; hour: number; minute: number } | undefined

    if (!targetData) return

    const originalAppt = appointments.find((a) => a.id === apptId)
    if (!originalAppt) return

    // Isolamento estrito de profissional: apenas permite remarcação na coluna do mesmo profissional
    if (targetData.employeeId !== originalAppt.employee_id) {
      toast.add({
        title: 'Remarcação inválida',
        description: 'A transferência entre profissionais não está habilitada no arraste.',
        variant: 'destructive',
      } as any)
      return
    }

    // Construir nova data com a hora e minuto de destino
    const targetDate = setMinutes(setHours(selectedDate, targetData.hour), targetData.minute)
    const newScheduledAt = format(targetDate, "yyyy-MM-dd'T'HH:mm:ssXXX")

    // Executar Server Action
    const res = await updateAppointment(activeOrganization.id, apptId, newScheduledAt)

    if (res?.error) {
      toast.add({
        title: 'Erro ao remarcar',
        description: res.error,
        variant: 'destructive',
      } as any)
    } else {
      toast.add({
        title: 'Agendamento remarcado',
        description: `Remarcado para às ${String(targetData.hour).padStart(2, '0')}:${String(targetData.minute).padStart(2, '0')}.`,
      } as any)
      onRescheduleSuccess?.()
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div
        className={cn(
          'relative overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs',
          className
        )}
      >
        <div className="overflow-x-auto">
          <div className="flex min-w-full">
            {/* Régua de Horários Lateral */}
            <TimeRail hours={hours} pixelsPerHour={pixelsPerHour} />

            {/* Grid de Colunas de Profissionais */}
            <div className="relative flex flex-1">
              {/* Indicador de Horário Atual */}
              <CurrentTimeIndicator
                selectedDate={selectedDate}
                startHour={startHour}
                endHour={endHour}
                pixelsPerHour={pixelsPerHour}
              />

              {isClosed ? (
                <div className="flex flex-1 items-center justify-center p-12 text-center">
                  <div>
                    <p className="text-base font-bold text-foreground">Unidade Fechada</p>
                    <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                      Não há horário de funcionamento configurado para esta data.
                    </p>
                  </div>
                </div>
              ) : employees.length === 0 ? (
                <div className="flex flex-1 items-center justify-center p-12 text-center text-xs text-[var(--foreground-muted)]">
                  Nenhum profissional disponível para os filtros selecionados.
                </div>
              ) : (
                employees.map((emp) => {
                  const empAppointments = appointments.filter((a) => a.employee_id === emp.id)
                  const totalMinutesInDay = (endHour - startHour) * 60
                  const busyMinutes = empAppointments.reduce(
                    (sum, a) => sum + (a.duration_minutes || a.services?.duration_minutes || 30),
                    0
                  )
                  const occupancyPercent =
                    totalMinutesInDay > 0
                      ? Math.min(Math.round((busyMinutes / totalMinutesInDay) * 100), 100)
                      : 0

                  return (
                    <div
                      key={emp.id}
                      className="relative flex-1 min-w-[220px] border-r border-[var(--border)] last:border-r-0"
                    >
                      {/* Cabeçalho do Profissional */}
                      <ProfessionalHeader
                        employee={emp}
                        appointmentsCount={empAppointments.length}
                        occupancyPercent={
                          empAppointments.length > 0 ? occupancyPercent : undefined
                        }
                      />

                      {/* Slots e Linhas de Horário Droppable */}
                      <div
                        style={{ height: `${totalHours * pixelsPerHour}px` }}
                        className="relative bg-[var(--surface)]"
                      >
                        {hours.map((h) => (
                          <div key={h} className="relative">
                            {/* Slot de 00 minutos */}
                            <DroppableTimeSlot
                              id={`${emp.id}:${h}:00`}
                              employeeId={emp.id}
                              hour={h}
                              minute={0}
                              height={slotHeight}
                              isCurrentEmployeeDragging={activeAppointment?.employee_id === emp.id}
                            />
                            {/* Slot de 30 minutos */}
                            <DroppableTimeSlot
                              id={`${emp.id}:${h}:30`}
                              employeeId={emp.id}
                              hour={h}
                              minute={30}
                              height={slotHeight}
                              isCurrentEmployeeDragging={activeAppointment?.employee_id === emp.id}
                            />
                          </div>
                        ))}

                        {/* Cards de Agendamentos do Profissional */}
                        {empAppointments.map((appt) => (
                          <AppointmentCard
                            key={appt.id}
                            appointment={appt}
                            startHour={startHour}
                            pixelsPerHour={pixelsPerHour}
                            isSelected={selectedAppointmentId === appt.id}
                            isAnyDragging={!!activeAppointment}
                            onClick={onAppointmentClick}
                          />
                        ))}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>

        {/* Drag Overlay para visual de arraste suave */}
        <DragOverlay className="pointer-events-none z-50">
          {activeAppointment ? (
            <AppointmentCard
              appointment={activeAppointment}
              startHour={startHour}
              pixelsPerHour={pixelsPerHour}
              isDragOverlay={true}
            />
          ) : null}
        </DragOverlay>
      </div>
    </DndContext>
  )
}
