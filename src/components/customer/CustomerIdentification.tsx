'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  Phone,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  KeyRound,
  AlertCircle,
  Clock,
  Sparkles,
  Scissors,
} from 'lucide-react'
import { requestCustomerAccessCode, verifyCustomerAccessCode } from '@/app/[orgSlug]/customer/actions'
import { cn } from '@/lib/utils'

export interface CustomerIdentificationProps {
  orgId: string
  orgSlug: string
  orgName: string
  onSuccess?: () => void
  className?: string
}

function formatPhoneInput(value: string): string {
  const digits = value.replace(/\D/g, '').substring(0, 11)
  if (digits.length <= 2) return digits.length ? `(${digits}` : ''
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

export function CustomerIdentification({
  orgId,
  orgSlug,
  orgName,
  onSuccess,
  className,
}: CustomerIdentificationProps) {
  const [step, setStep] = React.useState<'phone' | 'code'>('phone')
  const [phone, setPhone] = React.useState('')
  const [code, setCode] = React.useState('')
  const [maskedPhone, setMaskedPhone] = React.useState('')
  const [customerName, setCustomerName] = React.useState('')
  const [devHint, setDevHint] = React.useState<string | undefined>()
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return

    setLoading(true)
    setError(null)

    try {
      const res = await requestCustomerAccessCode(orgId, phone)
      if (res.error) {
        setError(res.error)
      } else if (res.success) {
        setMaskedPhone(res.maskedPhone || phone)
        setCustomerName(res.customerName || 'Cliente')
        setDevHint(res.devCodeHint)
        setStep('code')
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao conectar ao servidor.')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return

    setLoading(true)
    setError(null)

    try {
      const res = await verifyCustomerAccessCode(orgId, phone, code)
      if (res.error) {
        setError(res.error)
      } else if (res.success) {
        if (onSuccess) onSuccess()
        else window.location.reload()
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao verificar código.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={cn('p-6 sm:p-8 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] shadow-md space-y-6 max-w-md mx-auto w-full fade-in', className)}>
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center mx-auto shadow-2xs">
          <ShieldCheck className="h-6 w-6 stroke-[2.2]" />
        </div>

        <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--primary)] block">
          Área Exclusiva do Cliente
        </span>
        <h2 className="font-serif font-bold text-xl sm:text-2xl text-foreground">
          {step === 'phone' ? 'Acesse seus Agendamentos' : `Olá, ${customerName}!`}
        </h2>
        <p className="text-xs text-[var(--foreground-muted)] max-w-xs mx-auto leading-relaxed">
          {step === 'phone'
            ? `Informe seu WhatsApp para gerenciar suas reservas na ${orgName}.`
            : `Digite o código de 6 dígitos que enviamos para ${maskedPhone}.`}
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-[var(--radius-sm)] bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-300 text-xs flex items-start gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{error}</p>
        </div>
      )}

      {step === 'phone' ? (
        <form onSubmit={handleRequestCode} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="customer-phone"
              className="block text-xs font-bold text-foreground uppercase tracking-wider"
            >
              Seu WhatsApp
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--foreground-subtle)]">
                <Phone className="h-4 w-4" />
              </div>
              <input
                id="customer-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(formatPhoneInput(e.target.value))}
                placeholder="(00) 00000-0000"
                className="w-full pl-10 pr-4 py-3 min-h-[46px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-subtle)] focus:bg-[var(--surface)] focus:border-[var(--primary)] focus:outline-none text-xs sm:text-sm font-medium text-foreground transition-all shadow-2xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || phone.replace(/\D/g, '').length < 10}
            className={cn(
              'w-full min-h-[46px] py-3 px-4 rounded-[var(--radius-sm)] text-xs font-bold text-center transition-all shadow-xs flex items-center justify-center gap-2 active:scale-98',
              !loading && phone.replace(/\D/g, '').length >= 10
                ? 'bg-[#8B4513] hover:bg-[#7A3D11] text-white cursor-pointer'
                : 'bg-[var(--surface-subtle)] text-[var(--foreground-subtle)] border border-[var(--border-subtle)] cursor-not-allowed'
            )}
          >
            {loading ? (
              <>
                <Clock className="h-4 w-4 animate-spin" />
                <span>Verificando...</span>
              </>
            ) : (
              <>
                <span>Continuar</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyCode} className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="verification-code"
                className="block text-xs font-bold text-foreground uppercase tracking-wider"
              >
                Código de 6 Dígitos
              </label>
              <button
                type="button"
                onClick={() => setStep('phone')}
                className="text-[11px] font-bold text-[var(--primary)] hover:underline"
              >
                Trocar número
              </button>
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--foreground-subtle)]">
                <KeyRound className="h-4 w-4" />
              </div>
              <input
                id="verification-code"
                type="text"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full pl-10 pr-4 py-3 min-h-[46px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-subtle)] focus:bg-[var(--surface)] focus:border-[var(--primary)] focus:outline-none text-base font-mono font-bold tracking-widest text-center text-foreground transition-all shadow-2xs"
              />
            </div>

            {devHint && (
              <p className="text-[10px] text-[var(--foreground-muted)] text-center">
                Dica em desenvolvimento: digite <span className="font-mono font-bold">{devHint}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || code.length < 6}
            className={cn(
              'w-full min-h-[46px] py-3 px-4 rounded-[var(--radius-sm)] text-xs font-bold text-center transition-all shadow-xs flex items-center justify-center gap-2 active:scale-98',
              !loading && code.length >= 6
                ? 'bg-[#8B4513] hover:bg-[#7A3D11] text-white cursor-pointer'
                : 'bg-[var(--surface-subtle)] text-[var(--foreground-subtle)] border border-[var(--border-subtle)] cursor-not-allowed'
            )}
          >
            {loading ? (
              <>
                <Clock className="h-4 w-4 animate-spin" />
                <span>Validando código...</span>
              </>
            ) : (
              <>
                <span>Acessar Minhas Reservas</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      )}

      <div className="pt-2 text-center">
        <Link
          href={`/${orgSlug}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-[var(--foreground-muted)] hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Voltar para a barbearia</span>
        </Link>
      </div>
    </div>
  )
}
