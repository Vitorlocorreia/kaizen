'use client'

import * as React from 'react'
import Link from 'next/link'
import { ArrowLeft, Phone, Calendar, MessageCircle, Clock, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { StatusBadge, UIStatus } from '@/components/ui/status-badge'
import { ReactivationButton } from '@/components/customers/ReactivationButton'
import { format, differenceInDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export interface CustomerProfileHeaderProps {
  customer: {
    id: string
    name: string
    phone?: string | null
    total_visits: number
    total_revenue: number
    last_visit_date?: string | null
    last_reactivation_at?: string | null
    created_at: string
  }
}

export function CustomerProfileHeader({ customer }: CustomerProfileHeaderProps) {
  const initials = customer.name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  // Cooldown de reativação
  const lastReactivation = customer.last_reactivation_at ? new Date(customer.last_reactivation_at) : null
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  const isOnCooldown = lastReactivation !== null && lastReactivation > sevenDaysAgo

  // Segmento
  const isVip = customer.total_visits >= 10
  let status: UIStatus = 'new'
  let statusLabel = 'Novo'

  if (customer.total_visits > 0 && customer.last_visit_date) {
    const days = differenceInDays(new Date(), new Date(customer.last_visit_date))
    if (days <= 30) {
      status = 'active'
      statusLabel = 'Ativo'
    } else if (days <= 60) {
      status = 'at_risk'
      statusLabel = 'Em Risco'
    } else {
      status = 'inactive'
      statusLabel = 'Inativo'
    }
  }

  const isAtRiskOrInactive = statusLabel === 'Em Risco' || statusLabel === 'Inativo'
  const cleanPhone = customer.phone?.replace(/\D/g, '')

  return (
    <div className="flex flex-col gap-4">
      {/* Botão Voltar */}
      <div>
        <Link
          href="/customers"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--foreground-muted)] hover:text-foreground transition-colors group"
        >
          <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span>Voltar para clientes</span>
        </Link>
      </div>

      {/* Cartão de Identidade Editorial */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs">
        <div className="flex items-center gap-4">
          {/* Avatar Grande */}
          <div className="flex items-center justify-center w-14 h-14 rounded-full bg-[var(--surface-subtle)] border-2 border-[var(--border)] text-base font-bold text-foreground shrink-0 shadow-2xs">
            {initials}
          </div>

          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl truncate">
                {customer.name}
              </h1>

              <StatusBadge
                status={status}
                customLabel={statusLabel}
                showIcon={false}
                className="text-[10px] px-2 py-0.5 h-5 font-semibold"
              />

              {isVip && (
                <span className="px-2 py-0.5 rounded-[var(--radius-xs)] bg-[var(--primary-soft)] text-[var(--primary)] text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  <span>VIP</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-[var(--foreground-muted)] flex-wrap">
              {customer.phone ? (
                <a
                  href={`https://wa.me/55${cleanPhone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--foreground-muted)] hover:text-[var(--primary)] transition-colors"
                >
                  <Phone className="h-3 w-3" />
                  <span>{customer.phone}</span>
                </a>
              ) : (
                <span className="inline-flex items-center gap-1 text-[var(--foreground-subtle)]">
                  <Phone className="h-3 w-3" />
                  <span>Sem telefone cadastrado</span>
                </span>
              )}

              <span>•</span>

              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                <span>Cliente desde {format(new Date(customer.created_at), "MMM 'de' yyyy", { locale: ptBR })}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Ações do Topo */}
        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
          {isAtRiskOrInactive && (
            <ReactivationButton
              customerId={customer.id}
              customerName={customer.name}
              customerPhone={customer.phone || ''}
              isOnCooldown={isOnCooldown}
            />
          )}

          {customer.phone && (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs h-9"
            >
              <a
                href={`https://wa.me/55${cleanPhone}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                <span>WhatsApp</span>
              </a>
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
