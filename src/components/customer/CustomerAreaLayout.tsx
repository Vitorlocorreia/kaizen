'use client'

import * as React from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Calendar, User, Crown, Search, Heart, ArrowLeft, Scissors, Sparkles } from 'lucide-react'
import { MyBookingsView } from './MyBookingsView'
import { CustomerProfileView } from './CustomerProfileView'
import { LoyaltyExperienceView, LoyaltyData } from './loyalty/LoyaltyExperienceView'
import { SearchDiscoveryView, PublicServiceItem } from './SearchDiscoveryView'
import { CustomerFavoritesView } from './CustomerFavoritesView'
import { AppointmentItem } from './NextAppointmentHero'
import { cn } from '@/lib/utils'

export interface CustomerAreaLayoutProps {
  orgSlug: string
  orgName: string
  customerName: string
  customerPhone: string
  upcoming: AppointmentItem[]
  history: AppointmentItem[]
  loyalty: LoyaltyData
  services?: PublicServiceItem[]
}

export function CustomerAreaLayout({
  orgSlug,
  orgName,
  customerName,
  customerPhone,
  upcoming = [],
  history = [],
  loyalty,
  services = [],
}: CustomerAreaLayoutProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentTab =
    (searchParams.get('tab') as 'bookings' | 'profile' | 'loyalty' | 'search' | 'favorites') ||
    'bookings'

  const handleTabChange = (tab: 'bookings' | 'profile' | 'loyalty' | 'search' | 'favorites') => {
    router.push(`/${orgSlug}/customer?tab=${tab}`, { scroll: false })
  }

  return (
    <div className="flex flex-col gap-6 fade-in max-w-5xl mx-auto w-full px-4 sm:px-8 pt-4 pb-28 sm:pb-16 select-none">
      {/* 1. Header Superior de Boas-Vindas Editorial */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 sm:p-6 rounded-[22px] border border-[#E0D8CB] bg-[#FAF7F2] shadow-xs relative overflow-hidden">
        <div className="space-y-1 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EFEAE1] border border-[#DCD3C4] text-[10px] font-bold uppercase tracking-wider text-[#8B4513]">
            <Sparkles className="h-3 w-3 text-[#D4AF37]" />
            <span>Área Exclusiva do Cliente • {orgName}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#181614] tracking-tight">
            Olá, {customerName.split(' ')[0]}
          </h1>
        </div>

        {/* Abas Superiores de Navegação (Pills Táteis em Linho e Couro) */}
        <div className="flex items-center gap-1.5 p-1 rounded-full bg-[#EFEAE1] border border-[#DCD3C4] shrink-0 self-start sm:self-auto overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => handleTabChange('bookings')}
            className={cn(
              'flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full text-xs font-bold transition-all whitespace-nowrap active:scale-95',
              currentTab === 'bookings'
                ? 'bg-[#8B4513] text-white shadow-xs'
                : 'text-[#736B5E] hover:text-[#181614] hover:bg-white/60'
            )}
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>Agendamentos</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('search')}
            className={cn(
              'flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full text-xs font-bold transition-all whitespace-nowrap active:scale-95',
              currentTab === 'search'
                ? 'bg-[#8B4513] text-white shadow-xs'
                : 'text-[#736B5E] hover:text-[#181614] hover:bg-white/60'
            )}
          >
            <Search className="h-3.5 w-3.5" />
            <span>Buscar</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('loyalty')}
            className={cn(
              'flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full text-xs font-bold transition-all whitespace-nowrap active:scale-95',
              currentTab === 'loyalty'
                ? 'bg-[#8B4513] text-white shadow-xs'
                : 'text-[#736B5E] hover:text-[#181614] hover:bg-white/60'
            )}
          >
            <Crown className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span>Clube Kaizen</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('favorites')}
            className={cn(
              'flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full text-xs font-bold transition-all whitespace-nowrap active:scale-95',
              currentTab === 'favorites'
                ? 'bg-[#8B4513] text-white shadow-xs'
                : 'text-[#736B5E] hover:text-[#181614] hover:bg-white/60'
            )}
          >
            <Heart className="h-3.5 w-3.5 text-rose-500" />
            <span>Favoritos</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('profile')}
            className={cn(
              'flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full text-xs font-bold transition-all whitespace-nowrap active:scale-95',
              currentTab === 'profile'
                ? 'bg-[#8B4513] text-white shadow-xs'
                : 'text-[#736B5E] hover:text-[#181614] hover:bg-white/60'
            )}
          >
            <User className="h-3.5 w-3.5" />
            <span>Perfil</span>
          </button>
        </div>
      </div>

      {/* 2. Conteúdo da Aba Ativa */}
      <div className="min-w-0 w-full">
        {currentTab === 'bookings' ? (
          <MyBookingsView upcoming={upcoming} history={history} orgSlug={orgSlug} />
        ) : currentTab === 'search' ? (
          <SearchDiscoveryView services={services} orgSlug={orgSlug} />
        ) : currentTab === 'loyalty' ? (
          <LoyaltyExperienceView loyalty={loyalty} orgSlug={orgSlug} orgName={orgName} />
        ) : currentTab === 'favorites' ? (
          <CustomerFavoritesView
            favoriteService={loyalty.favoriteService}
            favoritePro={loyalty.favoritePro}
            totalVisits={loyalty.totalVisits}
            orgSlug={orgSlug}
          />
        ) : (
          <CustomerProfileView
            customerName={customerName}
            customerPhone={customerPhone}
            orgSlug={orgSlug}
            orgName={orgName}
            totalBookingsCount={upcoming.length + history.length}
            onTabChange={handleTabChange}
          />
        )}
      </div>
    </div>
  )
}
