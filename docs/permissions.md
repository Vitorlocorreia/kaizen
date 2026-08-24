# Permissions & Authorization: SaaS de Gestão para Barbearias

Este documento define o sistema de autorização, papéis (Roles) e permissões granulares da plataforma. O modelo é desenhado para suportar alta flexibilidade, garantindo isolamento entre tenants, segurança em nível de servidor e preparação para a criação futura de "Cargos Customizados" pelos próprios donos das barbearias.

---

## 1. Roles Iniciais
O sistema iniciará com quatro papéis fundamentais dentro das barbearias, além de identidades de sistema separadas:
- **`owner`**: O dono(a) da barbearia. Tem controle absoluto sobre a organização.
- **`manager`**: O gerente geral. Tem amplos acessos, mas com certas restrições sobre áreas críticas de faturamento e exclusão de marca.
- **`receptionist`**: O caixa/recepção. Controle total sobre a operação de rotina, agendas, filas e check-out, mas sem visão gerencial profunda.
- **`barber`**: O profissional. Focado unicamente no seu próprio trabalho, sua agenda e suas comissões.

## 2. Estrutura de Permissões (Permissions)
Para evitar acoplamento direto aos nomes estáticos dos papéis (e viabilizar cargos customizados futuros), o sistema adota permissões granulares no formato `resource.action`.

**Exemplos de Recursos (Resources):**
`organization`, `branch`, `appointments`, `customers`, `crm`, `tasks`, `goals`, `finance`, `dre`, `commissions`, `pricing`, `employees`, `performance`, `gamification`, `loyalty`, `cashback`, `nps`, `referrals`, `settings`.

**Exemplos de Ações (Actions):**
`view`, `create`, `update`, `delete`, `manage` (coringa para CRUD total).

*Exemplo prático:* Um barbeiro precisa de `appointments.view.own` (ver apenas os dele), enquanto a recepção precisa de `appointments.manage` (gerir todos).

## 3. Role Permissions (Customização Futura)
No banco de dados, os *Roles* não serão apenas Enums engessados, mas entidades (tabelas ou definições de matriz) que agrupam diversas *Permissions*. 
- O código do backend (Server Actions) não verificará `if (user.role === 'manager')`, mas sim `if (user.hasPermission('finance.edit'))`. 
- Dessa forma, se a barbearia criar o cargo "Assistente Financeiro" no futuro, bastará atribuir as permissões corretas a esse novo Role, sem alterar uma única linha de código da aplicação.

## 4. Organization Memberships
O usuário em si existe globalmente na plataforma. Seus acessos são definidos por sua participação em uma organização.
- Tabela de vínculo: `organization_users` (contendo `user_id`, `organization_id`, `role_id` ou `permissions[]`).
- O token JWT (gerado pelo Supabase Auth) carregará em seus "app_metadata" a lista de tenants aos quais o usuário pertence e seu Role/Permissões cacheados naquele tenant, acelerando as verificações do RLS.

## 5. Escopo por Organização
- **`owner`** e **`manager`** têm um "Escopo de Organização". Suas ações recaem sobre a matriz e todas as filiais (`branches`). Se o gestor puxar um DRE, ele pode ver os números de todas as unidades simultaneamente ou filtrar por uma específica.

## 6. Escopo por Unidade (Branch)
- O **`receptionist`** normalmente atua presencialmente em um local físico. Sua permissão deve carregar o escopo da unidade (`branch_id`). Ele não deve poder ver o caixa do Shopping A se ele trabalha na unidade Centro B.
- O **`barber`** também tem escopo de unidade (a unidade onde ele atende hoje).

---

## Detalhamento de Permissões por Papel (Default)

### 7. Permissões próprias do barbeiro (`barber`)
Visão ultrarresistrita, focada na execução de serviços.
- **Acessa:** Sua própria agenda (`appointments.view.own`), histórico/notas dos clientes que agendaram *com ele* (`crm.view.own_clients`), e seu painel de comissões passadas/futuras (`commissions.view.own`). Suas próprias metas e gamificações (`gamification.view.own`).
- **Não acessa:** Agenda de outros barbeiros, faturamento global do salão, saldos gerais de cashback de clientes aleatórios.

### 8. Permissões da recepção (`receptionist`)
Visão tática e fluida para manter o salão rodando.
- **Acessa:** Toda a agenda da sua unidade (`appointments.manage`), base completa de clientes do tenant (`customers.manage`), registrar check-outs e estornos no caixa do dia (`finance.create_checkout`), lançar vendas de produtos.
- **Não acessa:** O DRE, saldos de banco, edição de tabelas de preços, regras de comissionamento, ou histórico de faturamento dos meses passados.

### 9. Permissões do gestor (`manager`)
Visão executiva da organização.
- **Acessa:** DRE, todos os faturamentos (`finance.view`, `dre.view`), todas as agendas de todas as filiais, performance e auditoria geral, e gestão de funcionários (adicionar barbeiros, alterar metas).
- **Não acessa:** Configurações críticas de faturamento com o SaaS (pagamento do plano), exclusão de organização (`organization.delete`), alterar permissões do Owner.

### 10. Permissões do Owner (`owner`)
Poder supremo dentro de seu Tenant.
- **Acessa:** Tudo que o gestor acessa, somado ao controle da assinatura do SaaS, exclusão de dados críticos e capacidade de revogar acesso de `managers`. Possui `*.manage` implícito para o seu tenant.

---

## Acessos Externos ao Tenant

### 11. Portal do Cliente
Os clientes finais não são "funcionários" na `organization_users`. Eles possuem acesso baseado no contexto de sua identidade ligada ao `customer_id`.
- **Estratégia:** O cliente acessa apenas o portal online (App/Web). Ele tem permissões inerentes de dono dos próprios dados: ver seu histórico, agendar horários novos para si, e ver o próprio saldo de pontos (`loyalty.view.own`, `cashback.view.own`). O backend valida se `request.user_id == customer.user_id`.

### 12. platform_admin (Admin Global do SaaS)
- **Importante:** Um Admin da plataforma **NÃO** deve ser modelado como um funcionário no banco de dados da barbearia (`organization_users`). 
- **Estrutura:** Esses superusuários ficam listados em uma tabela global `platform_admins` ou possuem um claim especial no JWT (`is_platform_admin: true`). Eles acessam painéis isolados (Backoffice do SaaS) para visualizar assinaturas, cobrar clientes e suspender tenants inadimplentes. Eles têm a capacidade técnica de atravessar a barreira do tenant *apenas para manutenções críticas*.

### 13. Impersonation futura para suporte
Para o suporte do SaaS resolver bugs relatados por um `owner`, usaremos o padrão *Impersonation* (Assumir identidade).
- O `platform_admin` aciona uma Server Action que gera um novo token JWT temporário (15 minutos) contendo o `tenant_id` problemático e um flag `is_impersonating = true`. Dessa forma, ele navega no sistema vendo a mesma tela do gestor, mas todas as suas ações são registradas no **Audit Log** constando "Admin A assumiu perfil do Owner B e deletou a agenda X".

---

## 14. Matriz de Permissões (Visão Geral Simplificada)

Ações particularmente sensíveis possuem marcadores específicos.

| Resource.Action (Permissão) | `barber` | `receptionist` | `manager` | `owner` | Notas de Segurança |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `appointments.view` | Own | Branch | All | All | O barbeiro só vê a sua. |
| `appointments.create` | Não | Sim | Sim | Sim | |
| `customers.view` | Own | Sim | Sim | Sim | |
| `customers.edit` | Não | Sim | Sim | Sim | |
| `finance.view` (Sensível) | Não | Caixa do dia | Sim | Sim | Faturamento é sagrado. |
| `finance.edit` (Sensível) | Não | Apenas estornos | Sim | Sim | |
| `dre.view` | Não | Não | Sim | Sim | Relatórios de lucro/prejuízo. |
| `commissions.view` | Own | Não | Sim | Sim | O barbeiro vê seu contracheque. |
| `commissions.edit` (Sensível) | Não | Não | Sim | Sim | Editar %, recalcular. |
| `loyalty/cashback.view` | Own clients | Sim | Sim | Sim | |
| `cashback.manual_edit` (Sensível) | Não | Não | Sim | Sim | Alterar carteira de cliente direto (prevenir fraude do caixa). |
| `pricing.edit` | Não | Não | Sim | Sim | Alterar valor de cortes/produtos. |
| `employees.manage` (Sensível)| Não | Não | Sim | Sim | Administrar usuários do tenant. |
| `permissions.edit` (Sensível)| Não | Não | Não | Sim | Somente o owner transfere privilégios. |
| `organization.delete` (Sensível)| Não | Não | Não | Sim | Encerrar a barbearia. |

---

## Regras de Segurança e Infraestrutura

### 15. Como o RLS atua junto com o Permission System
O Row Level Security (RLS) do Supabase é a barreira final de proteção no banco.
- O RLS não fará os complexos `JOINs` para checar `resource.action` o tempo todo (para não degradar performance).
- O RLS focará estritamente no Multi-tenant e Escopos de Dados:
  ```sql
  -- Exemplo Conceitual RLS
  CREATE POLICY "Isolate Tenant" ON appointments
  FOR SELECT USING (
    organization_id = auth.jwt()->>'org_id'
  );
  ```
- As validações de `resource.action` (ex: "Esse usuário tem permissão de EDITAR financeiro?") ocorrerão predominantemente na **Camada de Aplicação (Server Actions e Services)**. O RLS garante que, mesmo que o código falhe na checagem de permissão, o usuário *jamais* modifique algo de *outro* tenant, pois o JWT o confina ao Tenant A.

### 16. Segurança de APIs e Server-side
Todas as Server Actions terão um HOC (Higher-Order Component/Function) de autorização:
```typescript
// Exemplo conceitual da Action
export const updateCommissionRate = authorizeAction('commissions.edit', async (payload) => {
  // Executa a mutação no banco...
})
```
Isso garante que a rota falhe imediatamente caso o usuário tente burlar o client injetando pacotes.

### 17. Anti-patterns de Autorização: O que NUNCA fazer
- **Regras que dependem apenas do Frontend:** Omissões de botões (`if (hasPermission) return <Button />`) são para UX (User Experience). A segurança (Security) é a validação dessa mesma permissão na Server Action que aquele botão aciona. Modificar o HTML do navegador e disparar o form nunca pode ser capaz de sobrepor uma checagem.
- **Passar `tenant_id` exposto no payload livremente:** O client nunca deve enviar `{ tenant_id: 1, action: "delete" }` para a API, pois um atacante poderia trocar para o `tenant_id` 2. O `tenant_id` usado pela Server Action deve ser sacado de um **local seguro do backend** (da sessão em Cookie ou do Auth Token).
- **Exposição de DRE e Caixas:** Erros na tabela de RLS não podem expor os totais financeiros (por isso, tabelas `transactions` terão políticas RLS extras garantindo que apenas usuários com roles gerenciais do tenant no JWT possam visualizá-las).
