'use client'

import * as React from 'react'
import { Menu, X } from 'lucide-react'
import { Sidebar } from '@/components/layout/sidebar'
import { useTenant } from '@/lib/tenant'

export function MobileHeader() {
  const [isOpen, setIsOpen] = React.useState(false)
  const { activeOrganization, activeBranch } = useTenant()

  return (
    <div className="lg:hidden flex h-14 items-center justify-between border-b border-border bg-[var(--dark-surface)] px-4 text-[var(--dark-foreground)] sticky top-0 z-40">
      {/* Brand & Context */}
      <div className="flex items-center gap-2.5 overflow-hidden">
        <div className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--accent-brand)] text-white font-bold text-xs shrink-0">
          K
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-xs font-semibold tracking-tight text-[var(--dark-foreground)] truncate">
            {activeOrganization?.name || 'Kaizen'}
          </span>
          <span className="text-[10px] text-[var(--dark-muted)] truncate">
            {activeBranch?.name || 'Todas as Unidades'}
          </span>
        </div>
      </div>

      {/* Hamburger Toggle */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] text-[var(--dark-foreground)] hover:bg-[var(--dark-surface-elevated)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
        aria-label={isOpen ? "Fechar menu" : "Abrir menu"}
        aria-expanded={isOpen}
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div className="fixed inset-0 top-14 z-50 flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 top-14 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in-50"
            onClick={() => setIsOpen(false)}
          />
          {/* Drawer Sidebar */}
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl animate-in slide-in-from-left duration-200">
            <Sidebar onNavigate={() => setIsOpen(false)} className="h-[calc(100vh-3.5rem)]" />
          </div>
        </div>
      )}
    </div>
  )
}
