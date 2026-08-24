'use client'

import * as React from 'react'
import Link from 'next/link'
import { Heart, User, Scissors, ArrowRight, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface CustomerFavoritesViewProps {
  favoriteService?: string | null
  favoritePro?: string | null
  totalVisits: number
  orgSlug: string
  branchId?: string
  className?: string
}

export function CustomerFavoritesView({
  favoriteService,
  favoritePro,
  totalVisits,
  orgSlug,
  branchId,
  className,
}: CustomerFavoritesViewProps) {
  const hasFavorites = Boolean(favoriteService || favoritePro)

  return (
    <div className={cn('space-y-6 max-w-2xl mx-auto w-full fade-in', className)}>
      <div className="space-y-1.5 text-center sm:text-left">
        <h2 className="font-serif font-bold text-xl sm:text-2xl text-foreground">
          Seus Rituais & Favoritos
        </h2>
        <p className="text-xs text-[var(--foreground-muted)]">
          Acesso rápido aos profissionais e serviços que você mais confia.
        </p>
      </div>

      {hasFavorites ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Card do Barbeiro de Confiança */}
          {favoritePro && (
            <div className="p-5 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] shadow-xs space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-[#181614] text-[#E8DCC4] flex items-center justify-center font-serif font-bold text-base shadow-2xs shrink-0">
                    {favoritePro.charAt(0)}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--primary)] block">
                      Barbeiro Favorito
                    </span>
                    <h3 className="font-serif font-bold text-base text-foreground">
                      {favoritePro}
                    </h3>
                  </div>
                </div>

                <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                  Quem mais conhece seu estilo e preferências na cadeira.
                </p>
              </div>

              <Link
                href={`/${orgSlug}`}
                className="w-full min-h-[42px] py-2.5 px-4 rounded-[var(--radius-sm)] bg-[#8B4513] hover:bg-[#7A3D11] text-white text-xs font-bold transition-all shadow-2xs flex items-center justify-center gap-1.5 active:scale-95"
              >
                <span>Agendar com {favoritePro.split(' ')[0]}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          {/* Card do Ritual Favorito */}
          {favoriteService && (
            <div className="p-5 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] shadow-xs space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shadow-2xs shrink-0">
                    <Scissors className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--primary)] block">
                      Ritual Favorito
                    </span>
                    <h3 className="font-serif font-bold text-base text-foreground">
                      {favoriteService}
                    </h3>
                  </div>
                </div>

                <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                  O tratamento que você mais realiza na sua rotina de cuidados.
                </p>
              </div>

              <Link
                href={`/${orgSlug}`}
                className="w-full min-h-[42px] py-2.5 px-4 rounded-[var(--radius-sm)] bg-[#8B4513] hover:bg-[#7A3D11] text-white text-xs font-bold transition-all shadow-2xs flex items-center justify-center gap-1.5 active:scale-95"
              >
                <span>Repetir este Ritual</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="p-8 rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface)] text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center mx-auto">
            <Heart className="h-6 w-6" />
          </div>
          <h3 className="font-serif font-bold text-base text-foreground">
            Construindo seus favoritos
          </h3>
          <p className="text-xs text-[var(--foreground-muted)] max-w-sm mx-auto leading-relaxed">
            Ao realizar seus primeiros atendimentos, seus profissionais e serviços mais frequentes aparecerão aqui com atalhos rápidos de 1 clique.
          </p>
          <div className="pt-2">
            <Link
              href={`/${orgSlug}`}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-[var(--radius-sm)] bg-[#8B4513] hover:bg-[#7A3D11] text-white text-xs font-bold transition-all shadow-xs"
            >
              <span>Explorar Serviços</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
