'use client'

import * as React from 'react'
import { Sparkles, ArrowUpRight, Activity } from 'lucide-react'
import { ExecutiveSummaryInfo } from '@/app/(app)/dashboard/actions'
import { cn } from '@/lib/utils'

export interface ExecutiveSummaryBarProps {
  summary?: ExecutiveSummaryInfo
  isLoading?: boolean
  className?: string
}

export function ExecutiveSummaryBar({
  summary,
  isLoading = false,
  className,
}: ExecutiveSummaryBarProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-2 p-4 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs animate-pulse">
        <div className="h-5 w-3/4 bg-[var(--border)] rounded-[var(--radius-xs)]" />
        <div className="h-3.5 w-1/2 bg-[var(--border)]/60 rounded-[var(--radius-xs)]" />
      </div>
    )
  }

  if (!summary) return null

  return (
    <div
      className={cn(
        'relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs',
        className
      )}
    >
      {/* Barra de destaque lateral sutil */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--primary)]" />

      {/* Conteúdo Textual Narrativo */}
      <div className="min-w-0 flex-1 pl-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-bold text-foreground sm:text-sm tracking-tight leading-snug">
            {summary.headline}
          </span>
        </div>
        <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
          {summary.subtext}
        </p>
      </div>

      {/* Ponto de Atenção / Insight Contextual Único */}
      {summary.primaryInsight && (
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-sm)] bg-[var(--primary-soft)]/70 border border-[var(--primary)]/20 text-[var(--primary)] text-xs font-semibold shrink-0 self-start sm:self-center">
          <Activity className="h-3.5 w-3.5 shrink-0 stroke-[2.2]" />
          <span className="truncate">{summary.primaryInsight}</span>
        </div>
      )}
    </div>
  )
}
