'use client'

import * as React from 'react'
import { Scissors, User, Calendar, Sparkles, Heart } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'

export interface RelationshipStoryProps {
  totalVisits: number
  favoriteService?: string | null
  favoritePro?: string | null
  memberSince?: string
  className?: string
}

export function RelationshipStory({
  totalVisits,
  favoriteService,
  favoritePro,
  memberSince,
  className,
}: RelationshipStoryProps) {
  const formattedMemberSince = React.useMemo(() => {
    try {
      return format(parseISO(memberSince || new Date().toISOString()), "MMMM 'de' yyyy", { locale: ptBR })
    } catch {
      return '2026'
    }
  }, [memberSince])

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
          Sua História na Kaizen
        </h3>
        <span className="text-[11px] font-semibold text-[var(--primary)] flex items-center gap-1">
          <Heart className="h-3 w-3 fill-current" />
          <span>Fidelidade Real</span>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {/* 1. Total de Visitas */}
        <div className="p-4 sm:p-5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-2xs space-y-1.5">
          <span className="text-3xl sm:text-4xl font-serif font-bold text-foreground block leading-none">
            {totalVisits}
          </span>
          <span className="text-xs font-bold text-foreground block">
            {totalVisits === 1 ? 'experiência realizada' : 'experiências realizadas'}
          </span>
          <p className="text-[11px] text-[var(--foreground-muted)]">
            Cada visita reflete sua consistência e evolução.
          </p>
        </div>

        {/* 2. Ritual Favorito */}
        <div className="p-4 sm:p-5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-2xs space-y-1.5">
          <div className="w-7 h-7 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center mb-2">
            <Scissors className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-bold text-foreground block truncate">
            {favoriteService || 'Corte Personalizado'}
          </span>
          <span className="text-[11px] font-semibold text-[var(--primary)] block">
            seu ritual favorito
          </span>
          <p className="text-[11px] text-[var(--foreground-muted)]">
            O estilo que melhor expressa sua identidade.
          </p>
        </div>

        {/* 3. Especialista de Confiança */}
        <div className="p-4 sm:p-5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-2xs space-y-1.5">
          <div className="w-7 h-7 rounded-full bg-[#181614] text-[#E8DCC4] flex items-center justify-center mb-2">
            <User className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-bold text-foreground block truncate">
            {favoritePro || 'Equipe Kaizen'}
          </span>
          <span className="text-[11px] font-semibold text-[var(--primary)] block">
            quem mais conhece seu estilo
          </span>
          <p className="text-[11px] text-[var(--foreground-muted)]">
            Cliente Kaizen desde <span className="capitalize">{formattedMemberSince}</span>.
          </p>
        </div>
      </div>
    </div>
  )
}
