'use client'

import * as React from 'react'
import Link from 'next/link'
import { ArrowLeft, User, Sparkles, Star, Scissors, MapPin, Check, ArrowRight, Award } from 'lucide-react'
import { BookingProgress } from './BookingProgress'
import { cn } from '@/lib/utils'

export interface ProfessionalItem {
  id: string
  name: string
  display_name?: string | null
  profile_photo_url?: string | null
  rating?: number
  cuts_count?: number
}

export interface ProfessionalSelectionViewProps {
  orgSlug: string
  branchId: string
  branchName: string
  serviceId: string
  serviceName: string
  serviceDuration: number
  servicePrice: number
  professionals: ProfessionalItem[]
}

const BARBER_PHOTOS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80',
]

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100)
}

export function ProfessionalSelectionView({
  orgSlug,
  branchId,
  branchName,
  serviceId,
  serviceName,
  serviceDuration,
  servicePrice,
  professionals = [],
}: ProfessionalSelectionViewProps) {
  const displayPros = professionals.length > 0
    ? professionals
    : [
        { id: '1', name: 'Lucas Almeida', display_name: 'Lucas Almeida', cuts_count: 520, rating: 4.9 },
        { id: '2', name: 'Mateus Brito', display_name: 'Mateus Brito', cuts_count: 430, rating: 4.8 },
        { id: '3', name: 'Thiago Styles', display_name: 'Thiago Styles', cuts_count: 610, rating: 4.9 },
        { id: '4', name: 'Jonny Black', display_name: 'Jonny Black', cuts_count: 380, rating: 4.7 },
      ]

  return (
    <div className="flex flex-col gap-5 fade-in max-w-4xl mx-auto w-full select-none">
      {/* 1. Header de Contexto & Navegação */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <Link
            href={`/${orgSlug}/${branchId}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#736B5E] hover:text-[#181614] transition-colors group"
          >
            <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
            <span>Voltar para rituais</span>
          </Link>

          <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-[#E0D8CB] bg-white text-xs font-bold text-[#181614] shadow-2xs">
            <span>{serviceName}</span>
            <span className="text-[#8B4513] font-serif">({formatCurrency(servicePrice)})</span>
          </div>
        </div>

        {/* Indicador de Progresso */}
        <BookingProgress currentStep="professional" />

        {/* Título Editorial Compacto */}
        <div className="space-y-0.5">
          <h1 className="text-xl sm:text-2xl font-serif font-black tracking-tight text-[#181614]">
            Escolha seu Especialista
          </h1>
          <p className="text-xs text-[#736B5E]">
            Selecione o barbeiro de sua preferência ou qualquer profissional disponível.
          </p>
        </div>
      </div>

      {/* 2. Opção Qualquer Profissional Disponível */}
      <Link
        href={`/${orgSlug}/${branchId}/services/${serviceId}/professionals/any`}
        className="group p-4 rounded-[16px] border border-[#D4AF37]/60 bg-gradient-to-r from-[#181614] to-[#25221F] text-white hover:border-[#D4AF37] transition-all shadow-sm flex items-center justify-between gap-4 active:scale-98"
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#8B4513] text-[#D4AF37] flex items-center justify-center font-bold shadow-xs shrink-0">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif font-bold text-sm text-white group-hover:text-[#D4AF37] transition-colors">
                Primeiro Horário Disponível
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#D4AF37] text-[#181614]">
                Mais Rápido
              </span>
            </div>
            <p className="text-xs text-[#A89F91] pt-0.5">
              Encontra o próximo slot livre com qualquer mestre da equipe.
            </p>
          </div>
        </div>

        <div className="w-8 h-8 rounded-full bg-[#2E2A25] group-hover:bg-[#D4AF37] group-hover:text-[#181614] text-[#D4AF37] flex items-center justify-center shrink-0 transition-colors shadow-2xs">
          <ArrowRight className="h-4 w-4" />
        </div>
      </Link>

      {/* 3. Grid de Profissionais */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
        {displayPros.map((pro, idx) => {
          const photoUrl = pro.profile_photo_url || BARBER_PHOTOS[idx % BARBER_PHOTOS.length]
          const cuts = pro.cuts_count || 450 + idx * 50
          const rating = (pro.rating || 4.8).toFixed(1)

          return (
            <Link
              key={pro.id}
              href={`/${orgSlug}/${branchId}/services/${serviceId}/professionals/${pro.id}`}
              className="group p-4 rounded-[16px] border border-[#E8E2D5] bg-white hover:border-[#8B4513]/60 transition-all duration-200 shadow-xs hover:shadow-md flex items-center justify-between gap-3.5 active:scale-98"
            >
              {/* Foto Redonda */}
              <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden bg-[#181614] shrink-0 border-2 border-[#E0D8CB]">
                <img
                  src={photoUrl}
                  alt={pro.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>

              {/* Informações */}
              <div className="min-w-0 flex-1 space-y-1 text-xs">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-serif font-bold text-sm text-[#181614] group-hover:text-[#8B4513] transition-colors truncate">
                    {pro.display_name || pro.name}
                  </h3>
                  <span className="flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9px] font-black uppercase bg-[#D4AF37]/15 text-[#8B4513] border border-[#D4AF37]/30">
                    <Award className="h-2.5 w-2.5 fill-current" />
                    <span>Top Pro</span>
                  </span>
                </div>

                <div className="flex items-center gap-1 text-[11px] text-[#736B5E]">
                  <Star className="h-3 w-3 fill-[#E5A83B] text-[#E5A83B]" />
                  <span className="font-bold text-[#181614]">{rating}</span>
                  <span>•</span>
                  <span>{cuts} cortes realizados</span>
                </div>
              </div>

              {/* Botão de Seleção */}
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
