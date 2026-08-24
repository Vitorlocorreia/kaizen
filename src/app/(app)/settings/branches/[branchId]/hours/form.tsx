'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { saveBusinessHours } from './actions'
import { Loader2, Plus, Trash2 } from 'lucide-react'

const DAYS = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado'
]

export function BusinessHoursForm({ branchId, organizationId, initialHours }: any) {
  const [hours, setHours] = useState<any[]>(initialHours)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleAddInterval = (day: number) => {
    setHours([...hours, { day_of_week: day, open_time: '09:00', close_time: '18:00' }])
  }

  const handleRemoveInterval = (index: number) => {
    setHours(hours.filter((_, i) => i !== index))
  }

  const handleChange = (index: number, field: string, value: string) => {
    const newHours = [...hours]
    newHours[index][field] = value
    setHours(newHours)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    const res = await saveBusinessHours(organizationId, branchId, hours)
    setLoading(false)
    if (res.error) {
      setError(res.error)
    } else {
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {DAYS.map((dayName, dayIndex) => {
        const dayHours = hours.map((h, i) => ({ ...h, originalIndex: i })).filter(h => h.day_of_week === dayIndex)
        const isClosed = dayHours.length === 0

        return (
          <div key={dayIndex} className="space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-lg font-medium flex items-center gap-2">
                {dayName}
                {isClosed && <span className="text-sm font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-full">Fechado</span>}
              </h3>
              <Button type="button" variant="outline" size="sm" onClick={() => handleAddInterval(dayIndex)}>
                <Plus className="w-4 h-4 mr-2" /> Adicionar Horário
              </Button>
            </div>

            {dayHours.length > 0 ? (
              <div className="space-y-3">
                {dayHours.map((h, localIndex) => (
                  <div key={h.originalIndex} className="flex items-end gap-4">
                    <div className="grid gap-2">
                      <Label>Abertura</Label>
                      <Input 
                        type="time" 
                        value={h.open_time.slice(0, 5)} 
                        onChange={(e) => handleChange(h.originalIndex, 'open_time', e.target.value)} 
                        required 
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label>Fechamento</Label>
                      <Input 
                        type="time" 
                        value={h.close_time.slice(0, 5)} 
                        onChange={(e) => handleChange(h.originalIndex, 'close_time', e.target.value)} 
                        required 
                      />
                    </div>
                    <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveInterval(h.originalIndex)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        )
      })}

      {error && <div className="text-red-500 text-sm p-3 bg-red-50 rounded-md">{error}</div>}
      {success && <div className="text-green-600 text-sm p-3 bg-green-50 rounded-md">Horários salvos com sucesso!</div>}

      <div className="pt-4 flex justify-end">
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="mr-2 w-4 h-4 animate-spin" />}
          Salvar Horários
        </Button>
      </div>
    </form>
  )
}
