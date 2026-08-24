'use client'

import * as React from 'react'
import Link from 'next/link'
import { ArrowLeft, Scissors, Clock, Sparkles, MapPin, ArrowRight, Layers, Flame, Smile } from 'lucide-react'
import { BookingProgress } from './BookingProgress'
import { cn } from '@/lib/utils'

export interface ServiceItem {
  id: string
  name: string
  description?: string | null
  duration_minutes: number
  price: number
  image_url?: string | null
}

export interface ServiceSelectionViewProps {
  orgSlug: string
  branchId: string
  branchName: string
  branchAddress?: string
  services: ServiceItem[]
}

const SERVICE_THUMBNAILS = [
  'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517832606589-7629c3397143?w=400&auto=format&fit=crop&q=80',
]

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100)
}

export function ServiceSelectionView({
  orgSlug,
  branchId,
  branchName,
  branchAddress,
  services = [],
}: ServiceSelectionViewProps) {
  const [selectedCategory, setSelectedCategory] = React.useState<string>('all')

  const categories = [
    { id: 'all', label: 'Todos', icon: Sparkles },
    { id: 'corte', label: 'Corte', icon: Scissors },
    { id: 'barba', label: 'Barba', icon: Flame },
    { id: 'combo', label: 'Combo', icon: Sparkles },
    { id: 'degrade', label: 'Degradê', icon: Layers },
    { id: 'infantil', label: 'Infantil', icon: Smile },
  ]

  const filteredServices = React.useMemo(() => {
    if (selectedCategory === 'all') return services
    return services.filter((s) => {
      const name = s.name.toLowerCase()
      const desc = (s.description || '').toLowerCase()
      if (selectedCategory === 'corte') return name.includes('corte') || name.includes('cabelo')
      if (selectedCategory === 'barba') return name.includes('barba')
      if (selectedCategory === 'combo') return name.includes('+') || name.includes('combo') || name.includes('completo')
      if (selectedCategory === 'degrade') return name.includes('degradê') || name.includes('fade')
      if (selectedCategory === 'infantil') return name.includes('infantil') || name.includes('kids')
      return true
    })
  }, [services, selectedCategory])

  return (
    <div className="flex flex-col gap-5 fade-in max-w-4xl mx-auto w-full select-none">
      {/* 1. Header de Contexto & Navegação */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <Link
            href={`/${orgSlug}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#736B5E] hover:text-[#181614] transition-colors group"
          >
            <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
            <span>Voltar para o início</span>
          </Link>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#E0D8CB] bg-white text-xs font-bold text-[#181614] shadow-2xs">
            <MapPin className="h-3 w-3 text-[#8B4513]" />
            <span className="truncate">{branchName}</span>
          </div>
        </div>

        {/* Indicador de Progresso */}
        <BookingProgress currentStep="service" />

        {/* Título Editorial Compacto */}
        <div className="space-y-0.5">
          <h1 className="text-xl sm:text-2xl font-serif font-black tracking-tight text-[#181614]">
            Escolha seu Ritual
          </h1>
          <p className="text-xs text-[#736B5E]">
            Selecione o corte ou tratamento que deseja realizar.
          </p>
        </div>
      </div>

      {/* 2. Categorias Rápidas como Filtro Tátil */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {categories.map((cat) => {
          const Icon = cat.icon
          const isSelected = selectedCategory === cat.id

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                'flex items-center gap-1.5 px-3.5 py-1.5 min-h-[38px] rounded-[12px] text-xs font-bold transition-all shrink-0 cursor-pointer shadow-xs active:scale-95',
                isSelected
                  ? 'bg-[#8B4513] text-white shadow-md'
                  : 'bg-white border border-[#E8E2D5] text-[#181614] hover:bg-[#FAF7F2]'
              )}
            >
              <Icon className={cn('h-3.5 w-3.5', isSelected ? 'text-white' : 'text-[#8B4513]')} />
              <span>{cat.label}</span>
            </button>
          )
        })}
      </div>

      {/* 3. Catálogo de Serviços com Alta Densidade Visual */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
        {filteredServices.map((service, idx) => {
          const thumbUrl = service.image_url || SERVICE_THUMBNAILS[idx % SERVICE_THUMBNAILS.length]

          return (
            <Link
              key={service.id}
              href={`/${orgSlug}/${branchId}/services/${service.id}`}
              className="group p-4 rounded-[16px] border border-[#E8E2D5] bg-white hover:border-[#8B4513]/60 transition-all duration-200 shadow-xs hover:shadow-md flex items-center justify-between gap-3.5 active:scale-98"
            >
              {/* Thumbnail Fotográfico do Serviço */}
              <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-[12px] overflow-hidden bg-[#181614] shrink-0 border border-[#E0D8CB]">
                <img
                  src={thumbUrl}
                  alt={service.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>

              {/* Informações do Ritual */}
              <div className="min-w-0 flex-1 space-y-1 text-xs">
                <h3 className="font-serif font-bold text-sm text-[#181614] group-hover:text-[#8B4513] transition-colors truncate">
                  {service.name}
                </h3>
                {service.description && (
                  <p className="text-[11px] text-[#736B5E] line-clamp-1">
                    {service.description}
                  </p>
                )}
                <div className="flex items-center gap-2 text-[11px] text-[#736B5E] pt-0.5">
                  <span className="flex items-center gap-1 font-medium">
                    <Clock className="h-3 w-3 text-[#8B4513]" />
                    <span>{service.duration_minutes} min</span>
                  </span>
                  <span>•</span>
                  <span className="font-serif font-bold text-[#181614] text-xs">
                    {formatCurrency(service.price)}
                  </span>
                </div>
              </div>

              {/* Botão de Ação */}
              <div className="w-8 h-8 rounded-full bg-[#FAF7F2] border border-[#E8E2D5] group-hover:bg-[#8B4513] group-hover:text-white text-[#8B4513] flex items-center justify-center shrink-0 transition-colors shadow-2xs">
                <ArrowRight className="h-4 w-4" />
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
