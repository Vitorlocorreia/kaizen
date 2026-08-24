# Sprint 10.8 — Public Booking & Customer Experience Flagship Architecture

> **Módulo:** Public Booking, Experiência do Cliente & Área do Cliente  
> **Status:** DISCOVERY & ARCHITECTURE (Checkpoint 10.8A) ✅  
> **Diretiva Estrita:** 0 alterações funcionais de código no 10.8A. Apenas auditoria, mapeamento, integração com a referência visual e planejamento dos próximos checkpoints.  

---

## 1. Referência Visual Obrigatória

A direção criativa e visual desta sprint segue fielmente a referência visual oficial fornecida:

![Referência Visual da Área do Cliente](file:///C:/Users/Adels/OneDrive/Documentos/kaizen/docs/customer_experience_reference.jpg)

### Elementos Chave da Identidade Visual:
1. **Composição Editorial & Premium**:
   - Fundo linho/creme aquecido (`#FAF7F2` / `var(--background)`) com respiro amplo e tipografia de alto impacto.
   - Acentos de couro/caramelo (`var(--primary)` e `var(--accent-brand)`) em botões, cartões de destaque e badges VIP.
   - Texturas de superfícies claras e quentes (`var(--surface)` / `var(--surface-elevated)`).
2. **Módulos de Engajamento & Marca**:
   - **Hero Narrativo**: *"Encontre sua próxima experiência Kaizen — Mais que um corte. Uma experiência de evolução e estilo."*
   - **Categorias Rápidas de Serviços**: Pílulas táteis com ícones dedicados (*Corte, Barba, Combo, Degradê, Infantil*).
   - **Fidelidade & Gamificação**: Cartões de *Clube Kaizen (Nível Bronze / Pontos)*, *Cupom 15% OFF estilo ticket picotado* e *Sequência Kaizen (Streak de frequência)*.
   - **Vitrine de Unidades**: Cards com foto do espaço, endereço, avaliação ⭐ e botão em couro *"Ver horários"*.
   - **Profissionais em Destaque**: Lista de barbeiros com badge *Top Pro* e histórico de cortes.
   - **Navegação Mobile Nativa**: *Bottom Navigation Bar* com 5 abas (`Início`, `Buscar`, `Agendamentos`, `Favoritos`, `Perfil`).

---

## 2. Separação de Universos: Backoffice vs Customer Experience

```
┌─────────────────────────────────────────────────────────────┐
│                    KAIZEN ECOSYSTEM                         │
├──────────────────────────────┬──────────────────────────────┤
│ 1. BACKOFFICE (ADMIN/BARBER) │ 2. CUSTOMER EXPERIENCE       │
├──────────────────────────────┼──────────────────────────────┤
│ • Dashboard Executivo        │ • Vitrine Pública da Marca   │
│ • Agenda Diária & Grid       │ • Agendamento Online Guiado  │
│ • CRM & Gestão de Clientes   │ • Identificação Rápida       │
│ • Financeiro & Caixa         │ • Voucher da Reserva         │
│ • Configurações & Unidades   │ • Área do Cliente            │
│                              │                              │
│ Visual:                      │ Visual:                      │
│ - Operacional e executivo    │ - Editorial, acolhedor       │
│ - Sidebar escura institucional│ - Mobile-first nativo       │
│ - Alta densidade de dados    │ - Sem sidebar administrativa │
│ - Ferramentas de gestão      │ - Foco em conversão e marca  │
└──────────────────────────────┴──────────────────────────────┘
```

---

## 3. Auditoria da Arquitetura e Rotas Existentes

### 3.1. Rotas Públicas Atuais (Mapeadas)
- `/[orgSlug]` — Vitrine pública da organização / Hub inicial da experiência.
- `/[orgSlug]/[branchId]` — Seleção de serviços da unidade.
- `/[orgSlug]/[branchId]/services/[serviceId]` — Seleção de profissional para o serviço escolhido.
- `/[orgSlug]/[branchId]/services/[serviceId]/professionals/[professionalId]` — Seletor de data e horários disponíveis.
- `/[orgSlug]/[branchId]/checkout` — Formulário de identificação (Nome + Telefone) e confirmação.
- `/booking/[manageToken]` — Página de confirmação da reserva com cancelamento seguro via token.

### 3.2. Server Actions Auditadas (`src/app/[orgSlug]/actions.ts`)
- `resolvePublicOrg(slug)`: Busca organização, status de ativação, `public_booking_enabled` e `tenant_branding`.
- `listPublicBranches(orgId)`: Lista unidades ativas da organização.
- `listPublicServices(orgId, branchId)`: Lista serviços com cálculo de `price_override` por filial.
- `listPublicProfessionals(orgId, branchId, serviceId)`: Lista barbeiros ativos aptos para o serviço e unidade.
- `getPublicTimeSlots(orgId, branchId, serviceId, employeeId, dateStr)`: Invoca o motor de horários.
- `createPublicAppointment(orgId, payload)`: Valida taxa limite, busca ou cria cliente pelo telefone normalizado, calcula `end_time`, gera `manage_token_hash` e grava agendamento.
- `getPublicAppointment(rawToken)` / `cancelPublicAppointment(rawToken)`: Leitura e cancelamento via hash SHA-256.

---

## 4. Regras de Disponibilidade & Motor de Agendamento

O cálculo de slots em `src/lib/scheduling/engine.ts` (`calculateAvailableTimeSlots`) obedece à seguinte hierarquia:

1. **Fuso Horário da Filial (`branch.timezone`)**: Todos os cálculos são normalizados para o timezone local da unidade (ex: `America/Recife`, `America/Sao_Paulo`).
2. **Horário de Funcionamento (`branch_business_hours`)**: Filtra dias da semana e intervalo de abertura/fechamento.
3. **Escala de Trabalho do Barbeiro (`employee_schedules`)**: Garante que o profissional está em expediente no horário.
4. **Bloqueios e Folgas (`employee_time_offs`)**: Descarta horários com férias, folgas ou atestados.
5. **Conflitos de Agendamentos (`appointments`)**: Remove horários com agendamentos ativos (`scheduled`, `confirmed`, `checked_in`, `in_progress`).
6. **Trigger de Banco `prevent_double_booking`**: Barreira atômica no PostgreSQL com erro `23P01` para prevenir race conditions no mesmo milissegundo.

---

## 5. Estratégia de Identidade do Cliente (Customer Identity)

### Regra Fundamental: ZERO Duplicação de Clientes
A tabela `customers` é a fonte única da verdade para a identidade do cliente em todo o Kaizen.

```mermaid
flowchart TD
    A[Cliente Acessa Agendamento] --> B[Informa Nome + Telefone]
    B --> C[Normalização do Telefone: apenas dígitos]
    C --> D{Busca customer com mesmo organization_id + normalized_phone}
    D -- Encontrado --> E[Reconhece Cliente Existente]
    E --> F[Vincula appointment ao customer_id existente]
    D -- Não Encontrado --> G[Cria novo registro na tabela customers]
    G --> F
    F --> H[Gera Token Seguro manage_token]
    H --> I[Exibe Confirmação / Área do Cliente]
```

---

## 6. Arquitetura Proposta para a Customer Experience

### 6.1. Jornada do Usuário (Fluxo Flagship)
```
01. DISCOVERY & HUB          02. SELEÇÃO FLUIDA         03. AGENDA & HORÁRIOS      04. CHECKOUT SEGURO       05. ÁREA DO CLIENTE
┌───────────────────────┐   ┌──────────────────────┐   ┌──────────────────────┐   ┌─────────────────────┐   ┌──────────────────────┐
│ • Hero Editorial      │ → │ • Serviços por       │ → │ • Calendário diário  │ → │ • Nome + WhatsApp   │ → │ • Voucher digital    │
│ • Pílulas de Serviços │   │   Categoria          │   │ • Barbeiro escolhido │   │ • Resumo do pedido  │   │ • Minhas Reservas    │
│ • Unidades Perto      │   │ • Profissionais      │   │ • Slots inteligentes │   │ • 1-Click Confirma  │   │ • Reagendar / Cancel │
│ • Fidelidade & Clube  │   │   com badges Top Pro │   │   em tempo real      │   │ • Rate limit seguro │   │ • Histórico de Cortes│
└───────────────────────┘   └──────────────────────┘   └──────────────────────┘   └─────────────────────┘   └──────────────────────┘
```

---

## 7. Roadmap dos Próximos Checkpoints da Sprint 10.8

| Checkpoint | Escopo Principal | Entregáveis |
| :--- | :--- | :--- |
| **10.8A** | **Discovery & Experience Architecture** | Mapeamento completo, auditoria de dados e documento de arquitetura. |
| **10.8B** | **Public Booking Visual Foundation & Brand Experience** | Layout público editorial, hero da barbearia, header com localização e bottom bar mobile. |
| **10.8C** | **Service & Professional Selection Experience** | Pílulas táteis de categorias de serviços e cards refinados de barbeiros com badges. |
| **10.8D** | **Date, Time & Availability Experience** | Seletor horizontal de datas e slots de horários confortáveis com touch target $\ge 44\text{px}$. |
| **10.8E** | **Customer Identification & Booking Confirmation** | Checkout rápido com reconhecimento de cliente pelo WhatsApp e feedback instantâneo. |
| **10.8F** | **Customer Area Foundation & My Bookings** | Hub do cliente, visualização de reservas ativas, reagendamento e histórico de atendimentos. |
| **10.8G** | **Loyalty & Relationship Experience** | Cartão do Clube Kaizen, cupons e histórico de evolução do cliente. |
| **10.8H & 10.8I** | **Mobile Experience, Polish & Final Certification** | Auditoria multi-viewport (1440px / 375px), zero overflow e hashes SHA-256. |

---

## 8. Arquivos Auditados e Impactados

### Arquivos Existentes Analisados (Sem alterações no 10.8A):
- [`src/app/[orgSlug]/page.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/app/[orgSlug]/page.tsx)
- [`src/app/[orgSlug]/layout.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/app/[orgSlug]/layout.tsx)
- [`src/app/[orgSlug]/actions.ts`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/app/[orgSlug]/actions.ts)
- [`src/app/[orgSlug]/[branchId]/page.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/app/[orgSlug]/[branchId]/page.tsx)
- [`src/app/[orgSlug]/[branchId]/services/[serviceId]/page.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/app/[orgSlug]/[branchId]/services/[serviceId]/page.tsx)
- [`src/app/[orgSlug]/[branchId]/services/[serviceId]/professionals/[professionalId]/page.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/app/[orgSlug]/[branchId]/services/[serviceId]/professionals/[professionalId]/page.tsx)
- [`src/app/[orgSlug]/[branchId]/services/[serviceId]/professionals/[professionalId]/TimeSlotSelector.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/app/[orgSlug]/[branchId]/services/[serviceId]/professionals/[professionalId]/TimeSlotSelector.tsx)
- [`src/app/[orgSlug]/[branchId]/checkout/page.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/app/[orgSlug]/[branchId]/checkout/page.tsx)
- [`src/app/[orgSlug]/[branchId]/checkout/CheckoutForm.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/app/[orgSlug]/[branchId]/checkout/CheckoutForm.tsx)
- [`src/app/booking/[manageToken]/page.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/app/booking/[manageToken]/page.tsx)
- [`src/lib/scheduling/engine.ts`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/lib/scheduling/engine.ts)
