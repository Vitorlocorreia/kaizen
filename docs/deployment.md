# Infraestrutura e Deploy (Deployment Strategy)

Este documento dita a estratégia de hospedagem, CI/CD, ambientes e controle de versão de banco de dados do nosso SaaS, utilizando a tríade **GitHub**, **Vercel** e **Supabase**.

---

## Estratégia de Ambientes e Versionamento

### 1. Branch strategy
Adotaremos uma variação controlada do **GitHub Flow**:
- `main`: Representa o código exato em **Produção**. Estável, imutável (bloqueada contra pushes diretos).
- `staging`: Representa o código em homologação.
- `feat/`, `fix/`, `chore/`: Branches temporárias de trabalho. Mergeadas primariamente para `staging` para validação e, após aprovação, agrupadas num Release PR para a `main`.

### 2. Preview deployments
Todo Pull Request aberto gerará automaticamente um ambiente isolado temporário na **Vercel** (Preview Deployment). Esse ambiente conectará em um banco de dados temporário (Supabase Branching) ou num banco de staging isolado, permitindo que o time teste a UI antes do merge.

### 3. Staging (Homologação)
O ambiente principal de pré-produção.
- A branch `staging` é mapeada diretamente para o domínio `staging.barbeariasaas.com`.
- Conecta-se a um **Projeto Supabase (Staging)** totalmente separado.
- É aqui que rodamos a bateria E2E de testes pesados (Playwright) via CI.

### 4. Production (Produção)
Ambiente final. Merge na `main` dispara o deploy oficial. Conecta-se ao **Projeto Supabase (Produção)**, contendo os dados reais das barbearias e RLS ultrarrígido.

---

## Configuração do Supabase e Banco de Dados

### 5. Environment variables e 10. Secrets
- A Vercel centralizará as variáveis no painel. O GitHub Actions receberá apenas os Tokens de deploy.
- Haverá segregação estrita: as variáveis `NEXT_PUBLIC_SUPABASE_URL` mudarão dinamicamente por ambiente (Preview, Staging, Production).
- Chaves master (`SUPABASE_SERVICE_ROLE_KEY`) jamais existirão no front-end e ficarão criptografadas no servidor.

### 6. Supabase projects/environments
Teremos obrigatoriamente três cenários rodando o Supabase:
- **Local:** Cada dev roda `npx supabase start` e trabalha com um banco local no Docker.
- **Staging:** Um projeto na nuvem do Supabase idêntico a prod, mas com dados fakes e clientes descartáveis.
- **Produção:** O projeto oficial com RLS ativado permanentemente.

### 7. Database migrations (REGRA DE OURO)
> **Nenhuma migration de produção pode depender de alteração manual esquecida no Supabase Dashboard.** Toda mudança de schema, criação de tabelas, roles e RLS deve estar **versionada no código**!
- O desenvolvedor faz as mudanças localmente pelo painel local e roda `supabase db diff -f nome_da_migration`.
- Um arquivo `.sql` é gerado na pasta `supabase/migrations`.
- O GitHub Actions aplicará `supabase db push` automaticamente no Staging e em Produção na hora do deploy. O painel online do Supabase em produção deve atuar apenas em regime *Read-Only* para arquitetura.

### 8. Seed
O arquivo `supabase/seed.sql` será usado para popular bancos **locais** e **Staging** com configurações básicas, serviços de exemplo e 3 usuários fakes para permitir que o dev comece a trabalhar imediatamente. **Nunca** é rodado em Produção.

### 9. Rollback
O banco de dados não tem um botão "Desfazer" seguro se colunas forem deletadas.
- **Regra de Banco:** Migrations devem ser, preferencialmente, *Additive/Forward-only* (crie a coluna nova agora, use-a. Depois, num deploy futuro, exclua a velha).
- **Frontend/Backend:** Se a branch der pau na Vercel, usa-se o botão **Instant Rollback** na Vercel para voltar para a build de 5 minutos atrás, enquanto corrigimos o código.

---

## Monitoramento, Log e Segurança

### 11. Logging e 12. Sentry
- Console.logs são expurgados no build de produção.
- **Sentry** é a ferramenta oficial. Captura Exceções não tratadas nas Server Actions e no frontend, gerando alertas no Slack/E-mail se houver picos de erro (`Error Rate`).

### 13. Vercel Observability e 22. Monitoring
Ativaremos o Vercel Speed Insights (Métricas Web Vitals: LCP, CLS) e o Vercel Web Analytics para contagem de tráfego básico. O monitoramento contínuo (CPU/Memória do banco) ocorre pelo Dashboard do Supabase.

### 14. Backups
O Supabase cuidará dos backups PITR (Point-In-Time Recovery). Se um bug corromper os saldos de Cashback de ontem, podemos reverter o banco inteiro para qualquer minuto das últimas semanas. Dumps agendados (Lógicos) via `pg_dump` serão enviados para um cold storage seguro (S3).

### 15. Health checks e 16. Production smoke tests
Logo após o deploy da `main`, um GitHub Action executará um mini-script (Smoke Test):
1. Pinga a rota `api/health` garantindo que o banco e app estão vivos (HTTP 200).
2. Tenta renderizar o site de uma barbearia real para evitar tela branca de falha de build.
Se falhar, emite um alerta Crítico para o Slack.

---

## Fluxo de Liberação

### 17. Release process
Deploy contínuo e pragmático. Acumulamos *features* ao longo de dias em `staging`. A homologação aprova, rodamos a suíte de E2E, o CTO mescla com a `main`. Deploy em < 3 minutos na Vercel. Supabase migra tabelas no primeiro minuto, App web atualiza no segundo.

### 18. Emergency hotfix
Se o checkout de clientes parar de funcionar às 14h de sábado:
1. Cria-se uma branch `fix/checkout-crash` a partir da `main`.
2. O dev corrige o bug na máquina local.
3. PR direto para a `main` (Hotfix bypassing staging rule).
4. O CI/CD roda testes unitários obrigatórios e lança o deploy emergencial.

---

## Redes

### 19. Domain e 20. SSL
- A Vercel gerencia domínios apex (`meusaas.com`) e wildcard subdomains (`*.meusaas.com`).
- Se usarmos white-label extremo (ex: a barbearia usar `www.barbeariadojoao.com`), a Vercel possui suporte nativo para gerar certificados SSL automáticos customizados (Multi-tenant Domains API).

### 21. Email domain futuro
Utilizaremos **Resend** para disparar convites, recibos e recuperação de senha. Antes da V1 pública, precisaremos configurar os registros TXT, SPF, DKIM e DMARC no provedor de domínio para não cair no Spam dos clientes finais.

---

## ✅ Checklists Essenciais

### "Ready for Production" (O que fazer antes de abrir o SaaS pro mundo)
- [ ] Vercel conectada na branch `main` com autodeploy ativado.
- [ ] Projeto Supabase Production criado, RLS ativado, e chaves atualizadas na Vercel.
- [ ] Sentry devidamente instalado com DSN injetado na Prod, sem inundar a cota grátis de Logs triviais.
- [ ] Migrations `.sql` estão empacotadas no diretório certo e testadas do zero em um ambiente limpo.
- [ ] Domínio principal configurado na Vercel com SSL emitido e funcionando.
- [ ] Resend/Serviço de e-mail com SPF e DKIM autenticados na hospedagem DNS.
- [ ] GitHub Actions configurado para impedir merges quebrados na main.

### "Onboarding do Primeiro Cliente Real" (Tenant #1)
- [ ] Cadastrar a Entidade `Organization` manualmente no banco/painel de admin super-user.
- [ ] Convidar o e-mail oficial do Dono da Barbearia associando a Role `owner` ou as permissões máximas àquele `organization_id`.
- [ ] Auxiliá-lo na injeção da sua Cor Primária (Hexadecimal) e Upload da Logomarca (que cairá direto no Supabase Storage validando Mime Types e Tamanhos restritos).
- [ ] Configurar fuso horário base (`timezone`) da filial principal, para não bagunçar a renderização do frontend no celular dos profissionais.
- [ ] Orientar a criação do primeiro "Serviço Base" e o preenchimento dos Barbeiros na unidade para a agenda ficar viva.
