'use client'

import * as React from 'react'
import Link from 'next/link'
import { User, Phone, Calendar, Clock, DollarSign, ArrowRight, ChevronRight, SearchX, Users } from 'lucide-react'
import { StatusBadge, UIStatus } from '@/components/ui/status-badge'
import { format, isToday, isYesterday, differenceInDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'

export interface CustomerItem {
  id: string
  name: string
  phone?: string | null
  total_visits: number
  total_revenue: number
  last_visit_date?: string | null
  last_reactivation_at?: string | null
  created_at: string
}

export interface CustomerListProps {
  customers: CustomerItem[]
  isLoading?: boolean
  query?: string
  segment?: string
  className?: string
}

function formatRelativeVisitDate(dateStr?: string | null): string {
  if (!dateStr) return 'Sem visitas'
  try {
    const d = new Date(dateStr)
    if (isToday(d)) return 'Hoje'
    if (isYesterday(d)) return 'Ontem'
    const days = differenceInDays(new Date(), d)
    if (days < 30) return `Há ${days} ${days === 1 ? 'dia' : 'dias'}`
    return format(d, "dd 'de' MMM, yyyy", { locale: ptBR })
  } catch {
    return 'Sem visitas'
  }
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

function getCustomerRelationship(customer: CustomerItem): { label: string; status: UIStatus; isVip: boolean } {
  const isVip = customer.total_visits >= 10
  if (customer.total_visits === 0 || !customer.last_visit_date) {
    return { label: 'Novo', status: 'scheduled', isVip }
  }

  const days = differenceInDays(new Date(), new Date(customer.last_visit_date))
  if (days <= 30) {
    return { label: 'Ativo', status: 'completed', isVip }
  }
  if (days <= 60) {
    return { label: 'Em Risco', status: 'in_service', isVip }
  }
  return { label: 'Inativo', status: 'cancelled', isVip }
}

export function CustomerList({
  customers,
  isLoading = false,
  query,
  segment,
  className,
}: CustomerListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="p-4 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] animate-pulse flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[var(--border)]" />
              <div className="space-y-2">
                <div className="h-4 w-32 bg-[var(--border)] rounded-[var(--radius-xs)]" />
                <div className="h-3 w-24 bg-[var(--border)]/60 rounded-[var(--radius-xs)]" />
              </div>
            </div>
            <div className="h-6 w-20 bg-[var(--border)] rounded-[var(--radius-xs)]" />
          </div>
        ))}
      </div>
    )
  }

  if (customers.length === 0) {
    if (query) {
      return (
        <div className="flex flex-col items-center justify-center py-14 px-4 text-center rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/30">
          <SearchX className="h-10 w-10 text-[var(--foreground-subtle)] mb-2 stroke-[1.5]" />
          <h4 className="text-sm font-semibold text-foreground">
            Nenhum cliente encontrado
          </h4>
          <p className="text-xs text-[var(--foreground-muted)] max-w-sm mt-1">
            Não encontramos resultados para a busca &ldquo;{query}&rdquo;. Tente buscar por outro nome ou telefone.
          </p>
        </div>
      )
    }

    if (segment) {
      const segmentMessages: Record<string, { title: string; desc: string }> = {
        active: {
          title: 'Nenhum cliente ativo no período',
          desc: 'Não foram encontrados clientes com visitas concluídas nos últimos 30 dias.',
        },
        at_risk: {
          title: 'Nenhum cliente em risco',
          desc: 'Excelente! Todos os seus clientes recorrentes visitaram a unidade recentemente.',
        },
        vip: {
          title: 'Nenhum cliente VIP ainda',
          desc: 'Clientes com 10 ou mais visitas concluídas aparecerão destacados neste segmento.',
        },
        new: {
          title: 'Nenhum cliente novo sem atendimentos',
          desc: 'Todos os clientes cadastrados já possuem pelo menos um agendamento realizado.',
        },
        inactive: {
          title: 'Nenhum cliente inativo',
          desc: 'Não há clientes com mais de 60 dias sem visitar a sua unidade.',
        },
      }

      const msg = segmentMessages[segment] || {
        title: 'Nenhum cliente neste segmento',
        desc: 'Não há clientes categorizados no filtro selecionado no momento.',
      }

      return (
        <div className="flex flex-col items-center justify-center py-14 px-4 text-center rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/30">
          <Users className="h-10 w-10 text-[var(--foreground-subtle)] mb-2 stroke-[1.5]" />
          <h4 className="text-sm font-semibold text-foreground">
            {msg.title}
          </h4>
          <p className="text-xs text-[var(--foreground-muted)] max-w-sm mt-1">
            {msg.desc}
          </p>
        </div>
      )
    }

    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/30">
        <Users className="h-12 w-12 text-[var(--foreground-subtle)] mb-3 stroke-[1.5]" />
        <h3 className="text-sm font-semibold text-foreground">
          Sua base de clientes começa aqui
        </h3>
        <p className="text-xs text-[var(--foreground-muted)] max-w-sm mt-1">
          Cadastre seu primeiro cliente para acompanhar o histórico de visitas, faturamento e oportunidades de retorno.
        </p>
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col gap-2.5', className)}>
      {/* ───────────────────────────────────────────────────────────── */}
      {/* VISÃO DESKTOP: Linhas Editoriais Fluídas (hidden no mobile) */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="hidden sm:flex flex-col rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs divide-y divide-[var(--border-subtle)]/70 overflow-hidden">
        {/* Cabeçalho da Lista */}
        <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-[var(--surface-subtle)]/50 text-[11px] font-semibold text-[var(--foreground-muted)] uppercase tracking-wider">
          <div className="col-span-4">Cliente</div>
          <div className="col-span-2">Relacionamento</div>
          <div className="col-span-2 text-center">Visitas</div>
          <div className="col-span-2">Última Visita</div>
          <div className="col-span-2 text-right">LTV Acumulado</div>
        </div>

        {/* Linhas de Clientes */}
        {customers.map((customer) => {
          const { label, status, isVip } = getCustomerRelationship(customer)
          const initials = customer.name
            .split(' ')
            .map((n) => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase()

          return (
            <Link
              key={customer.id}
              href={`/customers/${customer.id}`}
              className="grid grid-cols-12 gap-4 px-4 py-3.5 items-center hover:bg-[var(--surface-subtle)]/40 transition-colors group"
            >
              {/* Coluna 1: Avatar + Nome + Telefone */}
              <div className="col-span-4 flex items-center gap-3 min-w-0">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] text-[11px] font-bold text-foreground shrink-0 group-hover:border-[var(--primary)]/40 transition-colors">
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-xs text-foreground group-hover:text-[var(--primary)] transition-colors truncate">
                      {customer.name}
                    </span>
                    {isVip && (
                      <span className="px-1.5 py-0.2 rounded-[2px] bg-[var(--primary-soft)] text-[var(--primary)] text-[9px] font-bold uppercase tracking-wider">
                        VIP
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-[var(--foreground-muted)] block truncate">
                    {customer.phone || 'Sem telefone'}
                  </span>
                </div>
              </div>

              {/* Coluna 2: Relacionamento */}
              <div className="col-span-2 flex items-center">
                <StatusBadge
                  status={status}
                  label={label}
                  showIcon={false}
                  className="text-[10px] px-2 py-0.5 h-5 font-medium"
                />
              </div>

              {/* Coluna 3: Visitas */}
              <div className="col-span-2 text-center text-xs font-semibold text-foreground">
                {customer.total_visits} {customer.total_visits === 1 ? 'visita' : 'visitas'}
              </div>

              {/* Coluna 4: Última Visita */}
              <div className="col-span-2 text-xs text-[var(--foreground-muted)]">
                {formatRelativeVisitDate(customer.last_visit_date)}
              </div>

              {/* Coluna 5: LTV Acumulado + Ação */}
              <div className="col-span-2 flex items-center justify-end gap-2 text-right">
                <span className="text-xs font-bold text-foreground">
                  {formatCurrency(customer.total_revenue)}
                </span>
                <ChevronRight className="h-4 w-4 text-[var(--foreground-subtle)] group-hover:text-[var(--primary)] transition-colors" />
              </div>
            </Link>
          )
        })}
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* VISÃO MOBILE: Cards Dedicados Fluidos (sm:hidden) */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="flex sm:hidden flex-col gap-2.5">
        {customers.map((customer) => {
          const { label, status, isVip } = getCustomerRelationship(customer)
          const initials = customer.name
            .split(' ')
            .map((n) => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase()

          return (
            <Link
              key={customer.id}
              href={`/customers/${customer.id}`}
              className="flex flex-col gap-2.5 p-3.5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs hover:border-[var(--primary)]/40 transition-colors active:bg-[var(--surface-subtle)]/50"
            >
              {/* Topo do Card: Avatar + Nome + Tag de Relacionamento */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] text-[11px] font-bold text-foreground shrink-0">
                    {initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-xs text-foreground truncate">
                        {customer.name}
                      </span>
                      {isVip && (
                        <span className="px-1.5 py-0.2 rounded-[2px] bg-[var(--primary-soft)] text-[var(--primary)] text-[9px] font-bold uppercase tracking-wider">
                          VIP
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-[var(--foreground-muted)] block truncate">
                      {customer.phone || 'Sem telefone'}
                    </span>
                  </div>
                </div>

                <StatusBadge
                  status={status}
                  label={label}
                  showIcon={false}
                  className="text-[10px] px-2 py-0.5 h-5 font-medium shrink-0"
                />
              </div>

              {/* Base do Card: Métricas e Última Visita */}
              <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]/70 text-[11px] text-[var(--foreground-muted)]">
                <div className="flex items-center gap-2">
                  <span>{customer.total_visits} {customer.total_visits === 1 ? 'visita' : 'visitas'}</span>
                  <span>•</span>
                  <span>{formatRelativeVisitDate(customer.last_visit_date)}</span>
                </div>
                <div className="flex items-center gap-1 font-bold text-foreground">
                  <span>{formatCurrency(customer.total_revenue)}</span>
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--foreground-subtle)]" />
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
