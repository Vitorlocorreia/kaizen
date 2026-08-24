'use client'

import * as React from 'react'
import Link from 'next/link'
import { Scissors, Plus, Calendar } from 'lucide-react'
import { AppointmentItem, NextAppointmentHero } from './NextAppointmentHero'
import { UpcomingAppointmentsList } from './UpcomingAppointmentsList'
import { BookingHistoryList } from './BookingHistoryList'
import { CustomerEmptyState } from './CustomerEmptyState'
import { cn } from '@/lib/utils'

export interface MyBookingsViewProps {
  upcoming: AppointmentItem[]
  history: AppointmentItem[]
  orgSlug: string
  className?: string
}

export function MyBookingsView({ upcoming = [], history = [], orgSlug, className }: MyBookingsViewProps) {
  const nextAppointment = upcoming.length > 0 ? upcoming[0] : null
  const otherUpcoming = upcoming.length > 1 ? upcoming.slice(1) : []

  return (
    <div className={cn('space-y-8 max-w-2xl mx-auto w-full fade-in', className)}>
      {/* 1. Header de Agendamentos */}
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="font-serif font-bold text-xl sm:text-2xl text-foreground">
            Meus Agendamentos
          </h2>
          <p className="text-xs text-[var(--foreground-muted)]">
            Acompanhe suas próximas visitas e histórico de estilo na barbearia.
          </p>
        </div>

        <Link
          href={`/${orgSlug}`}
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[var(--radius-sm)] bg-[#8B4513] hover:bg-[#7A3D11] text-white text-xs font-bold transition-all shadow-xs shrink-0 active:scale-95"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Novo Horário</span>
        </Link>
      </div>

      {/* 2. Próximo Agendamento em Destaque (Next Appointment Hero) */}
      {nextAppointment ? (
        <div className="space-y-6">
          <NextAppointmentHero appointment={nextAppointment} orgSlug={orgSlug} />
          {otherUpcoming.length > 0 && (
            <UpcomingAppointmentsList appointments={otherUpcoming} orgSlug={orgSlug} />
          )}
        </div>
      ) : (
        <CustomerEmptyState type="upcoming" orgSlug={orgSlug} />
      )}

      {/* 3. Histórico de Experiências */}
      <div className="pt-2 border-t border-[var(--border-subtle)]">
        <BookingHistoryList history={history} orgSlug={orgSlug} />
      </div>
    </div>
  )
}
