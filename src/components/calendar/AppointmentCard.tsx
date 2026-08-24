'use client'

import * as React from 'react'
import { format, parseISO } from 'date-fns'
import { useDraggable } from '@dnd-kit/core'
import { StatusBadge, UIStatus } from '@/components/ui/status-badge'
import { cn } from '@/lib/utils'

export interface AppointmentCardProps {
  appointment: any
  startHour: number
  pixelsPerHour?: number
  isSelected?: boolean
  onClick?: (appointment: any) => void
  isDragOverlay?: boolean
  isAnyDragging?: boolean
}

export function AppointmentCard({
  appointment,
  startHour,
  pixelsPerHour = 96,
  isSelected = false,
  onClick,
  isDragOverlay = false,
  isAnyDragging = false,
}: AppointmentCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: appointment.id,
    data: { appointment },
    disabled: isDragOverlay || appointment.status === 'cancelled' || appointment.status === 'completed',
  })

  const start = parseISO(appointment.scheduled_at)
  const startHourTime = start.getHours()
  const startMin = start.getMinutes()
  const duration = appointment.duration_minutes || appointment.services?.duration_minutes || 30

  // Cálculo vertical preciso
  const topOffset = (startHourTime - startHour) * pixelsPerHour + (startMin / 60) * pixelsPerHour
  const height = Math.max((duration / 60) * pixelsPerHour, 44)

  const isCancelled = appointment.status === 'cancelled' || appointment.status === 'no_show'
  const isCompact = height < 60

  const statusStyles: Record<string, string> = {
    scheduled:
      'bg-sky-500/10 border-sky-500/30 text-foreground hover:border-sky-500/60 hover:bg-sky-500/15',
    confirmed:
      'bg-[var(--surface)] border-[var(--primary)]/40 text-foreground hover:border-[var(--primary)] hover:bg-[var(--surface-subtle)]/40',
    checked_in:
      'bg-amber-500/15 border-amber-500/40 text-foreground hover:border-amber-500/70 hover:bg-amber-500/20',
    in_service:
      'bg-amber-500/15 border-amber-500/40 text-foreground hover:border-amber-500/70 hover:bg-amber-500/20',
    in_progress:
      'bg-amber-500/15 border-amber-500/40 text-foreground hover:border-amber-500/70 hover:bg-amber-500/20',
    completed:
      'bg-emerald-500/10 border-emerald-500/30 text-foreground hover:border-emerald-500/60 hover:bg-emerald-500/15',
    cancelled:
      'bg-[var(--surface-subtle)] border-[var(--border)] text-[var(--foreground-muted)] opacity-60 hover:opacity-90',
    no_show:
      'bg-[var(--surface-subtle)] border-[var(--border)] text-[var(--foreground-muted)] opacity-60 hover:opacity-90',
  }

  const cardStyle = statusStyles[appointment.status] || 'bg-[var(--surface)] border-[var(--border)] text-foreground'

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={(e) => {
        if (!isDragging) {
          onClick?.(appointment)
        }
      }}
      style={{
        top: isDragOverlay ? 0 : `${topOffset}px`,
        height: `${height - 3}px`,
        touchAction: 'none',
      }}
      className={cn(
        'group flex flex-col justify-between overflow-hidden rounded-[var(--radius-xs)] border p-2 text-xs transition-all duration-150 select-none cursor-grab active:cursor-grabbing',
        isDragOverlay
          ? 'relative w-[220px] shadow-2xl ring-2 ring-[var(--primary)] bg-[var(--surface)] opacity-95 rotate-1 scale-[1.02] z-50 pointer-events-none'
          : 'absolute left-1.5 right-1.5 z-10 shadow-2xs',
        cardStyle,
        !isDragOverlay && 'hover:shadow-xs hover:z-20 hover:-translate-y-0.5',
        isSelected &&
          'ring-2 ring-[var(--primary)] border-[var(--primary)] shadow-md z-30 bg-[var(--surface)] ring-offset-1',
        isDragging && 'opacity-30 border-dashed border-[var(--primary)]',
        isAnyDragging && !isDragging && 'pointer-events-none',
        isCancelled && 'line-through-none cursor-default active:cursor-default'
      )}
    >
      {/* 1. Prioridade Visual: Horário + Serviço + Status */}
      <div className="flex items-start justify-between gap-1 min-w-0">
        <div className="min-w-0 flex-1 truncate">
          <span className="font-bold text-foreground truncate inline-flex items-center gap-1.5 leading-tight">
            <span className="text-[11px] font-semibold text-[var(--foreground-muted)] shrink-0">
              {format(start, 'HH:mm')}
            </span>
            <span className="truncate">{appointment.services?.name || 'Serviço'}</span>
          </span>
        </div>

        <StatusBadge
          status={appointment.status as UIStatus}
          showIcon={!isCompact}
          className={cn(
            'text-[10px] px-1.5 py-0 h-4 shrink-0 font-bold',
            isCompact && 'text-[9px] px-1'
          )}
        />
      </div>

      {/* 2. Prioridade Visual: Cliente + Duração */}
      <div className="flex items-center justify-between gap-1 text-[11px] mt-0.5 min-w-0">
        <span className="text-[var(--foreground-muted)] truncate font-medium">
          {appointment.client_name || 'Cliente'}
        </span>
        <span className="text-[10px] text-[var(--foreground-subtle)] shrink-0 ml-1 font-semibold">
          {duration}m
        </span>
      </div>
    </div>
  )
}
