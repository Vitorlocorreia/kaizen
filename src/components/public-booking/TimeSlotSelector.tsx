'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  Clock,
  Check,
  SunMedium,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Sparkles,
  MapPin,
  Scissors,
  User,
} from 'lucide-react'
import { format, addDays, startOfToday, isSameDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { getPublicTimeSlots } from '@/app/[orgSlug]/actions'
import { BookingProgress } from './BookingProgress'
import { BookingContextBar } from './BookingContextBar'
import { cn } from '@/lib/utils'

export interface TimeSlotSelectorProps {
  orgId: string
  orgSlug: string
  branchId: string
  branchName: string
  serviceId: string
  serviceName: string
  servicePriceCents: number
  serviceDurationMinutes: number
  professionalId: string
  professionalName: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

export function TimeSlotSelector({
  orgId,
  orgSlug,
  branchId,
  branchName,
  serviceId,
  serviceName,
  servicePriceCents,
  serviceDurationMinutes,
  professionalId,
  professionalName,
}: TimeSlotSelectorProps) {
  const router = useRouter()
  const [selectedDate, setSelectedDate] = React.useState<Date>(startOfToday())
  const [selectedSlot, setSelectedSlot] = React.useState<string | null>(null)
  const [slots, setSlots] = React.useState<string[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  // 14 dias a partir de hoje
  const dates = React.useMemo(() => {
    return Array.from({ length: 14 }).map((_, i) => addDays(startOfToday(), i))
  }, [])

  // Buscar slots da data selecionada via Server Action existente
  React.useEffect(() => {
    let active = true
    async function loadSlots() {
      setLoading(true)
      setError(null)
      setSelectedSlot(null) // Reset slot ao trocar de dia

      try {
        const dateStr = format(selectedDate, 'yyyy-MM-dd')
        const res = await getPublicTimeSlots(orgId, branchId, serviceId, professionalId, dateStr)
        if (active) {
          setSlots(res.data || [])
        }
      } catch (err: any) {
        if (active) {
          setError(err.message || 'Erro ao carregar horários disponíveis.')
          setSlots([])
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadSlots()
    return () => {
      active = false
    }
  }, [selectedDate, orgId, branchId, serviceId, professionalId])

  // Agrupamento de slots por período do dia (Manhã < 12h, Tarde 12h-18h, Noite >= 18h)
  const groupedSlots = React.useMemo(() => {
    const morning: string[] = []
    const afternoon: string[] = []
    const evening: string[] = []

    slots.forEach((slotIso) => {
      const timeStr = slotIso.substring(11, 16)
      const hour = parseInt(timeStr.substring(0, 2), 10)

      if (hour < 12) {
        morning.push(slotIso)
      } else if (hour < 18) {
        afternoon.push(slotIso)
      } else {
        evening.push(slotIso)
      }
    })

    return { morning, afternoon, evening }
  }, [slots])

  const handleAdvanceToCheckout = () => {
    if (!selectedSlot) return
    router.push(
      `/${orgSlug}/${branchId}/checkout?service_id=${serviceId}&employee_id=${professionalId}&time=${encodeURIComponent(
        selectedSlot
      )}`
    )
  }

  return (
    <div className="flex flex-col gap-6 fade-in max-w-5xl mx-auto w-full pb-24 sm:pb-12">
      {/* 1. Header de Contexto & Navegação */}
      <div className="space-y-4">
        <div>
          <Link
            href={`/${orgSlug}/${branchId}/services/${serviceId}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--foreground-muted)] hover:text-foreground transition-colors group"
          >
            <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
            <span>Voltar para profissionais</span>
          </Link>
        </div>

        {/* Indicador de Progresso */}
        <BookingProgress currentStep="time" />

        {/* Resumo Contextual */}
        <BookingContextBar
          branchName={branchName}
          serviceName={serviceName}
          servicePriceCents={servicePriceCents}
          serviceDurationMinutes={serviceDurationMinutes}
          professionalName={professionalName}
        />

        {/* Título da Etapa */}
        <div className="p-5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs space-y-1">
          <h1 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-foreground">
            Escolha o melhor horário
          </h1>
          <p className="text-xs text-[var(--foreground-muted)]">
            Selecione o dia e veja a disponibilidade em tempo real para o seu atendimento.
          </p>
        </div>
      </div>

      {/* 2. Grid de Conteúdo Principal & Barra de Resumo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Coluna Esquerda: Seletor de Datas & Grade de Horários */}
        <div className="lg:col-span-8 space-y-6">
          {/* Faixa de Datas (Date Strip) */}
          <div className="p-4 sm:p-5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-[var(--primary)]" />
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-foreground">
                  {format(selectedDate, "MMMM 'de' yyyy", { locale: ptBR })}
                </span>
              </div>

              <span className="text-[11px] text-[var(--foreground-muted)]">
                Próximos 14 dias
              </span>
            </div>

            {/* Scroll Horizontal de Dias */}
            <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none max-w-full">
              {dates.map((d, i) => {
                const isSelected = isSameDay(d, selectedDate)
                const isToday = isSameDay(d, startOfToday())

                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedDate(d)}
                    className={cn(
                      'flex flex-col items-center justify-center min-w-[62px] sm:min-w-[68px] h-20 sm:h-22 rounded-[var(--radius-md)] border transition-all active:scale-95 shrink-0 shadow-2xs group',
                      isSelected
                        ? 'bg-[#8B4513] text-white border-[#8B4513] shadow-xs'
                        : 'bg-[var(--surface-subtle)] text-foreground border-[var(--border)] hover:border-[var(--primary)]/60 hover:bg-[var(--surface)]'
                    )}
                  >
                    <span
                      className={cn(
                        'text-[10px] font-bold uppercase tracking-wider mb-0.5',
                        isSelected ? 'text-white/80' : 'text-[var(--foreground-muted)]'
                      )}
                    >
                      {format(d, 'EEE', { locale: ptBR })}
                    </span>

                    <span className="text-lg sm:text-xl font-serif font-bold leading-tight">
                      {format(d, 'd')}
                    </span>

                    {isToday && (
                      <span
                        className={cn(
                          'text-[9px] font-bold mt-1 px-1.5 py-0.2 rounded-full uppercase tracking-tighter',
                          isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-[var(--primary-soft)] text-[var(--primary)]'
                        )}
                      >
                        Hoje
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Grade de Horários por Período */}
          <div className="p-4 sm:p-5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  Horários para {format(selectedDate, "EEEE, d 'de' MMMM", { locale: ptBR })}
                </h3>
                <p className="text-xs text-[var(--foreground-muted)]">
                  Slots com duração calculada de {serviceDurationMinutes} minutos
                </p>
              </div>

              {slots.length > 0 && (
                <span className="text-xs font-bold text-[var(--primary)] bg-[var(--primary-soft)] px-2.5 py-1 rounded-full">
                  {slots.length} disponíveis
                </span>
              )}
            </div>

            {loading ? (
              /* Loading Skeletons */
              <div className="space-y-4 py-4">
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--foreground-muted)]">
                  <Clock className="h-4 w-4 animate-spin text-[var(--primary)]" />
                  <span>Calculando disponibilidade em tempo real...</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-11 rounded-[var(--radius-sm)] bg-[var(--surface-subtle)]/70 animate-pulse border border-[var(--border-subtle)]"
                    />
                  ))}
                </div>
              </div>
            ) : error ? (
              <div className="p-6 text-center text-xs text-red-600 bg-red-500/5 rounded-md border border-red-500/20">
                {error}
              </div>
            ) : slots.length === 0 ? (
              /* Empty State de Horários */
              <div className="p-8 text-center rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/30 space-y-2">
                <Clock className="h-8 w-8 text-[var(--foreground-subtle)] mx-auto mb-1 stroke-[1.5]" />
                <h4 className="text-sm font-bold text-foreground">
                  Nenhum horário disponível nesta data
                </h4>
                <p className="text-xs text-[var(--foreground-muted)] max-w-xs mx-auto">
                  {professionalName} não possui horários livres para este dia. Por favor, escolha outro dia na faixa acima.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* 1. Manhã */}
                {groupedSlots.morning.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-[var(--foreground-muted)] uppercase tracking-wider">
                      <SunMedium className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Manhã</span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                      {groupedSlots.morning.map((slotIso) => {
                        const time = slotIso.substring(11, 16)
                        const isSelected = selectedSlot === slotIso

                        return (
                          <button
                            key={slotIso}
                            type="button"
                            onClick={() => setSelectedSlot(slotIso)}
                            className={cn(
                              'min-h-[44px] px-3 py-2.5 rounded-[var(--radius-sm)] border text-xs font-bold transition-all shadow-2xs active:scale-95 flex items-center justify-center gap-1.5',
                              isSelected
                                ? 'bg-[#8B4513] text-white border-[#8B4513] shadow-xs scale-102 font-black'
                                : 'bg-[var(--surface)] text-foreground border-[var(--border)] hover:border-[var(--primary)] hover:bg-[var(--surface-subtle)]'
                            )}
                          >
                            {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                            <span>{time}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* 2. Tarde */}
                {groupedSlots.afternoon.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-[var(--foreground-muted)] uppercase tracking-wider">
                      <Sun className="h-3.5 w-3.5 text-amber-500" />
                      <span>Tarde</span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                      {groupedSlots.afternoon.map((slotIso) => {
                        const time = slotIso.substring(11, 16)
                        const isSelected = selectedSlot === slotIso

                        return (
                          <button
                            key={slotIso}
                            type="button"
                            onClick={() => setSelectedSlot(slotIso)}
                            className={cn(
                              'min-h-[44px] px-3 py-2.5 rounded-[var(--radius-sm)] border text-xs font-bold transition-all shadow-2xs active:scale-95 flex items-center justify-center gap-1.5',
                              isSelected
                                ? 'bg-[#8B4513] text-white border-[#8B4513] shadow-xs scale-102 font-black'
                                : 'bg-[var(--surface)] text-foreground border-[var(--border)] hover:border-[var(--primary)] hover:bg-[var(--surface-subtle)]'
                            )}
                          >
                            {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                            <span>{time}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* 3. Noite */}
                {groupedSlots.evening.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-[var(--foreground-muted)] uppercase tracking-wider">
                      <Moon className="h-3.5 w-3.5 text-indigo-500" />
                      <span>Noite</span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                      {groupedSlots.evening.map((slotIso) => {
                        const time = slotIso.substring(11, 16)
                        const isSelected = selectedSlot === slotIso

                        return (
                          <button
                            key={slotIso}
                            type="button"
                            onClick={() => setSelectedSlot(slotIso)}
                            className={cn(
                              'min-h-[44px] px-3 py-2.5 rounded-[var(--radius-sm)] border text-xs font-bold transition-all shadow-2xs active:scale-95 flex items-center justify-center gap-1.5',
                              isSelected
                                ? 'bg-[#8B4513] text-white border-[#8B4513] shadow-xs scale-102 font-black'
                                : 'bg-[var(--surface)] text-foreground border-[var(--border)] hover:border-[var(--primary)] hover:bg-[var(--surface-subtle)]'
                            )}
                          >
                            {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                            <span>{time}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Coluna Direita: Resumo da Reserva & Ação (Desktop) */}
        <div className="hidden lg:block lg:col-span-4 sticky top-24">
          <div className="p-5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs space-y-4">
            <div className="pb-3 border-b border-[var(--border-subtle)]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--primary)] block mb-0.5">
                Resumo da Reserva
              </span>
              <h3 className="font-serif font-bold text-base text-foreground">
                Sua próxima experiência
              </h3>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[var(--primary)] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-foreground block">{branchName}</span>
                  <span className="text-[11px] text-[var(--foreground-muted)]">Unidade escolhida</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Scissors className="h-4 w-4 text-[var(--primary)] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-foreground block">{serviceName}</span>
                  <span className="text-[11px] text-[var(--foreground-muted)]">
                    {serviceDurationMinutes} min • {formatCurrency(servicePriceCents)}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <User className="h-4 w-4 text-[var(--primary)] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-foreground block">{professionalName}</span>
                  <span className="text-[11px] text-[var(--foreground-muted)]">Profissional</span>
                </div>
              </div>

              {selectedSlot && (
                <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--primary-soft)]/40 border border-[var(--primary)]/20 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--primary)]">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Horário Selecionado</span>
                  </div>
                  <div className="text-sm font-serif font-bold text-foreground">
                    {format(selectedDate, "EEEE, d 'de' MMMM", { locale: ptBR })} às{' '}
                    {selectedSlot.substring(11, 16)}
                  </div>
                </div>
              )}
            </div>

            {/* Total e Botão de Avanço */}
            <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--foreground-muted)]">Total previsto</span>
                <span className="text-lg font-bold text-foreground">
                  {formatCurrency(servicePriceCents)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleAdvanceToCheckout}
                disabled={!selectedSlot}
                className={cn(
                  'w-full min-h-[46px] py-3 px-4 rounded-[var(--radius-sm)] text-xs font-bold text-center transition-all shadow-xs flex items-center justify-center gap-2 active:scale-98',
                  selectedSlot
                    ? 'bg-[#8B4513] hover:bg-[#7A3D11] text-white cursor-pointer'
                    : 'bg-[var(--surface-subtle)] text-[var(--foreground-subtle)] border border-[var(--border-subtle)] cursor-not-allowed'
                )}
              >
                <span>{selectedSlot ? 'Continuar para Confirmação' : 'Selecione um Horário'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Barra de Ação Flutuante no Mobile */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[var(--surface)]/95 backdrop-blur-md border-t border-[var(--border)] p-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <div className="flex items-center justify-between gap-3 max-w-md mx-auto">
          <div className="space-y-0.5 min-w-0">
            <span className="text-[10px] uppercase font-bold text-[var(--foreground-muted)] block">
              {selectedSlot ? 'Horário Selecionado' : 'Próxima Etapa'}
            </span>
            <span className="text-xs font-bold text-foreground truncate block">
              {selectedSlot
                ? `${format(selectedDate, 'dd/MM')} às ${selectedSlot.substring(11, 16)}`
                : 'Escolha um horário'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAdvanceToCheckout}
            disabled={!selectedSlot}
            className={cn(
              'min-h-[44px] px-5 py-2.5 rounded-[var(--radius-sm)] text-xs font-bold text-center transition-all shadow-xs flex items-center justify-center gap-1.5 shrink-0 active:scale-95',
              selectedSlot
                ? 'bg-[#8B4513] text-white shadow-xs'
                : 'bg-[var(--surface-subtle)] text-[var(--foreground-subtle)] border border-[var(--border-subtle)] cursor-not-allowed'
            )}
          >
            <span>Continuar</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
