'use client'

import * as React from 'react'
import { Flame, Check, ArrowRight, ShieldAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface KaizenStreakProps {
  streak: number
  className?: string
}

export function KaizenStreak({ streak = 1, className }: KaizenStreakProps) {
  const steps = [1, 2, 3, 4, 5]
  const currentStep = Math.min(5, Math.max(1, streak))

  return (
    <div
      className={cn(
        'p-5 sm:p-6 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] shadow-xs space-y-4',
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Flame className="h-4 w-4 fill-current" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-base text-foreground leading-tight">
              Sequência Kaizen
            </h3>
            <span className="text-[11px] text-[var(--foreground-muted)]">
              {streak} {streak === 1 ? 'visita mantendo o ritmo' : 'visitas mantendo o ritmo ideal'}
            </span>
          </div>
        </div>

        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#8B4513]/10 text-[#8B4513]">
          Ciclo de 45 dias
        </span>
      </div>

      {/* Visual de Nós Conectados: ● — ● — ● — ○ */}
      <div className="py-2">
        <div className="flex items-center justify-between relative max-w-sm mx-auto">
          {steps.map((step, idx) => {
            const isCompleted = step <= currentStep
            const isNext = step === currentStep + 1

            return (
              <React.Fragment key={step}>
                {/* Nó individual */}
                <div className="flex flex-col items-center gap-1.5 shrink-0 relative z-10">
                  <div
                    className={cn(
                      'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-2xs',
                      isCompleted
                        ? 'bg-[#8B4513] text-white'
                        : isNext
                        ? 'bg-[var(--surface)] text-[var(--primary)] border-2 border-dashed border-[var(--primary)]'
                        : 'bg-[var(--surface-subtle)] text-[var(--foreground-subtle)] border border-[var(--border-subtle)]'
                    )}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : step}
                  </div>
                  <span className="text-[9px] font-bold text-[var(--foreground-muted)]">
                    {step}º corte
                  </span>
                </div>

                {/* Linha conectora */}
                {idx < steps.length - 1 && (
                  <div
                    className={cn(
                      'flex-1 h-[2px] -mt-4 transition-colors',
                      step < currentStep ? 'bg-[#8B4513]' : 'bg-[var(--border-subtle)]'
                    )}
                  />
                )}
              </React.Fragment>
            )
          })}
        </div>
      </div>

      <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-xs text-[var(--foreground-muted)] leading-relaxed">
        💡 <span className="font-bold text-foreground">Regra de Ritmo:</span> Ao agendar sua próxima visita dentro de 45 dias da última, você mantém sua sequência ativa e desbloqueia bônus de pontuação.
      </div>
    </div>
  )
}
