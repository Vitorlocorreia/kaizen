# Estratégia de Testes: SaaS de Gestão para Barbearias

Este documento define a estratégia de garantia de qualidade e automação de testes para o MVP e a V1. A filosofia central é **pragmatismo**: não buscaremos 100% de cobertura forçando testes em cada linha de código ou componente UI puramente estético. O esforço será concentrado nas **Regras de Negócio Críticas**, **Isolamento de Tenants**, e nos **Fluxos Fim-a-Fim (E2E)** que garantem o fluxo do dinheiro e a integridade da plataforma.

Ferramentas Base:
- **Unit & Integration:** Vitest ou Jest + React Testing Library (quando necessário).
- **E2E:** Playwright.

---

## 1. Escopos de Teste Direcionados

Os testes de integração e testes unitários focarão nos cenários abaixo, rodando validações de lógica pura ou injetando o contexto no banco de testes local.

### AUTH
- **Login/Logout:** Testar emissão e invalidação de sessão.
- **Reset Password:** Fluxo de expiração de token.
- **Invite:** Garantir que o link gera acesso associado à organização correta, ativando a flag na `organization_users`.

### MULTI TENANT (Segurança Crítica)
- **Isolamento RLS:** Uma Server Action, sob a identidade do `owner` da Organização A, tenta forçar um `SELECT` ou `UPDATE` enviando o UUID da Organização B. **Obrigatório retornar nulo ou erro.**
- **Branch Access:** Recepcionista da Filial 1 tenta consultar o fluxo de caixa diário da Filial 2. Deve ser barrado.

### AGENDA (O Motor do Salão)
- **Disponibilidade:** Consultar dias livres garantindo que pausas e horários de almoço não aparecem como disponíveis.
- **Conflito:** Tentar forçar o agendamento de dois clientes no mesmo barbeiro no mesmo exato minuto. Deve falhar com erro amigável.
- **Duração:** Marcar corte (30 min) e barba (30 min) combinados. O sistema deve reservar o bloco de 1 hora.
- **Transições:** Cancelamento ou No-Show não podem gerar recebíveis ou comissões.

### FINANCEIRO E DRE
- **Lançamento:** Abertura de contas a pagar (despesas), deduções simples.
- **Comissão:** Dado que um serviço custa R$ 50 e a taxa do barbeiro é 40%, após pagar, a tabela `commissions` registra exatamente R$ 20. Se o preço for alterado no banco de serviços no mês seguinte, a comissão passada não sofre mutação (Snapshots mantidos).
- **Fechamento e DRE:** A soma de Faturamento Diário subtraindo as Comissões reflete o lucro operacional exato.

### CRM
- **Lead e Conversão:** Cliente faz primeiro cadastro e o status muda após seu primeiro serviço concluído.
- **Follow-up:** Segmentação funciona para listar clientes com mais de 30 dias de ausência.

### GAMIFICAÇÃO
- **Pontos e Desafios:** A venda da 10ª pomada dispara o gatilho da meta.
- **Idempotência (Crítico):** Simular que a venda disparou o evento `challenge.completed` duas vezes. O teste garante que o prêmio financeiro/xp foi creditado **apenas uma vez** graças à `idempotency_key`.

### FIDELIDADE E CASHBACK (Ledgers)
- **Earning (Ganho):** Validar se o cálculo respeita a porcentagem estipulada pelo Tenant.
- **Redemption (Resgate):** Cliente usa saldo. O ledger abate o valor, mas impede o cliente de sacar se o serviço custar menos que os pontos/cashback pretendido. Saldo negativo é proibido.
- **Expiration:** Rodar função simulada de "Cron de Meia-Noite". Saldo mais antigo que X dias some, gravando um registro de `expire` no ledger para o saldo contábil bater.

### NPS E INDICAÇÃO
- **Criação e Resposta:** Avaliação disparada e computada corretamente para o ID do Barbeiro específico.
- **Referral Conversion:** Cliente C2 agenda com link de C1. Quando C2 paga, o saldo bônus entra na carteira de C1 imediatamente.

### CLIENT PORTAL (White-label)
- **Agendamento Próprio:** A reserva online funciona validando as regras do Tenant.
- **Cancelamento:** Se o limite de aviso prévio for 2h, e faltam 30min, tentar cancelar online tem que retornar erro de bloqueio.
- **Isolamento:** O cliente não consegue puxar dados de agendas da barbearia nem ver o CPF de outros clientes online.

---

## 2. Fluxos E2E Críticos (Playwright)

O Playwright usará navegadores headless para simular o **Caminho Feliz Supremo** do produto sem interrupções. Se esse teste passar, a barbearia ganha dinheiro. Se quebrar, o deploy para.

### O Mega Fluxo Principal
1. O Cliente (Portal Web) seleciona um horário vazio, preenche os dados e confirma o **Agendamento**.
2. A Recepção (Painel Desktop) visualiza o cliente na lista de chegadas do dia.
3. O Atendimento ocorre (O Barbeiro altera status para "Started").
4. **Atendimento Concluído:** A Recepção altera para "Completed" e fecha a comanda (Cashout).
5. O sistema registra o **Financeiro** (caixa positivo).
6. O sistema gera a **Comissão** e envia para a tela do barbeiro.
7. O sistema valida se o barbeiro concluiu uma **Meta** e avança a barra de **Gamificação**.
8. O sistema pontua a cartela de **Fidelidade** do cliente.
9. O sistema computa R$ 3 de **Cashback** pro cliente usar depois.
10. O evento final dispara a solicitação de pesquisa **NPS**.
*(O E2E script validará a existência no banco e na interface de cada um desses efeitos).*

---

## 3. Pipeline de Execução (CI/CD)

A bateria de testes não rodará o tempo inteiro para todos os escopos, garantindo um DX (Developer Experience) rápido e seguro.

### 1. Durante Desenvolvimento (Local)
- O dev roda testes unitários (`vitest --watch`) apenas nas lógicas que está desenvolvendo ativamente (ex: `calcularDRE()`).
- O E2E não roda, a menos que ele queira testar um fluxo visual específico com o UI Mode do Playwright.

### 2. Antes de PR (Pull Request) / GitHub Actions
- Gatilho bloqueante na CI da Vercel/GitHub.
- Executa todos os testes de Integração e Unitários do backend para confirmar que lógicas matemáticas e isolamento de Tenants (RLS) não foram quebrados.
- Executa o Linter (ESLint) e o Type Check (TypeScript).
- Se quebrar, o *Merge* para a branch `main`/`staging` é bloqueado.

### 3. Em Staging (Ambiente de Homologação)
- Após o deploy na Vercel (Preview Branch).
- Roda-se a suíte pesada de E2E do Playwright contra o banco de testes emulando o browser. Esse passo cobre clicks em tela, submissões de formulário e fluxos longos como o *Mega Fluxo Principal*.

### 4. Antes de Production (Promoção)
- Confirmação humana de que a build de Staging passou nos E2Es e não introduziu regressão visual grave nas páginas primárias.

---

## 4. Smoke Tests de Produção

Testes de fumaça (Smoke Tests) são scripts ultra-leves, não destrutivos e sem efeitos colaterais, rodados logo após a aplicação subir para o ambiente real (Produção) e monitorados a cada 15 minutos via cron, focados em saber se a plataforma está "no ar".

- `[GET] /api/health` -> Checa conexão com o banco e o Redis (200 OK).
- Tenta acessar a página pública do Tenant #1. A página não deve retornar tela branca (500).
- Tenta carregar a API pública de disponibilidade (Agenda). O endpoint precisa responder rapidamente (latência normal), mesmo que retorne uma array de horários vazia.

(Não se cria dados reais em banco de Produção durante um Smoke Test, não marcamos um corte de cabelo de mentira no servidor oficial).
