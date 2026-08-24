"use client"

import * as React from "react"
import { addDays, format, startOfMonth, endOfMonth, subMonths, startOfWeek, endOfWeek, subDays } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"
export type DateRange = { from?: Date; to?: Date }
import { ptBR } from "date-fns/locale"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface DatePickerWithRangeProps {
  className?: string
  date: DateRange | undefined
  setDate: (date: DateRange | undefined) => void
}

export function DatePickerWithRange({
  className,
  date,
  setDate,
}: DatePickerWithRangeProps) {
  const [open, setOpen] = React.useState(false)

  const handleSelectPreset = (value: string) => {
    const today = new Date()
    switch (value) {
      case "today":
        setDate({ from: today, to: today })
        break
      case "last7days":
        setDate({ from: subDays(today, 6), to: today })
        break
      case "thisMonth":
        setDate({ from: startOfMonth(today), to: endOfMonth(today) })
        break
      case "lastMonth":
        const lastMonth = subMonths(today, 1)
        setDate({ from: startOfMonth(lastMonth), to: endOfMonth(lastMonth) })
        break
    }
  }

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          id="date"
          className={cn(
            "w-[300px] justify-start text-left font-normal flex h-9 items-center rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
            !date && "text-muted-foreground"
          )}
        >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, "LLL dd, y", { locale: ptBR })} -{" "}
                  {format(date.to, "LLL dd, y", { locale: ptBR })}
                </>
              ) : (
                format(date.from, "LLL dd, y", { locale: ptBR })
              )
            ) : (
              <span>Selecione um período</span>
            )}
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="flex flex-col sm:flex-row">
            <div className="flex flex-col gap-2 p-3 border-r">
              <Select onValueChange={(value: any) => value && handleSelectPreset(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Rápidos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Hoje</SelectItem>
                  <SelectItem value="last7days">Últimos 7 dias</SelectItem>
                  <SelectItem value="thisMonth">Este Mês</SelectItem>
                  <SelectItem value="lastMonth">Mês Passado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Calendar
              mode="range"
              defaultMonth={date?.from}
              selected={date as any}
              onSelect={setDate as any}
              numberOfMonths={2}
              locale={ptBR}
            />
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
