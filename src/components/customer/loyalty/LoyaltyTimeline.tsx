'use client'

import * as React from 'react'
import { CheckCircle2, Award, Calendar, Sparkles } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'

export interface TimelineEvent {
  id: string
  title: string
  description: string
  date: string
  badge: string
}

export interface LoyaltyTimelineProps {
  events: TimelineEvent[]
  className?: string
}

export function LoyaltyTimeline({ events = [], className }: LoyaltyTimelineProps) {
  if (events.length === 0) return null

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
          Sua Linha do Tempo & Evolução
        </h3>
        <span className="text-[11px] font-semibold text-[var(--primary)]">
          {events.length} {events.length === 1 ? 'marco' : 'marcos alcançados'}
        </span>
      </div>

      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-[var(--border-subtle)]">
        {events.map((evt) => {
          let dateStr = ''
          try {
            dateStr = format(parseISO(evt.date), "d 'de' MMMM 'de' yyyy", { locale: ptBR })
          } catch {
            dateStr = evt.date
          }

          return (
            <div key={evt.id} className="relative space-y-1 text-xs">
              {/* Ponto indicador */}
              <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-[var(--surface)] border-2 border-[#8B4513] text-[#8B4513] flex items-center justify-center shadow-2xs">
                <div className="w-2 h-2 rounded-full bg-[#8B4513]" />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-serif font-bold text-sm text-foreground">
                  {evt.title}
                </h4>
                <span className="px-2 py-0.2 rounded-full text-[9px] font-bold uppercase bg-[var(--primary-soft)] text-[var(--primary)]">
                  {evt.badge}
                </span>
              </div>

              <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                {evt.description}
              </p>

              <span className="text-[10px] text-[var(--foreground-subtle)] block capitalize">
                {dateStr}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
