'use client'

import * as React from 'react'
import { Button } from '@/components/ui/button'
import { Plus, Calendar, Sparkles } from 'lucide-react'

export interface AgendaPageHeaderProps {
  onNewAppointment: () => void
}

export function AgendaPageHeader({ onNewAppointment }: AgendaPageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-1">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-[var(--radius-sm)] bg-[var(--primary-soft)] text-[var(--primary)] shrink-0 shadow-2xs">
            <Calendar className="h-4 w-4 stroke-[2.2]" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Mesa Operacional & Agenda
          </h1>
        </div>
        <p className="text-xs text-[var(--foreground-muted)]">
          Controle diário de atendimentos, cadeiras ocupadas e fluxo de clientes em tempo real.
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Button
          onClick={onNewAppointment}
          size="sm"
          className="h-9 px-3.5 text-xs font-semibold gap-1.5 shadow-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Novo Agendamento</span>
        </Button>
      </div>
    </div>
  )
}
