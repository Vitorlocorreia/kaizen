import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { StatusBadge, UIStatus } from '@/components/ui/status-badge'
import { Input } from '@/components/ui/input'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { MetricCard } from '@/components/ui/metric-card'
import { Skeleton } from '@/components/ui/skeleton'
import { TableSkeleton } from '@/components/ui/table-skeleton'
import { CardSkeleton } from '@/components/ui/card-skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { 
  Calendar, 
  Users, 
  Scissors, 
  Sparkles, 
  CheckCircle2, 
  DollarSign, 
  ArrowRight,
  Search,
  Mail,
  Lock,
  Layers
} from 'lucide-react'

export const metadata = {
  title: 'Design System Foundation — Kaizen V1',
}

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === 'production') {
    notFound()
  }

  const allStatuses: UIStatus[] = [
    'scheduled',
    'confirmed',
    'arrived',
    'in_service',
    'completed',
    'cancelled',
    'no_show',
    'paid',
    'pending',
    'failed',
    'active',
    'inactive',
  ]

  return (
    <div className="min-h-screen bg-[var(--background)] text-foreground p-6 sm:p-10 max-w-6xl mx-auto space-y-12">
      {/* Header */}
      <div className="border-b border-border pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--accent-brand)] text-white font-bold text-base">
            K
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Kaizen Design Foundation V1</h1>
            <p className="text-sm text-[var(--foreground-muted)] mt-1">
              Catálogo interativo de tokens, primitivos e componentes de fundação da Sprint 10.1 (Dev Only).
            </p>
          </div>
        </div>
      </div>

      {/* 1. PALETA DE CORES */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--accent-brand)]" /> 1. Paleta de Cores & Tokens Semânticos
        </h2>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {/* Neutros */}
          <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--surface)] border border-border">
            <div className="h-10 rounded bg-[var(--background)] border border-border mb-2" />
            <span className="font-semibold">Background</span>
            <span className="block text-[var(--foreground-muted)]">#F7F4EF</span>
          </div>
          <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--surface)] border border-border">
            <div className="h-10 rounded bg-[var(--surface)] border border-border mb-2" />
            <span className="font-semibold">Surface</span>
            <span className="block text-[var(--foreground-muted)]">#FFFDFC</span>
          </div>
          <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--surface)] border border-border">
            <div className="h-10 rounded bg-[var(--surface-subtle)] border border-border mb-2" />
            <span className="font-semibold">Surface Subtle</span>
            <span className="block text-[var(--foreground-muted)]">#F1EBE4</span>
          </div>
          <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--surface)] border border-border">
            <div className="h-10 rounded bg-[var(--foreground)] mb-2" />
            <span className="font-semibold">Foreground</span>
            <span className="block text-[var(--foreground-muted)]">#211E1B</span>
          </div>

          {/* Couro / Marca */}
          <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--surface)] border border-border">
            <div className="h-10 rounded bg-[var(--primary)] mb-2" />
            <span className="font-semibold text-foreground">Primary (Couro)</span>
            <span className="block text-[var(--foreground-muted)]">#8A5A3B</span>
          </div>
          <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--surface)] border border-border">
            <div className="h-10 rounded bg-[var(--accent-brand)] mb-2" />
            <span className="font-semibold">Accent Brand</span>
            <span className="block text-[var(--foreground-muted)]">#B8794A</span>
          </div>
          <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--surface)] border border-border">
            <div className="h-10 rounded bg-[var(--primary-soft)] border border-border mb-2" />
            <span className="font-semibold">Primary Soft</span>
            <span className="block text-[var(--foreground-muted)]">#E9DED2</span>
          </div>
          <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--surface)] border border-border">
            <div className="h-10 rounded bg-[var(--dark-surface)] mb-2" />
            <span className="font-semibold">Dark Surface</span>
            <span className="block text-[var(--foreground-muted)]">#1C1B1A</span>
          </div>

          {/* Estados */}
          <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--surface)] border border-border">
            <div className="h-10 rounded bg-[var(--success)] mb-2" />
            <span className="font-semibold">Success</span>
            <span className="block text-[var(--foreground-muted)]">#357A55</span>
          </div>
          <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--surface)] border border-border">
            <div className="h-10 rounded bg-[var(--warning)] mb-2" />
            <span className="font-semibold">Warning</span>
            <span className="block text-[var(--foreground-muted)]">#B7791F</span>
          </div>
          <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--surface)] border border-border">
            <div className="h-10 rounded bg-[var(--danger)] mb-2" />
            <span className="font-semibold">Danger</span>
            <span className="block text-[var(--foreground-muted)]">#C64B45</span>
          </div>
          <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--surface)] border border-border">
            <div className="h-10 rounded bg-[var(--info)] mb-2" />
            <span className="font-semibold">Info</span>
            <span className="block text-[var(--foreground-muted)]">#4C6FA8</span>
          </div>
        </div>
      </section>

      {/* 2. TIPOGRAFIA */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--accent-brand)]" /> 2. Escala Tipográfica (Inter)
        </h2>
        <div className="space-y-3 bg-[var(--surface)] p-6 rounded-[var(--radius-md)] border border-border">
          <div>
            <span className="text-xs text-[var(--foreground-muted)] block mb-1">Display (40px / 600)</span>
            <p className="text-4xl font-semibold tracking-tight">Experiência Premium Kaizen</p>
          </div>
          <div className="pt-2 border-t border-border/50">
            <span className="text-xs text-[var(--foreground-muted)] block mb-1">H1 (32px / 600)</span>
            <p className="text-3xl font-semibold tracking-tight">Gestão Inteligente & Ágil</p>
          </div>
          <div className="pt-2 border-t border-border/50">
            <span className="text-xs text-[var(--foreground-muted)] block mb-1">H2 (24px / 600)</span>
            <p className="text-2xl font-semibold">Agendamentos do Dia</p>
          </div>
          <div className="pt-2 border-t border-border/50">
            <span className="text-xs text-[var(--foreground-muted)] block mb-1">H3 (20px / 600)</span>
            <p className="text-xl font-semibold">Faturamento & Comissões</p>
          </div>
          <div className="pt-2 border-t border-border/50">
            <span className="text-xs text-[var(--foreground-muted)] block mb-1">Body Large (16px / 400) & Body (14px / 400)</span>
            <p className="text-base text-foreground">Texto de leitura com espaçamento equilibrado e alto contraste para operações diárias.</p>
            <p className="text-sm text-[var(--foreground-muted)] mt-1">Legibilidade precisa sem poluição visual ou elementos desnecessários.</p>
          </div>
        </div>
      </section>

      {/* 3. BOTÕES */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--accent-brand)]" /> 3. Botões & Variantes
        </h2>
        <div className="flex flex-wrap items-center gap-3 bg-[var(--surface)] p-6 rounded-[var(--radius-md)] border border-border">
          <Button variant="default">
            Primary <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
          <Button variant="secondary">
            Secondary
          </Button>
          <Button variant="outline">
            Outline
          </Button>
          <Button variant="ghost">
            Ghost
          </Button>
          <Button variant="destructive">
            Destructive
          </Button>
          <Button variant="link">
            Link Action
          </Button>
          <Button variant="default" loading>
            Salvando...
          </Button>
          <Button variant="default" disabled>
            Disabled
          </Button>
        </div>
      </section>

      {/* 4. INPUTS E FORMULÁRIOS */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--accent-brand)]" /> 4. Inputs & Formulários (Touch-Safe)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[var(--surface)] p-6 rounded-[var(--radius-md)] border border-border">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--foreground-muted)]">Input Padrão</label>
            <Input placeholder="Nome do cliente..." />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--foreground-muted)]">Com Valor</label>
            <Input defaultValue="Carlos Silva" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--danger)]">Estado de Erro</label>
            <Input aria-invalid="true" defaultValue="email-invalido@" />
          </div>
        </div>
      </section>

      {/* 5. BADGES & STATUS SYSTEM */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--accent-brand)]" /> 5. Status Badges & Badges Semânticas
        </h2>
        <div className="bg-[var(--surface)] p-6 rounded-[var(--radius-md)] border border-border space-y-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground-muted)] block mb-3">
              Status do Sistema (StatusBadge com UIStatus independente)
            </span>
            <div className="flex flex-wrap gap-2">
              {allStatuses.map((st) => (
                <StatusBadge key={st} status={st} />
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground-muted)] block mb-3">
              Badges Base (Variantes Semânticas)
            </span>
            <div className="flex flex-wrap gap-2">
              <Badge variant="default">Default</Badge>
              <Badge variant="secondary">Secondary</Badge>
              <Badge variant="success">Success</Badge>
              <Badge variant="warning">Warning</Badge>
              <Badge variant="danger">Danger</Badge>
              <Badge variant="info">Info</Badge>
              <Badge variant="outline">Outline</Badge>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CARDS & METRIC CARDS */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--accent-brand)]" /> 6. Cards & Métricas
        </h2>
        
        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <MetricCard
            label="Faturamento do Mês"
            value="R$ 24.850,00"
            delta="+14.2%"
            deltaLabel="vs. mês anterior"
            trend="up"
            icon={<DollarSign className="h-4 w-4" />}
          />
          <MetricCard
            label="Total de Clientes"
            value="1.420"
            delta="+28"
            deltaLabel="novos este mês"
            trend="up"
            icon={<Users className="h-4 w-4" />}
          />
          <MetricCard
            label="Taxa de Cancelamento"
            value="3.1%"
            delta="-0.8%"
            deltaLabel="redução"
            trend="down"
            icon={<Scissors className="h-4 w-4" />}
          />
        </div>

        {/* Standard Card */}
        <Card className="bg-[var(--surface)]">
          <CardHeader>
            <CardTitle>Card de Gestão Padrão</CardTitle>
            <CardDescription>Estrutura limpa com elevação sutil e espaçamento consistente.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-[var(--foreground-muted)]">
              Utilizado para agrupar formulários, tabelas contextuais e resumos de informações em toda a área de gestão.
            </p>
          </CardContent>
          <CardFooter className="justify-between">
            <span className="text-xs text-[var(--foreground-muted)]">Atualizado há 5 minutos</span>
            <Button size="sm">Ação Rápida</Button>
          </CardFooter>
        </Card>
      </section>

      {/* 7. SKELETONS & ESTADOS DE CARREGAMENTO */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--accent-brand)]" /> 7. Skeletons & Carregamento
        </h2>
        <div className="space-y-4">
          <div className="bg-[var(--surface)] p-6 rounded-[var(--radius-md)] border border-border">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground-muted)] block mb-3">
              Table Skeleton (4 colunas / 3 linhas)
            </span>
            <TableSkeleton rows={3} columns={4} />
          </div>

          <div className="bg-[var(--surface)] p-6 rounded-[var(--radius-md)] border border-border">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground-muted)] block mb-3">
              Card Skeleton (Métricas)
            </span>
            <CardSkeleton count={3} variant="metric" />
          </div>
        </div>
      </section>

      {/* 8. EMPTY STATES */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--accent-brand)]" /> 8. Estados Vazios (Empty State)
        </h2>
        <div className="bg-[var(--surface)] rounded-[var(--radius-md)] border border-border overflow-hidden">
          <EmptyState
            icon={<Calendar className="h-6 w-6" />}
            title="Nenhum agendamento encontrado"
            description="Não há atendimentos marcados para o filtro selecionado. Crie um novo agendamento ou ajuste a data."
            action={<Button size="sm">Novo Agendamento</Button>}
          />
        </div>
      </section>

      {/* 9. RADIUS & ELEVATION */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--accent-brand)]" /> 9. Sistema de Radius & Elevações
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-4 bg-[var(--surface)] border border-border rounded-[var(--radius-xs)] text-center">
            <span className="font-semibold block">Radius XS (6px)</span>
            <span className="text-[var(--foreground-muted)]">Badges / Micro</span>
          </div>
          <div className="p-4 bg-[var(--surface)] border border-border rounded-[var(--radius-sm)] text-center">
            <span className="font-semibold block">Radius SM (8px)</span>
            <span className="text-[var(--foreground-muted)]">Inputs / Buttons</span>
          </div>
          <div className="p-4 bg-[var(--surface)] border border-border rounded-[var(--radius-md)] text-center">
            <span className="font-semibold block">Radius MD (12px)</span>
            <span className="text-[var(--foreground-muted)]">Cards Internos</span>
          </div>
          <div className="p-4 bg-[var(--surface)] border border-border rounded-[var(--radius-lg)] text-center">
            <span className="font-semibold block">Radius LG (16px)</span>
            <span className="text-[var(--foreground-muted)]">Cards Públicos</span>
          </div>
        </div>
      </section>
    </div>
  )
}
