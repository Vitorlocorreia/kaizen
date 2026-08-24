'use client'

import * as React from 'react'
import { PublicSidebar } from './PublicSidebar'
import { CustomerBottomNav } from './CustomerBottomNav'
import { cn } from '@/lib/utils'

export interface PublicCanvasLayoutProps {
  orgSlug: string
  orgName: string
  customerName?: string
  children: React.ReactNode
  className?: string
}

export function PublicCanvasLayout({
  orgSlug,
  orgName,
  customerName = 'Cliente Kaizen',
  children,
  className,
}: PublicCanvasLayoutProps) {
  return (
    <div className="min-h-screen bg-[#0C0B0A] text-[#181614] flex justify-center selection:bg-[#8B4513] selection:text-white">
      <div className="w-full max-w-[1600px] flex min-h-screen">
        {/* 1. Sidebar Fixa à Esquerda (Desktop ≥ 1024px) */}
        <PublicSidebar orgSlug={orgSlug} orgName={orgName} customerName={customerName} />

        {/* 2. Canvas Central em Linho/Creme (Fiel à Referência Oficial) */}
        <main
          className={cn(
            'flex-1 min-w-0 bg-[#F7F4EE] lg:my-3 lg:mr-3 lg:rounded-[28px] border border-[#EBE6DC] shadow-2xl overflow-y-auto flex flex-col',
            className
          )}
        >
          {children}
        </main>
      </div>

      {/* 3. Bottom Navigation (Mobile ≤ 1023px) */}
      <CustomerBottomNav orgSlug={orgSlug} />
    </div>
  )
}
