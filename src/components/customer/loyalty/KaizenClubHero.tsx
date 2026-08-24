'use client'

import * as React from 'react'
import { Sparkles, Award, ArrowUpRight, Crown, Shield } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface KaizenClubHeroProps {
  tier: 'Bronze' | 'Prata' | 'Ouro'
  nextTier: 'Prata' | 'Ouro' | null
  points: number
  pointsRemaining: number
  progressPercent: number
  className?: string
}

export function KaizenClubHero({
  tier,
  nextTier,
  points,
  pointsRemaining,
  progressPercent,
  className,
}: KaizenClubHeroProps) {
  const tierConfig = {
    Bronze: {
      color: '#A0522D',
      bgGradient: 'from-[#2A1F18] via-[#1E1713] to-[#14100D]',
      accentBg: 'bg-[#A0522D]/20 text-[#D2A679] border-[#A0522D]/40',
      badge: 'Ritual & Começo',
    },
    Prata: {
      color: '#C0C0C0',
      bgGradient: 'from-[#1F2428] via-[#171B1E] to-[#0F1214]',
      accentBg: 'bg-slate-500/20 text-slate-200 border-slate-400/40',
      badge: 'Frequência & Estilo',
    },
    Ouro: {
      color: '#D4AF37',
      bgGradient: 'from-[#262010] via-[#1C170B] to-[#120F06]',
      accentBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      badge: 'Legado & VIP',
    },
  }

  const currentConfig = tierConfig[tier]

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-gradient-to-br text-[#FAF7F2] p-6 sm:p-8 shadow-lg space-y-6',
        currentConfig.bgGradient,
        className
      )}
    >
      {/* Glow e Textura de fundo */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-[var(--primary)]/10 blur-3xl pointer-events-none" />

      {/* Topo do Card: Clube Kaizen + Badge do Nível */}
      <div className="flex items-center justify-between gap-3 relative z-10">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 text-white border border-white/15 shadow-2xs">
            <Crown className="h-4 w-4 stroke-[2]" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#E8DCC4] block leading-none">
              Clube Kaizen
            </span>
            <span className="text-xs text-white/60 font-medium">Experiência & Fidelidade</span>
          </div>
        </div>

        <div
          className={cn(
            'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shadow-xs',
            currentConfig.accentBg
          )}
        >
          <Award className="h-3.5 w-3.5" />
          <span>Nível {tier}</span>
        </div>
      </div>

      {/* Núcleo de Pontuação e Microcopy */}
      <div className="space-y-1.5 relative z-10">
        <div className="flex items-baseline gap-2">
          <span className="text-4xl sm:text-5xl font-serif font-black text-white tracking-tight">
            {points}
          </span>
          <span className="text-sm sm:text-base font-bold text-[#D4AF37] uppercase tracking-wider">
            pontos acumulados
          </span>
        </div>
        <p className="text-xs sm:text-sm text-white/70 font-medium leading-relaxed max-w-md">
          Sua evolução também deixa marcas. Cada atendimento aproxima você de novos rituais e cortes cortesia.
        </p>
      </div>

      {/* Barra de Progresso Editorial para o Próximo Nível */}
      {nextTier ? (
        <div className="space-y-2 relative z-10 pt-2 border-t border-white/10">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white/80">Rumo ao {nextTier}</span>
            <span className="font-bold text-[#D4AF37]">{pointsRemaining} pontos restantes</span>
          </div>

          <div className="relative h-2 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#8B4513] to-[#D4AF37] transition-all duration-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="pt-2 border-t border-white/10 flex items-center gap-2 text-xs text-[#D4AF37] font-bold">
          <Sparkles className="h-4 w-4" />
          <span>Você alcançou o nível máximo do Clube Kaizen (Ouro)!</span>
        </div>
      )}
    </div>
  )
}
