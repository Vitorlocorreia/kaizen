'use client'

import * as React from 'react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { User, Phone, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react'
import { createPublicAppointment } from '../../actions'

export function CheckoutForm({
  orgId,
  orgSlug,
  branchId,
  serviceId,
  employeeId,
  time,
}: {
  orgId: string
  orgSlug: string
  branchId: string
  serviceId: string
  employeeId: string
  time: string
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const client_name = formData.get('name') as string
    const client_phone = formData.get('phone') as string

    try {
      const res = await createPublicAppointment(orgId, {
        branch_id: branchId,
        service_id: serviceId,
        employee_id: employeeId,
        scheduled_at: time,
        client_name,
        client_phone,
      })

      if (res?.error) {
        setError(res.error)
      } else if (res?.success && res.token) {
        router.push(`/booking/${res.token}`)
      }
    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro inesperado ao confirmar.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 select-none">
      {error && (
        <div className="p-4 bg-rose-50 text-rose-800 rounded-[14px] text-xs font-bold border border-rose-200 shadow-2xs">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {/* Campo Nome */}
        <div className="space-y-1.5">
          <label htmlFor="name" className="block text-xs font-bold uppercase tracking-wider text-[#736B5E]">
            Seu Nome Completo
          </label>
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C8275]" />
            <input
              id="name"
              name="name"
              type="text"
              required
              className="w-full pl-11 pr-4 py-3.5 bg-[#FAF7F2] border border-[#E0D8CB] rounded-[16px] text-sm text-[#181614] placeholder:text-[#8C8275] focus:outline-none focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] focus:bg-white shadow-2xs transition-all font-medium"
              placeholder="Ex: João da Silva"
            />
          </div>
        </div>

        {/* Campo WhatsApp */}
        <div className="space-y-1.5">
          <label htmlFor="phone" className="block text-xs font-bold uppercase tracking-wider text-[#736B5E]">
            WhatsApp para Notificações
          </label>
          <div className="relative">
            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C8275]" />
            <input
              id="phone"
              name="phone"
              type="tel"
              required
              className="w-full pl-11 pr-4 py-3.5 bg-[#FAF7F2] border border-[#E0D8CB] rounded-[16px] text-sm text-[#181614] placeholder:text-[#8C8275] focus:outline-none focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] focus:bg-white shadow-2xs transition-all font-medium"
              placeholder="(81) 99999-9999"
            />
          </div>
          <p className="text-[11px] text-[#8C8275] flex items-center gap-1 pt-0.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span>Enviaremos os detalhes e lembretes da reserva direto no seu WhatsApp.</span>
          </p>
        </div>
      </div>

      {/* Botão de Confirmação em Couro */}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-4 px-6 bg-gradient-to-r from-[#9C4E1B] via-[#8B4513] to-[#70380E] hover:from-[#8B4513] hover:to-[#5E2E0B] text-white font-bold text-sm rounded-[16px] transition-all shadow-md active:scale-98 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-[#D4AF37]" />
            <span>Confirmando sua reserva...</span>
          </>
        ) : (
          <>
            <span>Confirmar Agendamento</span>
            <ArrowRight className="h-4 w-4 text-[#D4AF37]" />
          </>
        )}
      </button>
    </form>
  )
}
