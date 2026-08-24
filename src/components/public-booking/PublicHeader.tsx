'use client'

import * as React from 'react'
import Link from 'next/link'
import { MapPin, Search, Bell, ChevronDown, User, Sparkles } from 'lucide-react'
import { KaizenLogo } from './KaizenLogo'

export interface PublicHeaderProps {
  orgSlug: string
  orgName: string
  city?: string
  state?: string
}

export function PublicHeader({
  orgSlug,
  orgName,
  city = 'Recife',
  state = 'PE',
}: PublicHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#141210] lg:bg-[#F7F4EE]/95 lg:backdrop-blur-md border-b border-[#241F1A] lg:border-[#EBE6DC] px-4 sm:px-8 py-3 transition-all">
      <div className="flex items-center justify-between gap-3 sm:gap-6 max-w-7xl mx-auto w-full">
        {/* Mobile: Logo Kaizen Oficial (Fundo escuro, logo nítida) */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <KaizenLogo orgSlug={orgSlug} orgName={orgName} variant="full" size="sm" />
        </div>

        {/* Desktop: Seletor de Cidade em Pill Creme */}
        <div className="hidden lg:flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E0D8CB] bg-[#EFEAE1] text-xs font-bold text-[#181614] shadow-2xs hover:border-[#8B4513] transition-colors cursor-pointer shrink-0">
          <MapPin className="h-3.5 w-3.5 text-[#8B4513]" />
          <span>{city}, {state}</span>
          <ChevronDown className="h-3 w-3 text-[#736B5E]" />
        </div>

        {/* Desktop: Barra de Busca Ampla */}
        <div className="relative flex-1 max-w-xl mx-auto hidden sm:block">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C8275]" />
          <input
            type="text"
            placeholder="Buscar serviços, unidades ou profissionais"
            className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-full border border-[#E0D8CB] bg-white placeholder:text-[#8C8275] focus:outline-none focus:ring-1 focus:ring-[#8B4513] focus:border-[#8B4513] shadow-2xs text-[#181614] transition-all"
          />
        </div>

        {/* Ações: Notificações + Avatar */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Mobile Localização Compacta em Pill Escura */}
          <div className="flex sm:hidden items-center gap-1 px-3 py-1.5 rounded-full border border-[#2D2620] bg-[#1E1914] text-[11px] font-bold text-[#E8DCC4] shadow-2xs">
            <MapPin className="h-3 w-3 text-[#D4AF37]" />
            <span>{city}</span>
            <ChevronDown className="h-2.5 w-2.5 text-[#A89F91]" />
          </div>

          {/* Notificações com Badge 3 */}
          <button
            type="button"
            aria-label="Notificações"
            className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#2D2620] lg:border-[#E0D8CB] bg-[#1E1914] lg:bg-white text-[#FAF7F2] lg:text-[#181614] hover:bg-[#2A231C] lg:hover:bg-[#F2ECE1] transition-colors shadow-2xs"
          >
            <Bell className="h-4 w-4 stroke-[2]" />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-[#141210] lg:ring-white">
              3
            </span>
          </button>

          {/* Avatar do Cliente */}
          <Link
            href={`/${orgSlug}/customer?tab=profile`}
            aria-label="Perfil do Cliente"
            className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-[#D4AF37]/60 bg-[#1E1914] text-[#D4AF37] font-serif font-black text-xs shadow-2xs hover:scale-105 transition-transform"
          >
            V
          </Link>
        </div>
      </div>
    </header>
  )
}
