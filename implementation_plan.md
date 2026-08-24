# Sprint 1 — Organizations, Branches, Team & Services Implementation Plan

## Goal
Implement the core business entities required for the SaaS MVP: Organization settings, Branches, Team Management (with multi-branch support), Services, and Invitations. Establish the UI and API layer for managing these entities with strict tenant isolation.

## Status da Aprovação

- **Status:** ✅ APROVADO com restrições
- **Feedback Incorporado:** Inclusão de clientes (customers mínimas), uso de timezone IANA na branch, range `[)` para EXCLUDE, validações temporais estritas (duration_minutes), status que bloqueiam a agenda, histórico append-only, e rigoroso Quality Gate de concorrência.
- **Ação:** Em execução.

## User Review Required
> [!IMPORTANT]
> - **Employee Modeling**: I am proposing `employee_profiles` linked optionally to `user_id`. This allows creating "Barbers" in the system even before they accept an invite, which is great for the Owner to set up the schedule immediately.
> - **Permissions**: Roles will be mapped to granular permissions in code (`src/lib/permissions.ts`) based on `docs/permissions.md`. RLS will continue to enforce tenant isolation, while server actions will enforce `resource.action` checks.
> - **Pricing per Branch**: Implementing `price_override` directly in `service_branches` as requested to support varying prices per location.

## Proposed Changes

### Database Schema (Migration)
#### [NEW] `supabase/migrations/20260815021500_sprint_1_schema.sql`
- **Alters**:
  - `organizations`: Add `phone`, `email`, `document`, `timezone` (America/Sao_Paulo), `locale` (pt-BR), `currency` (BRL), `logo_url`, `primary_color`, `secondary_color`, `accent_color`.
  - `branches`: Add `slug`, `phone`, `email`, `address`, `city`, `state`, `postal_code`, `timezone`, `active` (boolean). Add unique constraint on `(organization_id, slug)`.
- **New Tables**:
  - `employee_profiles`: `id`, `organization_id`, `user_id` (nullable FK to auth.users), `status`, `name`, `display_name`, `bio`, `profile_photo_url`, `specialties`, `booking_enabled`, `hire_date`.
  - `employee_branches`: `employee_profile_id`, `branch_id`, `is_primary`.
  - `organization_invitations`: `id`, `organization_id`, `email`, `role`, `invited_by`, `token_hash`, `expires_at`, `status` (pending, accepted, cancelled).
  - `service_categories`: `id`, `organization_id`, `name`, `description`, `sort_order`, `active`.
  - `services`: `id`, `organization_id`, `category_id`, `name`, `description`, `duration_minutes`, `price`, `cost_estimate`, `active`, `booking_enabled`.
  - `service_branches`: `service_id`, `branch_id`, `active`, `price_override`.
  - `employee_services`: `employee_profile_id`, `service_id`, `custom_duration_minutes`, `custom_price`.

#### [NEW] `supabase/migrations/20260815000000_scheduling_engine.sql`
- Adiciona extensão `btree_gist`.
- Tabela `customers` (MVP).
- Tabela `branch_business_hours` e `employee_schedules` (recorrentes em local time).
- Tabela `employee_time_offs` (timestamptz UTC).
- Tabela `appointments` com `customer_id`, `client_name`, `client_phone`, `scheduled_at`, `end_time`, `duration_minutes`, `status` (default 'scheduled'), e `total_price`.
- Constraints em `appointments`: `end_time > scheduled_at`, `duration_minutes > 0`.
- Constraint EXCLUDE: `EXCLUDE USING GIST (employee_id WITH =, tstzrange(scheduled_at, end_time, '[)') WITH &&) WHERE (status IN ('scheduled', 'confirmed', 'checked_in', 'in_progress'))`.
- Tabela `appointment_services` (1:N).
- Tabela `appointment_history` (append-only) com trigger automático no `UPDATE` e `INSERT`.

#### [NEW] `supabase/migrations/20260815000001_scheduling_rls.sql`
- Criação das políticas de RLS para `customers`, `branch_business_hours`, `employee_schedules`, `employee_time_offs`, `appointments`, `appointment_services`, `appointment_history`.
- Triggers para validação Cross-Tenant e validação do Serviço/Employee no Appointment.
- Função/Trigger para calcular `duration_minutes` e definir `end_time`.

### Storage
- **Buckets**: Create a Supabase Storage Bucket named `organizations`.
- **RLS**: Policies to allow read/write based on `auth.uid()` membership to the organization.

### Backend APIs & Logic
#### [NEW] `src/lib/permissions.ts`
- Matrix mapping `owner`, `manager`, `receptionist`, `barber` to granular permissions.
- `requirePermission(action)` middleware for Server Actions.

#### [NEW] Server Actions
- CRUD for Organization, Branches, Employees, Invitations, Categories, Services, and Scheduling entities using `zod`.

### Frontend UI
#### [MODIFY] `src/lib/tenant.tsx` & `src/components/layout/sidebar.tsx`
- Implement Cascading Selector: Organization -> Branch.
- Save selected `branch_id` in context/cookies.

#### [NEW] Pages
- `/settings/organization`, `/settings/branches`, `/team`, `/team/[id]`, `/services`.

## Verification Plan

### PostgreSQL e Supabase
- **Concorrência Real**: Script que dispara `Promise.all` com dezenas de `INSERT` e `UPDATE` simultâneos, assegurando que o banco rejeite os sobrepostos (EXCLUDE constraint no STAGING).
- Teste de limites: `[09:00 - 10:00)` e `[10:00 - 11:00)` permitidos. Sobreposições parciais (`09:30-10:30`) rejeitadas.

### Testes Automatizados (E2E)
- **Vitest**: Unit tests for logic/permissions.
- **Playwright**: Roteiro: Criar Cliente, Consultar Horários, Agendar Serviço, Cancelar Serviço, Multi-tenant access denial.

### Manual Verification
- Review empty states.
- Verify that changes to Organization Branding persist.
- Verify cascading branch selector works correctly without breaking isolation.
