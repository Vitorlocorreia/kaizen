'use client'

import * as React from 'react'
import Link from 'next/link'
import { MapPin, Star, Heart, Clock, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface PublicBranch {
  id: string
  name: string
  slug: string
  address?: string | null
  city: string
  state: string
  image_url?: string | null
  rating?: number
  reviews_count?: number
  distance_km?: number
  starting_price?: number
  next_available_slot?: string
}

export interface PublicBranchesSectionProps {
  branches: PublicBranch[]
  orgSlug: string
  className?: string
}

const BRANCH_PHOTOS = [
  'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1512690459411-b9245aed614b?w=800&auto=format&fit=crop&q=80',
]

export function PublicBranchesSection({
  branches = [],
  orgSlug,
  className,
}: PublicBranchesSectionProps) {
  const [favorites, setFavorites] = React.useState<Record<string, boolean>>({})

  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.preventDefault()
    e.stopPropagation()
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  // Lista padrão rica para demonstração (Fiel à Referência)
  const displayBranches = branches.length > 0
    ? branches
    : [
        { id: '1', name: 'Kaizen Boa Viagem', slug: 'boa-viagem', city: 'Recife', state: 'PE' },
        { id: '2', name: 'Kaizen Casa Forte', slug: 'casa-forte', city: 'Recife', state: 'PE' },
        { id: '3', name: 'Kaizen Recife Antigo', slug: 'recife-antigo', city: 'Recife', state: 'PE' },
        { id: '4', name: 'Kaizen Graças', slug: 'gracas', city: 'Recife', state: 'PE' },
      ]

  return (
    <section className={cn('space-y-3.5 select-none', className)} aria-labelledby="branches-heading">
      <div className="flex items-center justify-between px-0.5">
        <h2 id="branches-heading" className="font-serif font-bold text-base sm:text-lg lg:text-xl text-[#181614]">
          Unidades perto de você
        </h2>
        <button
          type="button"
          className="text-xs font-bold text-[#8B4513] hover:underline flex items-center gap-1 cursor-pointer"
        >
          <MapPin className="h-3 w-3" />
          <span>Ver mapa</span>
        </button>
      </div>

      {/* Grid Responsivo: Lista Compacta no Mobile, Grid 4 Colunas no Desktop */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {displayBranches.map((branch, idx) => {
          const photoUrl = branch.image_url || BRANCH_PHOTOS[idx % BRANCH_PHOTOS.length]
          const isClosest = idx === 0
          const rating = (4.8 + (idx % 3) * 0.1).toFixed(1)
          const reviewsCount = 420 + idx * 110
          const distanceKm = (1.2 + idx * 0.7).toFixed(1)
          const slot = ['14:00', '14:30', '15:00', '15:30'][idx % 4]
          const isFav = favorites[branch.id]

          return (
            <div
              key={branch.id}
              className="group rounded-[16px] border border-[#E8E2D5] bg-white hover:border-[#8B4513]/60 transition-all duration-200 overflow-hidden shadow-xs hover:shadow-md flex flex-row lg:flex-col justify-between p-3 lg:p-0 gap-3 lg:gap-0"
            >
              {/* Thumbnail Mobile (84px) / Foto Desktop (16:10) */}
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 lg:w-full lg:h-auto lg:aspect-[16/10] rounded-[12px] lg:rounded-none overflow-hidden bg-[#181614] shrink-0">
                <img
                  src={photoUrl}
                  alt={branch.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* Badge Mais Próxima */}
                {isClosest && (
                  <span className="absolute top-1.5 left-1.5 lg:top-2.5 lg:left-2.5 px-2 py-0.5 rounded-full text-[9px] lg:text-[10px] font-black uppercase tracking-wider bg-[#181614]/90 backdrop-blur-xs text-[#E5A83B] border border-[#E5A83B]/40 shadow-xs">
                    ★ Mais próxima
                  </span>
                )}
              </div>

              {/* Informações da Unidade */}
              <div className="flex-1 min-w-0 flex flex-col justify-between text-xs py-0.5 lg:p-4 space-y-1.5">
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-1">
                    <h3 className="font-serif font-bold text-xs sm:text-sm text-[#181614] group-hover:text-[#8B4513] transition-colors truncate">
                      {branch.name}
                    </h3>
                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(e, branch.id)}
                      aria-label="Favoritar unidade"
                      className="text-[#8C8275] hover:text-rose-500 transition-colors shrink-0"
                    >
                      <Heart
                        className={cn(
                          'h-3.5 w-3.5',
                          isFav ? 'fill-rose-500 text-rose-500' : 'stroke-[2]'
                        )}
                      />
                    </button>
                  </div>

                  {/* Rating & Distância */}
                  <div className="flex items-center gap-1 text-[11px] text-[#736B5E]">
                    <Star className="h-3 w-3 fill-[#E5A83B] text-[#E5A83B] shrink-0" />
                    <span className="font-bold text-[#181614]">{rating}</span>
                    <span>•</span>
                    <span className="truncate">{reviewsCount} avaliações</span>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] text-[#736B5E]">
                    <MapPin className="h-3 w-3 text-[#8B4513] shrink-0" />
                    <span className="truncate">{distanceKm} km • {branch.city}</span>
                  </div>

                  <div className="text-[11px] text-[#736B5E] pt-0.5">
                    <span>A partir de <strong className="text-[#181614] font-bold">R$ 45</strong></span>
                  </div>
                </div>

                {/* Ação: Botão Desktop / Horário Mobile */}
                <div className="pt-1.5 lg:pt-2 lg:border-t lg:border-[#EBE6DC] flex items-center justify-between lg:block">
                  <span className="hidden lg:flex items-center justify-between text-[11px] text-[#736B5E] pb-2">
                    <span>Próximo:</span>
                    <strong className="text-[#8B4513] font-mono font-bold">{slot}</strong>
                  </span>

                  <Link
                    href={`/${orgSlug}/${branch.id}`}
                    className="inline-flex lg:w-full items-center justify-center gap-1.5 min-h-[34px] lg:min-h-[38px] px-3.5 py-1.5 lg:py-2 rounded-[10px] bg-[#8B4513] hover:bg-[#70380E] text-white text-xs font-bold transition-all shadow-xs active:scale-95 text-center shrink-0 self-end lg:self-auto"
                  >
                    <span className="lg:hidden font-mono font-bold">{slot}</span>
                    <span className="hidden lg:inline">Ver horários</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
