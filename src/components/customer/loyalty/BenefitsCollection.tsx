'use client'

import * as React from 'react'
import Link from 'next/link'
import { Ticket, Sparkles, Coffee, Gift, Check, Lock, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface BenefitsCollectionProps {
  tier: 'Bronze' | 'Prata' | 'Ouro'
  orgSlug: string
  className?: string
}

export function BenefitsCollection({ tier, orgSlug, className }: BenefitsCollectionProps) {
  const [copied, setCopied] = React.useState(false)

  const handleCopyCoupon = () => {
    navigator.clipboard.writeText('KAIZEN15')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
          Seus Benefícios & Cupons
        </h3>
        <span className="text-[11px] font-semibold text-[var(--primary)]">
          Desbloqueados no seu Nível
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 1. Ticket de Cupom 15% OFF (Inspirado no 10.8B) */}
        <div className="relative overflow-hidden rounded-[var(--radius-md)] border-2 border-[#8B4513]/40 bg-gradient-to-r from-[#2A1F18] to-[#181614] text-white p-5 shadow-sm flex flex-col justify-between space-y-4">
          {/* Recortes de Ticket nas Bordas Laterais */}
          <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[var(--background)] border-r border-[#8B4513]/50 pointer-events-none" />
          <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[var(--background)] border-l border-[#8B4513]/50 pointer-events-none" />

          <div className="space-y-1 pl-2">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]">
              <Ticket className="h-3.5 w-3.5" />
              <span>Cupom Exclusivo</span>
            </div>
            <h4 className="font-serif font-black text-2xl text-white tracking-tight">
              15% OFF
            </h4>
            <p className="text-xs text-white/70">
              Válido para sua próxima experiência na barbearia.
            </p>
          </div>

          <div className="pt-2 pl-2 border-t border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded bg-white/10 border border-white/20 font-mono font-bold text-xs text-[#FAF7F2]">
                KAIZEN15
              </span>
              <button
                type="button"
                onClick={handleCopyCoupon}
                className="text-[11px] font-bold text-[#D4AF37] hover:underline"
              >
                {copied ? 'Copiado!' : 'Copiar'}
              </button>
            </div>

            <Link
              href={`/${orgSlug}`}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[var(--radius-sm)] bg-[#8B4513] hover:bg-[#7A3D11] text-white text-xs font-bold transition-all shadow-2xs"
            >
              <span>Usar</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* 2. Benefícios de Nível (Café cortesia & Prioridade) */}
        <div className="p-5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--primary)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Vantagens do Nível {tier}</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 text-foreground font-semibold">
                <div className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                  <Check className="h-3 w-3 stroke-[3]" />
                </div>
                <span>Café Gourmet ou Bebida Cortesia no atendimento</span>
              </div>

              <div className="flex items-center gap-2 text-foreground font-semibold">
                <div className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                  <Check className="h-3 w-3 stroke-[3]" />
                </div>
                <span>Agendamento prioritário e lembretes via WhatsApp</span>
              </div>

              {tier === 'Ouro' && (
                <div className="flex items-center gap-2 text-foreground font-semibold">
                  <div className="w-5 h-5 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </div>
                  <span>Corte cortesia no mês do seu aniversário</span>
                </div>
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--foreground-muted)] flex items-center justify-between">
            <span>Apresente seu nome na recepção</span>
            <span className="font-bold text-[var(--primary)]">Ativo</span>
          </div>
        </div>
      </div>
    </div>
  )
}
