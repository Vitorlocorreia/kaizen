# Roadmap Técnico: MVP e V1

Este roadmap consolida a visão técnica e de produto do SaaS de Gestão para Barbearias, transformando o escopo especificado em Sprints executáveis. O modelo adota uma entrega de valor progressiva: as Sprints de 0 a 7 constroem o núcleo duro do negócio (MVP), enquanto as Sprints de 8 a 15 adicionam camadas avançadas de retenção e qualidade (V1).

---

## FASE 1: MVP (Minimum Viable Product)

### SPRINT 0 — Foundation
- **Objetivo:** Estabelecer a infraestrutura, CI/CD, banco de dados inicial e autenticação base do Supabase, garantindo que o "esqueleto" do Monólito Modular rode localmente e em Produção.
- **Funcionalidades:** Configuração Next.js, repositório GitHub, Auth UI, integração inicial de variáveis de ambiente.
- **Tabelas Envolvidas:** `users` (Supabase Auth nativo).
- **APIs/routes:** `app/(auth)/login`, `api/auth/callback`.
- **Principais Componentes:** `Button`, `Input`, `LoginForm`, `AuthLayout`.
- **Eventos:** Nenhum.
- **Permissões:** Acesso público à tela de login.
- **Testes:** Unit setup (Vitest), Smoke test garantindo rota `/api/health` viva.
- **Definition of Done (DoD):** Projeto deployado na Vercel conectado ao Supabase; usuário de teste consegue logar e deslogar.
- **Dependências:** Criação das contas Vercel/Supabase.
- **Riscos:** Configurações erradas de chaves e variáveis podem travar os deploys subsequentes.

### SPRINT 1 — Organizations, Branches, Team & Services
- **Objetivo:** Estabelecer o Multi-Tenancy (Isolamento de Dados). Permitir a criação da primeira barbearia, sua filial, equipe e catálogo de serviços.
- **Funcionalidades:** CRUD de Tenant, Gestão de Usuários (Team), CRUD de Filiais, CRUD de Serviços base.
- **Tabelas Envolvidas:** `organizations`, `branches`, `organization_users`, `services`.
- **APIs/routes:** Server Actions para criação de tenants; Middlewares injetando contexto do `tenant_id`.
- **Principais Componentes:** `PageHeader`, `DataTable`, `FilterBar`, `BranchSelector`.
- **Eventos:** `tenant.created` (para popular configs iniciais).
- **Permissões:** `organization.manage`, `employees.manage` (Restrito ao Owner/Gestor).
- **Testes:** Teste de RLS (Tentar ler o Tenant B estando no Tenant A e falhar obrigatoriamente).
- **DoD:** É possível criar o "Tenant #1", cadastrar o Barbeiro "João" e o Serviço "Corte".
- **Dependências:** Sprint 0 concluída.
- **Riscos:** Falha no design das políticas de RLS pode comprometer todo o isolamento futuro do projeto.

### SPRINT 2 — Scheduling Engine
- **Objetivo:** O motor principal do sistema. Construir o calendário que a recepção usará para gerir o dia.
- **Funcionalidades:** Visão de agenda de múltiplos barbeiros, criar, editar, mover e cancelar `appointments`.
- **Tabelas Envolvidas:** `appointments`, `appointment_items`.
- **APIs/routes:** `app/agenda`, `app/api/agenda/availability` (se necessário client-side fetch).
- **Principais Componentes:** `CalendarGrid`, `AppointmentCard`, `DateRangePicker`.
- **Eventos:** `appointment.created`, `appointment.cancelled`, `appointment.no_show`.
- **Permissões:** `appointments.view`, `appointments.manage`.
- **Testes:** Lógica de bloqueio de conflitos: criar agendamento no mesmo minuto que outro deve falhar.
- **DoD:** A Recepção consegue ver a grade do dia e arrastar um horário para marcar um novo corte para o João.
- **Dependências:** Sprints 1 (necessita serviços e profissionais).
- **Riscos:** Performance baixa na leitura da agenda ou fusos horários (`timezone`) errados desalinhando os horários no celular.

### SPRINT 3 — Customers
- **Objetivo:** Centralizar o cadastro de clientes isolado por Tenant.
- **Funcionalidades:** CRUD de clientes, busca por telefone e visualização rápida do histórico transacional passado (via inner join na agenda).
- **Tabelas Envolvidas:** `customers`.
- **APIs/routes:** Server Actions focadas em buscar/criar cliente durante a marcação na agenda.
- **Principais Componentes:** `CustomerSearch` (ComboBox com debounce veloz), `CustomerProfileDrawer`.
- **Eventos:** `customer.created`.
- **Permissões:** `customers.manage` (Recepção/Manager), `customers.view.own` (Barbeiro).
- **Testes:** Criação de cliente duplicado com o mesmo telefone deve retornar erro claro.
- **DoD:** No ato de criar um agendamento na agenda, é possível buscar rapidamente um cliente ou criar um novo na mesma aba.
- **Dependências:** Sprints 2.
- **Riscos:** Autocomplete lento para bancos com milhares de clientes afetando a agilidade do checkout.

### SPRINT 4 — CRM + Tasks + Goals
- **Objetivo:** Adicionar inteligência e produtividade à rotina da gestão.
- **Funcionalidades:** Segmentação básica de clientes ("Sumidos há 30 dias"), tarefas simples para a recepção (ligar para cliente X) e cadastro de Metas Simples.
- **Tabelas Envolvidas:** `tasks`, `goals` (básico).
- **APIs/routes:** `app/crm`.
- **Principais Componentes:** `TaskList`, `GoalCard`.
- **Eventos:** `task.completed`.
- **Permissões:** `crm.manage`.
- **Testes:** Teste unitário nos filtros de dias ausentes do cliente.
- **DoD:** Gestor consegue puxar a lista de clientes em risco de churn e criar uma tarefa para a recepção ligar.
- **Dependências:** Sprints 3 (Customers consolidado).
- **Riscos:** Baixo engajamento inicial, podendo ser empurrado para a V1 caso o core financeiro atraia mais urgência.

### SPRINT 5 — Finance + Commissions + Pricing
- **Objetivo:** O coração do faturamento. Onde a barbearia resolve seu fluxo de caixa e acerto com barbeiros.
- **Funcionalidades:** Checkout do atendimento, captura do preço dinâmico real no momento, geração de entrada no caixa, cálculo automático de comissão baseada na % do serviço.
- **Tabelas Envolvidas:** `transactions`, `commissions`.
- **APIs/routes:** Action `FinalizarAtendimentoService`.
- **Principais Componentes:** `CheckoutModal`, `MoneyInput`, `CommissionTable`.
- **Eventos:** `appointment.completed` (O gatilho principal), `service.sold`.
- **Permissões:** `finance.view`, `finance.edit`, `commissions.view`, `commissions.edit`.
- **Testes:** **Crítico:** Assertividade matemática do cálculo de comissões (Snapshots Históricos) em testes unitários.
- **DoD:** Quando um corte de R$ 50 termina, o sistema fecha a comanda, gera R$ 50 no caixa e, automaticamente, lança R$ 20 (40%) no extrato do barbeiro.
- **Dependências:** Sprints 2.
- **Riscos:** Deadlocks no banco ou dados de centavos perdidos (`integer` math).

### SPRINT 6 — Manager / Reception / Barber Dashboards
- **Objetivo:** Entregar aos três atores principais suas interfaces e realidades visuais (Desktop vs Mobile).
- **Funcionalidades:** Telas Iniciais segregadas. Gestor vê grana; Recepção vê fila de hoje; Barbeiro vê sua comissão mobile-first.
- **Tabelas Envolvidas:** Leituras agregadas (`transactions`, `commissions`, `appointments`).
- **APIs/routes:** `app/dashboard` (com layout/page routing baseado no Role).
- **Principais Componentes:** `MetricCard`, `StatTrend`, Layout Responsivo Completo.
- **Eventos:** Nenhum novo.
- **Permissões:** `*.view.own` (Barbeiro), `*.manage` (Outros).
- **Testes:** Validação de renderização condicional (O barbeiro não deve ver o DRE no DOM, e sim o SSR do Next.js deve omitir).
- **DoD:** Cada perfil entra no sistema e entende o que precisa fazer nos próximos 5 segundos.
- **Dependências:** Sprints 5.
- **Riscos:** Over-fetching (baixar dados demais pra montar dashboards lentos).

### SPRINT 7 — Client Portal
- **Objetivo:** Interface pública "White-label" para o cliente final agendar sozinho.
- **Funcionalidades:** Seleção de filial, serviço, dia, horário, barbeiro e fechamento da reserva via smartphone.
- **Tabelas Envolvidas:** Consultas diretas em `organizations` (configs) e `services`.
- **APIs/routes:** Subdomínio ou URL `/[tenant_slug]/agendar`.
- **Principais Componentes:** Wizard de agendamento mobile-first, injeção de CSS (cor primária do tenant).
- **Eventos:** Dispara `appointment.created`.
- **Permissões:** Acesso público validando isolamento.
- **Testes:** End-to-end do cliente acessando pelo celular e o horário aparecendo imediatamente na tela da recepção.
- **DoD:** O cliente clica no link do Instagram da barbearia e faz a reserva sem travar.
- **Dependências:** Todas as anteriores.
- **Riscos:** Race conditions (dois clientes pegando o mesmo horário no último segundo).

---

## FASE 2: V1 (Version 1.0) - Escalabilidade, Qualidade e Retenção

### SPRINT 8 — DRE + Financial Advanced
- **Objetivo:** O gestor ganha visão empresarial real.
- **Funcionalidades:** Inclusão de Contas a Pagar (luz, aluguel, produtos), fluxo de caixa completo e geração do relatório DRE.
- **Tabelas Envolvidas:** `transactions` (agora com types de despesas).
- **APIs/routes:** Exportação para CSV/PDF.
- **Eventos:** Geração de relatórios mensais assíncronos (se pesados).
- **Testes:** Teste financeiro garantindo que `Faturamento Diário - Comissões Dadas - Despesas = Lucro`.
- **DoD:** Gestor clica na aba "Resultados" e vê se teve lucro real no último mês.

### SPRINT 9 — Performance
- **Objetivo:** Medir velocidade e aproveitamento.
- **Funcionalidades:** Calcular Tempo Médio de Atendimento, Taxa de Ocupação da Cadeira, Churn de clientes por barbeiro.
- **Tabelas Envolvidas:** Queries agregadas.
- **DoD:** Dashboards mostram que o Barbeiro A gasta 40 min por corte e o B 20 min.

### SPRINT 10 — Gamification Engine
- **Objetivo:** Instigar a equipe a vender mais (produtos e extras).
- **Funcionalidades:** Criar motor genérico que contabiliza a venda de um produto para a "Meta" cadastrada.
- **Tabelas Envolvidas:** `goals`, progresso.
- **Eventos:** `goal.completed`, `service.sold`.
- **Riscos:** Eventos duplicados (processados sem idempotência) dando bônus infinito para o barbeiro.

### SPRINT 11 — Challenges + Rankings
- **Objetivo:** A interface visual da Sprint 10 para o barbeiro ver no seu celular.
- **Funcionalidades:** Barra de progresso, Ranking da filial (opcional) e exibição de medalhas.
- **DoD:** O barbeiro entra pelo celular e vê: "Faltam 3 pomadas para fechar a meta do mês".

### SPRINT 12 — Loyalty + Rewards
- **Objetivo:** Reter o cliente final e aumentar a LTV (Lifetime Value).
- **Funcionalidades:** Regra de Pontos (Ex: 1 corte = 1 ponto, 10 pontos = 1 grátis).
- **Tabelas Envolvidas:** `loyalty_ledger`.
- **Eventos:** `loyalty.points_earned` (ouvindo `appointment.completed`), `loyalty.points_redeemed`.
- **DoD:** Na tela do checkout, a recepção vê um modal alertando "Este cliente tem direito a 1 corte grátis", validando e debitando o saldo corretamente.

### SPRINT 13 — Cashback
- **Objetivo:** Sistema de retenção monetária virtual.
- **Funcionalidades:** Cliente ganha 5% do valor na carteira.
- **Tabelas Envolvidas:** `cashback_ledger`.
- **Eventos:** `cashback.earned`, `cashback.expired` (via workers/cronjobs).
- **Testes:** Impedir matematicamente saldo negativo no ledger. O limite inferior do saldo derivado do cliente é `0`.
- **DoD:** Cliente abre o Portal Web e vê "Você tem R$ 8,50 disponíveis para seu próximo corte".

### SPRINT 14 — NPS + Referrals
- **Objetivo:** Aferir qualidade, captar novos clientes via Indicação.
- **Funcionalidades:** Link de pesquisa de nota; geração de link único por cliente (Referral).
- **Tabelas Envolvidas:** `nps_responses`, `referrals`.
- **Eventos:** `nps.received`, `referral.converted`.
- **DoD:** Ao chegar em casa, cliente clica no link, dá nota 9 para o Barbeiro. O Barbeiro vê a nota no seu Dashboard mobile na mesma hora.

### SPRINT 15 — Hardening + Production
- **Objetivo:** Garantir a estabilidade da V1 e finalizar a transição de MVP para Escala.
- **Funcionalidades:** Auditar todos os RLS do Supabase, resolver *technical debts*, fechar pontas soltas de acessibilidade, instalar Sentry, otimizar índices do banco e rodar a Mega Bateria de E2E.
- **Testes:** Checklist rigorosa de QA de Produção.
- **DoD:** O sistema suporta X clientes simulados e está pronto para expansão nacional.

---

## Marcos de Sucesso (Visão Executiva)

### 🚀 MVP Ready (Sprint 7 Concluída)
A barbearia (Tenant #1) consegue abandonar suas planilhas de papel, agenda antiga e softwares legados de faturamento financeiro. Toda a parte operacional diária (o cliente agenda, barbeiro executa, o dinheiro entra no caixa e a comissão é calculada) está rodando impecavelmente e isolada por RLS em nuvem. A retenção ainda é analógica, mas a fundação operacional da empresa e a receita primária do SaaS estão validadas.

### 🌟 V1 Ready (Sprint 14 Concluída)
A barbearia virou uma potência de dados. A equipe está gamificada, batendo metas no celular. Os clientes acumulam cashback automático e não desmarcam por engajamento puro. O gestor tem o DRE completo cruzado com a performance (NPS). O software atinge 100% da promessa e visão "Premium SaaS B2B".

### 🛡️ Production Ready (Sprint 15 Concluída)
Segurança, Logs, Observabilidade e Processos de Resposta a Incidentes instaurados. A barbearia #1 atua como case de sucesso documentado, e o sistema abre portas para aceitar o cadastro self-service da Barbearia #2 a Barbearia #2.000 sem intervenção humana no código.
