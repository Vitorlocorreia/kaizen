'use client'

import * as React from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { CustomerBaseMetrics } from '@/app/(app)/customers/actions'
import { cn } from '@/lib/utils'

export interface CustomerSegmentTabsProps {
  metrics?: CustomerBaseMetrics
  className?: string
}

export function CustomerSegmentTabs({ metrics, className }: CustomerSegmentTabsProps) {
  const searchParams = useSearchParams()
  const currentSegment = searchParams.get('segment') || ''
  const currentQuery = searchParams.get('q') || ''

  const segments = [
    { id: '', label: 'Todos', count: metrics?.totalCustomers },
    { id: 'active', label: 'Ativos', count: metrics?.activeCustomers },
    { id: 'at_risk', label: 'Em Risco', count: metrics?.atRiskCustomers },
    { id: 'vip', label: 'VIP', count: metrics?.vipCustomers },
    { id: 'new', label: 'Novos', count: metrics?.newCustomers },
    { id: 'inactive', label: 'Inativos', count: metrics?.inactiveCustomers },
  ]

  return (
    <div className={cn('flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar', className)}>
      {segments.map((tab) => {
        const isActive = currentSegment === tab.id
        const params = new URLSearchParams()
        if (currentQuery) params.set('q', currentQuery)
        if (tab.id) params.set('segment', tab.id)
        const href = `/customers${params.toString() ? `?${params.toString()}` : ''}`

        return (
          <Link
            key={tab.id}
            href={href}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-[var(--radius-sm)] border transition-all whitespace-nowrap',
              isActive
                ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)] shadow-2xs'
                : 'bg-[var(--surface)] text-[var(--foreground-muted)] border-[var(--border)] hover:text-foreground hover:border-[var(--border-strong)]'
            )}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={cn(
                  'px-1.5 py-0.2 text-[10px] font-bold rounded-full transition-colors',
                  isActive
                    ? 'bg-[var(--primary-foreground)]/20 text-[var(--primary-foreground)]'
                    : 'bg-[var(--surface-subtle)] text-[var(--foreground-subtle)]'
                )}
              >
                {tab.count}
              </span>
            )}
          </Link>
        )
      })}
    </div>
  )
}
