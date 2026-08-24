'use client'

import * as React from 'react'
import { CustomerNotesForm } from '@/components/customers/CustomerNotesForm'
import { CheckCircle2, MessageSquare, StickyNote } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'

export interface CustomerNotesSectionProps {
  customerId: string
  notes?: Array<{
    id: string
    content: string
    created_at: string
    created_by?: string
  }>
  className?: string
}

export function CustomerNotesSection({
  customerId,
  notes = [],
  className,
}: CustomerNotesSectionProps) {
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <CustomerNotesForm customerId={customerId} />

      <div className="flex flex-col gap-2.5 mt-2">
        {notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 px-4 text-center rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/30">
            <StickyNote className="h-7 w-7 text-[var(--foreground-subtle)] mb-1.5 stroke-[1.5]" />
            <span className="text-xs font-medium text-[var(--foreground-muted)]">
              Nenhuma anotação registrada ainda.
            </span>
          </div>
        ) : (
          notes.map((note) => {
            const isSystem = note.content.includes('Reativação via WhatsApp')

            return (
              <div
                key={note.id}
                className={cn(
                  'p-3 rounded-[var(--radius-sm)] border text-xs transition-colors space-y-1',
                  isSystem
                    ? 'border-emerald-200 bg-emerald-50/40 text-emerald-950 dark:bg-emerald-950/20 dark:border-emerald-900/50 dark:text-emerald-200'
                    : 'border-[var(--border)] bg-[var(--surface)] text-foreground'
                )}
              >
                <div className="flex items-center justify-between text-[11px] text-[var(--foreground-muted)] mb-1">
                  <span className="flex items-center gap-1 font-semibold">
                    {isSystem ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700 dark:text-emerald-400">Sistema CRM</span>
                      </>
                    ) : (
                      <>
                        <MessageSquare className="w-3 h-3 text-[var(--foreground-subtle)]" />
                        <span>Anotação da Equipe</span>
                      </>
                    )}
                  </span>

                  <span className="text-[10px] text-[var(--foreground-subtle)]">
                    {format(new Date(note.created_at), "dd/MM/yy 'às' HH:mm", { locale: ptBR })}
                  </span>
                </div>

                <p className="whitespace-pre-wrap leading-relaxed text-xs">
                  {note.content}
                </p>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
