'use client'

import * as React from 'react'
import { Store, Calendar, Plus, Clock, CalendarDays, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'

export interface DashboardPageHeaderProps {
  organizationName?: string
  branchName?: string
  selectedPeriod?: string
  onPeriodChange?: (period: string) => void
  userName?: string
}

export function DashboardPageHeader({
  organizationName,
  branchName,
  selectedPeriod = 'today',
  onPeriodChange,
  userName,
}: DashboardPageHeaderProps) {
  // Saudação contextual baseada na hora do dia
  const greeting = React.useMemo(() => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Bom dia'
    if (hour < 18) return 'Boa tarde'
    return 'Boa noite'
  }, [])

  return (
    <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-6">
      {/* Linha Superior: Contexto de Organização/Filial + Saudação */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="text-xs font-medium uppercase tracking-wider text-[var(--foreground-muted)]">
              {organizationName || 'Organização'}
            </span>
            {branchName && (
              <>
                <span className="text-[var(--foreground-subtle)]">•</span>
                <Badge
                  variant="outline"
                  className="gap-1.5 py-0.5 px-2 bg-[var(--surface-subtle)] text-[var(--foreground-muted)] border-[var(--border)] font-normal text-xs"
                >
                  <Store className="h-3 w-3 text-[var(--primary)]" />
                  {branchName}
                </Badge>
              </>
            )}
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {greeting}{userName ? `, ${userName}` : ''}
          </h1>
          <p className="mt-1 text-sm text-[var(--foreground-muted)] max-w-2xl">
            Aqui está o panorama operacional e financeiro da sua unidade em tempo real.
          </p>
        </div>

        {/* Linha de Controles: Seletor de Período + Ações Rápidas */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2 sm:pt-0">
          {/* Seletor de Período */}
          <div className="w-full sm:w-auto min-w-[150px]">
            <Select value={selectedPeriod} onValueChange={onPeriodChange}>
              <SelectTrigger className="h-10 text-xs bg-[var(--surface)] border-[var(--border)] font-medium">
                <CalendarDays className="h-3.5 w-3.5 mr-2 text-[var(--foreground-muted)]" />
                <SelectValue placeholder="Selecione o período" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today" className="text-xs">Hoje</SelectItem>
                <SelectItem value="yesterday" className="text-xs">Ontem</SelectItem>
                <SelectItem value="week" className="text-xs">Esta Semana</SelectItem>
                <SelectItem value="month" className="text-xs">Este Mês</SelectItem>
                <SelectItem value="last_30_days" className="text-xs">Últimos 30 dias</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Ação Primária: Ir para Agenda / Novo Agendamento */}
          <Link href="/agenda" className="w-full sm:w-auto">
            <Button
              variant="default"
              size="default"
              className="w-full sm:w-auto h-10 gap-2 font-medium text-xs bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] shadow-xs transition-colors"
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Abrir Agenda</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
