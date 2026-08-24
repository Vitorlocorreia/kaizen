# Arquitetura do Sistema: SaaS de Gestão para Barbearias

Este documento define a arquitetura técnica da plataforma, projetada como um **Monólito Modular** focado em produtividade, segurança (isolamento de tenants) e manutenibilidade.

## 1. Visão arquitetural
O sistema adotará uma arquitetura de Monólito Modular (*Modular Monolith*). A aplicação será construída sobre o ecossistema Next.js (App Router) e hospedada na Vercel para escalar o processamento (Serverless). Toda a persistência, autenticação e storage ficarão a cargo do Supabase (BaaS). Não utilizaremos microsserviços nesta fase; a complexidade deve ser gerida através da separação lógica de domínios (módulos) dentro de um único repositório.

## 2. Frontend
- **Framework:** React com Next.js (App Router).
- **Estilização:** Tailwind CSS para flexibilidade e performance.
- **Componentes:** shadcn/ui como base (Radix UI por baixo), proporcionando componentes acessíveis e sem lock-in.
- **Formulários:** React Hook Form integrado com Zod para validação síncrona.

## 3. Backend
O backend residirá dentro do próprio projeto Next.js:
- **Server Components (RSC):** Para leitura de dados otimizada direto do banco no servidor.
- **Server Actions:** Para mutações (CRIAR, ATUALIZAR, DELETAR).
- **Route Handlers (API Routes):** Exclusivo para webhooks (ex: Stripe, Mercado Pago) ou integrações B2B externas.
- **Conexão de Banco:** Uso do `supabase-js` server-side client para comunicação direta com a base de dados via API REST/PostgREST.

## 4. Banco
- **Banco de Dados:** PostgreSQL (fornecido pelo Supabase).
- **Segurança:** Uso intenso de **Row Level Security (RLS)**. O RLS é a linha de defesa primária para garantir que nenhuma query vaze dados de um tenant para outro.

## 5. Autenticação
- **Provedor:** Supabase Auth.
- **Sessões:** Gerenciadas via Cookies no Next.js Server.
- Suporte a múltiplos papéis (Roles) geridos no banco, vinculando o ID do usuário autenticado ao ID do Tenant ao qual ele pertence.

## 6. Multi-tenancy
O multi-tenancy será implementado em nível de banco de dados por **Pool Compartilhado (Shared Schema)** com isolamento por coluna (`tenant_id`).
- Todas as tabelas pertinentes ao negócio (clientes, agendas, financeiro) terão a coluna obrigatória `tenant_id`.
- Políticas de RLS no PostgreSQL aplicarão o filtro automaticamente, exigindo que o JWT da sessão possua o `tenant_id` ou verificando uma tabela de relação usuário-tenant.

## 7. Resolução do tenant
A resolução do tenant ocorrerá predominantemente na camada de **Middleware** do Next.js.
- **Estratégia:** Subdomínio (`barbeariax.meusaas.com`) ou Path (`meusaas.com/barbeariax`).
- O Middleware intercepta a requisição, busca o tenant no banco ou cache, e reescreve a rota, injetando o contexto do tenant para que as páginas e layouts saibam qual marca e ID carregar, sem depender exclusivamente da URL visível no client.

## 8. Organização dos módulos
O sistema adotará separação vertical por **Feature/Domain** (Domain-Driven Design básico), e não por tipo de arquivo (Model-View-Controller tradicional). Isso evita o acoplamento de domínios distintos e facilita uma eventual extração futura.

## 9. Estrutura de pastas
Adotaremos uma estrutura híbrida orientada a domínios:

```text
src/
├── app/                  # Roteamento Next.js (Layouts, Pages, Middleware)
├── components/           # Componentes UI globais e burros (shadcn, botões, inputs)
├── lib/                  # Configurações globais, utils, inicialização do Supabase
├── modules/              # Lógica de negócio isolada por domínio
│   ├── agenda/
│   │   ├── components/   # UI específica da agenda
│   │   ├── actions/      # Server actions (mutations) da agenda
│   │   ├── services/     # Lógica de negócio complexa
│   │   └── queries/      # Funções de leitura de dados e acesso ao banco
│   ├── financeiro/
│   ├── fidelidade/
│   └── tenant/
└── types/                # Tipos globais e schema do banco
```

## 10. Server Components vs Client Components
- **Padrão (Default):** Tudo começa como React Server Component (RSC). Eles não enviam JavaScript para o cliente, otimizando o bundle.
- **"use client":** Utilizado estritamente nas "folhas" da árvore de componentes que exigem interatividade (botões com estado, formulários, modais, hooks como `useState` ou bibliotecas como `framer-motion`).

## 11. Server Actions / Route Handlers
- **Server Actions:** Serão o meio exclusivo de comunicação do frontend para o backend para ações iniciadas pelo usuário (submits de formulário). Elas oferecem tipagem forte de ponta a ponta.
- **Route Handlers:** Não serão usados para a UI. Serão reservados para endpoints RESTful públicos ou recepção de webhooks de terceiros.

## 12. Camada de domínio
Dentro de cada módulo em `src/modules/*`, a camada de domínio existirá na forma de tipos puros, schemas Zod e funções utilitárias que não dependem do banco de dados (ex: `calcularComissaoBarbeiro(servicos, taxa)`). O domínio deve ser fácil de testar unitariamente.

## 13. Camada de serviços
Usada apenas quando uma operação envolve múltiplos passos, orquestração ou regras de negócio densas. Por exemplo, a `FinalizarAtendimentoService` chamaria internamente lógicas para registrar o pagamento, debitar estoque, emitir comissão e atribuir pontos de fidelidade. Ações simples de CRUD não precisam de Services, podendo ir da Action direto para a Query/Repository.

## 14. Repositories/data access quando necessário
Em vez de espalhar lógicas complexas do `supabase-js` pelas Server Actions, as consultas serão centralizadas em arquivos de queries/repositories (ex: `getAgendamentosDoDia.ts` ou `AgendaRepository`). Isso facilita a reutilização e mock para testes.

## 15. Validação
O **Zod** será a única fonte de verdade.
- **Client-side:** Zod + React Hook Form para impedir submits inválidos.
- **Server-side:** As Server Actions farão parsing estrito dos inputs com os mesmos schemas Zod (`schema.safeParse()`) garantindo a segurança da entrada.

## 16. Cache
- **Next.js Data Cache:** Usado para dados que mudam pouco (ex: lista de serviços da barbearia disponíveis para agendamento público).
- Revalidação via `revalidatePath` ou `revalidateTag` nas Server Actions pós-mutação.
- **TanStack Query (React Query):** Usado apenas em Client Components para dados muito dinâmicos que precisam de *polling* constante ou interfaces muito complexas, caso os Server Components e Server Actions se provem insuficientes para a UX desejada.

## 17. Estado local
Gerido majoritariamente pelo React padrão (`useState`, `useReducer`, Context API). Se for necessário um estado global complexo no client (ex: montar o carrinho de serviços no check-out), usaremos **Zustand** por sua simplicidade e ausência de boilerplate.

## 18. Estado servidor
A maior parte do estado do servidor será lida diretamente via Server Components em cada navegação. Para mutações client-side que não recarregam a página inteira, e para caching client-side de dados do servidor, o TanStack Query será a escolha se o `useActionState` do React/Next não suprir a necessidade ergonômica.

## 19. Upload/storage
- **Serviço:** Supabase Storage.
- **Fluxo:** O servidor Next.js gera uma **URL Assinada (Signed URL)**. O cliente (browser) faz o upload direto do arquivo (ex: foto de perfil do barbeiro) para o Supabase Storage. Isso evita onerar a Vercel com tráfego pesado de arquivos e timeouts.

## 20. Eventos de domínio
Como estamos em um monólito Serverless, usaremos um padrão *In-Process Event Emitter* ou callbacks de serviço para side-effects. Exemplo: Quando o pagamento é aprovado, a Action dispara funções internas de `CRM.pontuarFidelidade()` e `Financeiro.gerarComissao()`.
*Se a extração futura ocorrer*, migraremos para um sistema de mensageria real, mas não agora.

## 21. Processamento assíncrono futuro
O Next.js/Vercel (Serverless functions) tem tempo de execução máximo curto e não lida bem com fire-and-forget de longa duração.
- **Estratégia futura:** Quando precisarmos gerar relatórios DRE densos, processar faturamentos em massa ou enviar centenas de e-mails, integraremos ferramentas como **Inngest** ou **Trigger.dev** via webhooks, ou utilizaremos Supabase Edge Functions / `pg_cron` (no banco).

## 22. Integrações externas futuras
Qualquer comunicação com APIs terceiras (Mercado Pago, Stripe, WhatsApp) deve ser abstraída e não espalhada. As chaves ficarão seguras nas variáveis de ambiente da Vercel. Webhooks chegarão via Route Handlers e devem possuir validação de assinatura (HMAC).

## 23. Strategy/Adapter Pattern para providers
Implementaremos **Adapters** para dependências externas desde o início.
- Exemplo: Interface genérica `PaymentProvider`. Embaixo dela, `MercadoPagoAdapter` ou `StripeAdapter`. Se a barbearia quiser mudar o gateway, o módulo central de finanças não precisa ser alterado, apenas a injeção do Adapter.

## 24. Observabilidade
- **Frontend e Performance:** Vercel Web Analytics e Vercel Speed Insights integrados nativamente.
- **Erros:** Integração do **Sentry** tanto no client quanto no server para capturar exceções silenciosas, erros de Server Actions e bugs críticos em produção.

## 25. Tratamento de erros
Server Actions nunca devem lançar erros genéricos (throws não tratados) de volta ao cliente. O padrão de retorno será um union type tipado:
```typescript
type ActionResponse<T> =
  | { success: true; data: T }
  | { success: false; error: string; issues?: ZodIssue[] };
```
Erros graves vão para o Sentry; erros de negócio são apresentados polidamente ao usuário em Toasts.

## 26. Performance
O uso do Supabase via conexões globais no edge pode gerar latência. Manteremos os bancos na mesma região dos servidores da Vercel (ex: us-east ou sa-east). Supabase Realtime só será ativado em telas extremamente específicas onde a resposta instantânea em telas concorrentes é crítica (ex: fila de espera da recepção sendo atualizada em 3 computadores ao mesmo tempo).

## 27. Escalabilidade e Limites do Next.js
O Monólito Modular escala bem verticalmente (instâncias do banco) e horizontalmente (funções serverless da Vercel).
- **Quando extrair para outro serviço?** O Next.js é excelente para a UI e CRUDs rápidos. Funções devem sair dele apenas se envolverem WebSockets pesados persistentes (uso intensivo), workers de longa duração (tarefas em lote) ou uso extremo de CPU (ex: processamento de imagens/PDF pesados).

## 28. Estratégia para mobile futuro
A lógica pesada de negócio reside no Backend (Server Actions / Services do Next.js) e RLS do Supabase. Um futuro aplicativo (ex: React Native/Expo) poderá contornar o frontend do Next.js chamando diretamente APIs desenvolvidas via Route Handlers no Next.js (se for para compartilhar lógicas complexas de serviço) ou utilizando o SDK do Supabase conectando direto na mesma base de dados.

## 29. Estratégia para IA futura
Consultas complexas no CRM, como buscar clientes por semântica ou sugestões de horários, utilizarão o **Vercel AI SDK** e a extensão **pgvector** já embutida nativamente no PostgreSQL do Supabase, evitando a necessidade de infraestrutura de dados extra para embeddings.

## 30. Anti-patterns proibidos
- ❌ Hardcodear `tenant_id` em consultas: Confie no RLS ou garanta a passagem segura do contexto do tenant.
- ❌ Queries de banco dentro de Client Components.
- ❌ Arquitetura de Microsserviços precoce.
- ❌ Colocar regra de negócio (ex: cálculo de imposto) direto no arquivo UI `.tsx`.
- ❌ Subir arquivos pesados pelo Server Action: o servidor da Vercel não é proxy de arquivo; use upload direto com Signed URLs.

---

## Principais Decisões Arquiteturais que merecem ADR (Architecture Decision Records)
Esta arquitetura sugere que os 3 ADRs já previstos (ou que precisam ser detalhados nos arquivos na pasta `decisions/`) expliquem formalmente as seguintes apostas arquiteturais:

1. **ADR-001: Multi-tenancy Isolation Strategy** - Por que escolhemos Shared Schema com RLS e coluna `tenant_id` versus um Schema de banco de dados isolado por cliente.
2. **ADR-002: Financial Ledger Design** - Como o backend garante que cálculos financeiros críticos, comissões cruzadas e estornos não gerem corridas de concorrência ou dados corrompidos.
3. **ADR-003: Domain Events in a Serverless Monolith** - O padrão adotado para "disparar e esquecer" eventos internos e side-effects (como enviar e-mails de agendamento) contornando as limitações de tempo da Vercel/Next.js.
