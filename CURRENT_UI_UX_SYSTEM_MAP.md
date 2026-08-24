# CURRENT UI/UX SYSTEM MAP — KAIZEN

> **Auditoria Completa do Estado Atual do Produto**  
> **Data**: 17/08/2026  
> **Status**: Baseline Técnico e Visual para Redesign (Sprint 10)  
> **Diretiva**: Nenhuma alteração funcional ou de interface foi realizada. Todos os dados foram extraídos via inspeção estática de código + análise dinâmica no navegador via Playwright & Chrome DevTools.

---

## 1. Mapa Completo de Telas e Rotas

O ecossistema do Kaizen está estruturado em 6 grupos funcionais principais:

```mermaid
graph TD
    A[Root /] --> B{Auth Status}
    B -->|Não autenticado| C[Autenticação /login]
    B -->|Sem Organização| D[Onboarding /onboarding]
    B -->|Autenticado| E[Gestão Interna /app]
    
    A --> F[Área Pública /[orgSlug]]
    A --> G[Gestão de Agendamento /booking/[manageToken]]

    subgraph "Gestão Interna (App)"
        E --> H[Dashboard /dashboard]
        E --> I[Agenda /agenda]
        E --> J[Clientes /customers]
        E --> K[Financeiro /finance]
        E --> L[Comissões /commissions]
        E --> M[Analytics /analytics]
        E --> N[Notificações /notifications]
        E --> O[Serviços /services]
        E --> P[Equipe /team]
        E --> Q[Configurações /settings]
    end
```

### 1.1 Tabela Geral de Rotas

| Pathname | Nome | Objetivo | Perfis Permitidos | Tenant / Branch Context | Componente Principal |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/(auth)/login` | Login | Autenticação por email e senha | Anônimo | Nenhum | `LoginForm` |
| `/onboarding` | Onboarding | Criação da 1ª organização e filial | Usuário autenticado sem org | Criação de Tenant e Branch | `OnboardingForm` |
| `/(app)/dashboard` | Dashboard | Visão inicial e checklist de prontidão | Owner, Manager, Professional, Receptionist | Org + Branch selecionada | `DashboardPage`, `SetupChecklist` |
| `/(app)/agenda` | Agenda | Grid de agendamentos por profissional | Owner, Manager, Professional, Receptionist | Org + Branch selecionada | `CalendarView`, `AppointmentDialog` |
| `/(app)/customers` | Clientes | Lista e busca segmentada de clientes | Owner, Manager, Receptionist, Professional | Org selecionada | `CustomersPage` |
| `/(app)/customers/[customerId]` | Perfil do Cliente | Histórico de visitas, notas e reativação | Owner, Manager, Receptionist, Professional | Org selecionada | `CustomerProfilePage`, `CustomerNotesForm` |
| `/(app)/finance` | Financeiro | DRE resumido, ticket médio e transações | Owner, Manager (`finance.view`) | Org + Filtro de Branch | `FinanceDashboardPage` |
| `/(app)/finance/cash-register` | Caixa | Abertura, fechamento e sangria de caixa | Owner, Manager, Receptionist (`cash.manage`) | Org + Branch ativa | `CashRegisterManager` |
| `/(app)/commissions` | Comissões | Rateio de comissões por profissional | Owner, Manager (todas) ou Professional (próprias) | Org + Filtro de Branch | `CommissionsManager` |
| `/(app)/analytics` | Analytics Executivo | Visão geral de faturamento e ocupação | Owner, Manager (`analytics.view`) | Org + Branch ativa | `AnalyticsExecutivePage` |
| `/(app)/analytics/crm` | Analytics CRM | Saúde da base, churn e retenção | Owner, Manager (`analytics.view`) | Org + Branch ativa | `AnalyticsCRMPage` |
| `/(app)/analytics/finance` | Analytics Financeiro | Receita bruta vs líquida e formas de pagamento | Owner, Manager (`analytics.view`) | Org + Branch ativa | `AnalyticsFinancePage` |
| `/(app)/analytics/scheduling` | Analytics Agenda | Taxa de no-show, cancelamentos e horários pico | Owner, Manager (`analytics.view`) | Org + Branch ativa | `AnalyticsSchedulingPage` |
| `/(app)/notifications` | Notificações | Log e auditoria de mensagens WhatsApp | Owner, Manager (`notifications.view`) | Org selecionada | `NotificationsHistoryPage` |
| `/(app)/services` | Catálogo de Serviços | Gestão de categorias, serviços e preços | Owner, Manager (`services.manage`) | Org selecionada | `ServicesManager` |
| `/(app)/team` | Equipe | Membros, papéis e vínculos de filiais | Owner, Manager (`team.manage`) | Org selecionada | `TeamManager` |
| `/(app)/team/[id]/time-off` | Folgas & Bloqueios | Gestão de ausências e bloqueios de agenda | Owner, Manager ou Próprio Profissional | Org selecionada | `TimeOffPage` |
| `/(app)/settings` | Configurações (Index) | Redirecionamento de configurações | Owner, Manager | Org selecionada | `SettingsPage` |
| `/(app)/settings/general` | Configurações Gerais | Nome, slug e dados cadastrais da org | Owner | Org selecionada | `OrganizationForm` |
| `/(app)/settings/branches` | Gestão de Unidades | Listagem e criação de filiais | Owner, Manager | Org selecionada | `BranchesManager` |
| `/(app)/settings/branches/[branchId]/hours` | Horários de Funcionamento | Grade semanal de abertura e fechamento | Owner, Manager | Branch selecionada | `BranchHoursForm` |
| `/(app)/settings/branches/[branchId]/settings` | Configurações da Unidade | Intervalo de slot, antecedência e cancelamento | Owner, Manager | Branch selecionada | `BranchSettingsForm` |
| `/(app)/settings/notifications` | Templates de Mensagens | Configuração de templates de WhatsApp | Owner, Manager | Org selecionada | `NotificationsSettingsForm` |
| `/(app)/invite` | Aceite de Convite | Aceite de convite de membro via token | Usuário autenticado | Token do Convite | `InvitePage` |
| `/[orgSlug]` | Booking (Unidades) | Seleção de filial pública | Público (Anônimo) | Org pelo slug | `PublicBranchSelection` |
| `/[orgSlug]/[branchId]` | Booking (Serviços) | Seleção de serviço da filial | Público (Anônimo) | Org + Branch pública | `PublicServiceSelection` |
| `/[orgSlug]/[branchId]/services/[serviceId]` | Booking (Profissionais) | Seleção de profissional | Público (Anônimo) | Org + Branch + Serviço | `PublicProfessionalSelection` |
| `/[orgSlug]/[branchId]/services/[serviceId]/professionals/[professionalId]` | Booking (Horários) | Grade de horários livres em tempo real | Público (Anônimo) | Org + Branch + Prof + Serv | `TimeSlotSelector` |
| `/[orgSlug]/[branchId]/checkout` | Booking (Checkout) | Dados do cliente e confirmação | Público (Anônimo) | Org + Branch + Slot | `CheckoutForm` |
| `/booking/[manageToken]` | Gestão do Agendamento | Visualização de voucher e cancelamento | Público (com token do agendamento) | Agendamento via Token | `BookingManagementPage`, `CancelButton` |

---

## 2. Lógica Funcional de Cada Tela

### 2.1 Autenticação (`/login`)
- **Ações**: Login com email e senha; redirecionamento automático para `/dashboard` ou `/onboarding` (se não possuir organização).
- **Tratamento de Erros**: Exibição de alerta visual em `searchParams.error` ou validação do formulário.

### 2.2 Onboarding (`/onboarding`)
- **Ações**: Cadastro do nome da barbearia (org) e nome da primeira filial.
- **Validações**: `orgName` (min 2 chars), `branchName` (min 2 chars). Geração automática de `branchSlug`.
- **Backend**: RPC `create_organization` (SECURITY DEFINER) + `INSERT INTO branches`.

### 2.3 Dashboard (`/dashboard`)
- **Ações**: Exibe o status de prontidão da barbearia (`SetupChecklist`) caso a organização esteja com `status = 'setup'` (serviços cadastrados, profissionais ativos, horários de funcionamento).
- **Dependências**: `getOrganizationReadiness(orgId)`.

### 2.4 Agenda (`/agenda`)
- **Ações**:
  - Navegação diária (Anterior, Hoje, Próximo) via `date-fns`.
  - Grid de horários gerado adaptativamente com base no `business_hours` da filial ativa.
  - Abertura de modal para criar agendamento (`Novo Agendamento`) com busca assíncrona de horários livres (`getAvailableTimeSlots`).
  - Abertura de modal de detalhes ao clicar em um card de agendamento (Permite: Remarcar, Cancelar, Fazer Checkout via Caixa ou Estornar).
- **Estados**: Unidade fechada (empty state), sem profissionais (empty state), carregando horários (`Loader2` spin).

### 2.5 Clientes (`/customers` e `/customers/[customerId]`)
- **Ações**:
  - Busca textual em tempo real por nome ou telefone (`?q=...`).
  - Segmentação por abas na URL (`?segment=new|active|at_risk|inactive|vip`).
  - Perfil do cliente: histórico de visitas com profissionais, adição de anotações manuais (`CustomerNotesForm`) e botão de reativação via WhatsApp (`ReactivationButton`) com cooldown de 7 dias e log de auditoria.

### 2.6 Financeiro (`/finance` e `/finance/cash-register`)
- **Ações**:
  - Visão executiva de receitas: Receita Bruta, Receita Líquida, Ticket Médio e Comissões Pendentes.
  - Gestão de Caixa Diário: Abertura com saldo inicial, fechamento com contagem física, sangrias/suprimentos e histórico de transações.

### 2.7 Comissões (`/commissions`)
- **Ações**:
  - Se Owner/Manager: visualiza total acumulado por profissional, status (`pending`, `paid`) e botão para marcar comissões como pagas.
  - Se Professional: visualização restrita exclusivamente aos seus próprios rendimentos (`commissions.view.own`).

### 2.8 Business Intelligence & Analytics (`/analytics/*`)
- **Ações**:
  - Seletor de período com `DateRangePicker` (7, 30, 90 dias ou customizado).
  - Cards de métricas com delta percentual comparativo em relação ao período anterior (`MetricCard`).
  - Sub-rotas especializadas: `/analytics/finance` (faturamento/métodos), `/analytics/crm` (churn/LTV), `/analytics/scheduling` (ocupação/no-show).

### 2.9 Catálogo de Serviços (`/services`)
- **Ações**:
  - Criação e ordenação de Categorias de Serviços.
  - Criação e edição de Serviços (Nome, Descrição, Preço em centavos, Duração em minutos, Categoria).

### 2.10 Gestão de Equipe (`/team` e `/team/[id]/time-off`)
- **Ações**:
  - Listagem de profissionais com seus papéis (`owner`, `manager`, `receptionist`, `professional`).
  - Envio de convites por e-mail (`organization_invitations`).
  - Gestão de ausências/férias e bloqueios pontuais na agenda (`employee_time_offs`).

### 2.11 Configurações de Unidade e Geral (`/settings/*`)
- **Ações**:
  - `/settings/general`: Alteração de dados cadastrais da organização.
  - `/settings/branches`: Cadastro e ativação/desativação de filiais.
  - `/settings/branches/[branchId]/hours`: Configuração da grade de dias (0 a 6) e horários de abertura/fechamento.
  - `/settings/branches/[branchId]/settings`: Configuração do intervalo de slots (ex: 30min), antecedência mínima para agendar e antecedência máxima para cancelamento.
  - `/settings/notifications`: Personalização das mensagens de WhatsApp para eventos (`appointment.created`, `appointment.reminder_24h`, `appointment.cancelled`).

---

## 3. Fluxos de Usuário (User Flows Reais)

```mermaid
sequenceDiagram
    autonumber
    actor Cliente as Cliente (Público)
    participant Web as Web (Booking Flow)
    participant Server as Server Actions
    participant DB as Supabase PostgreSQL

    Cliente->>Web: Acessa /[orgSlug]/[branchId]
    Web->>Server: listPublicServices(orgId, branchId)
    Server->>DB: SELECT services WHERE active = true
    DB-->>Web: Lista de Serviços
    Cliente->>Web: Escolhe Serviço e Profissional
    Web->>Server: getAvailableTimeSlots(date, employeeId)
    Server->>DB: RPC get_available_slots / check_rate_limit
    DB-->>Web: Horários Livres
    Cliente->>Web: Preenche Nome, Telefone e Confirma
    Web->>Server: createPublicAppointment(payload)
    Server->>DB: INSERT appointment + generate manage_token
    DB-->>Web: Sucesso (manage_token)
    Web-->>Cliente: Redireciona para /booking/[manageToken]
```

### 3.1 Fluxo de Atendimento e Checkout na Agenda
1. **Entrada**: Recepção/Profissional abre a `/agenda`.
2. **Identificação**: Localiza o card do agendamento no grid.
3. **Abertura**: Clica no card -> Abre o `AppointmentDialog`.
4. **Checkout**: Clica em "Fazer Checkout" -> Abre o `CheckoutDialog`.
5. **Pagamento**:
   - Seleciona o método (`cash`, `credit_card`, `debit_card`, `pix`).
   - Adiciona gorjeta opcional.
   - Envia formulário -> Chama Server Action `processCheckout`.
6. **Backend**:
   - Valida se o caixa da unidade está aberto (`cash_registers`).
   - Registra transação na tabela `transactions`.
   - Atualiza `appointments.status = 'completed'` e `payment_status = 'paid'`.
   - Dispara trigger de cálculo automático de comissão (`commissions`).
7. **Resultado**: Modal fecha, card muda de cor no grid para verde (`completed/paid`).

---

## 4. Inventário de Componentes

### 4.1 Primitivas e UI Base (`src/components/ui/`)
- `Button` (`button.tsx`): Variantes `default`, `outline`, `secondary`, `ghost`, `destructive`, `link`. Tamanhos `default`, `sm`, `lg`, `icon`, `xs`.
- `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` (`card.tsx`): Superfície branca com borda `#E9DED3` e raio `0.75rem`.
- `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription` (`dialog.tsx`): Overlay escurecido e modal centralizado.
- `DropdownMenu` (`dropdown-menu.tsx`): Menu suspenso para seleção de tenant/branch e ações de tabela.
- `Input` (`input.tsx`): Campo de entrada padrão com suporte a `disabled` e focus ring.
- `Label` (`label.tsx`): Rótulo tipográfico acessível.
- `Badge` (`badge.tsx`): Indicador de status (`default`, `secondary`, `destructive`, `success`).

### 4.2 Layout e Navegação
- `Sidebar` (`src/components/layout/sidebar.tsx`): Navegação principal com 2 dropdowns de contexto (`TenantSelector` e `BranchSelector`) e links de navegação.
- `AnalyticsLayout` (`src/app/(app)/analytics/layout.tsx`): Navegação horizontal por abas secundárias.
- `SettingsLayout` (`src/app/(app)/settings/layout.tsx`): Sidebar interna vertical de 8 itens de configurações.

### 4.3 Domínio e Negócio
- `CalendarView` (`src/components/calendar/CalendarView.tsx`): Grid diário com timeline vertical e colunas por profissional.
- `AppointmentDialog` (`src/components/calendar/AppointmentDialog.tsx`): Modal de agendamento, edição, cancelamento e checkout.
- `CheckoutDialog` (`src/components/calendar/CheckoutDialog.tsx`): Modal financeiro de recebimento e seleção de método de pagamento.
- `CustomerSearch` (`src/components/customers/CustomerSearch.tsx`): Busca assíncrona de clientes com debounce e autocompletar.
- `CustomerNotesForm` (`src/components/customers/CustomerNotesForm.tsx`): Feed e inserção de anotações do cliente.
- `ReactivationButton` (`src/components/customers/ReactivationButton.tsx`): Ação de reativação via WhatsApp com cooldown e diálogo de confirmação.
- `TimeSlotSelector` (`src/app/[orgSlug]/[branchId]/.../TimeSlotSelector.tsx`): Grade pública de botões de horários disponíveis.

---

## 5. Inventário Visual e Design Tokens

### 5.1 Paleta de Cores Atual (`globals.css`)
- **Background**: `#F7F5F2` (Warm Sand / Linho Claro)
- **Foreground**: `#1C1917` (Stone 900)
- **Primary**: `#8A5A3B` (Terracotta / Sienna Wood)
- **Primary Foreground**: `#FFFFFF`
- **Secondary**: `#E9DED3` (Warm Earth Tint)
- **Secondary Foreground**: `#5C3826` (Deep Sienna)
- **Muted / Border / Input**: `#E9DED3`
- **Muted Foreground**: `#78716C` (Stone 500)
- **Destructive**: `oklch(0.577 0.245 27.325)` (Red Vivid)

### 5.2 Tipografia e Espaçamento
- **Fonte Padrão**: Inter / Sans-serif (`var(--font-sans)`)
- **Títulos**: `text-3xl font-bold tracking-tight` (h1), `text-xl font-semibold` (h2), `text-lg font-medium` (h3).
- **Border Radius**: `--radius: 0.75rem` (12px base). Variantes: `radius-sm` (7.2px), `radius-md` (9.6px), `radius-xl` (16.8px).

### 5.3 Inconsistências Visuais Identificadas no Código
1. **Uso Misto de Cores Hardcoded vs Tokens CSS**:
   - Em várias telas há classes como `bg-white` hardcoded em vez de `bg-card` ou `bg-background`.
   - Badges usam classes Tailwind puras (`bg-green-100 text-green-800`, `bg-blue-100 text-blue-800`, `bg-purple-100 text-purple-700`) em vez de tokens semânticos centralizados.
2. **Sidebar de Configurações**:
   - `src/app/(app)/settings/layout.tsx` utiliza tons de cinza frios (`bg-zinc-100`, `text-zinc-900`, `text-zinc-600`), destoando da paleta quente (`#F7F5F2`, `#8A5A3B`, `#E9DED3`) do restante da aplicação.
3. **Área Pública (Public Booking)**:
   - Utiliza classes da paleta `neutral` (`border-neutral-200`, `text-neutral-500`, `bg-neutral-100`) em vez de herdar a identidade visual da organização.

---

## 6. Estado Real no Navegador (DevTools & Playwright Audit)

| Tela | Resolução Testada | Layout Shift / Overflow | Console Logs & Errors | Comportamento Interativo |
| :--- | :--- | :--- | :--- | :--- |
| **Login** (`/login`) | 1440x900, 1280x800, 768x1024, 375x812 | Perfeito, centralizado sem scroll | 0 erros | Formulário autofocado e responsivo |
| **Dashboard** (`/dashboard`) | 1440x900, 1280x800, 768x1024, 375x812 | Sidebar comprime conteúdo em mobile | 0 erros | Renderiza Checklist de setup se pendente |
| **Agenda** (`/agenda`) | 1440x900, 1280x800, 768x1024, 375x812 | Scroll horizontal no grid (`min-w-[800px]`) | 0 erros | Navegação de dias, modais abrem suavemente |
| **Clientes** (`/customers`) | 1440x900, 1280x800, 768x1024, 375x812 | Tabela transborda no mobile sem scroll dedicado | 0 erros | Filtros de segmento alteram URL e tabela |
| **Financeiro** (`/finance`) | 1440x900, 1280x800, 768x1024, 375x812 | Grid 4 cols -> 2 cols -> 1 col | 0 erros | Cards de métricas renderizam valores em R$ |
| **Comissões** (`/commissions`) | 1440x900, 1280x800, 768x1024, 375x812 | Tabela com scroll interno | 0 erros | Filtro por profissional e botão de quitação |
| **Analytics** (`/analytics`) | 1440x900, 1280x800, 768x1024, 375x812 | Grid 3 cols -> 2 cols -> 1 col | 0 erros | DateRangePicker atualiza métricas |
| **Public Booking** (`/[orgSlug]`) | 1440x900, 1280x800, 768x1024, 375x812 | Mobile-first nativo (cards centralizados) | 0 erros | Fluxo progressivo de etapas |

---

## 7. Responsividade e Breakpoints

- **Desktop Grande (1440px+)**: Visualização ideal para a Agenda (múltiplas colunas de barbeiros lado a lado) e Dashboard Financeiro em 4 colunas.
- **Laptop (1280px)**: Sidebar de 256px + conteúdo com margens equilibradas.
- **Tablet (768px)**:
  - Sidebar ocupa 33% da tela (`w-64`), comprimindo a área de dados.
  - Analytics se adapta para 2 colunas.
- **Mobile (375px)**:
  - ⚠️ **Problema Crítico de Layout Atual**: A `Sidebar` atual não possui drawer/hambúrguer móvel. Como é fixa (`w-64`), o container `<main>` fica espremido em ~119px no mobile, causando corte visual e necessidade de scroll horizontal em todas as tabelas.

---

## 8. Inventário dos Estados da Interface

| Tela | Loading State | Empty State | Error State | Success State | Destructive Feedback |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Dashboard** | ❌ Ausente | ❌ Ausente | ⚠️ Texto simples | ❌ Ausente | N/A |
| **Agenda** | ✅ `Loader2` Spinner | ✅ Card "Unidade fechada" | ⚠️ Alerta no form | ❌ Fechamento silencioso | ✅ `window.confirm` |
| **Clientes** | ❌ Ausente | ✅ "Nenhum cliente" | ⚠️ Texto vermelho | ❌ Ausente | N/A |
| **Cliente Individual** | ❌ Ausente | ✅ "Nenhum agendamento" | ⚠️ "Cliente não encontrado" | ✅ Toast ao salvar nota | N/A |
| **Financeiro** | ❌ Ausente | ⚠️ Valores zerados | ⚠️ Alerta de permissão | ❌ Ausente | ✅ `window.confirm` no estorno |
| **Analytics** | ✅ Texto animado | ⚠️ Cards vazios | ⚠️ Console error | ❌ Ausente | N/A |
| **Notificações** | ❌ Ausente | ✅ Linha "Nenhuma notificação" | ⚠️ Badge `failed` | ❌ Ausente | N/A |
| **Public Booking** | ✅ `loading.tsx` | ✅ "Nenhum serviço" | ✅ `notFound()` 404 | ✅ Tela de Voucher | ✅ `CancelButton` com confirmação |

---

## 9. Multi-Tenant e Multiunidade (Propagação de Contexto)

O Kaizen opera sob modelo hierárquico estrito:
$$\text{Organization (Tenant)} \longrightarrow \text{Branch (Unidade)} \longrightarrow \text{User / Employee} \longrightarrow \text{Service} \longrightarrow \text{Appointment}$$

### 9.1 Como o Contexto é Mantido
- **`TenantProvider` (`src/lib/tenant.tsx`)**:
  - `activeOrganization`: Organização selecionada no primeiro dropdown da sidebar.
  - `activeBranch`: Filial selecionada no segundo dropdown (ou `null` para "Todas as Unidades").
  - Quando a organização ativa é alterada, o `useEffect` automaticamente reseta a `activeBranch` para a primeira filial da nova organização.
- **Cuidados Críticos para o Redesign**:
  - Componentes que executam mutações (como `AppointmentDialog`, `CashRegisterManager`, `BranchSettingsForm`) dependem diretamente de `activeBranch.id`.
  - O seletor de unidade NÃO pode ser acionado durante um fluxo de agendamento em andamento sem aviso ao usuário, sob risco de criar dados na filial incorreta.

---

## 10. Raio-X Detalhado da Agenda

```
┌────────────────────────────────────────────────────────────────────────┐
│  AGENDA CONTROLS: [ Terça-feira, 17 de Agosto ]  [<] [Hoje] [>]  (Novo)│
├─────────┬────────────────────────────┬─────────────────────────────────┤
│ HORÁRIO │  Profissional A (Carlos)   │  Profissional B (Mateus)        │
├─────────┼────────────────────────────┼─────────────────────────────────┤
│  08:00  │                            │  [Corte Degradê - João (08:00)] │
│  09:00  │  [Barba Terapia - Pedro]   │                                 │
│  10:00  │                            │  [Corte + Barba - Lucas (10:00)]│
│  ...    │                            │                                 │
│  20:00  │                            │                                 │
└─────────┴────────────────────────────┴─────────────────────────────────┘
```

1. **Estrutura Temporal**:
   - Resolução dinâmica baseada no `business_hours` da filial ativa (ex: das 08:00 às 20:00).
   - Intervalo padrão de slot: 30 minutos (ajustável via `slot_interval_minutes`).
2. **Distribuição de Colunas**:
   - Cada funcionário da filial com papel de profissional ativo ganha uma coluna vertical (`min-w-[200px]`).
3. **Cards de Agendamento**:
   - Posição absoluta calculada em pixels:
     $$\text{topOffset} = (\text{hora} - \text{startHour}) \times 80\text{px} + \left(\frac{\text{min}}{60}\right) \times 80\text{px}$$
     $$\text{height} = \left(\frac{\text{duration}}{60}\right) \times 80\text{px}$$
   - Cores semânticas: Azul (`pending/scheduled`), Verde (`confirmed/completed/paid`), Vermelho (`cancelled`).
4. **Drag-and-Drop**:
   - Não implementado no código legado (agora suportado pelas novas dependências `@dnd-kit` preparadas para a próxima fase).

---

## 11. Screenshots de Referência Capturadas

Todas as capturas de tela foram geradas pelo script de automação e organizadas em `docs/ui-audit/current/`:

- 📸 **Autenticação**:
  - `docs/ui-audit/current/auth/login-desktop-large.png`
  - `docs/ui-audit/current/auth/login-laptop.png`
  - `docs/ui-audit/current/auth/login-tablet.png`
  - `docs/ui-audit/current/auth/login-mobile.png`
- 📸 **Dashboard**:
  - `docs/ui-audit/current/dashboard/dashboard-desktop-large.png`
  - `docs/ui-audit/current/dashboard/dashboard-mobile.png`
- 📸 **Agenda & Modais**:
  - `docs/ui-audit/current/agenda/agenda-desktop-large.png`
  - `docs/ui-audit/current/agenda/agenda-mobile.png`
  - `docs/ui-audit/current/agenda/dialog-new-appointment-desktop.png`
  - `docs/ui-audit/current/agenda/dialog-edit-appointment-desktop.png`
- 📸 **Clientes**:
  - `docs/ui-audit/current/customers/customers-desktop-large.png`
  - `docs/ui-audit/current/customers/customer-detail-desktop.png`
- 📸 **Financeiro & Comissões**:
  - `docs/ui-audit/current/finance/finance-desktop-large.png`
  - `docs/ui-audit/current/commissions/commissions-desktop-large.png`
- 📸 **Analytics**:
  - `docs/ui-audit/current/analytics/analytics-desktop-large.png`
  - `docs/ui-audit/current/analytics/analytics-crm-desktop-large.png`
  - `docs/ui-audit/current/analytics/analytics-finance-desktop-large.png`
  - `docs/ui-audit/current/analytics/analytics-scheduling-desktop-large.png`
- 📸 **Equipe, Serviços & Configurações**:
  - `docs/ui-audit/current/team/team-desktop-large.png`
  - `docs/ui-audit/current/services/services-desktop-large.png`
  - `docs/ui-audit/current/settings/settings-general-desktop-large.png`
  - `docs/ui-audit/current/settings/settings-branches-desktop-large.png`
  - `docs/ui-audit/current/settings/settings-notifications-desktop-large.png`
- 📸 **Área Pública**:
  - `docs/ui-audit/current/public-booking/public-booking-org-desktop-large.png`
  - `docs/ui-audit/current/public-booking/public-booking-org-mobile.png`

---

## 12. Árvore Completa do Produto

```
KAIZEN (SaaS Barbershop Management)
├── 🔐 AUTENTICAÇÃO & ACESSO
│   ├── /login (Login com email e senha)
│   ├── /onboarding (Wizard inicial de criação de Org + Filial)
│   └── /invite (Aceite de convite de colaborador via token)
│
├── 🏢 GESTÃO OPERACIONAL (APP INTERNO)
│   ├── Dashboard (/dashboard)
│   │   └── Setup Checklist (Prontidão operacional)
│   │
│   ├── Agenda (/agenda)
│   │   ├── Grid Diário Multi-Profissional
│   │   ├── Modal Novo Agendamento
│   │   ├── Modal Edição / Reagendamento / Cancelamento
│   │   └── Modal Checkout & Pagamento
│   │
│   ├── Clientes (/customers)
│   │   ├── Lista de Clientes & Busca por Telefone/Nome
│   │   ├── Abas de Segmentação (Novos, Ativos, Risco, Inativos, VIP)
│   │   └── Perfil do Cliente (/customers/[customerId])
│   │       ├── Histórico de Visitas
│   │       ├── Feed de Anotações Manuais e de Sistema
│   │       └── Botão de Reativação WhatsApp (Cooldown 7 dias)
│   │
│   ├── Gestão Financeira (/finance)
│   │   ├── Dashboard Financeiro (Receita Líquida, Ticket Médio, DRE)
│   │   └── Frente de Caixa (/finance/cash-register)
│   │       ├── Abertura / Fechamento de Caixa
│   │       └── Sangria e Suprimento
│   │
│   ├── Comissões (/commissions)
│   │   ├── Visão Geral de Repasses por Barbeiro
│   │   └── Quitação e Baixa de Comissões
│   │
│   ├── Business Intelligence (/analytics)
│   │   ├── Visão Geral (/analytics)
│   │   ├── Financeiro (/analytics/finance)
│   │   ├── CRM & Retenção (/analytics/crm)
│   │   └── Agenda & Ocupação (/analytics/scheduling)
│   │
│   ├── Catálogo de Serviços (/services)
│   │   ├── Categorias de Serviços
│   │   └── Cadastro / Edição de Serviços
│   │
│   ├── Equipe & Colaboradores (/team)
│   │   ├── Lista de Membros & Convites
│   │   └── Gestão de Folgas & Bloqueios (/team/[id]/time-off)
│   │
│   ├── Central de Notificações (/notifications)
│   │   └── Log & Auditoria de Disparos WhatsApp
│   │
│   └── Configurações (/settings)
│       ├── Geral (/settings/general)
│       ├── Unidades (/settings/branches)
│       │   ├── Horários de Funcionamento (/settings/branches/[id]/hours)
│       │   └── Parâmetros de Agendamento (/settings/branches/[id]/settings)
│       └── Templates de Mensagens (/settings/notifications)
│
└── 🌐 ÁREA PÚBLICA (PUBLIC BOOKING)
    ├── /[orgSlug] (Escolha de Unidade)
    ├── /[orgSlug]/[branchId] (Escolha de Serviço)
    ├── /[orgSlug]/[branchId]/services/[serviceId] (Escolha de Profissional)
    ├── /[orgSlug]/[branchId]/.../professionals/[professionalId] (Seleção de Horário)
    ├── /[orgSlug]/[branchId]/checkout (Revisão & Confirmação)
    └── /booking/[manageToken] (Voucher do Cliente & Cancelamento)
```

---

## 13. Dependências Críticas para o Futuro Redesign

Ao iniciar a fase de Product Design e Front-end Polish, a equipe e os agentes de desenvolvimento **NÃO PODEM** alterar inadvertidamente:

1. **Row Level Security (RLS) & Tenant Isolation**:
   - Todas as queries passam por `organization_id` e `branch_id`. Qualquer refatoração de layout deve preservar os IDs repassados às Server Actions.
2. **Contexto de Unidade (`useTenant`)**:
   - O `TenantProvider` controla o chaveamento de filiais. Nenhum componente filho deve bypassar o contexto ativo.
3. **Assinaturas das Server Actions**:
   - `createAppointment`, `updateAppointment`, `cancelAppointment`, `processCheckout`, `listCustomers`, `createPublicAppointment`.
4. **Validações Zod e Constraints de Banco**:
   - Geração de slugs automáticos, regras de antecedência mínima de agendamento e bloqueio de horários duplicados.
5. **Seletores E2E do Playwright**:
   - Preservar inputs com `type="email"`, `type="password"`, `name="q"` e atributos semânticos para manter a suíte de testes 100% verde.
6. **Observabilidade (Sentry)**:
   - Preservar a captura de exceções nos manipuladores de formulários e Server Actions.

---

**Conclusão**: O mapeamento e raio-X da UI/UX atual estão **100% documentados e salvos**. O produto está pronto para a etapa de planejamento do Design System e Redesign Visual.
