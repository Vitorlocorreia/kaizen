# Sprint 10.5 — Financial & Cash Register Flagship Architecture

> **Módulo:** Gestão Financeira, Fechamento de Caixa & Conciliação  
> **Status:** DISCOVERY & ARCHITECTURE (Checkpoint 10.5A) ✅  
> **Invariantes:** 100% dados reais, multi-tenant por filial (`branch_id`), RBAC restrito e zero mock.  

---

## 1. Auditoria da Implementação Atual

### Rotas e Telas Mapeadas
1. **`/finance` (Dashboard Financeiro)**:
   - Apresenta KPIs: Receita Líquida, Ticket Médio, Estornos e Comissões Pendentes.
   - Lista as transações da organização/filial no período selecionado.
2. **`/finance/cash-register` (Gerenciador de Caixa Operacional)**:
   - Controla o ciclo de vida do turno: **Abertura** (saldo inicial em dinheiro/troco) $\rightarrow$ **Operação em Tempo Real** (acumula vendas em Dinheiro, PIX, Débito e Crédito vinculadas ao caixa) $\rightarrow$ **Fechamento & Conferência** (conferência do dinheiro físico na gaveta vs esperado).
3. **`/commissions` (Comissões)**:
   - Extrato de comissões pendentes e pagas aos profissionais por atendimento.

---

## 2. Camada de Dados e Banco de Dados (Supabase / Postgres)

### Tabelas Principais
- **`cash_registers`**:
  - `id`: `UUID` (PK)
  - `organization_id`, `branch_id`: `UUID` (Isolamento de unidade)
  - `opened_by`, `closed_by`: `UUID` (Auditoria de operador)
  - `opened_at`, `closed_at`: `TIMESTAMPTZ`
  - `initial_cash_cents`: `INTEGER` (Troco inicial colocado na gaveta)
  - `actual_cash_cents`: `INTEGER` (Valor contado fisicamente no fechamento)
  - `expected_cash_cents`: `INTEGER` (Saldo esperado: inicial + vendas em dinheiro)
  - `status`: `'open'` | `'closed'`
  - **Constraint**: `idx_cash_registers_one_open_per_branch` (Garante que só há no máximo 1 caixa aberto simultâneo por filial).

- **`transactions`**:
  - `id`: `UUID` (PK)
  - `organization_id`, `branch_id`: `UUID`
  - `cash_register_id`: `UUID` (Vínculo com o turno do caixa)
  - `appointment_id`: `UUID` (Vínculo com o atendimento)
  - `type`: `'payment'` | `'refund'` | `'expense'` | `'deposit'`
  - `amount_cents`: `INTEGER`
  - `payment_method`: `'cash'` | `'pix'` | `'credit'` | `'debit'`
  - `status`: `'completed'` | `'pending'` | `'failed'`

- **`commissions`**:
  - `id`: `UUID` (PK)
  - `employee_id`: `UUID` (Profissional beneficiário)
  - `transaction_id`, `appointment_id`: `UUID`
  - `rate_percentage`: `NUMERIC`
  - `amount_cents`: `INTEGER`
  - `status`: `'pending'` | `'paid'` | `'cancelled'`

### RPCs Existentes
- `process_appointment_checkout`: Conclui o agendamento, gera a transação vinculada ao caixa aberto da filial e calcula a comissão do barbeiro.
- `process_appointment_refund`: Processa estorno e reverte a comissão gerada.

---

## 3. Diretrizes do Redesign Flagship (Kaizen Foundation V1)

1. **Editorial & Conciso**:
   - Sem poluição visual de dashboards genéricos.
   - Fundo linho texturizado, superfícies elevadas, tipografia limpa, tons de couro (`--primary`) para ações principais e badges funcionais da *Kaizen Foundation V1*.
2. **Separação Clara de Fluxos**:
   - **Visão Estratégica / DRE Executivo (`/finance`)**: Faturamento Líquido, Bruto, Ticket Médio, Distribuição por Método (PIX vs Cartão vs Dinheiro) e Comissões a Repassar.
   - **Visão Operacional de Caixa (`/finance/cash-register`)**: Painel de turno ao vivo, status do caixa, indicador de dinheiro na gaveta vs recebimentos digitais, e fechamento assistido com cálculo automático de quebra/sobra de caixa.
3. **Responsividade Mobile Impecável**:
   - Grid adaptativo 1440px / 768px / 375px.
   - Touch targets $\ge 44\text{px}$ para abertura e fechamento rápido no balcão da recepção via celular ou tablet.

---

## 4. Roadmap da Sprint 10.5 (Checkpoints)

| Checkpoint | Objetivo Principal | Entregáveis |
| :--- | :--- | :--- |
| **10.5A** | **Discovery & Financial Architecture** | Auditoria completa, mapeamento do modelo de dados e definição do plano de arquitetura. |
| **10.5B** | **Financial Overview & KPI Strip Flagship** | Redesign de `/finance` com resumo executivo, faixa de 5 métricas financeiras e distribuição por método de pagamento. |
| **10.5C** | **Cash Register Flagship & POS Flow** | Redesign de `/finance/cash-register` com abertura de caixa, status de turno ao vivo e balanço físico vs digital. |
| **10.5D** | **Cash Closing & Reconciliation Modal** | Fluxo de fechamento de caixa assistido, conferência de gaveta, cálculo de diferença e extrato do turno. |
| **10.5E** | **Transaction Feed & Financial Filters** | Extrato de transações com busca, filtros por método de pagamento, status e visualização de comprovante de venda. |
| **10.5F** | **Final QA Polish & Sprint 10.5 Homologation** | Auditoria de responsividade, zero overflow, testes Playwright e certificação SHA-256. |
