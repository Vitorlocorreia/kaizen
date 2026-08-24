# ADR-001: Multi-Tenancy Isolation Strategy

**Status:** Accepted
**Date:** 2026-08-14

## Context
Estamos construindo uma plataforma SaaS B2B premium projetada para suportar simultaneamente desde barbearias de bairro (Tenant único) até redes e franquias maiores. A garantia primária e inegociável do produto é que **uma barbearia jamais poderá visualizar dados (agendas, clientes ou faturamento) de outra**. 
Com o crescimento projetado, a plataforma precisará alocar rapidamente novos *tenants* sem fricção operacional para o time de desenvolvimento (Self-Service Onboarding) e manter uma infraestrutura de custos sustentável, o que nos obriga a definir rigorosamente a arquitetura do banco de dados na V1.

## Decision
Nós adotaremos o padrão **Shared Database, Shared Schema** (também conhecido como *Pool Model*).
- Haverá apenas um banco de dados PostgreSQL físico em Produção (gerenciado via Supabase).
- Haverá apenas um esquema (`public`).
- O isolamento lógico ocorrerá de maneira estrita pela inserção obrigatória da coluna **`organization_id`** em absolutamente todas as tabelas de domínio.
- A barreira de segurança primária não ficará na aplicação (Node.js/Next.js), e sim delegada nativamente ao banco via **Row Level Security (RLS) do PostgreSQL/Supabase**, que validará o contexto criptografado do usuário (JWT) contra cada query executada.

## Alternatives Considered

Durante a concepção técnica, avaliamos quatro padrões principais de hospedagem SaaS:

1. **Database per Tenant (Banco Físico por Cliente)**
   - *Como funciona:* Cada barbearia teria sua própria instância de banco (ex: um cluster RDS para o "Tenant A" e outro para o "Tenant B").
   - *Por que rejeitamos:* Extremamente caro e custoso para escalar. Para 1.000 clientes, seriam 1.000 conexões e 1.000 rotinas de migração separadas. Quebra a margem de lucro de um SaaS focado no varejo.
2. **Schema per Tenant (Esquema por Cliente)**
   - *Como funciona:* Um único banco de dados físico, mas criando schemas lógicos (ex: `schema_tenant_a`, `schema_tenant_b`).
   - *Por que rejeitamos:* O Supabase e ferramentas de ORM genéricas têm dificuldade em lidar dinamicamente com milhares de schemas em ferramentas de pooling de conexão (PgBouncer) e a automação de migrations se tornaria complexa demais e frágil.
3. **Single Tenant / On-Premise**
   - *Como funciona:* O código e o banco são instalados e deployados individualmente em servidores de cada cliente.
   - *Por que rejeitamos:* Impede as atualizações centralizadas (CD/CI), indo totalmente contra o modelo ágil de Produto SaaS.

## Consequences

**Impactos Positivos (Prós):**
- **Agilidade e Escala:** O provisionamento de uma nova barbearia custa US$ 0 de infraestrutura adicional.
- **Manutenibilidade:** Uma única migração (`supabase db push`) atualiza instantaneamente as tabelas de todos os milhares de clientes simultaneamente.
- **Ecossistema:** Encaixe perfeito com a stack escolhida (Next.js + Supabase). O ecossistema do Supabase foi construído respirando RLS.

**Impactos Negativos (Contras/Riscos):**
- **Performance a Longo Prazo (Tamanho das Tabelas):** Todas as transações do mundo estarão na mesma tabela `transactions`. Com milhões de linhas, os índices em `organization_id` terão que ser altamente otimizados e precisaremos de particionamento físico (Table Partitioning) nativo do PostgreSQL no futuro.
- **Blast Radius (Raio de Explosão):** Se uma tabela for deletada acidentalmente (Drop), todos os clientes caem de uma vez. Exigirá rotina de backup (PITR) extrema.

## Security Implications
A estratégia repassa o fardo da segurança ao banco de dados:
- Políticas de RLS bem definidas garantem que uma falha de lógica ou um IDOR introduzido por um dev júnior na API do Next.js **nunca** resulte em vazamento de dados *Cross-Tenant*, pois o PostgreSQL negará silenciosamente a leitura da linha.
- As permissões granulares (`resource.action`) detalhadas no `permissions.md` continuarão na camada de aplicação para refinar *o que* o usuário pode fazer dentro de seu próprio tenant, mas o RLS ditará o limite máximo de *onde* ele pode atuar.
- Nenhuma query de rotina originada pelo client deve usar a `service_role_key` (que by-passa o RLS), limitando o uso desta chave apenas a webhooks ou *Server Actions* ultra-críticos perfeitamente blindados pelo backend.

## Migration Implications
- Todas as migrations ocorrerão de forma padronizada via Supabase CLI.
- No futuro distante, caso a volumetria de logs e agendamentos afete o tempo de query, a migração envolverá a quebra transparente (para a aplicação) da tabela física em partições PostgreSQL menores (`PARTITION BY LIST (organization_id)` ou por data) mantendo o acesso e queries da aplicação idênticos aos atuais.
