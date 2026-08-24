import * as React from 'react'
import { getCustomer } from '../actions'
import { listNotes } from '../notes-actions'
import { listCustomerAttachments } from './attachments-actions'
import Link from 'next/link'
import { ArrowLeft, History, FileText, Camera } from 'lucide-react'
import { CustomerProfileHeader } from '@/components/customers/CustomerProfileHeader'
import { CustomerRelationshipSnapshot } from '@/components/customers/CustomerRelationshipSnapshot'
import { CustomerHistoryTimeline } from '@/components/customers/CustomerHistoryTimeline'
import { CustomerNotesSection } from '@/components/customers/CustomerNotesSection'
import { CustomerPhotoGallery } from '@/components/customers/CustomerPhotoGallery'

export default async function CustomerProfilePage({
  params,
}: {
  params: Promise<{ customerId: string }>
}) {
  const resolvedParams = await params
  const [customerRes, notesRes, attachmentsRes] = await Promise.all([
    getCustomer(resolvedParams.customerId),
    listNotes(resolvedParams.customerId),
    listCustomerAttachments(resolvedParams.customerId),
  ])

  const customer = customerRes.data
  const notes = notesRes.data || []
  const attachments = attachmentsRes.data || []

  if (customerRes.error || !customer) {
    return (
      <div className="flex flex-col gap-5 max-w-7xl mx-auto w-full">
        <div>
          <Link
            href="/customers"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--foreground-muted)] hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Voltar para clientes</span>
          </Link>
        </div>

        <div className="p-6 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] text-center space-y-2">
          <h2 className="text-lg font-bold text-foreground">Cliente não encontrado</h2>
          <p className="text-xs text-[var(--foreground-muted)]">
            {customerRes.error || 'O cliente solicitado não existe ou foi arquivado.'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full pb-14">
      {/* 1. Header do Perfil: Identidade + Contato + Ações */}
      <CustomerProfileHeader customer={customer} />

      {/* 2. Relationship Snapshot 360° */}
      <CustomerRelationshipSnapshot customer={customer} />

      {/* 3. Galeria de Fotos & Referências de Estilo */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs p-5">
        <CustomerPhotoGallery
          customerId={customer.id}
          attachments={attachments}
        />
      </div>

      {/* 4. Grid Relacional: Histórico (2/3) + Anotações da Equipe (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Coluna 1 & 2: Histórico de Agendamentos */}
        <div className="lg:col-span-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]/70">
            <div className="space-y-0.5">
              <h2 className="text-sm font-bold tracking-tight text-foreground flex items-center gap-2">
                <History className="h-4 w-4 text-[var(--primary)]" />
                <span>Histórico de Atendimentos</span>
              </h2>
              <p className="text-xs text-[var(--foreground-muted)]">
                Registro cronológico de todos os agendamentos realizados pela unidade.
              </p>
            </div>

            <span className="text-[11px] font-semibold text-[var(--foreground-subtle)]">
              {customer.appointments?.length || 0} registros
            </span>
          </div>

          <CustomerHistoryTimeline appointments={customer.appointments} />
        </div>

        {/* Coluna 3: Anotações da Equipe & Eventos CRM */}
        <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-xs p-5 space-y-4">
          <div className="space-y-0.5 pb-3 border-b border-[var(--border-subtle)]/70">
            <h2 className="text-sm font-bold tracking-tight text-foreground flex items-center gap-2">
              <FileText className="h-4 w-4 text-[var(--primary)]" />
              <span>Anotações & Observações</span>
            </h2>
            <p className="text-xs text-[var(--foreground-muted)]">
              Preferências do cliente e histórico de eventos do sistema.
            </p>
          </div>

          <CustomerNotesSection
            customerId={customer.id}
            notes={notes}
          />
        </div>
      </div>
    </div>
  )
}
