'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  User,
  Phone,
  Calendar,
  Sparkles,
  Scissors,
  LogOut,
  ChevronRight,
} from 'lucide-react'
import { logoutCustomerSession } from '@/app/[orgSlug]/customer/actions'
import { cn } from '@/lib/utils'

export interface CustomerProfileViewProps {
  customerName: string
  customerPhone: string
  orgSlug: string
  orgName: string
  totalBookingsCount?: number
  onTabChange?: (tab: 'bookings' | 'profile' | 'loyalty') => void
  className?: string
}

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length < 10) return phone
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

export function CustomerProfileView({
  customerName,
  customerPhone,
  orgSlug,
  orgName,
  totalBookingsCount = 0,
  onTabChange,
  className,
}: CustomerProfileViewProps) {
  const [loggingOut, setLoggingOut] = React.useState(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await logoutCustomerSession()
      window.location.reload()
    } catch {
      setLoggingOut(false)
    }
  }

  const initial = (customerName || 'C').charAt(0).toUpperCase()

  return (
    <div className={cn('space-y-6 max-w-xl mx-auto w-full fade-in', className)}>
      {/* Card Principal de Identidade */}
      <div className="p-6 sm:p-7 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] shadow-xs space-y-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-[#181614] text-[#E8DCC4] border-2 border-[var(--primary)]/50 flex items-center justify-center font-serif font-black text-2xl shadow-xs shrink-0">
            {initial}
          </div>

          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-serif font-bold text-xl sm:text-2xl text-foreground truncate">
                {customerName}
              </h2>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[var(--foreground-muted)]">
              <Phone className="h-3.5 w-3.5 text-[var(--primary)] shrink-0" />
              <span>{maskPhone(customerPhone)}</span>
            </div>

            <div className="pt-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[var(--primary-soft)] text-[var(--primary)]">
                <Sparkles className="h-3 w-3" />
                <span>Cliente {orgName}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Atalhos Rápidos */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)] px-1">
          Gerenciamento & Acesso Rápido
        </h3>

        <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] divide-y divide-[var(--border-subtle)] shadow-xs overflow-hidden text-xs">
          <button
            type="button"
            onClick={() => onTabChange?.('loyalty')}
            className="w-full p-4 flex items-center justify-between hover:bg-[var(--surface-subtle)] transition-colors text-left group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#181614] text-[#D4AF37] flex items-center justify-center shrink-0">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <span className="font-bold text-foreground block">Clube Kaizen</span>
                <span className="text-[11px] text-[var(--foreground-muted)]">
                  Pontos, níveis, benefícios e sequência de visitas
                </span>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[var(--foreground-subtle)] group-hover:translate-x-0.5 transition-transform" />
          </button>

          <button
            type="button"
            onClick={() => onTabChange?.('bookings')}
            className="w-full p-4 flex items-center justify-between hover:bg-[var(--surface-subtle)] transition-colors text-left group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
                <Calendar className="h-4 w-4" />
              </div>
              <div>
                <span className="font-bold text-foreground block">Meus Agendamentos</span>
                <span className="text-[11px] text-[var(--foreground-muted)]">
                  Consulte suas próximas visitas e histórico
                </span>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[var(--foreground-subtle)] group-hover:translate-x-0.5 transition-transform" />
          </button>

          <Link
            href={`/${orgSlug}`}
            className="w-full p-4 flex items-center justify-between hover:bg-[var(--surface-subtle)] transition-colors text-left group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[var(--surface-subtle)] text-[var(--foreground-subtle)] flex items-center justify-center shrink-0">
                <Scissors className="h-4 w-4 text-[var(--primary)]" />
              </div>
              <div>
                <span className="font-bold text-foreground block">Novo Agendamento</span>
                <span className="text-[11px] text-[var(--foreground-muted)]">
                  Reserve outro horário na barbearia
                </span>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[var(--foreground-subtle)] group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Botão de Logout */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full min-h-[44px] py-3 px-4 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] hover:bg-red-500/5 hover:text-red-600 hover:border-red-500/20 text-xs font-bold text-[var(--foreground-muted)] transition-all flex items-center justify-center gap-2 active:scale-98 shadow-2xs"
        >
          <LogOut className="h-4 w-4" />
          <span>{loggingOut ? 'Encerrando sessão...' : 'Sair da minha conta neste aparelho'}</span>
        </button>
      </div>
    </div>
  )
}
