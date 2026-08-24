'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  MapPin,
  Scissors,
  User,
  Calendar,
  Clock,
  Check,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  Phone,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { createPublicAppointment } from '@/app/[orgSlug]/actions'
import { BookingProgress } from './BookingProgress'
import { cn } from '@/lib/utils'

export interface CheckoutViewProps {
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
  scheduledAtIso: string
}

function formatCurrency(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100)
}

function formatPhoneInput(value: string): string {
  const digits = value.replace(/\D/g, '').substring(0, 11)
  if (digits.length <= 2) return digits.length ? `(${digits}` : ''
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

export function CheckoutView({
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
  scheduledAtIso,
}: CheckoutViewProps) {
  const router = useRouter()
  const [name, setName] = React.useState('')
  const [phone, setPhone] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [isConflict, setIsConflict] = React.useState(false)

  const dateObj = React.useMemo(() => {
    try {
      return parseISO(scheduledAtIso)
    } catch {
      return new Date()
    }
  }, [scheduledAtIso])

  const formattedDate = format(dateObj, "EEEE, d 'de' MMMM", { locale: ptBR })
  const formattedTime = format(dateObj, 'HH:mm')

  const backToTimeUrl = `/${orgSlug}/${branchId}/services/${serviceId}/professionals/${professionalId}`

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return

    setLoading(true)
    setError(null)
    setIsConflict(false)

    try {
      const res = await createPublicAppointment(orgId, {
        branch_id: branchId,
        service_id: serviceId,
        employee_id: professionalId,
        scheduled_at: scheduledAtIso,
        client_name: name.trim(),
        client_phone: phone.trim(),
      })

      if (res?.error) {
        const lowerErr = res.error.toLowerCase()
        if (
          lowerErr.includes('conflito') ||
          lowerErr.includes('indisponível') ||
          lowerErr.includes('horário') ||
          lowerErr.includes('occupied')
        ) {
          setIsConflict(true)
          setError(
            'Este horário acabou de ser reservado por outro cliente. Mas tudo bem, vamos encontrar outro horário para você.'
          )
        } else {
          setError(res.error)
        }
      } else if (res?.success && res.token) {
        router.push(`/booking/${res.token}`)
      }
    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro inesperado ao confirmar sua reserva.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-6 fade-in max-w-5xl mx-auto w-full px-4 sm:px-8 pt-4 pb-28 sm:pb-16 select-none">
      {/* 1. Header de Contexto & Navegação */}
      <div className="space-y-4">
        <div>
          <Link
            href={backToTimeUrl}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#736B5E] hover:text-[#181614] transition-colors group"
          >
            <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform text-[#8B4513]" />
            <span>Voltar para escolha de horário</span>
          </Link>
        </div>

        {/* Indicador de Progresso */}
        <BookingProgress currentStep="checkout" />

        {/* Título da Etapa */}
        <div className="p-5 sm:p-6 rounded-[22px] border border-[#E0D8CB] bg-[#FAF7F2] shadow-xs space-y-1">
          <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#8B4513]">
            <Sparkles className="h-3 w-3 text-[#D4AF37]" />
            <span>Etapa Final • Confirmação</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-tight text-[#181614]">
            Confirme sua experiência Kaizen
          </h1>
          <p className="text-xs text-[#736B5E]">
            Revise os detalhes do ritual e informe seus dados para garantir o seu atendimento exclusivo.
          </p>
        </div>
      </div>

      {/* 2. Grid Principal: Identificação + Resumo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Coluna Esquerda: Formulário de Identificação */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-5 sm:p-6 rounded-[22px] border border-[#E0D8CB] bg-[#FAF7F2] shadow-xs space-y-5">
            <div className="pb-3.5 border-b border-[#EBE3D5] space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B4513] block">
                Identificação Rápida
              </span>
              <h2 className="font-serif font-bold text-lg text-[#181614]">
                Para quem é esta experiência?
              </h2>
              <p className="text-xs text-[#736B5E]">
                Utilizamos seu WhatsApp para enviar o link direto de gerenciamento e lembretes.
              </p>
            </div>

            {/* Tratamento de Erro / Conflito */}
            {error && (
              <div
                className={cn(
                  'p-4 rounded-[16px] text-xs border space-y-2',
                  isConflict
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                )}
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#8B4513]" />
                  <div className="space-y-1">
                    <span className="font-bold block">
                      {isConflict ? 'Horário Indisponível' : 'Atenção'}
                    </span>
                    <p className="leading-relaxed">{error}</p>
                  </div>
                </div>

                {isConflict && (
                  <div className="pt-2">
                    <Link
                      href={backToTimeUrl}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#8B4513] text-white text-[11px] font-bold hover:bg-[#70380E] transition-colors shadow-xs"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Escolher outro horário</span>
                    </Link>
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Campo Nome */}
              <div className="space-y-1.5">
                <label
                  htmlFor="name"
                  className="block text-xs font-bold text-[#736B5E] uppercase tracking-wider"
                >
                  Seu Nome Completo
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8C8275]">
                    <User className="h-4 w-4" />
                  </div>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: João da Silva"
                    className="w-full pl-10 pr-4 py-3.5 min-h-[46px] rounded-[16px] border border-[#E0D8CB] bg-white focus:border-[#8B4513] focus:ring-2 focus:ring-[#8B4513]/20 focus:outline-none text-xs sm:text-sm font-medium text-[#181614] placeholder:text-[#8C8275] transition-all shadow-2xs"
                  />
                </div>
              </div>

              {/* Campo WhatsApp */}
              <div className="space-y-1.5">
                <label
                  htmlFor="phone"
                  className="block text-xs font-bold text-[#736B5E] uppercase tracking-wider"
                >
                  Seu WhatsApp
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8C8275]">
                    <Phone className="h-4 w-4" />
                  </div>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(formatPhoneInput(e.target.value))}
                    placeholder="(81) 99999-9999"
                    className="w-full pl-10 pr-4 py-3.5 min-h-[46px] rounded-[16px] border border-[#E0D8CB] bg-white focus:border-[#8B4513] focus:ring-2 focus:ring-[#8B4513]/20 focus:outline-none text-xs sm:text-sm font-medium text-[#181614] placeholder:text-[#8C8275] transition-all shadow-2xs"
                  />
                </div>
              </div>

              {/* Microcopy de Consentimento */}
              <div className="pt-2 flex items-start gap-2 text-[11px] text-[#736B5E]">
                <ShieldCheck className="h-4 w-4 text-[#8B4513] shrink-0 mt-0.5" />
                <span>
                  Ao confirmar, você concorda em utilizar estes dados para gerenciar sua reserva e
                  receber notificações do atendimento.
                </span>
              </div>

              {/* Botão de Confirmação no Desktop */}
              <div className="pt-3 hidden sm:block">
                <button
                  type="submit"
                  disabled={loading || !name.trim() || phone.replace(/\D/g, '').length < 10}
                  className={cn(
                    'w-full min-h-[50px] py-3.5 px-6 rounded-[16px] text-xs font-bold text-center transition-all shadow-md flex items-center justify-center gap-2 active:scale-98',
                    !loading && name.trim() && phone.replace(/\D/g, '').length >= 10
                      ? 'bg-gradient-to-r from-[#9C4E1B] via-[#8B4513] to-[#70380E] hover:from-[#8B4513] hover:to-[#5E2E0B] text-white cursor-pointer'
                      : 'bg-[#EFEAE1] text-[#A89F91] border border-[#E0D8CB] cursor-not-allowed'
                  )}
                >
                  {loading ? (
                    <>
                      <Clock className="h-4 w-4 animate-spin text-[#D4AF37]" />
                      <span>Confirmando sua reserva...</span>
                    </>
                  ) : (
                    <>
                      <span>Confirmar Agendamento</span>
                      <ArrowRight className="h-4 w-4 text-[#D4AF37]" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Coluna Direita: Resumo Editorial da Reserva */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 sm:p-6 rounded-[22px] border border-[#E0D8CB] bg-[#FAF7F2] shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#EBE3D5]">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B4513] block">
                  Resumo da Reserva
                </span>
                <h3 className="font-serif font-bold text-base text-[#181614]">
                  Sua próxima experiência
                </h3>
              </div>

              <Link
                href={backToTimeUrl}
                className="text-[11px] font-bold text-[#8B4513] hover:underline"
              >
                Alterar
              </Link>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#8B4513] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-[#181614] block">{branchName}</span>
                  <span className="text-[11px] text-[#736B5E]">Unidade escolhida</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Scissors className="h-4 w-4 text-[#8B4513] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-[#181614] block">{serviceName}</span>
                  <span className="text-[11px] text-[#736B5E]">
                    {serviceDurationMinutes} minutos de atendimento
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <User className="h-4 w-4 text-[#8B4513] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-[#181614] block">{professionalName}</span>
                  <span className="text-[11px] text-[#736B5E]">
                    Barbeiro Especialista
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-[16px] bg-[#EFEAE1] border border-[#E0D8CB] space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#8B4513]">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Data e Horário</span>
                </div>
                <div className="text-sm font-serif font-black text-[#181614] capitalize">
                  {formattedDate} às {formattedTime}
                </div>
              </div>
            </div>

            {/* Total */}
            <div className="pt-3.5 border-t border-[#EBE3D5] flex items-center justify-between">
              <span className="text-xs font-bold text-[#736B5E]">
                Valor Previsto
              </span>
              <span className="text-xl font-serif font-black text-[#181614]">
                {formatCurrency(servicePriceCents)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Barra de Ação Flutuante no Mobile */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#FAF7F2]/95 backdrop-blur-md border-t border-[#E0D8CB] p-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-xl">
        <div className="flex items-center justify-between gap-3 max-w-md mx-auto">
          <div className="space-y-0.5 min-w-0">
            <span className="text-[10px] uppercase font-bold text-[#736B5E] block">
              Total Previsto
            </span>
            <span className="text-base font-serif font-black text-[#181614] truncate block">
              {formatCurrency(servicePriceCents)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading || !name.trim() || phone.replace(/\D/g, '').length < 10}
            className={cn(
              'min-h-[46px] px-6 py-2.5 rounded-[14px] text-xs font-bold text-center transition-all shadow-md flex items-center justify-center gap-1.5 shrink-0 active:scale-95',
              !loading && name.trim() && phone.replace(/\D/g, '').length >= 10
                ? 'bg-gradient-to-r from-[#9C4E1B] via-[#8B4513] to-[#70380E] text-white shadow-xs'
                : 'bg-[#EFEAE1] text-[#A89F91] border border-[#E0D8CB] cursor-not-allowed'
            )}
          >
            {loading ? (
              <span>Confirmando...</span>
            ) : (
              <>
                <span>Confirmar</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#D4AF37]" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
