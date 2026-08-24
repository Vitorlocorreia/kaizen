'use client'

import * as React from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { Search, X, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface CustomerSearchInputProps {
  defaultValue?: string
  className?: string
}

export function CustomerSearchInput({ defaultValue = '', className }: CustomerSearchInputProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [value, setValue] = React.useState(defaultValue)
  const [isSearching, setIsSearching] = React.useState(false)

  // Atualiza input se a URL mudar externamente
  React.useEffect(() => {
    setValue(searchParams.get('q') || '')
  }, [searchParams])

  const handleSearch = (term: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (term.trim()) {
      params.set('q', term.trim())
    } else {
      params.delete('q')
    }
    router.replace(`${pathname}?${params.toString()}`)
    setIsSearching(false)
  }

  // Debounce de 350ms
  React.useEffect(() => {
    if (value === (searchParams.get('q') || '')) return

    setIsSearching(true)
    const handler = setTimeout(() => {
      handleSearch(value)
    }, 350)

    return () => clearTimeout(handler)
  }, [value])

  const handleClear = () => {
    setValue('')
    handleSearch('')
  }

  return (
    <div className={cn('relative flex items-center w-full', className)}>
      <Search className="absolute left-3.5 h-4 w-4 text-[var(--foreground-subtle)] pointer-events-none stroke-[2]" />
      <Input
        type="text"
        placeholder="Buscar cliente por nome ou telefone..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="h-10 pl-10 pr-10 bg-[var(--surface)] text-xs sm:text-sm border-[var(--border)] focus-visible:ring-1 focus-visible:ring-[var(--primary)] shadow-2xs placeholder:text-[var(--foreground-muted)]"
      />
      {isSearching ? (
        <Loader2 className="absolute right-3.5 h-4 w-4 text-[var(--foreground-subtle)] animate-spin" />
      ) : value ? (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-3 h-5 w-5 rounded-full flex items-center justify-center text-[var(--foreground-subtle)] hover:text-foreground hover:bg-[var(--surface-subtle)] transition-colors"
          aria-label="Limpar busca"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
  )
}
