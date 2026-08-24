'use client'

import React, { useState, useEffect, useTransition } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createAppointment, updateAppointment, cancelAppointment, getAvailableTimeSlots } from '@/app/scheduling/actions'
import { useTenant } from '@/lib/tenant'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Loader2 } from 'lucide-react'
import { CustomerSearch } from '@/components/customers/CustomerSearch'
import { CheckoutDialog } from './CheckoutDialog'
import { processRefund } from '@/lib/finance/checkout-actions'

export function AppointmentDialog({ 
  open, 
  onOpenChange, 
  services, 
  employees, 
  selectedDate, 
  existingAppointment, 
  onSuccess 
}: any) {
  const { activeOrganization, activeBranch } = useTenant()
  
  const [customerId, setCustomerId] = useState<string | null>(existingAppointment?.customer_id || null)
  const [clientName, setClientName] = useState(existingAppointment?.client_name || '')
  const [clientPhone, setClientPhone] = useState(existingAppointment?.client_phone || '')
  const [serviceId, setServiceId] = useState(existingAppointment?.services?.id || (services.length > 0 ? services[0].id : ''))
  const [employeeId, setEmployeeId] = useState(existingAppointment?.employee_id || (employees.length > 0 ? employees[0].id : ''))
  const [date, setDate] = useState(existingAppointment ? parseISO(existingAppointment.scheduled_at) : selectedDate)
  const [selectedSlot, setSelectedSlot] = useState<string>(existingAppointment?.scheduled_at || '')
  
  const [slots, setSlots] = useState<string[]>([])
  const [isFetchingSlots, startFetchingSlots] = useTransition()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showCheckout, setShowCheckout] = useState(false)

  const isEdit = !!existingAppointment

  const handleRefund = async () => {
    if (!confirm('ATENÇÃO: Tem certeza que deseja estornar este pagamento? O valor será removido do caixa atual.')) return;
    setIsSubmitting(true)
    setError(null)
    try {
      await processRefund({ appointmentId: existingAppointment.id })
      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Falha ao estornar pagamento.')
    } finally {
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    if (!activeOrganization || !activeBranch || !serviceId || !employeeId || !date) return;
    
    startFetchingSlots(async () => {
      const dateIso = format(date, 'yyyy-MM-dd')
      const res = await getAvailableTimeSlots(activeOrganization.id, activeBranch.id, employeeId, serviceId, dateIso)
      if (res.data) {
        // If edit, inject the current appointment slot into available slots if not present so it can be re-selected
        if (isEdit && existingAppointment.scheduled_at && !res.data.includes(existingAppointment.scheduled_at)) {
          // Verify it's on the same day
          if (format(parseISO(existingAppointment.scheduled_at), 'yyyy-MM-dd') === dateIso) {
             res.data.push(existingAppointment.scheduled_at)
             res.data.sort()
          }
        }
        setSlots(res.data)
      }
    })
  }, [activeOrganization, activeBranch, serviceId, employeeId, date, isEdit, existingAppointment])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeOrganization || !activeBranch || !selectedSlot) {
      setError('Por favor, selecione um horário.')
      return
    }

    setIsSubmitting(true)
    setError(null)

    const formData = new FormData()
    formData.append('branch_id', activeBranch.id)
    formData.append('employee_id', employeeId)
    if (customerId) formData.append('customer_id', customerId)
    formData.append('client_name', clientName)
    if (clientPhone) formData.append('client_phone', clientPhone)
    formData.append('service_id', serviceId)
    formData.append('scheduled_at', selectedSlot)

    let res
    if (isEdit) {
      // If we are just rescheduling or updating
      res = await updateAppointment(activeOrganization.id, existingAppointment.id, selectedSlot)
    } else {
      res = await createAppointment(activeOrganization.id, formData)
    }

    if (res.error) {
      setError(res.error)
      // If conflict error, refresh slots
      if (res.error.includes('ocupado') || res.error.includes('bloqueado')) {
        startFetchingSlots(async () => {
          const dateIso = format(date, 'yyyy-MM-dd')
          const updatedSlots = await getAvailableTimeSlots(activeOrganization.id, activeBranch.id, employeeId, serviceId, dateIso)
          if (updatedSlots.data) setSlots(updatedSlots.data)
        })
        setSelectedSlot('')
      }
    } else {
      onSuccess()
    }
    setIsSubmitting(false)
  }

  const handleCancel = async () => {
    if (!confirm('Tem certeza que deseja cancelar este agendamento?')) return;
    setIsSubmitting(true)
    const res = await cancelAppointment(activeOrganization!.id, existingAppointment.id)
    if (res.error) {
      setError(res.error)
    } else {
      onSuccess()
    }
    setIsSubmitting(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Editar Agendamento' : 'Novo Agendamento'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Remarque ou cancele este agendamento.' : 'Preencha os dados para criar um novo agendamento.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 col-span-2">
              <Label>Cliente</Label>
              {isEdit ? (
                <Input 
                  value={clientName} 
                  disabled
                />
              ) : (
                <CustomerSearch 
                  disabled={isSubmitting}
                  onSelect={(customer) => {
                    if (customer) {
                      setCustomerId(customer.id)
                      setClientName(customer.name)
                      setClientPhone(customer.phone || '')
                    } else {
                      setCustomerId(null)
                      setClientName('')
                      setClientPhone('')
                    }
                  }}
                />
              )}
            </div>
            
            <div className="space-y-2 col-span-2">
              <Label>Serviço</Label>
              <select 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                value={serviceId}
                onChange={e => setServiceId(e.target.value)}
                disabled={isEdit || isSubmitting}
                required
              >
                <option value="">Selecione um serviço</option>
                {services.map((s: any) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.duration_minutes} min)</option>
                ))}
              </select>
            </div>

            <div className="space-y-2 col-span-2">
              <Label>Profissional</Label>
              <select 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                value={employeeId}
                onChange={e => setEmployeeId(e.target.value)}
                disabled={isEdit || isSubmitting}
                required
              >
                <option value="">Selecione um profissional</option>
                {employees.map((e: any) => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2 col-span-2">
              <Label>Data</Label>
              <Input 
                type="date" 
                value={format(date, 'yyyy-MM-dd')}
                onChange={e => {
                   if(e.target.value) setDate(parseISO(e.target.value))
                }}
                disabled={isSubmitting}
                required
              />
            </div>
            
            <div className="space-y-2 col-span-2">
              <Label>Horário</Label>
              {isFetchingSlots ? (
                <div className="h-10 flex items-center text-sm text-muted-foreground"><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Buscando horários...</div>
              ) : slots.length === 0 ? (
                <div className="text-sm text-red-500">Nenhum horário disponível para este dia.</div>
              ) : (
                <div className="grid grid-cols-4 gap-2 mt-2 max-h-[160px] overflow-y-auto p-1">
                  {slots.map(slot => (
                    <div 
                      key={slot}
                      onClick={() => !isSubmitting && setSelectedSlot(slot)}
                      className={`text-center py-2 rounded-md border cursor-pointer text-sm transition-colors ${selectedSlot === slot ? 'bg-primary text-primary-foreground border-primary' : 'hover:border-primary'}`}
                    >
                      {format(parseISO(slot), 'HH:mm')}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {error && <div className="text-red-500 text-sm font-medium p-2 bg-red-50 rounded">{error}</div>}

          <div className="flex justify-end gap-3 pt-4">
            {isEdit && existingAppointment.status !== 'cancelled' && existingAppointment.payment_status === 'pending' && (
              <Button type="button" variant="destructive" onClick={handleCancel} disabled={isSubmitting}>
                Cancelar Agendamento
              </Button>
            )}
            {isEdit && existingAppointment.payment_status === 'paid' && (
              <Button type="button" variant="destructive" onClick={handleRefund} disabled={isSubmitting}>
                Estornar Pagamento
              </Button>
            )}
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Sair
            </Button>
            {(!isEdit || existingAppointment.payment_status === 'pending') && (
              <Button type="submit" disabled={isSubmitting || !selectedSlot}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEdit ? 'Remarcar' : 'Agendar'}
              </Button>
            )}
            {isEdit && existingAppointment.payment_status === 'pending' && existingAppointment.status !== 'cancelled' && (
              <Button type="button" className="bg-green-600 hover:bg-green-700 text-white" onClick={() => setShowCheckout(true)} disabled={isSubmitting}>
                Fazer Checkout
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
      {showCheckout && (
        <CheckoutDialog 
          open={showCheckout} 
          onOpenChange={setShowCheckout} 
          appointment={existingAppointment} 
          onSuccess={() => {
            setShowCheckout(false)
            onSuccess()
          }} 
        />
      )}
    </Dialog>
  )
}
