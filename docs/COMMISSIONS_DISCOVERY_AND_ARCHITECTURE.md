# Sprint 10.7 — Commissions & Payouts Flagship Architecture

> **Módulo:** Gestão de Comissões, Repasses a Profissionais & Extrato Individual  
> **Status:** DISCOVERY & ARCHITECTURE (Checkpoint 10.7A) ✅  
> **Invariantes:** 100% dados reais, RBAC granular (`finance.edit` vs `commissions.view.own`), multi-tenant por filial e zero mock.  

---

## 1. Auditoria da Implementação Atual

### Rotas e Telas Mapeadas
1. **`/commissions` (Gestão de Comissões & Repasses)**:
   - Visualização com controle de perfil:
     - **Gestor / Dono**: Acesso a todos os profissionais da filial, visualização de comissões pendentes vs pagas e ação de liquidação.
     - **Profissional / Barbeiro**: Acesso exclusivo ao seu próprio extrato de comissões geradas por seus atendimentos.
   - Camada de dados: tabela `commissions` vinculada a `employee_profiles` e `appointments`.

---

## 2. Máquina de Estados da Comissão

```mermaid
stateDiagram-v2
    [*] --> pending: Atendimento Concluído / Checkout
    pending --> paid: Repasse Efetuado (Gestor Marcou Pago)
    pending --> cancelled: Atendimento Estornado / Cancelado
```

---

## 3. Diretrizes do Redesign Flagship (Kaizen Foundation V1)

1. **Editorial & Transparência Financeira**:
   - Faixa de 4 métricas unificadas (`Pendente de Repasse`, `Total Liquidado`, `Volume Base Gerado`, `Taxa Média`).
   - Diferenciação visual clara entre comissões pendentes (azul/âmbar) e comissões pagas (verde esmeralda).
2. **Operação de Liquidação Simplificada**:
   - Liquidação individual em 1 clique com toast de confirmação.
   - Suporte a liquidação em lote por profissional.
3. **Experiência Mobile-First**:
   - Barbeiro pode consultar seus ganhos e comissões acumuladas diretamente do celular em cards táteis touch-safe ($\ge 44\text{px}$).

---

## 4. Roadmap da Sprint 10.7 (Checkpoints)

| Checkpoint | Objetivo Principal | Entregáveis |
| :--- | :--- | :--- |
| **10.7A** | **Discovery & Commissions Architecture** | Mapeamento completo de RBAC, regras de comissão e plano de execução. |
| **10.7B** | **Commissions Header & Metric Strip Flagship** | Redesign do cabeçalho editorial com atalho para o financeiro e faixa de 4 KPIs integrados. |
| **10.7C** | **Commissions Feed, Filter Pills & Search** | Tabela desktop e cards mobile com filtros rápidos (`Todos`, `Pendentes`, `Pagos`), busca e seletor de profissional. |
| **10.7D** | **Payout Action & Batch Settlement Flow** | Liquidação assistida com confirmação e feedback em tempo real. |
| **10.7E & 10.7F** | **Final QA Polish & Sprint 10.7 Homologation** | Auditoria multi-viewport (1440px / 375px), zero overflow e certificação SHA-256. |
