'use client'

import * as React from 'react'
import Link from 'next/link'
import { ArrowLeft, Landmark, Clock, User, CheckCircle2, AlertCircle } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export interface CashRegisterHeaderProps {
  branchName?: string
  isOpen: boolean
  openedAt?: string | null
  openedByName?: string
}

export function CashRegisterHeader({
  branchName = 'Unidade Ativa',
  isOpen,
  openedAt,
  openedByName,
}: CashRegisterHeaderProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* Botão Voltar */}
      <div>
        <Link
          href="/finance"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--foreground-muted)] hover:text-foreground transition-colors group"
        >
          <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span>Voltar para Financeiro</span>
        </Link>
      </div>

      {/* Cartão de Identidade do Caixa */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-[var(--radius-md)] bg-[var(--primary-soft)] text-[var(--primary)] shrink-0 shadow-2xs">
            <Landmark className="h-6 w-6 stroke-[2]" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Caixa Operacional
              </h1>

              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  isOpen
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isOpen ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                  }`}
                />
                <span>{isOpen ? 'Turno Aberto' : 'Caixa Fechado'}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-[var(--foreground-muted)] flex-wrap">
              <span>{branchName}</span>

              {isOpen && openedAt && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>
                      Aberto às {format(new Date(openedAt), 'HH:mm (dd/MM)', { locale: ptBR })}
                    </span>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
