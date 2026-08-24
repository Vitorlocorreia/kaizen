'use client'

import * as React from 'react'
import { MapPin, Scissors, User, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface BookingContextBarProps {
  branchName?: string
  serviceName?: string
  servicePriceCents?: number
  serviceDurationMinutes?: number
  professionalName?: string
  className?: string
}

function formatCurrency(amountCents?: number): string {
  if (!amountCents) return ''
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

export function BookingContextBar({
  branchName,
  serviceName,
  servicePriceCents,
  serviceDurationMinutes,
  professionalName,
  className,
}: BookingContextBarProps) {
  return (
    <div
      className={cn(
        'p-3.5 sm:p-4 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs mb-6',
        className
      )}
    >
      {/* Unidade */}
      {branchName && (
        <div className="flex items-center gap-1.5 text-foreground font-semibold">
          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] shrink-0">
            <MapPin className="h-3.5 w-3.5" />
          </div>
          <span>{branchName}</span>
        </div>
      )}

      {/* Serviço & Preço */}
      {serviceName && (
        <div className="flex items-center gap-2 text-foreground">
          <div className="flex items-center gap-1.5 font-bold">
            <Scissors className="h-3.5 w-3.5 text-[var(--primary)] shrink-0" />
            <span>{serviceName}</span>
          </div>

          <div className="flex items-center gap-1.5 text-[var(--foreground-muted)] text-[11px]">
            {serviceDurationMinutes && (
              <span className="flex items-center gap-0.5">
                <Clock className="h-3 w-3" />
                {serviceDurationMinutes} min
              </span>
            )}
            {servicePriceCents && (
              <>
                <span>•</span>
                <span className="font-bold text-foreground">
                  {formatCurrency(servicePriceCents)}
                </span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Profissional (se selecionado) */}
      {professionalName && (
        <div className="flex items-center gap-1.5 text-foreground font-semibold">
          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-[#181614] text-[#E8DCC4] shrink-0">
            <User className="h-3.5 w-3.5" />
          </div>
          <span>{professionalName}</span>
        </div>
      )}
    </div>
  )
}
