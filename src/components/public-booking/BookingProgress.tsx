'use client'

import * as React from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface BookingStep {
  id: 'service' | 'professional' | 'time' | 'checkout'
  label: string
}

export interface BookingProgressProps {
  currentStep: 'service' | 'professional' | 'time' | 'checkout'
  className?: string
}

const STEPS: BookingStep[] = [
  { id: 'service', label: 'Serviço' },
  { id: 'professional', label: 'Profissional' },
  { id: 'time', label: 'Data & Hora' },
  { id: 'checkout', label: 'Confirmação' },
]

export function BookingProgress({ currentStep, className }: BookingProgressProps) {
  const currentIndex = STEPS.findIndex((s) => s.id === currentStep)

  return (
    <div className={cn('w-full py-2 mb-6', className)}>
      <div className="flex items-center justify-between max-w-xl mx-auto px-1">
        {STEPS.map((step, idx) => {
          const isCompleted = idx < currentIndex
          const isCurrent = idx === currentIndex

          return (
            <React.Fragment key={step.id}>
              {/* Passo individual */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <div
                  className={cn(
                    'flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full text-xs font-bold transition-all',
                    isCompleted
                      ? 'bg-[var(--primary)] text-white shadow-2xs'
                      : isCurrent
                      ? 'bg-[#181614] text-[#E8DCC4] border border-[var(--primary)] shadow-xs scale-105'
                      : 'bg-[var(--surface-subtle)] text-[var(--foreground-subtle)] border border-[var(--border-subtle)]'
                  )}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : idx + 1}
                </div>
                <span
                  className={cn(
                    'text-[11px] sm:text-xs font-semibold tracking-tight inline',
                    isCurrent
                      ? 'text-foreground font-bold'
                      : isCompleted
                      ? 'text-[var(--primary)]'
                      : 'text-[var(--foreground-subtle)]'
                  )}
                >
                  {step.label}
                </span>
              </div>

              {/* Linha conectora */}
              {idx < STEPS.length - 1 && (
                <div
                  className={cn(
                    'flex-1 h-[2px] mx-2 transition-colors rounded-full',
                    idx < currentIndex ? 'bg-[var(--primary)]' : 'bg-[var(--border-subtle)]'
                  )}
                />
              )}
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}
