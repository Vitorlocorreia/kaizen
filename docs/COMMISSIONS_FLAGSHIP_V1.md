# Kaizen Commissions & Payouts Flagship V1 — Architecture & Specification

> **Módulo:** Gestão de Comissões, Repasses a Profissionais & Extrato Individual  
> **Rota:** `/commissions`  
> **Versão:** 1.0 Flagship  
> **Status:** AUDITADO, HOMOLOGADO & CERTIFICADO ✅  

---

## 1. Princípios Operacionais & Segurança Financeira

1. **Visão Dupla por Perfil (RBAC Granular)**:
   - **Gestor / Dono**: Painel de repasses da filial, acompanhamento de pendências por barbeiro e liquidação de comissões.
   - **Profissional / Barbeiro**: Extrato pessoal transparente de seus atendimentos e valores comissionados.
2. **Cálculo Transparente de Comissões**:
   - `Valor Base do Atendimento` $\times$ `Taxa % de Comissão` $=$ `Valor Líquido da Comissão`.
3. **Design Editorial (Kaizen Foundation V1)**:
   - Fundo linho texturizado, superfícies elevadas, tipografia editorial, status badges semânticos e ação de pagamento destacada.

---

## 2. Componentes Criados & Estrutura

- [`CommissionsPageHeader.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/commissions/CommissionsPageHeader.tsx): Cabeçalho com link de volta ao financeiro e badge do perfil de acesso.
- [`CommissionsOverviewStrip.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/commissions/CommissionsOverviewStrip.tsx): Faixa de 4 KPIs integrados (`Pendente a Repassar`, `Total Liquidado / Pago`, `Volume Base de Serviços`, `Taxa Média de Repasse`).
- [`CommissionsList.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/commissions/CommissionsList.tsx): Tabela desktop e cards mobile com filtros por status (`Todas`, `Pendentes`, `Pagas`), busca e botão de liquidação de repasse.
- [`commissions-manager.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/app/(app)/commissions/commissions-manager.tsx): Orquestrador reativo de estado de comissões e chamadas de Server Action.
