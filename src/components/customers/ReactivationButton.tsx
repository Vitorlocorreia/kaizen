'use client'

import * as React from 'react'
import { Button } from '@/components/ui/button'
import { logReactivationAttempt, getPublicBookingLink } from '@/lib/crm/reactivation-actions'
import { useRouter } from 'next/navigation'
import { MessageSquarePlus, Clock, Sparkles, Send, Loader2 } from 'lucide-react'
import { toast } from '@/components/ui/toast'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

export interface ReactivationButtonProps {
  customerId: string
  customerName: string
  customerPhone?: string | null
  isOnCooldown: boolean
}

export function ReactivationButton({
  customerId,
  customerName,
  customerPhone,
  isOnCooldown,
}: ReactivationButtonProps) {
  const [openModal, setOpenModal] = React.useState(false)
  const [message, setMessage] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const [publicLink, setPublicLink] = React.useState('')
  const router = useRouter()

  React.useEffect(() => {
    async function loadLink() {
      try {
        const link = await getPublicBookingLink()
        setPublicLink(link || '')
        setMessage(
          `Olá ${customerName}, tudo bem? Sentimos sua falta na barbearia! Que tal agendar seu próximo horário? Segue nosso link: ${link || ''}`
        )
      } catch (e) {
        console.error('Error loading booking link:', e)
      }
    }
    loadLink()
  }, [customerName])

  const handleOpenDialog = () => {
    if (!customerPhone) {
      toast.add({
        title: 'Telefone não cadastrado',
        description: 'Cadastre o WhatsApp do cliente para iniciar a reativação.',
        variant: 'destructive',
      } as any)
      return
    }
    setOpenModal(true)
  }

  const handleSendReactivation = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!customerPhone) return

    setLoading(true)
    try {
      const { error } = await logReactivationAttempt(customerId)
      if (error) {
        toast.add({
          title: 'Erro na reativação',
          description: error,
          variant: 'destructive',
        } as any)
        return
      }

      // Abre o WhatsApp Web / App com a mensagem formatada
      const cleanPhone = customerPhone.replace(/\D/g, '')
      const encodedText = encodeURIComponent(message)
      window.open(`https://wa.me/55${cleanPhone}?text=${encodedText}`, '_blank')

      toast.add({
        title: 'Reativação registrada',
        description: 'Tentativa de contato salva no histórico com cooldown de 7 dias.',
      } as any)

      setOpenModal(false)
      router.refresh()
    } catch (err: any) {
      toast.add({
        title: 'Erro inesperado',
        description: err.message || 'Falha ao iniciar reativação.',
        variant: 'destructive',
      } as any)
    } finally {
      setLoading(false)
    }
  }

  if (isOnCooldown) {
    return (
      <Button
        variant="outline"
        size="sm"
        disabled
        className="h-9 gap-1.5 text-xs text-[var(--foreground-muted)] border-[var(--border)] bg-[var(--surface-subtle)]/50 cursor-not-allowed opacity-75"
        title="O cliente foi contatado recentemente. Aguarde 7 dias para novo disparo."
      >
        <Clock className="h-3.5 w-3.5 text-amber-500" />
        <span>Em Resfriamento (7d)</span>
      </Button>
    )
  }

  return (
    <>
      <Button
        size="sm"
        onClick={handleOpenDialog}
        disabled={!customerPhone}
        className="h-9 gap-1.5 px-3.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs transition-all active:scale-[0.99]"
      >
        <MessageSquarePlus className="h-3.5 w-3.5" />
        <span>Reativar no WhatsApp</span>
      </Button>

      {/* Modal de Confirmação e Personalização do Disparo */}
      <Dialog open={openModal} onOpenChange={setOpenModal}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleSendReactivation}>
            <DialogHeader>
              <DialogTitle className="text-sm font-bold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-600" />
                <span>Reativar Cliente via WhatsApp</span>
              </DialogTitle>
              <DialogDescription className="text-xs">
                Revise o texto da mensagem antes de abrir a conversa no WhatsApp. Ao confirmar, o sistema registrará a tentativa de contato no histórico.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 py-3">
              <div className="space-y-1.5">
                <Label htmlFor="reactivation-msg" className="text-xs font-semibold">
                  Mensagem de Reativação
                </Label>
                <textarea
                  id="reactivation-msg"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="flex min-h-[90px] w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--primary)] resize-none"
                  required
                />
              </div>

              <div className="p-2.5 rounded-[var(--radius-xs)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[11px] text-[var(--foreground-muted)] space-y-1">
                <p>
                  <strong>Destinatário:</strong> {customerName} ({customerPhone})
                </p>
                <p className="text-[10px] text-[var(--foreground-subtle)]">
                  Após o envio, um cooldown de 7 dias será ativado para evitar spam.
                </p>
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpenModal(false)}
                disabled={loading}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={loading || !message.trim()}
                className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Abrindo...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    <span>Enviar no WhatsApp</span>
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
