'use client'

import * as React from 'react'
import Link from 'next/link'
import { ArrowLeft, Sparkles, Crown } from 'lucide-react'
import { KaizenClubHero } from './KaizenClubHero'
import { RelationshipStory } from './RelationshipStory'
import { KaizenStreak } from './KaizenStreak'
import { BenefitsCollection } from './BenefitsCollection'
import { LoyaltyTimeline, TimelineEvent } from './LoyaltyTimeline'
import { cn } from '@/lib/utils'

export interface LoyaltyData {
  customerName: string
  points: number
  tier: 'Bronze' | 'Prata' | 'Ouro'
  nextTier: 'Prata' | 'Ouro' | null
  pointsRemaining: number
  progressPercent: number
  streak: number
  totalVisits: number
  favoritePro?: string | null
  favoriteService?: string | null
  memberSince?: string
  timelineEvents: TimelineEvent[]
}

export interface LoyaltyExperienceViewProps {
  loyalty: LoyaltyData
  orgSlug: string
  orgName: string
  className?: string
}

export function LoyaltyExperienceView({
  loyalty,
  orgSlug,
  orgName,
  className,
}: LoyaltyExperienceViewProps) {
  return (
    <div className={cn('space-y-8 max-w-3xl mx-auto w-full fade-in pb-12', className)}>
      {/* 1. Header do Hub de Fidelidade */}
      <div className="space-y-3">
        <div>
          <Link
            href={`/${orgSlug}/customer?tab=profile`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--foreground-muted)] hover:text-foreground transition-colors group"
          >
            <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
            <span>Voltar para meu perfil</span>
          </Link>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h1 className="font-serif font-bold text-2xl sm:text-3xl text-foreground">
              Clube Kaizen • {orgName}
            </h1>
            <p className="text-xs text-[var(--foreground-muted)]">
              Sua jornada de evolução, consistência e recompensas exclusivas.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Hero do Clube Kaizen (Nível, Pontuação e Progresso) */}
      <KaizenClubHero
        tier={loyalty.tier}
        nextTier={loyalty.nextTier}
        points={loyalty.points}
        pointsRemaining={loyalty.pointsRemaining}
        progressPercent={loyalty.progressPercent}
      />

      {/* 3. Sequência Kaizen (Streak de Retorno) */}
      <KaizenStreak streak={loyalty.streak} />

      {/* 4. História do Relacionamento */}
      <RelationshipStory
        totalVisits={loyalty.totalVisits}
        favoriteService={loyalty.favoriteService}
        favoritePro={loyalty.favoritePro}
        memberSince={loyalty.memberSince}
      />

      {/* 5. Benefícios & Cupons */}
      <BenefitsCollection tier={loyalty.tier} orgSlug={orgSlug} />

      {/* 6. Linha do Tempo & Evolução */}
      <div className="pt-4 border-t border-[var(--border-subtle)]">
        <LoyaltyTimeline events={loyalty.timelineEvents} />
      </div>
    </div>
  )
}
