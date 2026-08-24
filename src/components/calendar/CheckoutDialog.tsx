'use client'

import React, { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { processCheckout } from '@/lib/finance/checkout-actions'
import { formatCurrency, parseCurrency } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

export function CheckoutDialog({
  open,
  onOpenChange,
  appointment,
  onSuccess
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  appointment: any
  onSuccess: () => void
}) {
  const [discountDisplay, setDiscountDisplay] = useState('0,00')
  const [additionDisplay, setAdditionDisplay] = useState('0,00')
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!appointment) return null

  const basePriceCents = appointment.services?.price || 0
  const discountCents = parseCurrency(discountDisplay)
  const additionCents = parseCurrency(additionDisplay)
  const finalPriceCents = basePriceCents - discountCents + additionCents

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (finalPriceCents < 0) {
      setError('Valor final não pode ser negativo.')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      await processCheckout({
        appointmentId: appointment.id,
        paymentMethod: paymentMethod as any,
        discountCents,
        additionCents
      })
      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Falha ao processar checkout.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Checkout do Atendimento</DialogTitle>
          <DialogDescription>
            Confirme os valores e o método de pagamento para concluir.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="flex justify-between items-center py-2 border-b">
            <span className="font-medium">Serviço Base</span>
            <span>{formatCurrency(basePriceCents)}</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Desconto</Label>
              <Input
                value={discountDisplay}
                onChange={(e) => setDiscountDisplay(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Acréscimo</Label>
              <Input
                value={additionDisplay}
                onChange={(e) => setAdditionDisplay(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2 col-span-2">
              <Label>Método de Pagamento</Label>
              <select 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value)}
                disabled={isSubmitting}
                required
              >
                <option value="cash">Dinheiro</option>
                <option value="pix">PIX</option>
                <option value="credit">Cartão de Crédito</option>
                <option value="debit">Cartão de Débito</option>
              </select>
            </div>
          </div>

          <div className="flex justify-between items-center py-4 bg-muted/50 px-4 rounded-lg mt-4">
            <span className="font-bold text-lg">Valor Final</span>
            <span className="font-bold text-2xl text-primary">{formatCurrency(finalPriceCents)}</span>
          </div>

          {error && <div className="text-red-500 text-sm font-medium p-3 bg-red-50 rounded-md border border-red-200">{error}</div>}

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting || finalPriceCents < 0} className="bg-green-600 hover:bg-green-700 text-white">
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirmar Pagamento
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
