'use client'

import { useState, useEffect, useRef } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { listCustomers, createCustomer } from '@/app/(app)/customers/actions'
import { Loader2, Plus, Search } from 'lucide-react'

export function CustomerSearch({
  onSelect,
  disabled
}: {
  onSelect: (customer: { id: string, name: string, phone: string | null } | null) => void,
  disabled?: boolean
}) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [selected, setSelected] = useState<any>(null)
  
  // Quick Create state
  const [isCreating, setIsCreating] = useState(false)
  const [newName, setNewName] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [createError, setCreateError] = useState<string | null>(null)

  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (!query || query.length < 2) {
      setResults([])
      return
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true)
        const res = await listCustomers(query)
        setResults(res?.data || [])
      } catch (err) {
        console.error('Error fetching customers:', err)
      } finally {
        setLoading(false)
        setIsOpen(true)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  const handleSelect = (customer: any) => {
    setSelected(customer)
    setQuery(customer.name)
    setIsOpen(false)
    onSelect({ id: customer.id, name: customer.name, phone: customer.phone })
  }

  const handleClear = () => {
    setSelected(null)
    setQuery('')
    onSelect(null)
  }

  const handleQuickCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreateError(null)
    setLoading(true)

    try {
      const data = {
        name: newName,
        phone: newPhone || undefined
      }

      const res = await createCustomer(data)

      if (res?.error) {
        setCreateError(res.error)
      } else if (res?.data) {
        handleSelect(res.data)
        setIsCreating(false)
      }
    } catch (err: any) {
      console.error('Error creating customer:', err)
      setCreateError(err.message || 'Erro inesperado ao criar cliente')
    } finally {
      setLoading(false)
    }
  }

  if (selected) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex-1 px-3 py-2 border rounded-md bg-muted/50 text-sm flex justify-between items-center">
          <div>
            <span className="font-semibold">{selected.name}</span>
            {selected.phone && <span className="text-muted-foreground ml-2 text-xs">{selected.phone}</span>}
          </div>
          {!disabled && (
            <Button variant="ghost" size="sm" className="h-auto p-1 text-xs" onClick={handleClear}>
              Trocar
            </Button>
          )}
        </div>
      </div>
    )
  }

  if (isCreating) {
    return (
      <div className="border rounded-md p-3 space-y-3 bg-muted/20">
        <div className="flex justify-between items-center">
          <span className="font-medium text-sm">Novo Cliente</span>
          <Button variant="ghost" size="sm" className="h-auto p-1 text-xs" type="button" onClick={() => setIsCreating(false)}>
            Cancelar
          </Button>
        </div>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label className="text-xs">Nome *</Label>
            <Input 
              value={newName} 
              onChange={e => setNewName(e.target.value)} 
              placeholder="Nome do cliente" 
              required
              className="h-8 text-sm"
              autoFocus
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Telefone</Label>
            <Input 
              value={newPhone} 
              onChange={e => setNewPhone(e.target.value)} 
              placeholder="(11) 99999-9999" 
              className="h-8 text-sm"
            />
          </div>
          {createError && <div className="text-xs text-red-500">{createError}</div>}
          <Button type="button" size="sm" className="w-full h-8" disabled={!newName.trim()} onClick={handleQuickCreate}>
            {loading ? <Loader2 className="h-3 w-3 animate-spin mr-2" /> : null}
            Salvar Cliente
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative" ref={wrapperRef}>
      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar cliente por nome ou celular..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            if (!isOpen && e.target.value.length >= 2) setIsOpen(true)
          }}
          disabled={disabled}
          className="pl-9"
          autoComplete="off"
        />
        {loading && <Loader2 className="absolute right-2.5 top-2.5 h-4 w-4 animate-spin text-muted-foreground" />}
      </div>

      {isOpen && query.length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-background border rounded-md shadow-md z-50 max-h-[250px] overflow-y-auto">
          {results.length > 0 ? (
            <div className="p-1">
              {results.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelect(c)}
                  className="w-full px-3 py-2 hover:bg-muted text-left cursor-pointer rounded-sm text-sm flex justify-between items-center"
                >
                  <span>{c.name}</span>
                  <span className="text-muted-foreground text-xs">{c.phone}</span>
                </button>
              ))}
            </div>
          ) : !loading && (
            <div className="p-3 text-sm text-center text-muted-foreground">
              Nenhum cliente encontrado.
            </div>
          )}
          
          <div className="p-2 border-t bg-muted/10">
            <Button 
              type="button" 
              variant="outline" 
              size="sm" 
              className="w-full justify-start text-xs h-8"
              onClick={() => {
                setNewName(query)
                setNewPhone('')
                setIsOpen(false)
                setIsCreating(true)
              }}
            >
              <Plus className="h-3 w-3 mr-2" />
              Cadastrar "{query}"
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
