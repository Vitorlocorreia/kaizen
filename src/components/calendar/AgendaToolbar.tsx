'use client'

import * as React from 'react'
import { format, isToday } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useTenant } from '@/lib/tenant'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Store,
  User,
  Search,
  ChevronDown,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export interface AgendaToolbarProps {
  selectedDate: Date
  onDateChange: (date: Date) => void
  onPrevDay: () => void
  onNextDay: () => void
  onToday: () => void
  employees: any[]
  selectedEmployeeId: string | 'all'
  onEmployeeChange: (employeeId: string | 'all') => void
  selectedStatus: string | 'all'
  onStatusChange: (status: string | 'all') => void
  searchQuery: string
  onSearchChange: (query: string) => void
  className?: string
}

export function AgendaToolbar({
  selectedDate,
  onPrevDay,
  onNextDay,
  onToday,
  employees,
  selectedEmployeeId,
  onEmployeeChange,
  selectedStatus,
  onStatusChange,
  searchQuery,
  onSearchChange,
  className,
}: AgendaToolbarProps) {
  const { activeOrganization, activeBranch, branches, setActiveBranch } = useTenant()

  const formattedDateDesktop = format(selectedDate, "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })
  const formattedDateMobile = format(selectedDate, "d 'de' MMM, yyyy", { locale: ptBR })
  const isDateToday = isToday(selectedDate)

  const selectedEmployeeName =
    selectedEmployeeId === 'all'
      ? 'Todos os Profissionais'
      : employees.find((e) => e.id === selectedEmployeeId)?.name || 'Profissional'

  const statusOptions = [
    { value: 'all', label: 'Todos' },
    { value: 'scheduled', label: 'Agendados' },
    { value: 'confirmed', label: 'Confirmados' },
    { value: 'in_service', label: 'Em Cadeira' },
    { value: 'completed', label: 'Concluídos' },
    { value: 'cancelled', label: 'Cancelados' },
  ]

  return (
    <div
      className={cn(
        'flex flex-col gap-2.5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-xs',
        className
      )}
    >
      {/* Linha 1: Navegador de Data & Filial */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        {/* Navegador de Data */}
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <Button
            variant="outline"
            size="icon"
            onClick={onPrevDay}
            className="h-8 w-8 rounded-[var(--radius-xs)] border-[var(--border)] shrink-0"
            aria-label="Dia anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <div className="flex items-center gap-2 rounded-[var(--radius-xs)] border border-[var(--border)] bg-[var(--surface-subtle)]/60 px-3 py-1.5 text-xs font-bold text-foreground shadow-2xs flex-1 sm:flex-initial justify-center whitespace-nowrap capitalize">
            <CalendarIcon className="h-3.5 w-3.5 text-[var(--primary)] shrink-0" />
            <span className="sm:hidden">{formattedDateMobile}</span>
            <span className="hidden sm:inline">{formattedDateDesktop}</span>
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={onNextDay}
            className="h-8 w-8 rounded-[var(--radius-xs)] border-[var(--border)] shrink-0"
            aria-label="Próximo dia"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          <Button
            variant={isDateToday ? 'secondary' : 'outline'}
            size="sm"
            onClick={onToday}
            className={cn(
              'h-8 text-xs font-semibold rounded-[var(--radius-xs)] px-2.5 shrink-0',
              isDateToday && 'bg-[var(--primary-soft)] text-[var(--primary)]'
            )}
          >
            Hoje
          </Button>
        </div>

        {/* Seletores Rápidos: Profissional & Unidade */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          {/* Seletor de Profissional */}
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={employees.length === 0}
              className="flex h-8 items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-[var(--surface-subtle)] focus-visible:outline-none disabled:opacity-50"
            >
              <User className="h-3.5 w-3.5 text-[var(--foreground-muted)] shrink-0" />
              <span className="max-w-[120px] truncate sm:max-w-[150px]">
                {selectedEmployeeName}
              </span>
              <ChevronDown className="h-3 w-3 opacity-50 shrink-0" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-52">
              <DropdownMenuItem onClick={() => onEmployeeChange('all')}>
                Todos os Profissionais
              </DropdownMenuItem>
              {employees.map((emp) => (
                <DropdownMenuItem
                  key={emp.id}
                  onClick={() => onEmployeeChange(emp.id)}
                  className="font-medium"
                >
                  {emp.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Seletor de Unidade */}
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={!activeOrganization || branches.length === 0}
              className="flex h-8 items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-[var(--surface-subtle)] focus-visible:outline-none disabled:opacity-50"
            >
              <Store className="h-3.5 w-3.5 text-[var(--primary)] shrink-0" />
              <span className="max-w-[100px] truncate sm:max-w-[140px]">
                {activeBranch?.name || 'Unidades'}
              </span>
              <ChevronDown className="h-3 w-3 opacity-50 shrink-0" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              <DropdownMenuItem onClick={() => setActiveBranch(null)}>
                Todas as Unidades
              </DropdownMenuItem>
              {branches.map((b) => (
                <DropdownMenuItem
                  key={b.id}
                  onClick={() => setActiveBranch(b)}
                  className={cn(activeBranch?.id === b.id && 'bg-accent font-semibold')}
                >
                  {b.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Linha 2: Filtro por Status & Busca Rápida */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-1 border-t border-[var(--border-subtle)]/70">
        {/* Pílulas de Status */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {statusOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onStatusChange(opt.value)}
              className={cn(
                'px-2.5 py-0.5 rounded-[var(--radius-xs)] text-[11px] font-semibold whitespace-nowrap transition-all border',
                selectedStatus === opt.value
                  ? 'bg-foreground text-background border-foreground shadow-2xs'
                  : 'bg-[var(--surface)] text-[var(--foreground-muted)] border-[var(--border)] hover:text-foreground'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Input de Busca de Cliente / Serviço */}
        <div className="relative sm:w-56 shrink-0">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--foreground-muted)]" />
          <Input
            placeholder="Buscar cliente ou corte..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-8 pr-7 h-7 text-xs bg-[var(--surface)]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--foreground-muted)] hover:text-foreground"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
