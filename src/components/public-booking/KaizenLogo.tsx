'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'

export interface KaizenLogoProps {
  orgSlug?: string
  orgName?: string
  variant?: 'full' | 'icon' | 'badge'
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function KaizenLogo({
  orgSlug = 'barbearia-teste',
  orgName = 'KAIZEN',
  variant = 'full',
  size = 'md',
  className,
}: KaizenLogoProps) {
  const sizeMap = {
    sm: { icon: 32, text: 'text-sm' },
    md: { icon: 42, text: 'text-base' },
    lg: { icon: 56, text: 'text-xl' },
  }

  const currentSize = sizeMap[size]

  return (
    <Link
      href={`/${orgSlug}`}
      className={cn('inline-flex items-center gap-3 group transition-transform active:scale-98 select-none', className)}
    >
      {/* Emblema Circular Oficial Kaizen com Monograma K e Seta */}
      <div
        className={cn(
          'relative rounded-full overflow-hidden shrink-0 border border-[#2D2A26] bg-[#181614] shadow-md flex items-center justify-center',
          size === 'sm' && 'w-8 h-8',
          size === 'md' && 'w-10 h-10',
          size === 'lg' && 'w-14 h-14'
        )}
      >
        <img
          src="/kaizen-logo.png"
          alt="Kaizen Barbershop"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      {variant === 'full' && (
        <div className="flex flex-col">
          <span className="font-serif font-black tracking-wider text-white text-base sm:text-lg leading-none group-hover:text-[#D4AF37] transition-colors">
            {orgName.toUpperCase()}
          </span>
          <span className="text-[9px] sm:text-[10px] tracking-[0.25em] font-bold text-[#A89F91] uppercase mt-1">
            BARBERSHOP
          </span>
        </div>
      )}
    </Link>
  )
}
