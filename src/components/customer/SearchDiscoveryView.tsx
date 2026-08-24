'use client'

import * as React from 'react'
import Link from 'next/link'
import { Search, Scissors, Clock, ArrowRight, Sparkles, Filter } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface PublicServiceItem {
  id: string
  name: string
  description?: string | null
  duration_minutes: number
  price: number
}

export interface SearchDiscoveryViewProps {
  services: PublicServiceItem[]
  orgSlug: string
  branchId?: string
  className?: string
}

const CATEGORIES = ['Todos', 'Corte', 'Barba', 'Combo', 'Degradê', 'Infantil']

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

export function SearchDiscoveryView({
  services = [],
  orgSlug,
  branchId,
  className,
}: SearchDiscoveryViewProps) {
  const [searchTerm, setSearchTerm] = React.useState('')
  const [selectedCategory, setSelectedCategory] = React.useState('Todos')

  const filteredServices = React.useMemo(() => {
    return services.filter((s) => {
      const matchSearch =
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.description && s.description.toLowerCase().includes(searchTerm.toLowerCase()))

      const matchCategory =
        selectedCategory === 'Todos' ||
        s.name.toLowerCase().includes(selectedCategory.toLowerCase()) ||
        (s.description && s.description.toLowerCase().includes(selectedCategory.toLowerCase()))

      return matchSearch && matchCategory
    })
  }, [services, searchTerm, selectedCategory])

  return (
    <div className={cn('space-y-6 max-w-2xl mx-auto w-full fade-in', className)}>
      {/* 1. Header de Busca */}
      <div className="space-y-1.5 text-center sm:text-left">
        <h2 className="font-serif font-bold text-xl sm:text-2xl text-foreground">
          Buscar Serviços & Rituais
        </h2>
        <p className="text-xs text-[var(--foreground-muted)]">
          Encontre o corte ou tratamento ideal para o seu estilo.
        </p>
      </div>

      {/* 2. Barra de Busca */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--foreground-subtle)]" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar por corte, barba, combo..."
          className="w-full pl-10 pr-4 py-3 min-h-[46px] rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] placeholder:text-[var(--foreground-subtle)] focus:outline-none focus:border-[var(--primary)] text-xs sm:text-sm font-medium text-foreground shadow-2xs transition-all"
        />
      </div>

      {/* 3. Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={cn(
              'px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all active:scale-95 shrink-0',
              selectedCategory === cat
                ? 'bg-[#8B4513] text-white shadow-2xs font-bold'
                : 'bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[var(--foreground-muted)] hover:text-foreground hover:bg-[var(--surface)]'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 4. Lista de Resultados */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between text-xs text-[var(--foreground-muted)] px-1">
          <span>{filteredServices.length} serviços encontrados</span>
        </div>

        {filteredServices.length > 0 ? (
          <div className="space-y-3">
            {filteredServices.map((service) => (
              <div
                key={service.id}
                className="p-4 sm:p-5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--primary)]/60 transition-all shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="space-y-1">
                  <h3 className="font-serif font-bold text-base text-foreground">
                    {service.name}
                  </h3>
                  {service.description && (
                    <p className="text-xs text-[var(--foreground-muted)] line-clamp-2">
                      {service.description}
                    </p>
                  )}
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--foreground-muted)] pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[var(--primary)]" />
                      <span>{service.duration_minutes} min</span>
                    </span>
                    <span>•</span>
                    <span className="font-bold text-foreground">
                      {formatCurrency(service.price)}
                    </span>
                  </div>
                </div>

                <Link
                  href={
                    branchId
                      ? `/${orgSlug}/${branchId}/services/${service.id}`
                      : `/${orgSlug}#servicos`
                  }
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[var(--radius-sm)] bg-[#8B4513] hover:bg-[#7A3D11] text-white text-xs font-bold transition-all shadow-2xs active:scale-95 shrink-0 self-start sm:self-center"
                >
                  <span>Reservar</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface)] text-center space-y-2">
            <Scissors className="h-6 w-6 text-[var(--foreground-subtle)] mx-auto" />
            <h4 className="font-serif font-bold text-sm text-foreground">
              Nenhum serviço encontrado para "{searchTerm}"
            </h4>
            <p className="text-xs text-[var(--foreground-muted)] max-w-xs mx-auto">
              Tente buscar por outras palavras-chave como corte, barba ou combo.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
