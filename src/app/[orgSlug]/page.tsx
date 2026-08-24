import { resolvePublicOrg, listPublicBranches } from './actions'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Sparkles, Zap, Crown, Gift, ArrowRight } from 'lucide-react'
import { PublicHero } from '@/components/public-booking/PublicHero'
import { QuickCategoryPills } from '@/components/public-booking/QuickCategoryPills'
import { BrandHighlightsSection } from '@/components/public-booking/BrandHighlightsSection'
import { PublicBranchesSection } from '@/components/public-booking/PublicBranchesSection'
import { FeaturedProfessionalsSection } from '@/components/public-booking/FeaturedProfessionalsSection'

export default async function PublicOrganizationHomePage({
  params,
}: {
  params: Promise<{ orgSlug: string }>
}) {
  const { orgSlug } = await params

  let org
  try {
    org = await resolvePublicOrg(orgSlug)
  } catch (error) {
    notFound()
  }

  const branches = await listPublicBranches(org.id)

  return (
    <div className="flex flex-col fade-in select-none w-full bg-[#141210] lg:bg-[#F7F4EE]">
      {/* =========================================================================
          ZONA 1 — SUPERFÍCIE HERO ESCURA CONTÍNUA EM COURO / GRAFITE (#141210)
          No mobile, é o fundo real e contínuo da página desde o Header até o Hero
          ========================================================================= */}
      <div className="lg:hidden bg-[#141210] text-[#FAF7F2] px-5 pt-2 pb-12 relative overflow-hidden">
        {/* Faíscas sutis de iluminação */}
        <div className="absolute top-2 right-6 text-[#D4AF37]/40 pointer-events-none">
          <Zap className="h-4 w-4 fill-current rotate-12" />
        </div>

        {/* Hero Editorial integrado na atmosfera escura */}
        <PublicHero orgName={org.name} />
      </div>

      {/* Desktop Hero (Renderizado no Canvas Creme) */}
      <div className="hidden lg:block px-4 sm:px-8 pt-4">
        <PublicHero orgName={org.name} />
      </div>

      {/* =========================================================================
          ZONA 2 — ENCAIXE VISUAL ORGÂNICO DOS PILLS (INTERLOCKING)
          ========================================================================= */}
      <div className="relative z-30 px-4 sm:px-8 -mt-7 lg:mt-5 bg-transparent">
        <QuickCategoryPills />
      </div>

      {/* =========================================================================
          ZONA 3 — SUPERFÍCIE INFERIOR CLARA CONTÍNUA (#F7F4EE Linho/Creme)
          Com grande curvatura orgânica rounded-t-[36px] e sombra profunda
          ========================================================================= */}
      <div className="bg-[#F7F4EE] rounded-t-[36px] lg:rounded-none -mt-6 lg:mt-0 px-4 sm:px-8 pt-9 sm:pt-6 pb-12 space-y-6 flex-1 min-h-screen relative z-10 shadow-[0_-12px_32px_rgba(0,0,0,0.45)] lg:shadow-none">
        {/* Card Clube Kaizen no Mobile (Topo da área clara com acabamento refinado) */}
        <div className="lg:hidden">
          <Link
            href={`/${orgSlug}/customer?tab=loyalty`}
            className="block p-4.5 rounded-[20px] bg-gradient-to-br from-[#1B1815] via-[#141210] to-[#0E0D0C] text-[#FAF7F2] border border-[#2D2620] shadow-lg active:scale-98 transition-transform"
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
              <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#8B4513] via-[#B8682C] to-[#D4AF37] text-[#141210] flex items-center justify-center shadow-lg shrink-0 ring-2 ring-[#2D2620]">
                <Gift className="h-5 w-5 stroke-[2.2]" />
              </div>
            </div>

            {/* Barra de Progresso de Pontos */}
            <div className="space-y-1.5 pt-2.5">
              <div className="w-full h-1.5 bg-[#25201A] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#8B4513] via-[#B8682C] to-[#D4AF37] rounded-full"
                  style={{ width: '47%' }}
                />
              </div>
              <div className="flex justify-end text-[10px] font-mono font-bold text-[#A89F91]">
                <span>2.350 / 5.000 pts</span>
              </div>
            </div>
          </Link>
        </div>

        {/* Destaques (15% OFF Ticket + Sequência Kaizen) */}
        <BrandHighlightsSection orgSlug={orgSlug} points={2350} streakDays={3} />

        {/* Unidades Perto de Você (Com thumbnails, rating, distância e horário direto) */}
        <PublicBranchesSection orgSlug={orgSlug} branches={branches} />

        {/* Profissionais em Destaque */}
        <FeaturedProfessionalsSection orgSlug={orgSlug} />
      </div>
    </div>
  )
}
