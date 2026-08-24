'use client'

import { useState, useEffect } from 'react'
import { useTenant } from '@/lib/tenant'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { createCategory, createService } from './actions'

export function ServicesManager() {
  const { activeOrganization, activeBranch, branches } = useTenant()
  const [categories, setCategories] = useState<any[]>([])
  const [services, setServices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [isCreatingCategory, setIsCreatingCategory] = useState(false)
  const [isCreatingService, setIsCreatingService] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  async function loadServices() {
    if (!activeOrganization) return
    const supabase = createClient()
    
    const [catRes, svcRes] = await Promise.all([
      supabase.from('service_categories').select('*').eq('organization_id', activeOrganization.id).order('sort_order'),
      supabase.from('services').select('*, service_branches(branch_id)').eq('organization_id', activeOrganization.id)
    ])
    
    setCategories(catRes.data || [])
    setServices(svcRes.data || [])
    setLoading(false)
  }

  useEffect(() => {
    loadServices()
  }, [activeOrganization])

  async function handleCreateCategory(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setActionLoading(true)
    const formData = new FormData(e.currentTarget)
    const res = await createCategory(activeOrganization!.id, formData)
    setActionLoading(false)
    if (res.error) {
      alert(res.error)
    } else {
      setIsCreatingCategory(false)
      loadServices()
    }
  }

  async function handleCreateService(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setActionLoading(true)
    const formData = new FormData(e.currentTarget)
    const res = await createService(activeOrganization!.id, formData)
    setActionLoading(false)
    if (res.error) {
      alert(res.error)
    } else {
      setIsCreatingService(false)
      loadServices()
    }
  }

  if (!activeOrganization) return <p>Selecione uma organização.</p>
  if (loading) return <p>Carregando serviços...</p>

  if (isCreatingCategory) {
    return (
      <div className="space-y-4 max-w-xl">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold">Nova Categoria</h4>
          <Button variant="ghost" onClick={() => setIsCreatingCategory(false)}>Cancelar</Button>
        </div>
        <form onSubmit={handleCreateCategory} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Nome (ex: Cabelo, Barba)</Label>
            <Input id="name" name="name" required />
          </div>
          <Button type="submit" disabled={actionLoading}>Criar Categoria</Button>
        </form>
      </div>
    )
  }

  if (isCreatingService) {
    return (
      <div className="space-y-4 max-w-xl">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold">Novo Serviço</h4>
          <Button variant="ghost" onClick={() => setIsCreatingService(false)}>Cancelar</Button>
        </div>
        <form onSubmit={handleCreateService} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="category_id">Categoria</Label>
            <select id="category_id" name="category_id" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background" required>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="name">Nome do Serviço</Label>
            <Input id="name" name="name" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="duration_minutes">Duração (minutos)</Label>
            <Input id="duration_minutes" name="duration_minutes" type="number" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="price">Preço (R$)</Label>
            <Input id="price" name="price" type="number" step="0.01" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="branch_id">Atribuir à Unidade Inicial (Opcional)</Label>
            <select id="branch_id" name="branch_id" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background" defaultValue={activeBranch?.id || ''}>
              <option value="">Nenhuma / Apenas Global</option>
              {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <Button type="submit" disabled={actionLoading}>Criar Serviço</Button>
        </form>
      </div>
    )
  }

  // Filter services by activeBranch if selected
  const displayServices = activeBranch 
    ? services.filter(s => s.service_branches.some((sb: any) => sb.branch_id === activeBranch.id))
    : services

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold text-lg">Catálogo</h4>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsCreatingCategory(true)}>+ Categoria</Button>
          <Button onClick={() => setIsCreatingService(true)}>+ Serviço</Button>
        </div>
      </div>
      
      {categories.length === 0 ? (
        <div className="text-center p-8 border border-dashed rounded-md">
          <p className="text-muted-foreground mb-4">Crie sua primeira categoria (ex: Cabelo) para adicionar serviços.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {categories.map(cat => (
            <div key={cat.id} className="space-y-2">
              <h5 className="font-semibold text-primary">{cat.name}</h5>
              <div className="grid gap-2">
                {displayServices.filter(s => s.category_id === cat.id).map(svc => (
                  <div key={svc.id} className="flex items-center justify-between p-3 border rounded-md">
                    <div>
                      <p className="font-medium">{svc.name}</p>
                      <p className="text-sm text-muted-foreground">{svc.duration_minutes} min • R$ {(svc.price / 100).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
                {displayServices.filter(s => s.category_id === cat.id).length === 0 && (
                  <p className="text-sm text-muted-foreground italic">Nenhum serviço nesta categoria (ou não associado à unidade atual).</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
