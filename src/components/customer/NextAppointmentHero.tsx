'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  Calendar,
  Clock,
  MapPin,
  Scissors,
  User,
  ArrowRight,
  Sparkles,
  ShieldCheck,
} from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'

export interface AppointmentItem {
  id: string
  status: string
  scheduled_at: string
  end_time?: string
  price_cents: number
  duration_minutes: number
  branches?: { id: string; name: string; address?: string; city?: string } | null
  services?: { id: string; name: string; duration_minutes: number } | null
  employee_profiles?: { id: string; name: string; display_name?: string; profile_photo_url?: string } | null
}

export interface NextAppointmentHeroProps {
  appointment: AppointmentItem
  orgSlug: string
  className?: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

export function NextAppointmentHero({ appointment, orgSlug, className }: NextAppointmentHeroProps) {
  const dateObj = React.useMemo(() => {
    try {
      return parseISO(appointment.scheduled_at)
    } catch {
      return new Date()
    }
  }, [appointment.scheduled_at])

  const dayOfWeek = format(dateObj, 'EEEE', { locale: ptBR })
  const dayOfMonth = format(dateObj, 'd')
  const monthName = format(dateObj, 'MMM', { locale: ptBR })
  const timeStr = format(dateObj, 'HH:mm')

  const branch = appointment.branches
  const service = appointment.services
  const professional = appointment.employee_profiles

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[20px] border border-[#E8E2D5] bg-white shadow-md transition-all p-4 sm:p-6 space-y-4 select-none',
        className
      )}
    >
      {/* Top Banner Tag */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#EBE6DC]">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#8B4513]">
          <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
          <span className="uppercase tracking-wider">Sua Próxima Experiência</span>
        </div>

        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/10 text-emerald-800 border border-emerald-500/20">
          Confirmado
        </span>
      </div>

      {/* Grid Principal do Hero: Data Editorial + Detalhes do Serviço */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        {/* Bloco de Data & Horário */}
        <div className="sm:col-span-5 flex items-center sm:flex-col sm:items-start justify-between sm:justify-center p-4 rounded-[14px] bg-[#181614] text-[#FAF7F2] shadow-xs">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37] block">
              {dayOfWeek}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-serif font-black leading-none text-white">
                {dayOfMonth}
              </span>
              <span className="text-xs sm:text-sm font-bold uppercase text-[#E8DCC4]">
                {monthName}
              </span>
            </div>
          </div>

          <div className="sm:mt-2 pt-0 sm:pt-2 sm:border-t sm:border-white/10 flex items-center gap-1.5 text-right sm:text-left">
            <Clock className="h-3.5 w-3.5 text-[#D4AF37] shrink-0" />
            <span className="text-base sm:text-lg font-serif font-black text-white">
              {timeStr}
            </span>
          </div>
        </div>

        {/* Detalhes do Ritual & Barbeiro */}
        <div className="sm:col-span-7 space-y-2 text-xs">
          <div>
            <h3 className="text-base sm:text-lg font-serif font-bold text-[#181614]">
              {service?.name || 'Serviço Selecionado'}
            </h3>
            <span className="text-[#8B4513] font-serif font-bold text-xs">
              {formatCurrency(appointment.price_cents)} • {service?.duration_minutes || appointment.duration_minutes} min
            </span>
          </div>

          <div className="space-y-1 text-[#736B5E] text-[11px] pt-1">
            <div className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-[#8B4513] shrink-0" />
              <span>
                Barbeiro: <strong className="text-[#181614] font-medium">{professional?.display_name || professional?.name || 'Profissional Kaizen'}</strong>
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#8B4513] shrink-0" />
              <span>
                Unidade: <strong className="text-[#181614] font-medium">{branch?.name || 'Kaizen Barbershop'}</strong>
              </span>
            </div>
          </div>

          {/* Botão de Ação */}
          <div className="pt-2">
            <Link
              href={`/${orgSlug}`}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[10px] bg-[#8B4513] hover:bg-[#70380E] text-white text-xs font-bold transition-all shadow-xs active:scale-95"
            >
              <span>Agendar Novo Horário</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
