'use client'

import * as React from 'react'
import { Scissors, Sparkles, Smile, Shield, Flame } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface QuickCategoryPillsProps {
  onSelectCategory?: (category: string) => void
  selectedCategory?: string
  className?: string
}

export function QuickCategoryPills({
  onSelectCategory,
  selectedCategory = 'Corte',
  className,
}: QuickCategoryPillsProps) {
  const categories = [
    { id: 'corte', label: 'Corte', icon: Scissors },
    { id: 'barba', label: 'Barba', icon: Sparkles },
    { id: 'combo', label: 'Combo', icon: Shield },
    { id: 'degrade', label: 'Degradê', icon: Flame },
    { id: 'infantil', label: 'Infantil', icon: Smile },
  ]

  return (
    <div className={cn('flex items-center gap-2.5 sm:gap-3.5 overflow-x-auto pb-1 no-scrollbar select-none', className)}>
      {categories.map((cat) => {
        const Icon = cat.icon
        const isSelected = selectedCategory.toLowerCase() === cat.id

        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory?.(cat.label)}
            className={cn(
              'flex items-center gap-2 px-4 sm:px-5 py-2.5 min-h-[44px] rounded-[14px] text-xs font-bold transition-all duration-200 active:scale-95 shrink-0 shadow-xs cursor-pointer',
              isSelected
                ? 'bg-gradient-to-r from-[#8B4513] to-[#70380E] text-white shadow-md'
                : 'bg-white border border-[#E8E2D5] text-[#181614] hover:bg-[#FAF7F2] hover:border-[#D5CCBC]'
            )}
          >
            <Icon
              className={cn(
                'h-4 w-4 transition-colors',
                isSelected ? 'text-white stroke-[2.5]' : 'text-[#8B4513] stroke-[2]'
              )}
            />
            <span className="tracking-tight">{cat.label}</span>
          </button>
        )
      })}
    </div>
  )
}
