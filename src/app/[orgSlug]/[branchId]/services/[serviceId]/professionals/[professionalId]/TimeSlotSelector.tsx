'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getPublicTimeSlots } from '../../../../../actions'
import { format, addDays, startOfToday } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function TimeSlotSelector({
  orgId, orgSlug, branchId, serviceId, professionalId
}: {
  orgId: string, orgSlug: string, branchId: string, serviceId: string, professionalId: string
}) {
  const [selectedDate, setSelectedDate] = useState<Date>(startOfToday())
  const [slots, setSlots] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    let active = true
    async function loadSlots() {
      setLoading(true)
      try {
        const dateStr = format(selectedDate, 'yyyy-MM-dd')
        const { data } = await getPublicTimeSlots(orgId, branchId, serviceId, professionalId, dateStr)
        if (active) setSlots(data || [])
      } catch (err) {
        if (active) setSlots([])
      } finally {
        if (active) setLoading(false)
      }
    }
    loadSlots()
    return () => { active = false }
  }, [selectedDate, orgId, branchId, serviceId, professionalId])

  const dates = Array.from({ length: 14 }).map((_, i) => addDays(startOfToday(), i))

  const handleSelectSlot = (isoTime: string) => {
    // Navigate to checkout passing the selected time via query param
    router.push(`/${orgSlug}/${branchId}/checkout?service_id=${serviceId}&employee_id=${professionalId}&time=${isoTime}`)
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">Escolha o horário</h1>
      
      {/* Date Picker (Horizontal Scroll) */}
      <div className="flex overflow-x-auto gap-3 pb-4 mb-4 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
        {dates.map((d, i) => {
          const isSelected = format(d, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')
          return (
            <button
              key={i}
              onClick={() => setSelectedDate(d)}
              className={`flex flex-col items-center justify-center w-16 h-20 shrink-0 rounded-2xl border transition-colors ${
                isSelected 
                  ? 'bg-neutral-900 border-neutral-900 text-white' 
                  : 'bg-white border-neutral-200 text-neutral-700 hover:border-neutral-400'
              }`}
            >
              <span className="text-xs uppercase font-medium mb-1">
                {format(d, 'EEE', { locale: ptBR })}
              </span>
              <span className="text-xl font-bold">
                {format(d, 'd')}
              </span>
            </button>
          )
        })}
      </div>

      {/* Slots */}
      <div className="min-h-[200px]">
        {loading ? (
          <div className="text-center text-neutral-500 py-10">Buscando horários...</div>
        ) : slots.length === 0 ? (
          <div className="text-center text-neutral-500 py-10">Nenhum horário disponível nesta data.</div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {slots.map((slotIso) => {
              // Parse time from iso without timezone issues? 
              // The slot is ISO string. We can just substring the time part if we trust it, or use Date object.
              // It's in UTC but represents the local time if parsed. Wait, the server returns UTC ISO strings.
              // We should just format the time part of the local string.
              const time = slotIso.substring(11, 16)
              return (
                <button
                  key={slotIso}
                  onClick={() => handleSelectSlot(slotIso)}
                  className="p-3 border border-neutral-200 rounded-xl bg-white text-center font-medium hover:border-neutral-900 hover:bg-neutral-50 transition-colors"
                >
                  {time}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
