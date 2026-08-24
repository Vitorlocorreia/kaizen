'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { toast } from '@/components/ui/toast'
import { saveBranchSettings } from '@/app/(app)/settings/branches/[branchId]/settings/actions'

export function BranchSettingsForm({ branchId, initialData }: { branchId: string, initialData: any }) {
  const [loading, setLoading] = useState(false)


  const [slotInterval, setSlotInterval] = useState(initialData?.slot_interval || 30)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData()
    formData.append('slot_interval', slotInterval.toString())

    const result = await saveBranchSettings(branchId, formData)
    setLoading(false)

    if (result.error) {
      toast.add({
        title: 'Erro ao salvar configurações',
        description: result.error,
        type: 'error'
      })
    } else {
      toast.add({
        title: 'Sucesso',
        description: 'Configurações salvas com sucesso.'
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-sm">
      <div className="space-y-2">
        <Label>Intervalo de Agendamento (minutos)</Label>
        <select 
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
          value={slotInterval}
          onChange={e => setSlotInterval(Number(e.target.value))}
        >
          <option value="5">5 minutos</option>
          <option value="10">10 minutos</option>
          <option value="15">15 minutos</option>
          <option value="20">20 minutos</option>
          <option value="30">30 minutos</option>
          <option value="60">60 minutos</option>
        </select>
        <p className="text-xs text-muted-foreground mt-1">
          Determina os horários exibidos no calendário e disponíveis para agendamento.
        </p>
      </div>

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Salvando...' : 'Salvar Configurações'}
      </Button>
    </form>
  )
}
