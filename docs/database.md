# Database Architecture: SaaS de Gestão para Barbearias

Este documento define as fundações do modelo de dados do sistema, utilizando PostgreSQL via Supabase. O schema foi desenhado por um *Database Architect* priorizando robustez, consistência, facilidade de uso com Row Level Security (RLS) e preparação para escalar (milhões de agendamentos e transações).

---

## Estratégias e Convenções Gerais

### 1. Convenções de nomenclatura
- **Tabelas:** Letras minúsculas, plural, formato *snake_case* (ex: `organizations`, `appointments`).
- **Colunas:** Letras minúsculas, *snake_case* (ex: `first_name`, `is_active`).
- **PKs:** Sempre nomeadas como `id`.
- **FKs:** Nome_da_tabela_no_singular + `_id` (ex: `organization_id`, `customer_id`).
- **Booleanos:** Prefixados com `is_` ou `has_` (ex: `is_paid`).

### 2. UUID strategy
- As Primary Keys (`id`) utilizarão `UUID` (versão 4) gerados pelo banco de dados padrão do PostgreSQL (`gen_random_uuid()`). O uso de UUID previne enumeração de IDs por atacantes, facilita o merge de bancos e criação de registros no frontend (optimistic UI).

### 3. organization_id (Tenant ID)
- Toda tabela pertencente ao domínio do negócio (agendas, clientes, serviços, financeiro) possuirá obrigatoriamente a coluna `organization_id` (UUID). Essa é a chave para o isolamento multi-tenant viabilizado pelo Supabase RLS.

### 4. branch_id (Filiais)
- Tabelas de operações físicas (agendas, financeiro, métricas locais) possuirão `branch_id`. Tabelas de definição global do tenant (serviços gerais, configurações, lista única de clientes da marca) podem ser apenas associadas à `organization_id`.

### 5. created_at
- Toda tabela terá `created_at` (tipo `timestamptz`), com default `now()`.

### 6. updated_at
- Toda tabela mutável terá `updated_at` (tipo `timestamptz`), atualizado via Trigger automático no PostgreSQL.

### 7. archived_at / deleted_at
- Usados para soft delete, mas com moderação. Nem toda tabela precisa de soft delete. Usado primordialmente em registros cruciais (Clientes, Serviços, Usuários) para manter integridade referencial histórica sem quebrar o banco de dados.

### 8. Relacionamentos
- Chaves estrangeiras (FKs) devem ser sempre declaradas formalmente. Deleções em cascata (`ON DELETE CASCADE`) permitidas apenas para dados dependentes sem valor histórico (ex: apagar uma "appointment_service" ao apagar o "appointment"). Dados core (clientes, transações) usarão `ON DELETE RESTRICT` ou anulação parcial.

### 9. Constraints
- Validações de negócio de nível baixo (ex: o preço deve ser `>= 0`) serão aplicadas como `CHECK constraints` no próprio PostgreSQL. 

### 10. Unique constraints
- Previnem duplicações lógicas. Ex: um mesmo e-mail para clientes na mesma organização (`organization_id, email`), ou um mesmo profissional no mesmo horário na agenda.

### 11. Índices
- Índices B-Tree sempre criados em FKs muito consultadas (`organization_id`, `branch_id`, `customer_id`) e em colunas usadas para buscas, filtros de data (`start_time`) e e-mails. Sem otimizações prematuras (evitar dezenas de índices por tabela antes do uso real comprovar necessidade).

### 12. Money representation
- Todo valor financeiro será representado como `integer` armazenando centavos (ex: `R$ 50,00` salvo como `5000`). Isso elimina os perigos de falhas de arredondamento em float. A moeda base não precisa estar em cada coluna se o tenant trabalhar em moeda única, mas ter a `currency` na tabela de configurações é mandatório.

### 13. Timezone strategy
- Todos os campos de data e hora usarão `timestamptz` (Timestamp with Time Zone), armazenados em UTC. O front-end/Node.js fará a conversão para o timezone local configurado pela `branch` (filial) ou do navegador.

### 14. Snapshots históricos
- Regra de ouro do e-commerce/financeiro: Valores de configurações e preços *no momento da ação* devem ser copiados para as tabelas transacionais. O `appointment_services` guardará o preço exato cobrado no dia. Se o preço do "Corte" mudar um mês depois na tabela genérica `services`, o histórico financeiro não se altera.

### 15. Auditabilidade
- Ações críticas (exclusão de pagamentos, alterações em comissões manuais) não apagam linhas, em vez disso, inserem linhas no `audit_logs` listando quem (`user_id`), quando, onde e qual foi a alteração do payload JSON.

### 16. Idempotência
- Colunas como `idempotency_key` em tabelas de transação/financeiro para evitar duplicação de pagamentos caso um webhook falhe e dispare duas vezes.

### 17. Soft delete
- Colunas `deleted_at` para esconder registros (ex: funcionário demitido, serviço descontinuado) sem perder relacionamentos passados. Uma política RLS ou uma view global irá ocultar os `deleted_at IS NOT NULL`.

---

## 18. Entidades Principais e 19. Relacionamentos

Abaixo as entidades core que viabilizam o produto:

**Identidade & Multi-Tenant:**
- `organizations` (Tenants/As Barbearias)
- `branches` (Filiais de cada Barbearia)
- `users` (Global, ligado ao Supabase Auth)
- `organization_users` (Vínculo, Roles e Permissões do usuário em cada Tenant)

**Catálogo e Clientes:**
- `customers` (Os clientes da barbearia, isolados por tenant)
- `services` (Catálogo de serviços do tenant)
- `products` (Catálogo de produtos)

**Operação (A Agenda):**
- `appointments` (A comanda/agendamento de fato)
- `appointment_items` (Tabela pivô: os serviços e produtos amarrados àquele agendamento)
- `working_hours` (Jornada de trabalho semanal dos profissionais)
- `time_blocks` (Férias, almoços e bloqueios avulsos na agenda)

**Financeiro, Comissões e DRE:**
- `transactions` (O fluxo de caixa: Recebimentos, Pagamentos de Contas)
- `commissions` (Ledger histórico de comissões devidas aos profissionais)

**Retenção e Marketing:**
- `loyalty_ledger` (Log imutável de entrada/saída de pontos do cliente)
- `cashback_ledger` (Log imutável financeiro virtual)
- `referrals` (Quem indicou quem)
- `nps_responses` (As notas dadas)

**Engajamento da Equipe (Gamificação e Tarefas):**
- `tasks` (Tarefas da recepção/gestão)
- `goals` / `targets` (Metas para a equipe - "Vender X pomadas")

### 20. Tabelas Pivô Necessárias
- `organization_users` (N:N entre Users e Organizations)
- `professional_services` (N:N entre Profissionais e Serviços para overrides de preço e duração)
- `appointment_items` (1:N para registrar N serviços e N produtos no mesmo atendimento)

### 21. Dados que NÃO devem ser duplicados
- Cadastro do `User` autêntico (senha, e-mail de login primário). Ele existe globalmente e se vincula aos tenants.
- Tabela `customers` para a mesma organização. O cliente é da *Organização*, não da filial. Ele não deve ser recadastrado se for na unidade B.

### 22. Campos derivados que devem ser calculados (Tempo Real)
- O faturamento do dia (via agregação das `transactions`).
- O DRE (Demonstrativo cruza transações vs despesas).
- O Score NPS médio da unidade (Avg do `nps_responses`).

### 23. Campos derivados que devem ser persistidos (Desempenho)
- Saldo atual de Cashback do `customer`. Calcular milhares de logs de ledger toda vez que abrir a ficha do cliente é custoso. O `cashback_balance` e `points_balance` existirão no `customer`, atualizados via triggers ou transações fortes logo após inserir no ledger correspondente.

### 24. Estratégia para histórico financeiro
Uma transação (`transactions`) representa movimento do caixa da barbearia. Tudo é logado. Estornos não deletam uma row financeira; criam uma nova `transaction` do tipo `refund` (contrapartida) para anular a original contábilmente.

### 25. Estratégia para histórico de comissão
Assim que um `appointment` é pago, a `commission` respectiva é gravada. Ela pega as % atuais de comissão *daquele momento*, resolve a matemática, e grava um `amount` explícito. Se no futuro a barbearia alterar a % paga ao barbeiro X, os históricos não quebram.

### 26 e 27. Ledger de Pontos e Cashback
Seguem padrão *Append-Only Ledger*. 
Campos: `amount` (positivo para ganho, negativo para uso), `type` (earn, redeem, expire). A soma matemática do ledger sempre tem que bater com a coluna de saldo atual no cliente.

### 28. Referral Tracking
Tabela dedicada `referrals` (`referrer_customer_id`, `referred_customer_id`, `status`). A atualização do status (`pending` -> `converted`) se dá quando o "referred" finalizar seu primeiro appointment pago.

### 29. NPS
Tabela simples `nps_responses` atrelada ao `appointment_id` para sabermos exatamente qual o serviço e qual o barbeiro motivou aquela nota (0-10) e comentário.

### 30. Performance / Analytics
Não teremos mega tabelas OLAP agora. A performance se baseará nas tabelas transacionais, facilitada pelos índices adequados (`start_time` no `appointments`, `paid_at` no `transactions`).

---

## Detalhamento de Tabelas (Proposta)

*(Simplificado, sem listar `id`, `created_at`, `updated_at` para todas, por já ser convenção).*

### `organizations`
- **Responsabilidade:** Tenant raiz (A Barbearia).
- **Campos:** `name`, `slug` (Unique), `logo_url`, `timezone`, `currency`, `is_active`.
- **Regras:** Configurações globais do SaaS para aquela marca.

### `branches`
- **Responsabilidade:** Locais físicos.
- **Campos:** `organization_id` (FK), `name`, `address`, `phone`.
- **Regras:** Necessário para isolar faturamentos e caixas de locais diferentes da mesma rede.

### `users`
- **Responsabilidade:** Identidade autenticada global (vinculado ao Supabase auth.users).
- **Campos:** `full_name`, `email` (Unique), `phone`.
- **Regras:** Sem `organization_id` aqui.

### `organization_users` (Pivô)
- **Responsabilidade:** Permissões de um usuário num tenant.
- **Campos:** `organization_id` (FK), `user_id` (FK), `role` (enum: owner, manager, professional, receptionist).
- **Unique Constraint:** `[organization_id, user_id]`

### `customers`
- **Responsabilidade:** Cliente da barbearia (CRM).
- **Campos:** `organization_id` (FK), `full_name`, `phone`, `email`, `points_balance` (centavos/inteiro), `cashback_balance`, `deleted_at`.
- **Unique Constraint:** `[organization_id, phone]` (Um cliente não pode ter o mesmo número duas vezes na mesma org).

### `services`
- **Responsabilidade:** O catálogo da org.
- **Campos:** `organization_id` (FK), `name`, `duration_minutes`, `base_price_cents`, `commission_rate` (%), `is_active`.

### `professional_services` (Pivô)
- **Responsabilidade:** Sobrescrever preço ou duração do serviço para um barbeiro específico (ex: Barbeiro Sênior cobra mais caro).
- **Campos:** `organization_id` (FK), `professional_user_id` (FK), `service_id` (FK), `custom_price_cents` (nullable), `custom_duration_minutes` (nullable).

### `working_hours`
- **Responsabilidade:** Definir o expediente padrão do profissional.
- **Campos:** `organization_id` (FK), `branch_id` (FK), `professional_user_id` (FK), `day_of_week` (0-6), `start_time` (time), `end_time` (time).

### `time_blocks`
- **Responsabilidade:** Bloqueios avulsos na agenda (ex: horário de almoço, atestado médico).
- **Campos:** `organization_id` (FK), `branch_id` (FK), `professional_user_id` (FK), `start_time` (timestamptz), `end_time` (timestamptz), `reason`.

### `appointments`
- **Responsabilidade:** A agenda/comanda.
- **Campos:** `organization_id` (FK), `branch_id` (FK), `customer_id` (FK), `professional_user_id` (FK -> user), `start_time`, `end_time`, `status` (enum: scheduled, confirmed, in_progress, completed, cancelled, no_show), `notes`.
- **Índices importantes:** `[professional_user_id, start_time, end_time]` para query de conflito.

### `appointment_items`
- **Responsabilidade:** O que foi cobrado no agendamento.
- **Campos:** `appointment_id` (FK), `service_id` (FK nullable), `product_id` (FK nullable), `price_cents` (Snapshot!), `quantity`.

### `transactions` (Financeiro / DRE)
- **Responsabilidade:** Entradas e saídas financeiras do caixa.
- **Campos:** `organization_id` (FK), `branch_id` (FK), `appointment_id` (FK nullable), `type` (income, expense), `amount_cents`, `category` (enum), `status` (pending, paid, cancelled), `paid_at`, `payment_method`.

### `commissions`
- **Responsabilidade:** O que o salão deve pagar ao barbeiro.
- **Campos:** `organization_id` (FK), `branch_id` (FK), `transaction_id` (FK - a entrada que gerou), `professional_user_id` (FK), `amount_cents` (Snapshot!), `status` (pending, paid).

### `cashback_ledger`
- **Responsabilidade:** Histórico imutável de cashback.
- **Campos:** `organization_id` (FK), `customer_id` (FK), `appointment_id` (FK nullable), `amount_cents` (positivo ou negativo), `type` (earn, redeem, expire).

### `nps_responses`
- **Responsabilidade:** Notas recebidas.
- **Campos:** `organization_id` (FK), `appointment_id` (FK unique), `score` (0-10), `comment`.

---

## Diagrama Conceitual Simplificado

```text
[Supabase Auth] -- 1:1 -- [users]
                             | 1:N
                             |
                      [organization_users] --- N:1 --- [organizations] (TENANT)
                                                          | 1:N
                                                    [branches] (FILIAL)
                                                          | 1:N
[customers] --- 1:N --- [appointments] <--- N:1 --------/ /
    |                       | 1:N                        /
    |               [appointment_items] >-- N:1 -- [services]
    |                       |                           
    |                       | 1:1 (Quando finalizado)   
    |                       v
    |                 [transactions] >-- 1:N -- [commissions]
    |                       |
    |                       v
    |                [nps_responses]
    |
    \--- 1:N --- [cashback_ledger]
```

---

## Fases de Implementação

Para manter o foco no fluxo de valor e evitar que o projeto empaque, as tabelas serão criadas por fases.

### Fase 1: Sprint 0 (Core System - Para rodar o MVP)
Essas são obrigatórias para o sistema simplesmente existir e operacionalizar a barbearia:
- `organizations` e `branches`
- `users` e `organization_users`
- `customers`
- `services`, `products` e `professional_services`
- `working_hours` e `time_blocks`
- `appointments` e `appointment_items`
- `transactions` (versão básica) e `commissions`

### Fase 2: Futuro Próximo (Para módulos complementares V1+)
Serão criadas via novas migrations apenas quando os módulos de retenção e gamificação começarem a ser desenvolvidos:
- `loyalty_ledger` e `cashback_ledger`
- `nps_responses`
- `referrals`
- `tasks` e `goals` (Tarefas e Gamificação)
- `audit_logs`
- `notifications`

Essa divisão previne a criação de dezenas de tabelas vazias e subutilizadas que poderiam sofrer de "Overengineering" antes que o produto real precise de seus dados.
