# Sprint 10.6 — Scheduling & Operational Agenda Flagship Architecture

> **Módulo:** Agenda Operacional, Grid por Profissionais & Gestão de Atendimentos  
> **Status:** DISCOVERY & ARCHITECTURE (Checkpoint 10.6A) ✅  
> **Invariantes:** 100% dados reais, multi-tenant por filial (`branch_id`), timezone da unidade, RBAC restrito e zero mock.  

---

## 1. Auditoria da Implementação Atual

### Rotas e Telas Mapeadas
1. **`/agenda` (Mesa Operacional da Barbearia)**:
   - Visão diária por colunas de profissionais no Desktop (`DesktopScheduleGrid`).
   - Linha do tempo vertical no Mobile (`MobileTimelineView`).
   - Barra de métricas operacionais do dia (`AgendaMetrics`).
   - Toolbar de navegação rápida de datas, seletor de profissional e filtro de status (`AgendaToolbar`).
   - Gaveta lateral de gestão rápida do agendamento (`AppointmentDetailsDrawer`) com transições de status em 1 clique e botão de checkout direto para o caixa.
   - Modal de agendamento rápido / encaixe (`AppointmentDialog`).

---

## 2. Máquina de Estados do Agendamento (Status Machine)

```mermaid
stateDiagram-v2
    [*] --> scheduled: Agendado (Online / Balcão)
    scheduled --> confirmed: Confirmado
    scheduled --> cancelled: Cancelamento
    scheduled --> no_show: Não Compareceu
    confirmed --> arrived: Cliente Chegou
    arrived --> in_service: Em Cadeira / Atendimento
    in_service --> completed: Checkout Concluído (Pago)
    in_service --> cancelled: Cancelado no Ato
```

---

## 3. Diretrizes do Redesign Flagship (Kaizen Foundation V1)

1. **Editorial & Operacional de Alto Desempenho**:
   - Superfícies claras, fundo linho, linhas de grade refinadas com indicador da hora atual em tempo real (`CurrentTimeIndicator`).
   - Cards de agendamento táteis com hierarquia clara (Nome do Cliente, Serviço, Duração, Horário e Status).
2. **Ações Rápidas em 1 Toque**:
   - Transição imediata de status: do "Cliente Chegou" ao "Em Atendimento" e "Finalizar / Checkout" sem recarregar a página.
3. **Experiência Mobile-First**:
   - Timeline vertical otimizada com touch targets confortáveis ($\ge 44\text{px}$) para barbeiros operarem diretamente de seus smartphones na cadeira.

---

## 4. Roadmap da Sprint 10.6 (Checkpoints)

| Checkpoint | Objetivo Principal | Entregáveis |
| :--- | :--- | :--- |
| **10.6A** | **Discovery & Scheduling Architecture** | Mapeamento completo, auditoria do grid e definição do plano de arquitetura. |
| **10.6B** | **Agenda Header, Metrics Strip & Toolbar Flagship** | Redesign do cabeçalho da agenda, métricas de ocupação do dia e barra de ferramentas com seletor de data e filtros rápidos. |
| **10.6C** | **Desktop Multi-Professional Grid & Live Time Indicator** | Grid diário com colunas por profissional, slots de horário precisos e indicador de hora atual em tempo real. |
| **10.6D** | **Mobile Timeline & Fast Operational Flow** | Linha do tempo vertical mobile touch-safe com cartões táteis e filtros de profissional. |
| **10.6E** | **Appointment Drawer, Status Flow & POS Checkout** | Gaveta de detalhes com ações rápidas de status, cancelamento, remarcação e integração com o Caixa/Checkout. |
| **10.6F** | **Final QA Polish & Sprint 10.6 Homologation** | Auditoria multi-viewport (1440px / 375px), zero overflow e certificação SHA-256. |
