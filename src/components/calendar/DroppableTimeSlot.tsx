'use client'

import * as React from 'react'
import { useDroppable } from '@dnd-kit/core'
import { cn } from '@/lib/utils'

interface DroppableTimeSlotProps {
  id: string
  employeeId: string
  hour: number
  minute: number
  height: number
  isCurrentEmployeeDragging: boolean
  children?: React.ReactNode
}

export function DroppableTimeSlot({
  id,
  employeeId,
  hour,
  minute,
  height,
  isCurrentEmployeeDragging,
  children,
}: DroppableTimeSlotProps) {
  const { isOver, setNodeRef } = useDroppable({
    id,
    data: {
      employeeId,
      hour,
      minute,
    },
  })

  // Destaque visual apenas quando o item arrastado pertence ao mesmo profissional
  const isHighlighted = isOver && isCurrentEmployeeDragging

  return (
    <div
      ref={setNodeRef}
      data-slot={`${employeeId}:${hour}:${minute}`}
      style={{ height: `${height}px` }}
      className={cn(
        'relative w-full transition-colors duration-150',
        minute === 0 ? 'border-b border-border/40' : 'border-b border-dashed border-border/20',
        isHighlighted && 'bg-[var(--primary-soft)]/60 ring-1 ring-inset ring-[var(--primary)] z-10'
      )}
    >
      {isHighlighted && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <span className="text-[10px] font-semibold text-[var(--primary-active)] bg-background/95 px-2 py-0.5 rounded shadow-xs border border-[var(--primary)]/30">
            Soltar em {String(hour).padStart(2, '0')}:{String(minute).padStart(2, '0')}
          </span>
        </div>
      )}
      {children}
    </div>
  )
}
