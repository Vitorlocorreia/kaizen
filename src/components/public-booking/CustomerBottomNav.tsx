'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { Home, Search, Calendar, Heart, User } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface CustomerBottomNavProps {
  orgSlug: string
  className?: string
}

export function CustomerBottomNav({ orgSlug, className }: CustomerBottomNavProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentTab = searchParams.get('tab')

  // Ocultar a barra global durante o fluxo ativo de reserva (horários e checkout) para dar prioridade ao CTA de conversão
  if (pathname.includes('/checkout') || pathname.includes('/professionals/')) {
    return null
  }

  const isCustomerArea = pathname === `/${orgSlug}/customer`

  const tabs = [
    {
      id: 'home',
      label: 'Início',
      href: `/${orgSlug}`,
      icon: Home,
      isActive: pathname === `/${orgSlug}`,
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
      label: 'Reservas',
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
      id: 'profile',
      label: 'Perfil',
      href: `/${orgSlug}/customer?tab=profile`,
      icon: User,
      isActive: isCustomerArea && (currentTab === 'profile' || currentTab === 'loyalty'),
    },
  ]

  return (
    <nav
      aria-label="Navegação do Cliente"
      className={cn(
        'sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-[var(--surface)]/95 backdrop-blur-lg border-t border-[var(--border-subtle)]/90 px-3 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.04)]',
        className
      )}
    >
      <div className="flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon
          return (
            <Link
              key={tab.id}
              href={tab.href}
              className={cn(
                'flex flex-col items-center justify-center min-w-[54px] min-h-[44px] py-1 px-2 rounded-xl transition-all active:scale-95 group',
                tab.isActive
                  ? 'text-[var(--primary)] font-bold'
                  : 'text-[var(--foreground-muted)] hover:text-foreground font-medium'
              )}
            >
              <div
                className={cn(
                  'flex items-center justify-center w-7 h-7 rounded-full transition-transform',
                  tab.isActive && 'bg-[var(--primary-soft)] scale-105'
                )}
              >
                <Icon
                  className={cn(
                    'h-4 w-4 transition-colors',
                    tab.isActive ? 'text-[var(--primary)] stroke-[2.5]' : 'stroke-[1.75]'
                  )}
                />
              </div>
              <span className="text-[10px] tracking-tight mt-0.5 leading-none">
                {tab.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
