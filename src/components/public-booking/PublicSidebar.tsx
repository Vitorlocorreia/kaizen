'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import {
  Home,
  Search,
  Calendar,
  Heart,
  Crown,
  HelpCircle,
  Sparkles,
  User,
  Scissors,
} from 'lucide-react'
import { KaizenLogo } from './KaizenLogo'
import { cn } from '@/lib/utils'

export interface PublicSidebarProps {
  orgSlug: string
  orgName?: string
  customerName?: string
  points?: number
  tier?: string
  className?: string
}

export function PublicSidebar({
  orgSlug,
  orgName = 'KAIZEN',
  customerName = 'Cliente Kaizen',
  points = 2350,
  tier = 'Bronze',
  className,
}: PublicSidebarProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentTab = searchParams.get('tab')

  const isHome = pathname === `/${orgSlug}`
  const isCustomerArea = pathname.includes('/customer')

  const navItems = [
    {
      id: 'home',
      label: 'Início',
      href: `/${orgSlug}`,
      icon: Home,
      isActive: isHome,
    },
    {
      id: 'search',
      label: 'Buscar',
      href: `/${orgSlug}/customer?tab=search`,
      icon: Search,
      isActive: isCustomerArea && currentTab === 'search',
    },
    {
      id: 'bookings',
      label: 'Agendamentos',
      href: `/${orgSlug}/customer?tab=bookings`,
      icon: Calendar,
      isActive: isCustomerArea && (!currentTab || currentTab === 'bookings'),
    },
    {
      id: 'favorites',
      label: 'Favoritos',
      href: `/${orgSlug}/customer?tab=favorites`,
      icon: Heart,
      isActive: isCustomerArea && currentTab === 'favorites',
    },
    {
      id: 'loyalty',
      label: 'Clube Kaizen',
      href: `/${orgSlug}/customer?tab=loyalty`,
      icon: Crown,
      badge: 'NOVO',
      isActive: isCustomerArea && currentTab === 'loyalty',
    },
    {
      id: 'profile',
      label: 'Perfil',
      href: `/${orgSlug}/customer?tab=profile`,
      icon: User,
      isActive: isCustomerArea && currentTab === 'profile',
    },
  ]

  return (
    <aside
      className={cn(
        'hidden lg:flex flex-col justify-between w-64 xl:w-72 bg-[#141312] text-[#FAF7F2] p-6 border-r border-[#262320] shrink-0 min-h-screen sticky top-0 h-screen select-none',
        className
      )}
    >
      {/* 1. Header com Logo Oficial Kaizen */}
      <div className="space-y-8">
        <div className="pt-2">
          <KaizenLogo orgSlug={orgSlug} orgName={orgName} variant="full" size="md" />
        </div>

        {/* 2. Menu de Navegação */}
        <nav className="space-y-1.5" aria-label="Menu Principal">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  'flex items-center justify-between px-4 py-3 rounded-[var(--radius-md)] text-xs font-bold transition-all group',
                  item.isActive
                    ? 'bg-gradient-to-r from-[#8B4513] to-[#70380E] text-white shadow-md'
                    : 'text-[#A89F91] hover:text-white hover:bg-[#1E1C1A]'
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      'h-4 w-4 transition-colors',
                      item.isActive ? 'text-white' : 'text-[#A89F91] group-hover:text-white'
                    )}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#D4AF37] text-[#141312] shadow-2xs">
                    {item.badge}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>
      </div>

      {/* 3. Rodapé do Usuário / Card do Clube Kaizen (Fiel à Referência) */}
      <div className="pt-4 border-t border-[#262320] space-y-3">
        <Link
          href={`/${orgSlug}/customer?tab=profile`}
          className="flex items-center gap-3 p-3 rounded-[var(--radius-md)] bg-[#1C1A17] border border-[#2D2A26] hover:border-[#8B4513]/60 transition-all group"
        >
          <div className="w-10 h-10 rounded-full bg-[#141312] border border-[#3A3530] text-[#D4AF37] flex items-center justify-center font-serif font-black text-sm shrink-0">
            {customerName.charAt(0).toUpperCase()}
          </div>

          <div className="space-y-0.5 min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-bold text-white truncate block">
                {customerName.split(' ')[0]}
              </span>
              <span className="px-1.5 py-0.2 text-[9px] font-bold uppercase rounded bg-[#8B4513]/30 text-[#D2A679] border border-[#8B4513]/40">
                {tier}
              </span>
            </div>

            <div className="flex items-center justify-between text-[10px] text-[#A89F91]">
              <span className="text-[#D4AF37] font-bold">{points} pts</span>
              <span>+150 para Prata</span>
            </div>

            <div className="w-full h-1 bg-[#262320] rounded-full overflow-hidden mt-1">
              <div className="h-full bg-gradient-to-r from-[#8B4513] to-[#D4AF37] w-3/4 rounded-full" />
            </div>
          </div>
        </Link>
      </div>
    </aside>
  )
}
