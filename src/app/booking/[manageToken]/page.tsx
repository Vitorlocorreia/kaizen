import { getPublicAppointment } from '../../[orgSlug]/actions'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  CheckCircle2,
  CalendarX2,
  MapPin,
  Scissors,
  User,
  Calendar,
  Clock,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Crown,
} from 'lucide-react'
import { CancelButton } from './CancelButton'

export default async function BookingManagementPage({
  params,
}: {
  params: Promise<{ manageToken: string }>
}) {
  const { manageToken } = await params

  const { data, error } = await getPublicAppointment(manageToken)

  if (error || !data) {
    notFound()
  }

  const { status, scheduled_at, services, employee_profiles, branches, organizations, client_name } = data as any

  const isCancelled = status === 'cancelled'
  const isPast = new Date(scheduled_at) < new Date()

  const dateObj = parseISO(scheduled_at)
  const formattedDate = format(dateObj, "EEEE, d 'de' MMMM", { locale: ptBR })
  const formattedTime = format(dateObj, 'HH:mm')

  const branch = Array.isArray(branches) ? branches[0] : branches
  const service = Array.isArray(services) ? services[0] : services
  const professional = Array.isArray(employee_profiles) ? employee_profiles[0] : employee_profiles
  const org = Array.isArray(organizations) ? organizations[0] : organizations
  const orgSlug = org?.slug || 'barbearia-teste'
  const orgName = org?.name || 'Kaizen Barbershop'

  return (
    <div className="min-h-screen bg-[var(--background)] font-sans text-foreground flex flex-col items-center justify-center p-4 sm:p-6 fade-in selection:bg-[var(--primary)] selection:text-white">
      <div className="w-full max-w-lg space-y-6">
        {/* Card Principal do Voucher */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius-lg)] p-6 sm:p-8 shadow-md space-y-6 relative overflow-hidden">
          {/* Faixa decorativa superior */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#8B4513]" />

          {/* Header de Status */}
          <div className="flex flex-col items-center text-center space-y-3 pt-2">
            {isCancelled ? (
              <div className="w-16 h-16 rounded-full bg-red-500/10 text-red-600 flex items-center justify-center shadow-2xs">
                <CalendarX2 className="w-8 h-8 stroke-[2]" />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#8B4513]/10 text-[#8B4513] flex items-center justify-center shadow-2xs">
                <CheckCircle2 className="w-8 h-8 stroke-[2.2]" />
              </div>
            )}

            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--primary)] block">
                {isCancelled ? 'Status da Reserva' : 'Voucher Oficial Kaizen'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-foreground">
                {isCancelled ? 'Agendamento Cancelado' : 'Reserva Confirmada!'}
              </h1>
              <p className="text-xs text-[var(--foreground-muted)] max-w-xs mx-auto">
                Olá, <span className="font-bold text-foreground">{client_name.split(' ')[0]}</span>!{' '}
                {!isCancelled
                  ? 'Seu horário está garantido e aguardamos sua visita.'
                  : 'Este atendimento foi cancelado com sucesso.'}
              </p>
            </div>
          </div>

          {/* Bloco de Detalhes da Reserva */}
          <div className="p-5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] space-y-3.5 text-xs">
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-[var(--primary)] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-foreground block">{branch?.name || 'Unidade'}</span>
                <span className="text-[11px] text-[var(--foreground-muted)]">
                  {branch?.address || 'Endereço da unidade'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Scissors className="h-4 w-4 text-[var(--primary)] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-foreground block">{service?.name || 'Serviço'}</span>
                <span className="text-[11px] text-[var(--foreground-muted)]">
                  {service?.duration_minutes} minutos
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <User className="h-4 w-4 text-[var(--primary)] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-foreground block">
                  {professional?.display_name || professional?.name || 'Profissional'}
                </span>
                <span className="text-[11px] text-[var(--foreground-muted)]">Barbeiro</span>
              </div>
            </div>

            <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--primary-soft)]/50 border border-[var(--primary)]/20 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[var(--primary)]">
                <Calendar className="h-4 w-4" />
                <span className="font-serif font-bold capitalize text-foreground">
                  {formattedDate} às {formattedTime}
                </span>
              </div>

              <span className="text-[10px] font-bold uppercase bg-[#8B4513] text-white px-2 py-0.5 rounded-full">
                Confirmado
              </span>
            </div>
          </div>

          {/* Token de Gestão & Ações */}
          <div className="space-y-4 pt-2 border-t border-[var(--border-subtle)]">
            <div className="flex items-center justify-between text-[11px] text-[var(--foreground-muted)]">
              <span>Código da Reserva:</span>
              <span className="font-mono font-bold text-foreground">
                {manageToken.substring(0, 8).toUpperCase()}
              </span>
            </div>

            {!isCancelled && !isPast && (
              <div className="space-y-2">
                <CancelButton token={manageToken} />
              </div>
            )}
          </div>
        </div>

        {/* 2. Ponte para a Área do Cliente & Clube Kaizen */}
        {!isCancelled && (
          <div className="p-5 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#181614] text-[#D4AF37] flex items-center justify-center shrink-0 shadow-2xs">
                <Crown className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <h3 className="font-serif font-bold text-sm sm:text-base text-foreground">
                  Sua Área Exclusiva na {orgName}
                </h3>
                <p className="text-xs text-[var(--foreground-muted)]">
                  Acompanhe seus horários, histórico e sua evolução no Clube Kaizen.
                </p>
              </div>
            </div>

            <Link
              href={`/${orgSlug}/customer`}
              className="w-full min-h-[46px] py-3 px-4 rounded-[var(--radius-sm)] bg-[#8B4513] hover:bg-[#7A3D11] text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 active:scale-98"
            >
              <span>Ver Minha Área do Cliente</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Voltar para o Início */}
        <div className="text-center pt-2">
          <Link
            href={`/${orgSlug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--foreground-muted)] hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Voltar para o início da barbearia</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
