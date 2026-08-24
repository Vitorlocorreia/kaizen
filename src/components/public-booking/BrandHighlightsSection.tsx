'use client'

import * as React from 'react'
import Link from 'next/link'
import { Gift, Flame, Check, ArrowRight, Sparkles, Crown } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface BrandHighlightsSectionProps {
  orgSlug: string
  points?: number
  streakDays?: number
  className?: string
}

export function BrandHighlightsSection({
  orgSlug,
  points = 2350,
  streakDays = 3,
  className,
}: BrandHighlightsSectionProps) {
  return (
    <div className={cn('grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4 select-none', className)}>
      {/* 1. Card Clube Kaizen (Exibido no Desktop, no Mobile fica no topo da área clara) */}
      <Link
        href={`/${orgSlug}/customer?tab=loyalty`}
        className="hidden md:flex relative overflow-hidden rounded-[20px] bg-gradient-to-br from-[#1B1815] via-[#141210] to-[#0E0D0C] text-[#FAF7F2] p-5 shadow-lg border border-[#2D2620] flex-col justify-between space-y-3.5 group hover:border-[#D4AF37]/60 hover:shadow-xl transition-all"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#D4AF37] uppercase tracking-wider">
              <Crown className="h-3.5 w-3.5 fill-current" />
              <span>Clube Kaizen <span className="text-[10px] text-[#A89F91] font-normal lowercase">• bronze</span></span>
            </div>
            <p className="text-xs text-[#E8DCC4] font-medium leading-snug">
              Você está a <span className="text-[#D4AF37] font-bold">2.650 pts</span> de se tornar Prata.
            </p>
          </div>

          {/* Emblema Presente Dourado Luminoso */}
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#8B4513] via-[#B8682C] to-[#D4AF37] text-[#141210] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform shrink-0 ring-2 ring-[#2D2620]">
            <Gift className="h-5 w-5 stroke-[2.2]" />
          </div>
        </div>

        {/* Barra de Progresso de Pontos */}
        <div className="space-y-1.5 pt-1">
          <div className="w-full h-1.5 bg-[#25201A] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#8B4513] via-[#B8682C] to-[#D4AF37] rounded-full"
              style={{ width: `${(points / 5000) * 100}%` }}
            />
          </div>
          <div className="flex justify-end text-[10px] font-mono font-bold text-[#A89F91]">
            <span>{points.toLocaleString('pt-BR')} / 5.000 pts</span>
          </div>
        </div>
      </Link>

      {/* 2. Card Ticket 15% OFF (Couro Legítimo com Recortes de Ticket Físico) */}
      <div className="relative overflow-hidden rounded-[20px] bg-gradient-to-r from-[#9C4E1B] via-[#8B4513] to-[#6E350C] text-white p-4.5 sm:p-5 shadow-lg border border-[#B35F26]/50 flex flex-col justify-between space-y-3">
        {/* Recortes Circulares de Ticket nas Bordas */}
        <div className="absolute -left-3.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#F7F4EE] border-r border-[#B35F26]/40 pointer-events-none shadow-inner" />
        <div className="absolute -right-3.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#F7F4EE] border-l border-[#B35F26]/40 pointer-events-none shadow-inner" />

        <div className="flex items-start justify-between pl-3 pr-3">
          <div className="space-y-0.5">
            <span className="text-2xl sm:text-3xl font-serif font-black tracking-tight text-white block leading-none drop-shadow-xs">
              15% OFF
            </span>
            <span className="text-[11px] sm:text-xs text-[#F5DCB7] font-medium block pt-1">
              no seu próximo serviço
            </span>
          </div>

          <div className="text-right space-y-1.5">
            <span className="text-[10px] text-[#F5DCB7]/90 block font-medium">Válido até 25/05</span>
            <Link
              href={`/${orgSlug}#servicos`}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-[12px] bg-[#141210] hover:bg-[#201D1A] text-white text-[11px] font-bold shadow-md transition-all active:scale-95 border border-[#3A2F24]"
            >
              <span>Usar cupom</span>
              <ArrowRight className="h-3 w-3 text-[#D4AF37]" />
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Card Sequência Kaizen com Humanização do Barbeiro */}
      <div className="relative overflow-hidden rounded-[20px] bg-gradient-to-br from-[#1B1815] via-[#141210] to-[#0E0D0C] text-[#FAF7F2] p-4.5 sm:p-5 shadow-lg border border-[#2D2620] flex items-center justify-between gap-3">
        <div className="space-y-2 min-w-0 flex-1 pl-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#E5A83B] uppercase tracking-wider">
            <Flame className="h-3.5 w-3.5 fill-current text-[#E5A83B]" />
            <span>Sequência Kaizen</span>
          </div>
          <div>
            <h4 className="text-xs font-bold text-white leading-tight">
              {streakDays} dias seguidos!
            </h4>
            <p className="text-[11px] text-[#A89F91] truncate">
              Você está mandando bem.
            </p>
          </div>

          {/* 5 Círculos Marcadores de Sequência */}
          <div className="flex items-center gap-1.5 pt-0.5">
            {[1, 2, 3, 4, 5].map((idx) => {
              const isFilled = idx <= streakDays
              return (
                <div
                  key={idx}
                  className={cn(
                    'w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all',
                    isFilled
                      ? 'bg-[#E5A83B] text-[#141210] shadow-xs'
                      : 'border border-[#382F26] bg-[#1E1914] text-[#554A3E]'
                  )}
                >
                  {isFilled ? <Check className="h-3 w-3 stroke-[3.5]" /> : ''}
                </div>
              )
            })}
          </div>
        </div>

        {/* Thumbnail do Barbeiro ao Lado */}
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden bg-[#1E1914] border-2 border-[#D4AF37]/80 shrink-0 shadow-lg ring-2 ring-[#141210]">
          <img
            src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80"
            alt="Barbeiro Kaizen"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  )
}
