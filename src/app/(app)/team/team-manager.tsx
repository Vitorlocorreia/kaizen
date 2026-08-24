'use client'

import { useState, useEffect } from 'react'
import { useTenant } from '@/lib/tenant'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { inviteMember, createEmployee } from './actions'
import Link from 'next/link'

export function TeamManager() {
  const { activeOrganization } = useTenant()
  const [employees, setEmployees] = useState<any[]>([])
  const [invitations, setInvitations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [isInviting, setIsInviting] = useState(false)
  const [isCreatingEmployee, setIsCreatingEmployee] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  async function loadTeam() {
    if (!activeOrganization) return
    const supabase = createClient()
    
    const [empRes, invRes] = await Promise.all([
      supabase.from('employee_profiles').select('*').eq('organization_id', activeOrganization.id),
      supabase.from('organization_invitations').select('*').eq('organization_id', activeOrganization.id).eq('status', 'pending')
    ])
    
    setEmployees(empRes.data || [])
    setInvitations(invRes.data || [])
    setLoading(false)
  }

  useEffect(() => {
    loadTeam()
  }, [activeOrganization])

  async function handleInvite(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setActionLoading(true)
    const formData = new FormData(e.currentTarget)
    const res = await inviteMember(activeOrganization!.id, formData)
    setActionLoading(false)
    if (res.error) {
      alert(res.error)
    } else {
      alert(`Convite gerado! Link (DEV ONLY): /invite?token=${res.token}`)
      setIsInviting(false)
      loadTeam()
    }
  }

  async function handleCreateEmployee(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setActionLoading(true)
    const formData = new FormData(e.currentTarget)
    const res = await createEmployee(activeOrganization!.id, formData)
    setActionLoading(false)
    if (res.error) {
      alert(res.error)
    } else {
      setIsCreatingEmployee(false)
      loadTeam()
    }
  }

  if (!activeOrganization) return <p>Selecione uma organização.</p>
  if (loading) return <p>Carregando equipe...</p>

  if (isInviting) {
    return (
      <div className="space-y-4 max-w-xl">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold">Convidar Membro</h4>
          <Button variant="ghost" onClick={() => setIsInviting(false)}>Cancelar</Button>
        </div>
        <form onSubmit={handleInvite} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" name="email" type="email" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="role">Cargo</Label>
            <select id="role" name="role" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background">
              <option value="professional">Profissional (Barbeiro)</option>
              <option value="receptionist">Recepção</option>
              <option value="manager">Gerente</option>
            </select>
          </div>
          <Button type="submit" disabled={actionLoading}>Enviar Convite</Button>
        </form>
      </div>
    )
  }

  if (isCreatingEmployee) {
    return (
      <div className="space-y-4 max-w-xl">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold">Adicionar Profissional Rápido (Sem Convite)</h4>
          <Button variant="ghost" onClick={() => setIsCreatingEmployee(false)}>Cancelar</Button>
        </div>
        <form onSubmit={handleCreateEmployee} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Nome Completo</Label>
            <Input id="name" name="name" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="display_name">Nome Público (Opcional)</Label>
            <Input id="display_name" name="display_name" />
          </div>
          <Button type="submit" disabled={actionLoading}>Adicionar Profissional</Button>
        </form>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold text-lg">Colaboradores</h4>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsCreatingEmployee(true)}>+ Adicionar Rápido</Button>
          <Button onClick={() => setIsInviting(true)}>+ Enviar Convite</Button>
        </div>
      </div>
      
      {employees.length === 0 && invitations.length === 0 ? (
        <div className="text-center p-8 border border-dashed rounded-md">
          <p className="text-muted-foreground mb-4">Você ainda não adicionou profissionais.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {invitations.map(inv => (
            <div key={inv.id} className="flex items-center justify-between p-4 border rounded-md bg-muted/20">
              <div>
                <p className="font-medium text-muted-foreground">{inv.email} <span className="text-xs uppercase bg-accent px-2 py-1 rounded ml-2">Pendente ({inv.role})</span></p>
              </div>
            </div>
          ))}

          {employees.map(emp => (
            <div key={emp.id} className="flex items-center justify-between p-4 border rounded-md">
              <div>
                <p className="font-medium">{emp.name} {emp.display_name && <span className="text-muted-foreground">({emp.display_name})</span>}</p>
                <p className="text-sm text-muted-foreground">
                  Status: {emp.status === 'active' ? 'Ativo' : 'Inativo'} {emp.user_id ? '✓ App Acesso' : '✗ Apenas Agenda'}
                </p>
              </div>
              <Link href={`/team/${emp.id}`} className={buttonVariants({ variant: "outline" })}>Detalhes</Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
