# Application Security & Threat Modeling

Este documento descreve os controles concretos de segurança projetados para a plataforma SaaS. A abordagem foi desenhada por um **Application Security Engineer**, focando em *Zero Trust*, Defesa em Profundidade (Defense in Depth) e na supressão sistemática de vetores de risco críticos (como IDOR e Cross-Tenant Data Leaks) por meio de arquitetura de software e banco de dados.

---

## 1. Threat Modeling (Riscos e Mitigações Primárias)

| Vetor de Risco | Mitigação Concreta |
| :--- | :--- |
| **Acesso Cross-Tenant** | Todas as queries passam por políticas RLS no PostgreSQL filtrando por `organization_id`. É impossível o Backend ler dados do tenant B se o JWT da requisição só autoriza o tenant A. |
| **IDOR (Insecure Direct Object Reference)** | Tentar acessar `GET /api/invoice/123` falha se o ID 123 não pertencer à `organization_id` logada (barreira RLS) ou se o `user_id` não possuir o Role adequado (barreira Application). Uso de UUIDs aleatórios impede enumeração preditiva de IDs. |
| **Escalada de Privilégio** | As claims de privilégio não viajam no body da requisição, e sim protegidas dentro das tabelas assinadas pelo Supabase. Tentar enviar `{ "role": "owner" }` no payload de um update de usuário é descartado pelo Zod Scheme do Server Action. |
| **Manipulação de `organization_id` / `branch_id`** | O payload HTTP originado do frontend **jamais** ditará em qual tenant a ação ocorrerá. O Server Action extrai o `tenant_id` de forma segura (server-side) lendo os headers do Middleware ou o contexto criptografado do Cookie da sessão (Supabase Auth). |
| **Alteração Fraudulenta (Cashback/Pontos/Comissão)** | Ninguém possui a permissão `cashback.manual_edit`, exceto o `owner`. Qualquer alteração manual grava um registro não-deletável na tabela `audit_logs`. O cálculo original é travado em um Ledger *Append-Only* no banco de dados. |
| **Duplicação de Eventos** | O uso de chaves únicas de idempotência (ex: `evt:cashback_earn:{appointment_id}`) impede que um bug de duplo-clique no check-out aplique pontos duas vezes no saldo do cliente. |
| **Upload Malicioso** | Supabase Storage configurado para validar Mime-Type rigidamente. Uploads restritos a `.jpg, .png, .webp` com hard-limit de 5MB via políticas de storage (RBS). |
| **Brute Force e Abuso de APIs** | Rate Limiting ativo por IP no WAF (Vercel) ou via Upstash Redis bloqueando múltiplas tentativas sequenciais de login ou resgate de senha. |

---

## 2. Controles de Arquitetura e Engenharia

### 1. Authentication
Todo acesso é mediado pelo **Supabase Auth**. O frontend não armazena tokens localmente (Local Storage proibido). Usamos *HttpOnly / Secure Cookies* no Next.js (Server-Side Auth), protegendo contra extração de sessão via scripts.

### 2. Authorization e 4. Server-side permission checks
Nenhum componente do frontend é uma fronteira de segurança. Esconder um botão de "Apagar" com base no perfil não é segurança, é UX. A autorização real ocorre dentro do **Server Action**: a função valida o usuário logado e sua permissão via banco ou cache *antes* de executar o SQL.

### 3. RLS (Row Level Security) e 5. Tenant isolation
O isolamento lógico baseia-se na restrição inquebrável em nível de banco. Toda tabela de domínio possui `organization_id` e a seguinte instrução ativa:
```sql
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Isolate tenant data" ON appointments
USING (organization_id = (select auth.jwt()->>'tenant_id')::uuid);
```
Isso força o banco a processar o isolamento, ignorando bugs da camada da aplicação.

### 6. Rate Limiting
APIs públicas (agendamento online do cliente final) e endpoints críticos de autenticação serão protegidos via Rate Limit. Exemplo: Um mesmo IP não pode agendar mais que 5 vezes em 1 minuto (Regras Vercel WAF ou Rate Limiting customizado no Next.js Middleware).

### 7. Validation
O backend é blindado pelo **Zod**. Todo e qualquer dado originado da web (Body, Query params) passa por `schema.parse()` estrito (`strict()`) que expurga parâmetros não esperados no JSON antes de tocar nas regras de negócio.

### 8. CSRF (Cross-Site Request Forgery)
O Next.js App Router nativamente lida com CSRF em Server Actions implementando tokens rotativos por trás das cortinas nas requisições POST.

### 9. XSS (Cross-Site Scripting)
O React.js escapa inputs automaticamente na renderização. A regra mandatória é que o uso da propriedade `dangerouslySetInnerHTML` é expressamente **proibido** no repositório inteiro, sem exceções.

### 10. SQL Injection
Todo o acesso de dados é mediado pela SDK do Supabase que por baixo dos panos utiliza prepared statements do PostgreSQL. Variáveis nunca são concatenadas diretamente em strings SQL no servidor.

### 11. Storage Security e 12. Signed URLs
O acesso a arquivos (como relatórios exportados) não deve utilizar URLs públicas estáticas da AWS S3/Supabase Storage.
- Enviaremos o arquivo para um bucket privado.
- O backend emitirá uma **Signed URL** válida apenas por 5 minutos, garantindo que se o link vazar, ele expirará rapidamente.

### 13. Secrets e 14. Environment Variables
Credenciais externas (Chaves do Stripe, Tokens de WhatsApp) não residem no repositório (Git). Ficam alocadas no gerenciador de variáveis de ambiente da Vercel (`.env.local` apenas localmente). Segredos críticos são acessíveis apenas em Server Components/Actions, nunca prefixados com `NEXT_PUBLIC_`.

### 15. Logging seguro
É expressamente proibido printar (logar no console ou Sentry) dados sensíveis em texto claro, como `passwords`, `credit_card_numbers` ou as strings completas do JWT.

### 16. Audit log
A tabela `audit_logs` no PostgreSQL gravará a trilha das ações destrutivas (ex: exclusão de unidade, estorno manual de dinheiro). O payload armazenará: `timestamp, user_id, action, resource, old_json_state, new_json_state, ip_address`.

### 17. Sensitive data, 18. LGPD, 19. Exportação e 20. Anonimização
De acordo com a Lei Geral de Proteção de Dados:
- A barbearia pode exportar seus dados, e um cliente pode pedir o apagamento do seu cadastro.
- Soft-deletes mantêm a integridade contábil.
- Para requisições de esquecimento LGPD, ativaremos a **Anonimização**: dados da pessoa identificável (Nome, CPF, Telefone, E-mail) são transformados via script de hashing ou sobrescritos com `****`, mas a `transaction` (o registro da venda) permanece no DRE anonimamente, para não quebrar a contabilidade passada da barbearia.

### 21. Password reset
Tokens de reset de senha têm duração máxima de 15 minutos e não são reaproveitáveis após o primeiro clique ou a primeira redefinição bem-sucedida.

### 22. Invite tokens
A adição de um barbeiro ou gestor não deve liberar acesso imediato. O SaaS emite um **Invite Token** via e-mail seguro com expiração de 24 horas. O vínculo ao tenant (na tabela `organization_users`) só se consolida após o usuário acessar o link e configurar sua senha no Supabase Auth.

### 23. Session handling
Sessões ociosas (ex: recepção na tela parada) expirarão e exigirão novo login (ou input de PIN rápido) após um intervalo configurado no Supabase (ex: 12 horas). O log-out deve invalidar de imediato os cookies de sessão *HttpOnly*.

### 24. Security headers
Uso de headers rígidos definidos no `next.config.js`:
- `Content-Security-Policy (CSP)` (proibindo scripts não assinados).
- `X-Frame-Options: DENY` (evitando Clickjacking e inibindo a tela do SaaS de rodar dentro de um iFrame em outro site).
- `Strict-Transport-Security` (HSTS).

### 25. Dependency security
A esteira de integração contínua (CI/CD) incluirá `npm audit` automático em todas as PRs, quebrando a build caso dependências com vulnerabilidades críticas (CVEs publicadas) tentem ser enviadas para Produção.

### 26. Backup
O Supabase cuidará dos backups de rotina Point-in-Time Recovery (PITR), permitindo restaurar o banco para qualquer segundo dentro dos últimos 7 dias. Adicionalmente, dumps periódicos criptografados serão extraídos do SaaS para preservação em cold storage.

### 27. Incident response básico
Na detecção de uma brecha crítica de dados:
1. O acesso ao banco do tenant afetado é temporariamente suspenso.
2. Todas as chaves da API de integrações envolvidas e JWTs globais são revogados (Force Log-out geral se necessário).
3. O Audit Log será bloqueado (read-only) para preservar provas forenses.
4. Notificação formal aos clientes do SaaS com orientação transparente.

### 28. SECURITY DEFINER Functions
Todas as stored procedures (RPCs) criadas com `SECURITY DEFINER` devem obrigatoriamente possuir a cláusula `SET search_path = ''` ou `SET search_path = public` para evitar ataques de injeção de search_path.

---

## ✅ Checklist Obrigatória Antes de Produção (Pre-Flight)

Para rodarmos a V1 com o primeiro cliente na vida real, estes testes DEVEM ser efetuados e confirmados:

- [ ] **Simulação de Cross-Tenant:** Tentar bater no endpoint de edição financeira enviando um ID correspondente ao Tenant A, estando logado como usuário do Tenant B. (O backend/RLS deve barrar com erro 403 ou 404 estrito).
- [ ] **Simulação de IDOR:** Tentar manipular a string da URL do dashboard `/tenant-id-x/agendas` trocando por `tenant-id-y`. O sistema deve recusar o roteamento imediatamente via Middleware ou Auth check.
- [ ] **Simulação de Privilégio:** Criar um token logado como "Barbeiro", abrir o console, recriar a requisição HTTP da edição de "Porcentagem da Comissão" para seu favor, submetendo direto contra a API. (Deve retornar Access Denied).
- [ ] **Simulação de Upload:** Tentar realizar upload de um arquivo com extensão maliciosa `.php` ou um PDF contendo um XSS como logotipo da empresa. (O Storage deve bloquear na borda).
- [ ] **Auditoria de RLS:** Revisar cada policy no painel do Supabase garantindo que *nenhuma* tabela contenha `USING (true)` para `SELECT, UPDATE, INSERT, DELETE` em acesso não-anônimo.
- [ ] **Cookies Seguros:** Inspecionar o navegador e confirmar que as tags `Secure` e `HttpOnly` estão ativadas para os cookies da sessão base do aplicativo.
