'use client'

import { useState } from 'react'
import { useTenant } from '@/lib/tenant'
import { Button } from '@/components/ui/button'
import { createBranch, updateBranch } from './actions'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function BranchesManager() {
  const { activeOrganization, branches } = useTenant()
  const [editingBranch, setEditingBranch] = useState<any>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [loading, setLoading] = useState(false)

  if (!activeOrganization) return <p>Selecione uma organização.</p>

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    // Checkbox workaround for formData
    if (!formData.get('active')) formData.set('active', 'false')

    let res;
    if (editingBranch) {
      res = await updateBranch(activeOrganization!.id, editingBranch.id, formData)
    } else {
      res = await createBranch(activeOrganization!.id, formData)
    }

    setLoading(false)
    if (res.error) {
      alert(res.error)
    } else {
      setEditingBranch(null)
      setIsCreating(false)
    }
  }

  if (isCreating || editingBranch) {
    const defaultValues = editingBranch || { active: true }
    return (
      <div className="space-y-4 max-w-xl">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold">{editingBranch ? 'Editar Unidade' : 'Nova Unidade'}</h4>
          <Button variant="ghost" onClick={() => { setIsCreating(false); setEditingBranch(null); }}>Cancelar</Button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Nome da Unidade</Label>
            <Input id="name" name="name" defaultValue={defaultValues.name} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="slug">Identificador (Slug)</Label>
            <Input id="slug" name="slug" defaultValue={defaultValues.slug} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="address">Endereço</Label>
            <Input id="address" name="address" defaultValue={defaultValues.address} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="city">Cidade</Label>
            <Input id="city" name="city" defaultValue={defaultValues.city} />
          </div>
          <div className="flex items-center gap-2 mt-4">
            <input type="checkbox" id="active" name="active" value="true" defaultChecked={defaultValues.active} />
            <Label htmlFor="active">Unidade Ativa</Label>
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? 'Salvando...' : 'Salvar Unidade'}
          </Button>
        </form>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold">Unidades Cadastradas</h4>
        <Button onClick={() => setIsCreating(true)}>Nova Unidade</Button>
      </div>
      
      {branches.length === 0 ? (
        <div className="text-center p-8 border border-dashed rounded-md">
          <p className="text-muted-foreground mb-4">Você ainda não adicionou filiais/unidades.</p>
          <Button onClick={() => setIsCreating(true)}>Adicionar Unidade</Button>
        </div>
      ) : (
        <div className="grid gap-4">
          {branches.map(branch => (
            <div key={branch.id} className="flex items-center justify-between p-4 border rounded-md">
              <div>
                <p className="font-medium">{branch.name}</p>
                <p className="text-sm text-muted-foreground">Slug: {branch.slug}</p>
              </div>
              <div className="flex gap-2">
                <a href={`/settings/branches/${branch.id}/hours`}>
                  <Button variant="outline" type="button">Horários</Button>
                </a>
                <Button variant="outline" type="button" onClick={() => setEditingBranch(branch)}>Editar</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
