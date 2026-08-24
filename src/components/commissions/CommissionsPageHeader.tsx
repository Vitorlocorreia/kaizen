'use client'

import * as React from 'react'
import Link from 'next/link'
import { ArrowLeft, Percent, ShieldCheck, User } from 'lucide-react'

export interface CommissionsPageHeaderProps {
  isManager: boolean
  branchName?: string
}

export function CommissionsPageHeader({
  isManager,
  branchName = 'Unidade Ativa',
}: CommissionsPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* Botão Voltar para Financeiro */}
      <div>
        <Link
          href="/finance"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--foreground-muted)] hover:text-foreground transition-colors group"
        >
          <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span>Voltar para Financeiro</span>
        </Link>
      </div>

      {/* Cartão de Identidade de Comissões */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-[var(--radius-md)] bg-[var(--primary-soft)] text-[var(--primary)] shrink-0 shadow-2xs">
            <Percent className="h-6 w-6 stroke-[2]" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {isManager ? 'Gestão de Comissões & Repasses' : 'Meu Extrato de Comissões'}
              </h1>

              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--foreground-muted)]">
                {isManager ? (
                  <>
                    <ShieldCheck className="h-3 w-3 text-[var(--primary)]" />
                    <span>Visão de Gestor</span>
                  </>
                ) : (
                  <>
                    <User className="h-3 w-3 text-emerald-600" />
                    <span>Meu Extrato</span>
                  </>
                )}
              </div>
            </div>

            <p className="text-xs text-[var(--foreground-muted)]">
              {isManager
                ? `Controle de percentuais, valores pendentes e liquidação de repasses aos profissionais da ${branchName}.`
                : 'Acompanhe em tempo real os valores de comissão gerados pelos seus atendimentos.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
