'use client'

import * as React from 'react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { StatusBadge, UIStatus } from '@/components/ui/status-badge'
import { Button } from '@/components/ui/button'
import {
  X,
  User,
  Phone,
  Calendar,
  Clock,
  Scissors,
  Store,
  DollarSign,
  CheckCircle2,
  Play,
  CheckCheck,
  AlertTriangle,
  MessageCircle,
  Loader2,
  CreditCard,
  Ban,
  UserX,
} from 'lucide-react'
import { updateAppointmentStatus } from '@/app/scheduling/actions'
import { useTenant } from '@/lib/tenant'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

export interface AppointmentDetailsDrawerProps {
  open: boolean
  onClose: () => void
  appointment: any | null
  services: any[]
  employees: any[]
  onStatusChangeSuccess?: () => void
  onReschedule?: (appointment: any) => void
  onOpenCheckout?: (appointment: any) => void
}

export function AppointmentDetailsDrawer({
  open,
  onClose,
  appointment,
  services,
  employees,
  onStatusChangeSuccess,
  onReschedule,
  onOpenCheckout,
}: AppointmentDetailsDrawerProps) {
  const { activeOrganization } = useTenant()
  const [isPending, startTransition] = React.useTransition()
  const [pendingAction, setPendingAction] = React.useState<string | null>(null)
  const [showCancelConfirm, setShowCancelConfirm] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)

  // Reset states
  React.useEffect(() => {
    setShowCancelConfirm(false)
    setErrorMsg(null)
    setPendingAction(null)
  }, [appointment, open])

  // Fechar com ESC
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open || !appointment) return null

  const start = parseISO(appointment.scheduled_at)
  const duration = appointment.duration_minutes || appointment.services?.duration_minutes || 30
  const endMs = start.getTime() + duration * 60000
  const end = new Date(endMs)

  const service =
    services.find((s) => s.id === appointment.service_id) || appointment.services
  const employee =
    employees.find((e) => e.id === appointment.employee_id) || appointment.employee_profiles

  const formattedPrice = service?.price
    ? (service.price / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
    : 'R$ 0,00'

  const rawDate = format(start, "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })
  const formattedDate = rawDate.charAt(0).toUpperCase() + rawDate.slice(1)
  const timeRange = `${format(start, 'HH:mm')} - ${format(end, 'HH:mm')}`

  const handleUpdateStatus = (newStatus: string, actionName: string) => {
    if (!activeOrganization) return
    setPendingAction(actionName)
    setErrorMsg(null)

    startTransition(async () => {
      const res = await updateAppointmentStatus(
        activeOrganization.id,
        appointment.id,
        newStatus
      )
      if (res?.error) {
        setErrorMsg(res.error)
        setPendingAction(null)
      } else {
        setShowCancelConfirm(false)
        setPendingAction(null)
        toast.add({
          title: 'Status atualizado',
          description: `Agendamento alterado para ${newStatus}.`,
        } as any)
        onStatusChangeSuccess?.()
        onClose()
      }
    })
  }

  const isCancelled = appointment.status === 'cancelled' || appointment.status === 'no_show'
  const isCompleted = appointment.status === 'completed'
  const isInService =
    appointment.status === 'checked_in' ||
    appointment.status === 'in_service' ||
    appointment.status === 'in_progress'
  const isConfirmed = appointment.status === 'confirmed'
  const isScheduled = appointment.status === 'scheduled'

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/40 backdrop-blur-2xs transition-opacity animate-in fade-in"
      />

      {/* Container Drawer Desktop / Bottom Sheet Mobile */}
      <div
        className={cn(
          'relative z-10 flex flex-col bg-[var(--surface)] shadow-2xl border-[var(--border)]',
          'hidden lg:flex w-[420px] h-full border-l animate-in slide-in-from-right duration-200',
          'max-lg:flex max-lg:w-full max-lg:h-auto max-lg:max-h-[88vh] max-lg:rounded-t-[var(--radius-lg)] max-lg:border-t max-lg:self-end max-lg:animate-in max-lg:slide-in-from-bottom duration-200'
        )}
      >
        {/* Mobile Pull Handle */}
        <div className="flex justify-center pt-2.5 pb-1 lg:hidden">
          <div className="h-1 w-10 rounded-full bg-[var(--border)]" />
        </div>

        {/* Header do Drawer */}
        <div className="flex items-center justify-between border-b border-[var(--border)] p-4 sm:p-5 shrink-0">
          <div className="flex items-center gap-2.5">
            <StatusBadge
              status={appointment.status as UIStatus}
              showIcon={true}
              className="text-xs font-bold px-2 py-0.5"
            />
            <span className="text-xs font-semibold text-[var(--foreground-muted)]">
              {timeRange}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes"
            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-[var(--foreground-muted)] hover:bg-[var(--surface-subtle)] hover:text-foreground transition-all"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Conteúdo */}
        <div className="flex-1 max-lg:flex-initial overflow-y-auto p-4 sm:p-5 space-y-4">
          {errorMsg && (
            <div className="rounded-[var(--radius-sm)] border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-3 text-xs text-[var(--danger)] flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Dados do Cliente */}
          <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-subtle)]/40 p-3.5 space-y-2">
            <span className="text-[10px] font-bold tracking-wider text-[var(--foreground-subtle)] uppercase block">
              Cliente
            </span>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  {appointment.client_name || 'Cliente sem nome'}
                </h3>
                {appointment.client_phone && (
                  <div className="flex items-center gap-2 mt-1">
                    <a
                      href={`tel:${appointment.client_phone}`}
                      className="inline-flex items-center gap-1 text-xs text-[var(--foreground-muted)] hover:text-[var(--primary)] transition-colors font-medium"
                    >
                      <Phone className="h-3 w-3 text-[var(--primary)]" />
                      <span>{appointment.client_phone}</span>
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Dados do Atendimento */}
          <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-subtle)]/40 p-3.5 space-y-3 text-xs">
            <span className="text-[10px] font-bold tracking-wider text-[var(--foreground-subtle)] uppercase block">
              Detalhes do Serviço
            </span>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-0.5">
                <span className="text-[10px] text-[var(--foreground-subtle)] block">Serviço:</span>
                <span className="font-bold text-foreground block truncate">
                  {service?.name || 'Serviço'}
                </span>
                <span className="text-[11px] text-[var(--foreground-muted)]">
                  {duration} minutos
                </span>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] text-[var(--foreground-subtle)] block">Profissional:</span>
                <span className="font-bold text-foreground block truncate">
                  {employee?.name || 'Profissional'}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
              <span className="text-[11px] text-[var(--foreground-muted)]">Valor Previsto:</span>
              <span className="text-sm font-bold text-[var(--primary)]">
                {formattedPrice}
              </span>
            </div>
          </div>
        </div>

        {/* Footer com Ações Rápidas em 1 Toque */}
        <div className="border-t border-[var(--border)] p-4 sm:p-5 bg-[var(--surface)] shrink-0 space-y-2">
          {!isCancelled && !isCompleted && (
            <div className="space-y-2">
              {/* Botão: Cliente Chegou / Iniciar Atendimento */}
              {isScheduled && (
                <Button
                  onClick={() => handleUpdateStatus('confirmed', 'confirmar')}
                  disabled={isPending}
                  className="w-full h-10 text-xs font-semibold gap-2"
                >
                  {isPending && pendingAction === 'confirmar' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  <span>Confirmar Presença</span>
                </Button>
              )}

              {(isScheduled || isConfirmed) && (
                <Button
                  onClick={() => handleUpdateStatus('in_service', 'atender')}
                  disabled={isPending}
                  variant="secondary"
                  className="w-full h-10 text-xs font-semibold gap-2 border border-[var(--border)]"
                >
                  {isPending && pendingAction === 'atender' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Scissors className="h-4 w-4 text-[var(--primary)]" />
                  )}
                  <span>Colocar na Cadeira (Iniciar Atendimento)</span>
                </Button>
              )}

              {/* Botão Concluir Atendimento */}
              {isInService && (
                <Button
                  onClick={() => handleUpdateStatus('completed', 'concluir')}
                  disabled={isPending}
                  className="w-full h-10 text-xs font-semibold gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {isPending && pendingAction === 'concluir' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCheck className="h-4 w-4" />
                  )}
                  <span>Concluir Corte</span>
                </Button>
              )}

              {/* Ações Secundárias: Não Compareceu / Cancelar */}
              <div className="flex items-center gap-2 pt-1">
                <Button
                  onClick={() => handleUpdateStatus('no_show', 'no_show')}
                  disabled={isPending}
                  variant="outline"
                  size="sm"
                  className="flex-1 h-8 text-[11px] font-semibold text-[var(--foreground-muted)] gap-1"
                >
                  <UserX className="h-3 w-3" />
                  <span>Não Compareceu</span>
                </Button>

                <Button
                  onClick={() => handleUpdateStatus('cancelled', 'cancelar')}
                  disabled={isPending}
                  variant="outline"
                  size="sm"
                  className="flex-1 h-8 text-[11px] font-semibold text-[var(--danger)] hover:bg-[var(--danger-soft)] gap-1"
                >
                  <Ban className="h-3 w-3" />
                  <span>Cancelar</span>
                </Button>
              </div>
            </div>
          )}

          {isCompleted && (
            <div className="p-3 rounded-[var(--radius-xs)] bg-emerald-500/10 border border-emerald-500/20 text-center text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              Atendimento concluído com sucesso.
            </div>
          )}

          {isCancelled && (
            <div className="p-3 rounded-[var(--radius-xs)] bg-[var(--surface-subtle)] border border-[var(--border)] text-center text-xs font-semibold text-[var(--foreground-muted)]">
              Agendamento cancelado.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
