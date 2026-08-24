'use client'

import * as React from 'react'
import Link from 'next/link'
import { Star, Heart, ArrowRight, Award, Scissors } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface FeaturedProfessional {
  id: string
  name: string
  display_name?: string | null
  profile_photo_url?: string | null
  rating?: number
  cuts_count?: number
  specialty?: string
}

export interface FeaturedProfessionalsSectionProps {
  professionals?: FeaturedProfessional[]
  orgSlug: string
  className?: string
}

const BARBER_PHOTOS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80',
]

export function FeaturedProfessionalsSection({
  professionals = [],
  orgSlug,
  className,
}: FeaturedProfessionalsSectionProps) {
  const [favorites, setFavorites] = React.useState<Record<string, boolean>>({})

  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.preventDefault()
    e.stopPropagation()
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  // Se não houver profissionais do banco, exibir a lista editorial padrão (Fiel à Referência)
  const displayPros = professionals.length > 0
    ? professionals
    : [
        { id: '1', name: 'Lucas Almeida', display_name: 'Lucas Almeida', cuts_count: 520, rating: 4.9 },
        { id: '2', name: 'Mateus Brito', display_name: 'Mateus Brito', cuts_count: 430, rating: 4.8 },
        { id: '3', name: 'Thiago Styles', display_name: 'Thiago Styles', cuts_count: 610, rating: 4.9 },
        { id: '4', name: 'Jonny Black', display_name: 'Jonny Black', cuts_count: 380, rating: 4.7 },
      ]

  return (
    <section className={cn('space-y-4 select-none pb-8', className)} aria-labelledby="pros-heading">
      <div className="flex items-center justify-between">
        <h2 id="pros-heading" className="font-serif font-bold text-lg sm:text-xl text-[#181614]">
          Profissionais em destaque
        </h2>
        <Link
          href={`/${orgSlug}#profissionais`}
          className="text-xs font-bold text-[#8B4513] hover:underline flex items-center gap-1"
        >
          <span>Ver todos</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Grid 4 Colunas Desktop e Lista Mobile */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {displayPros.map((pro, idx) => {
          const photoUrl = pro.profile_photo_url || BARBER_PHOTOS[idx % BARBER_PHOTOS.length]
          const isFav = favorites[pro.id]
          const cuts = pro.cuts_count || 450 + idx * 50
          const rating = (pro.rating || 4.8).toFixed(1)

          return (
            <div
              key={pro.id}
              className="p-3.5 sm:p-4 rounded-[16px] border border-[#E8E2D5] bg-white hover:border-[#8B4513]/60 transition-all shadow-xs flex items-center gap-3 relative group"
            >
              {/* Foto Redonda */}
              <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden bg-[#181614] shrink-0 border border-[#E0D8CB]">
                <img
                  src={photoUrl}
                  alt={pro.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>

              {/* Informações */}
              <div className="min-w-0 flex-1 space-y-1 text-xs">
                <div className="flex items-center justify-between gap-1">
                  <h3 className="font-serif font-bold text-xs sm:text-sm text-[#181614] truncate">
                    {pro.display_name || pro.name}
                  </h3>
                  <button
                    type="button"
                    onClick={(e) => toggleFavorite(e, pro.id)}
                    className="text-[#736B5E] hover:text-rose-500 transition-colors"
                  >
                    <Heart className={cn('h-3 w-3', isFav && 'fill-rose-500 text-rose-500')} />
                  </button>
                </div>

                {/* Badge Top Pro */}
                <div className="flex items-center gap-1 text-[10px] font-bold text-[#D4AF37] uppercase">
                  <Award className="h-3 w-3 fill-current" />
                  <span>Top Pro</span>
                </div>

                {/* Rating & Cortes */}
                <div className="flex items-center gap-1 text-[10px] text-[#736B5E]">
                  <Star className="h-2.5 w-2.5 fill-[#E5A83B] text-[#E5A83B]" />
                  <span className="font-bold text-[#181614]">{rating}</span>
                  <span>•</span>
                  <span>{cuts} cortes</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
