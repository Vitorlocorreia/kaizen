'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from '@/components/ui/toast'
import { createTimeOff } from '@/app/(app)/team/[id]/time-off/actions'
import { format, addHours } from 'date-fns'
import { useRouter } from 'next/navigation'

export function TimeOffForm({ employeeId }: { employeeId: string }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()


  const [startTime, setStartTime] = useState(format(new Date(), "yyyy-MM-dd'T'HH:mm"))
  const [endTime, setEndTime] = useState(format(addHours(new Date(), 2), "yyyy-MM-dd'T'HH:mm"))
  const [type, setType] = useState('block')
  const [reason, setReason] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const payload = {
      start_time: new Date(startTime).toISOString(),
      end_time: new Date(endTime).toISOString(),
      time_off_type: type,
      reason: reason || undefined
    }

    const result = await createTimeOff(employeeId, payload)
    setLoading(false)

    if (result.error) {
      console.error("CREATE TIME OFF ERROR:", result.error)
      toast.add({
        title: 'Erro ao criar bloqueio',
        description: result.error,
        variant: 'destructive'
      } as any)
    } else {
      toast.add({
        title: 'Sucesso',
        description: 'Bloqueio criado com sucesso.'
      } as any)
      setReason('')
      router.refresh()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="space-y-2">
        <Label>Tipo</Label>
        <select 
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
          value={type}
          onChange={e => setType(e.target.value)}
        >
          <option value="block">Bloqueio Parcial</option>
          <option value="day_off">Folga</option>
          <option value="vacation">Férias</option>
        </select>
      </div>

      <div className="space-y-2">
        <Label>Início</Label>
        <Input 
          type="datetime-local" 
          value={startTime}
          onChange={e => setStartTime(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Fim</Label>
        <Input 
          type="datetime-local" 
          value={endTime}
          onChange={e => setEndTime(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Motivo (opcional)</Label>
        <Input 
          type="text" 
          placeholder="Ex: Consulta médica"
          value={reason}
          onChange={e => setReason(e.target.value)}
        />
      </div>

      <Button type="submit" disabled={loading} className="w-full mt-2">
        {loading ? 'Salvando...' : 'Criar Bloqueio'}
      </Button>
    </form>
  )
}
