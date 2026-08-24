# Diagnóstico e Resolução do Contexto da Agenda — Checkpoint 10.2A

## 1. Causa Raiz do Problema

1. **Ausência de persistência e fallback ingênuo no `TenantProvider`**:
   O `TenantProvider` iniciava `activeOrganization` com `organizations[0]`. Para o usuário `owner-a@test.local`, a primeira organização retornada pela query era uma organização temporária (`ce2276bc...`) sem filiais cadastradas.
   Como `initialBranches[org.id]` era `[]`, `activeBranch` tornava-se `null` e o seletor de filiais ficava desabilitado.
2. **Guarda antecipada no `CalendarView`**:
   O `CalendarView` continha uma cláusula de guarda antecipada `if (!activeOrganization || !activeBranch) return <EmptyState />` no início do componente. Isso impedia que o `AgendaPageHeader`, `AgendaMetrics` e `AgendaToolbar` fossem renderizados quando `activeBranch` estivesse nulo.
3. **Comportamento das capturas anteriores**:
   Ao navegar entre páginas via `page.goto` (recarregamento HTTP completo), o estado em memória do React era reiniciado para a primeira organização sem filiais, reativando a guarda vazia.

---

## 2. Arquivos Envolvidos e Ajustes Aplicados

1. [`src/lib/tenant.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/lib/tenant.tsx):
   - Atualizado o estado inicial de `activeOrganization` para priorizar a primeira organização com filiais ativas cadastradas (`orgWithBranches`).
   - Adicionada persistência de `kaizen_active_org_id` e `kaizen_active_branch_id` no `localStorage` do cliente para preservar a escolha do usuário entre navegações e recarregamentos.
2. [`src/components/calendar/CalendarView.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/calendar/CalendarView.tsx):
   - O `AgendaPageHeader`, `AgendaMetrics` e `AgendaToolbar` agora são sempre renderizados no topo.
   - A guarda de filial ativa foi movida para dentro da área do grid/horários, permitindo que a Toolbar e o seletor de filiais fiquem sempre acessíveis e visíveis.

---

## 3. Confirmação de Regras de Negócio e RLS

- **Zero alterações** em Server Actions (`createAppointment`, `getCalendarViewData`, `updateAppointment`).
- **Zero alterações** em schemas do Zod, permissões ou tabelas do Supabase.
- Apenas inicialização e persistência de UI context no frontend.

---

## 4. Evidências de Runtime em Staging

| Parâmetro | Valor Verificado em Runtime |
| :--- | :--- |
| **Organização Ativa** | `Barbearia Teste` (`11111111-1111-1111-1111-111111111111`) |
| **Filial Ativa** | `Filial Centro` (`22222222-2222-2222-2222-222222222222`) |
| **Condição de Liberação da Grade** | `activeBranch !== null` → **`TRUE`** |
| **Condição de Empty State** | `activeBranch === null` → **`FALSE`** |
| **Profissionais Renderizados** | `Barbeiro Mateus`, `Dono da Barbearia`, `Gerente Carlos` |
| **Métricas Renderizadas** | 4 `MetricCard`s (*Atendimentos hoje*, *Confirmados*, *Em atendimento*, *Receita prevista*) |
| **Mobile Width Check** | `scrollWidth: 375px`, `clientWidth: 375px` (**Zero overflow**) |
