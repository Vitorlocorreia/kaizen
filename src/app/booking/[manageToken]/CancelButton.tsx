'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { cancelPublicAppointment } from '../../[orgSlug]/actions'

export function CancelButton({ token }: { token: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleCancel = async () => {
    if (!confirm('Tem certeza que deseja cancelar este agendamento?')) return

    setLoading(true)
    try {
      const res = await cancelPublicAppointment(token)
      if (res?.error) {
        alert(res.error)
      } else {
        alert('Agendamento cancelado com sucesso.')
        router.refresh()
      }
    } catch (err: any) {
      alert(err.message || 'Erro ao cancelar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleCancel}
      disabled={loading}
      className="w-full py-4 px-4 bg-white border border-red-200 text-red-600 hover:bg-red-50 font-medium rounded-xl transition-colors disabled:opacity-50"
    >
      {loading ? 'Cancelando...' : 'Cancelar Agendamento'}
    </button>
  )
}
