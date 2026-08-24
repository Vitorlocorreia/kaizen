'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface TimeRailProps {
  hours: number[]
  pixelsPerHour?: number
  className?: string
}

export function TimeRail({ hours, pixelsPerHour = 96, className }: TimeRailProps) {
  return (
    <div
      className={cn(
        'w-16 flex-shrink-0 border-r border-border bg-[var(--surface)] select-none text-[var(--foreground-muted)]',
        className
      )}
    >
      {/* Spacer para alinhar com o ProfessionalHeader */}
      <div className="h-14 border-b border-border bg-[var(--surface-subtle)]/40" />

      {/* Grid de horários */}
      <div className="relative">
        {hours.map((hour) => (
          <div
            key={hour}
            style={{ height: `${pixelsPerHour}px` }}
            className="relative border-b border-border/40 text-[11px] font-medium"
          >
            {/* Rótulo da Hora Cheia */}
            <span className="absolute -top-2.5 left-0 w-full text-center tracking-tight font-medium text-[var(--foreground-muted)]">
              {String(hour).padStart(2, '0')}:00
            </span>

            {/* Marcador sutil de 30 minutos */}
            <div
              style={{ top: `${pixelsPerHour / 2}px` }}
              className="absolute left-0 right-0 border-b border-dashed border-border/30"
            />
          </div>
        ))}
      </div>
    </div>
  )
}
