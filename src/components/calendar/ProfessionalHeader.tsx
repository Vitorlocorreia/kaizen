'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { User } from 'lucide-react'

export interface ProfessionalHeaderProps {
  employee: any
  appointmentsCount?: number
  occupancyPercent?: number
  className?: string
}

export function ProfessionalHeader({
  employee,
  appointmentsCount = 0,
  occupancyPercent,
  className,
}: ProfessionalHeaderProps) {
  // Obter iniciais do nome
  const initials = employee.name
    ? employee.name
        .split(' ')
        .map((n: string) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'P'

  return (
    <div
      className={cn(
        'sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-xs px-3.5 shadow-2xs select-none',
        className
      )}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {/* Avatar / Iniciais em tom Couro */}
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary-soft)] border border-[var(--primary)]/20 text-xs font-bold text-[var(--primary)] shrink-0 shadow-2xs">
          {initials}
        </div>

        <div className="min-w-0">
          <span className="block truncate text-xs font-bold text-foreground">
            {employee.name}
          </span>
          <span className="block truncate text-[10px] text-[var(--foreground-muted)] font-medium">
            {occupancyPercent !== undefined
              ? `${occupancyPercent}% ocupado`
              : appointmentsCount === 1
              ? '1 agendamento'
              : `${appointmentsCount} agendamentos`}
          </span>
        </div>
      </div>
    </div>
  )
}
