'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { updateOrganization } from './actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useTenant } from '@/lib/tenant'

export function OrganizationForm({ organization }: { organization: any }) {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const { activeOrganization } = useTenant()

  if (!activeOrganization) return null;

  async function action(formData: FormData) {
    startTransition(async () => {
      const res = await updateOrganization(activeOrganization!.id, formData)
      if (res.error) {
        alert(res.error) // Replace with toast in the future
      } else {
        alert('Configurações salvas!')
      }
    })
  }

  return (
    <form action={action} className="space-y-4 max-w-xl">
      <div className="grid gap-2">
        <Label htmlFor="name">Nome da Barbearia</Label>
        <Input id="name" name="name" defaultValue={organization.name} required />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="slug">Identificador (Slug) - Usado no link do portal</Label>
        <Input id="slug" name="slug" defaultValue={organization.slug} required />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="phone">Telefone</Label>
        <Input id="phone" name="phone" defaultValue={organization.phone || ''} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="email">E-mail de Contato</Label>
        <Input id="email" name="email" type="email" defaultValue={organization.email || ''} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="document">CNPJ / CPF</Label>
        <Input id="document" name="document" defaultValue={organization.document || ''} />
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? 'Salvando...' : 'Salvar Configurações'}
      </Button>
    </form>
  )
}
