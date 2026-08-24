import { resolvePublicOrg } from './actions'
import { notFound } from 'next/navigation'
import { PublicHeader } from '@/components/public-booking/PublicHeader'
import { PublicSidebar } from '@/components/public-booking/PublicSidebar'
import { CustomerBottomNav } from '@/components/public-booking/CustomerBottomNav'

export default async function PublicBookingLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ orgSlug: string }>
}) {
  const { orgSlug } = await params
  let org
  try {
    org = await resolvePublicOrg(orgSlug)
  } catch (error) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-[#0E0D0C] font-sans text-[#181614] flex justify-center selection:bg-[#8B4513] selection:text-white">
      <div className="w-full max-w-[1600px] flex min-h-screen">
        {/* 1. Sidebar Institucional Fixa à Esquerda (Desktop ≥ 1024px) */}
        <PublicSidebar orgSlug={orgSlug} orgName={org.name} />

        {/* 2. Canvas Central: No Desktop é Creme Emoldurado; No Mobile o fundo superior é escuro */}
        <div className="flex-1 min-w-0 bg-[#161310] lg:bg-[#F7F4EE] lg:my-3 lg:mr-3 lg:rounded-[28px] border-0 lg:border lg:border-[#EBE6DC] shadow-2xl overflow-y-auto flex flex-col min-h-screen lg:min-h-0">
          {/* Header de Descoberta */}
          <PublicHeader
            orgSlug={orgSlug}
            orgName={org.name}
            city="Recife"
            state="PE"
          />

          {/* Conteúdo Principal sem padding top forçado para transição contínua */}
          <main className="flex-1 w-full pb-28 sm:pb-12">
            {children}
          </main>
        </div>
      </div>

      {/* 3. Bottom Navigation Mobile */}
      <CustomerBottomNav orgSlug={orgSlug} />
    </div>
  )
}
