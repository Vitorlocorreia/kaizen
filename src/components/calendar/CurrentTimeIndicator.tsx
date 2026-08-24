'use client'

import * as React from 'react'
import { isToday } from 'date-fns'

export interface CurrentTimeIndicatorProps {
  selectedDate: Date
  startHour: number
  endHour: number
  pixelsPerHour?: number
}

export function CurrentTimeIndicator({
  selectedDate,
  startHour,
  endHour,
  pixelsPerHour = 96,
}: CurrentTimeIndicatorProps) {
  const [now, setNow] = React.useState(new Date())

  React.useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date())
    }, 30000)
    return () => clearInterval(timer)
  }, [])

  // Só exibe se a data selecionada for hoje
  if (!isToday(selectedDate)) {
    return null
  }

  const currentHour = now.getHours()
  const currentMinutes = now.getMinutes()

  // Fora do expediente visível da grade
  if (currentHour < startHour || currentHour > endHour) {
    return null
  }

  const topOffset = (currentHour - startHour) * pixelsPerHour + (currentMinutes / 60) * pixelsPerHour
  const timeString = `${String(currentHour).padStart(2, '0')}:${String(currentMinutes).padStart(2, '0')}`

  return (
    <div
      style={{ top: `${topOffset}px` }}
      className="pointer-events-none absolute left-0 right-0 z-30 flex items-center transition-all duration-300"
    >
      {/* Marcador com o horário atual */}
      <div className="flex h-5 items-center justify-center rounded-[var(--radius-xs)] bg-red-600 px-1.5 text-[10px] font-bold text-white shadow-xs">
        {timeString}
      </div>

      {/* Linha horizontal contínua */}
      <div className="h-[2px] flex-1 bg-red-600 shadow-2xs" />
    </div>
  )
}
