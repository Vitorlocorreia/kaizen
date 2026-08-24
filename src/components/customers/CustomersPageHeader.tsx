'use client'

import * as React from 'react'
import { Plus, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createCustomer } from '@/app/(app)/customers/actions'
import { useRouter } from 'next/navigation'

export interface CustomersPageHeaderProps {
  onCustomerCreated?: () => void
}

export function CustomersPageHeader({ onCustomerCreated }: CustomersPageHeaderProps) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState('')
  const [phone, setPhone] = React.useState('')
  const [notes, setNotes] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    setLoading(true)
    setError(null)

    try {
      const res = await createCustomer({
        name: name.trim(),
        phone: phone.trim() || undefined,
        notes: notes.trim() || undefined,
      })

      if (res?.error) {
        setError(res.error)
      } else if (res?.data) {
        setOpen(false)
        setName('')
        setPhone('')
        setNotes('')
        router.refresh()
        onCustomerCreated?.()
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao cadastrar cliente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Clientes
        </h1>
        <p className="text-xs text-[var(--foreground-muted)] sm:text-sm mt-0.5">
          Conheça sua base, acompanhe relacionamentos e identifique oportunidades.
        </p>
      </div>

      <Button
        onClick={() => setOpen(true)}
        className="h-9 gap-1.5 px-4 font-semibold text-xs shrink-0 self-start sm:self-center"
      >
        <UserPlus className="h-4 w-4" />
        <span>Novo Cliente</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleCreate}>
            <DialogHeader>
              <DialogTitle>Cadastrar Novo Cliente</DialogTitle>
              <DialogDescription>
                Insira as informações básicas para iniciar o histórico de relacionamento.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {error && (
                <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--danger-soft)] text-[var(--danger)] text-xs font-medium">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="cust-name" className="text-xs">Nome Completo *</Label>
                <Input
                  id="cust-name"
                  placeholder="Ex: João da Silva"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cust-phone" className="text-xs">Telefone / WhatsApp</Label>
                <Input
                  id="cust-phone"
                  placeholder="(11) 99999-9999"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cust-notes" className="text-xs">Observações Iniciais</Label>
                <Input
                  id="cust-notes"
                  placeholder="Preferências, estilo de corte, etc."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={loading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={!name.trim() || loading}>
                {loading ? 'Salvando...' : 'Salvar Cliente'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
