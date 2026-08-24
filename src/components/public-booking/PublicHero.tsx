'use client'

import * as React from 'react'
import { Sparkles, Scissors, Zap, Star, ShieldCheck, Award } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface PublicHeroProps {
  orgName?: string
  headline?: string
  subheadline?: string
  className?: string
}

export function PublicHero({
  orgName = 'Kaizen',
  headline = 'Encontre sua próxima',
  subheadline = 'Mais que um corte. Uma experiência de evolução e estilo.',
  className,
}: PublicHeroProps) {
  return (
    <div className={cn('w-full select-none', className)}>
      {/* =========================================================================
          1. MOBILE HERO: PURO TEXTO E ESPECIALISTA INTEGRADO COM IMPACTO EDITORIAL
          ========================================================================= */}
      <div className="lg:hidden relative space-y-3.5 pt-1 pb-3">
        {/* Tag Editorial de Abertura */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#201A14] border border-[#3A2F24] text-[10px] font-bold text-[#E5A83B] uppercase tracking-wider shadow-xs">
          <Zap className="h-3 w-3 fill-current text-[#D4AF37]" />
          <span>Experiência Exclusiva</span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1.5 max-w-[220px]">
            <h1 className="font-serif font-black text-[26px] leading-[1.1] text-white tracking-tight">
              {headline}{' '}
              <span className="text-[#E5A83B] drop-shadow-sm">
                experiência Kaizen
              </span>
            </h1>
            <p className="text-[11px] text-[#A89F91] font-medium leading-snug">
              {subheadline}
            </p>
          </div>

          {/* Especialista com Halo de Iluminação Dourada e Moldura de Couro */}
          <div className="relative shrink-0 flex items-center justify-center">
            {/* Halo âmbar de profundidade */}
            <div className="absolute inset-0 bg-[#D4AF37]/20 rounded-full blur-lg pointer-events-none scale-110" />

            <div className="relative w-[84px] h-[84px] rounded-full bg-[#1E1914] border-2 border-[#D4AF37] shadow-2xl flex items-center justify-center overflow-hidden ring-4 ring-[#141210]">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&auto=format&fit=crop&q=85"
                alt="Mestre Kaizen"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#141210] via-[#141210]/90 to-transparent pt-2 pb-0.5 text-center">
                <span className="inline-flex items-center gap-0.5 text-[8px] font-black uppercase tracking-wider text-[#D4AF37]">
                  <Award className="h-2 w-2" />
                  Mestre
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          2. DESKTOP HERO: COMPOSIÇÃO RICA COM PROFUNDIDADE NO LADO DIREITO
          ========================================================================= */}
      <div className="hidden lg:block rounded-[24px] bg-gradient-to-r from-[#EFEAE1] via-[#EAE3D6] to-[#E3D9C8] border border-[#D9CEBD] p-8 shadow-sm relative overflow-hidden">
        {/* Elementos Decorativos de Fundo */}
        <div className="absolute top-4 left-6 text-[#D4AF37]/50 pointer-events-none">
          <Zap className="h-4 w-4 fill-current rotate-12" />
        </div>
        <div className="absolute bottom-4 left-10 text-[#8B4513]/20 pointer-events-none">
          <Scissors className="h-5 w-5 -rotate-45" />
        </div>

        <div className="flex items-center justify-between gap-8 relative z-10">
          {/* Lado Esquerdo: Tipografia Editorial Ampla */}
          <div className="space-y-2.5 max-w-lg">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E4DCCF] border border-[#D0C4B2] text-xs font-bold text-[#8B4513] uppercase tracking-wider shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>Rituais & Experiência de Barbearia Premium</span>
            </div>

            <h1 className="font-serif font-black text-3xl lg:text-[36px] leading-[1.1] text-[#181614] tracking-tight">
              {headline}{' '}
              <span className="text-[#8B4513]">
                experiência Kaizen
              </span>
            </h1>

            <p className="text-sm text-[#736B5E] font-medium leading-relaxed">
              {subheadline}
            </p>
          </div>

          {/* Lado Direito: Composição Rica com Especialista + Card Flutuante de Confiança */}
          <div className="shrink-0 flex items-center gap-4 relative">
            {/* Especialista Mestre com Moldura Rica */}
            <div className="relative w-28 h-28 rounded-full bg-[#181614] border-2 border-[#D4AF37] shadow-xl flex items-center justify-center overflow-hidden ring-4 ring-[#EFEAE1]">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=85"
                alt="Mestre Kaizen"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-0 inset-x-0 bg-[#181614]/90 py-1 text-center">
                <span className="text-[9px] font-black uppercase tracking-wider text-[#D4AF37]">
                  Mestre Kaizen
                </span>
              </div>
            </div>

            {/* Card Flutuante de Confiança / Avaliação */}
            <div className="bg-white/90 backdrop-blur-md rounded-[16px] border border-[#E0D8CB] p-3.5 shadow-lg space-y-1 max-w-[150px]">
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="h-3.5 w-3.5 fill-current" />
                <span className="text-xs font-black text-[#181614]">4.9</span>
                <span className="text-[10px] text-[#736B5E] font-medium">(320+)</span>
              </div>
              <p className="text-[11px] font-bold text-[#181614] leading-tight">
                1.400+ rituais
              </p>
              <span className="text-[9px] text-[#8B4513] font-medium block">
                atendimento de excelência
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
