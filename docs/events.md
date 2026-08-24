# Eventos de Domínio (Domain Events)

Este documento define a arquitetura orientada a eventos internos da plataforma. Em nosso **Monólito Modular**, não adotaremos arquiteturas complexas de microsserviços (como Kafka ou RabbitMQ separados) prematuramente. Contudo, utilizaremos **Eventos de Domínio** para desacoplar os módulos de negócio e evitar funções gigantescas e difíceis de manter.

---

## 1. Como Desacoplar Lógicas Complexas
O caso mais crítico é o fechamento de uma comanda. 
A função `FinalizarAtendimentoService` **não deve** importar e chamar diretamente lógicas de faturamento, comissão, fidelidade, NPS e gamificação de forma sequencial, criando um "God Method".

**Estratégia:**
1. O módulo de Agenda (Producer) apenas altera o status para `completed` no banco e publica internamente o evento `appointment.completed`.
2. O Event Bus interno roteia o evento para os Consumers (Listeners) registrados de outros módulos.
3. O Módulo Financeiro escuta e gera as `transactions` e `commissions`.
4. O Módulo de Marketing escuta e soma `cashback` e engatilha o e-mail de `NPS`.
Se o Marketing quebrar, a transação financeira base não sofre *rollback* catastrófico.

## 2. Idempotência e Prevenção de Processamento Duplicado
Para garantir que um evento `appointment.completed` disparado duas vezes por acidente na rede **nunca** gere pagamentos ou cashbacks duplicados:
- **Unique Constraints Fortes:** A tabela `commissions` deve ter uma constraint de unicidade ligando `[transaction_id, professional_id]` ou um `source_event_id`.
- **Tabela `processed_events`:** O consumidor verifica e insere a `idempotency_key` nessa tabela na mesma transação atômica que faz as alterações. Se a chave já existir, o processamento aborta silenciosamente e retorna sucesso (Idempotência).
- **Exemplo de Idempotency Key:** `${tenant_id}:appointment.completed:${appointment_id}`.

## 3. Implementação Prática (MVP vs Futuro)
- **MVP (Simples e Elegante):** Um *In-Process Event Emitter* rodando dentro do Node.js/Next.js (`mitt` ou `EventEmitter` básico). Os subscribers são chamados de forma assíncrona, mas dentro do mesmo processo. Se o servidor morrer no meio, dados secundários (como e-mail) podem ser perdidos. Para as ações críticas (Financeiro), a execução no MVP pode ocorrer na mesma transação de banco de dados do Supabase.
- **Evolução Futura:** Substituição do *Event Emitter* simples por filas persistentes baseadas no próprio banco (ex: **Supabase Edge Functions + pg_cron** ou ferramentas Serverless como **Inngest**). Isso garante retries automáticos com *Exponential Backoff* e persistência caso um Consumer falhe.

---

## Catálogo de Eventos de Domínio

Abaixo, detalhamos os eventos utilizando os seguintes atributos-chave:
1. **Nome do evento**
2. **Quando ocorre**
3. **Payload mínimo**
4. **Producer (Módulo Origem)**
5. **Consumers (Módulos Destino)**
6. **Side effects (Efeitos colaterais esperados)**
7. **Idempotency key**
8. **Síncrono/Assíncrono (no MVP)**
9. **Estratégia de retry futura**
10. **Logging**

---

### Grupo: Agenda (Appointments)

#### `appointment.created`
- **Quando ocorre:** Cliente ou recepção marca um novo horário.
- **Payload mínimo:** `{ tenant_id, branch_id, appointment_id, customer_id, timestamp }`
- **Producer:** Módulo de Agenda
- **Consumers:** Notificações
- **Side effects:** Envio de SMS/WhatsApp de confirmação de agenda.
- **Idempotency key:** `evt:appt_created:{appointment_id}`
- **Síncrono/Assíncrono:** Assíncrono.
- **Retry:** Tentar reenviar SMS por até 2 horas.
- **Logging:** Apenas informativo (Auditoria).

#### `appointment.confirmed` / `appointment.cancelled` / `appointment.no_show`
- **Quando ocorre:** Alteração de status transacional de um agendamento.
- **Payload mínimo:** `{ tenant_id, appointment_id, reason (se cancelado) }`
- **Producer:** Módulo de Agenda
- **Consumers:** Notificações, CRM (para no-show), IA Preditiva (futuro).
- **Side effects:** Avisar cliente (cancelado) ou registrar flag de cliente faltoso (no-show).
- **Idempotency key:** `evt:appt_status_{status}:{appointment_id}`
- **Síncrono/Assíncrono:** Assíncrono.

#### `appointment.completed` (O Mais Crítico)
- **Quando ocorre:** A recepção finaliza a comanda e fecha o check-out.
- **Payload mínimo:** `{ tenant_id, branch_id, appointment_id, customer_id, professional_id, items: [] }`
- **Producer:** Módulo de Agenda (Checkout)
- **Consumers:** Financeiro, Gamificação, Retenção (Fidelidade/Cashback), Notificações (NPS).
- **Side effects:** Gera recebíveis (caixa), gera comissão ao barbeiro, diminui estoque dos produtos consumidos, pontua metas da equipe, emite saldo de cashback para o cliente, engatilha disparo de pesquisa NPS.
- **Idempotency key:** `evt:appt_completed:{appointment_id}` (Garante caixa único).
- **Síncrono/Assíncrono:** No MVP, as partes Críticas (Caixa/Comissão/Estoque) rodam Síncronas na mesma Transaction do banco. Partes Não-Críticas (NPS, Notificações) rodam Assíncronas.
- **Retry:** Se a notificação NPS falhar, tentar amanhã às 10h. Se comissão falhar, reverter transação (Síncrono no MVP).

---

### Grupo: CRM & Clientes

#### `customer.created`
- **Quando ocorre:** Cliente se cadastra ou é cadastrado na recepção.
- **Producer:** CRM
- **Consumers:** Notificações
- **Side effects:** E-mail de boas-vindas.

#### `customer.reactivated`
- **Quando ocorre:** Um cliente inativo há >90 dias retorna e paga um corte.
- **Producer:** CRM / Financeiro
- **Consumers:** Gamificação, Notificações
- **Side effects:** Dar medalha/bônus para o barbeiro que "recuperou" o cliente, aviso ao gestor.

---

### Grupo: Catálogo e Vendas

#### `service.sold` / `product.sold`
- **Quando ocorre:** Disparado de dentro do `appointment.completed` ou numa venda avulsa.
- **Payload mínimo:** `{ tenant_id, item_id, quantity, professional_id }`
- **Producer:** Financeiro/Caixa
- **Consumers:** Estoque, Gamificação
- **Side effects:** Dar baixa em pomadas. Preencher meta de "Vender 20 pomadas no mês".

---

### Grupo: Gamificação e Equipe

#### `goal.completed`
- **Quando ocorre:** O motor de gamificação detecta que a meta mensal do barbeiro bateu 100%.
- **Producer:** Gamificação
- **Consumers:** Financeiro, Notificações
- **Side effects:** Gerar transação financeira de "Bônus por Meta", alertar barbeiro no painel.
- **Idempotency key:** `evt:goal_completed:{goal_id}:{professional_id}`

#### `challenge.completed`
- **Quando ocorre:** Profissional ganha uma medalha avulsa ou desafio diário.

---

### Grupo: Qualidade e Indicação

#### `nps.received`
- **Quando ocorre:** Cliente clica no link e avalia o barbeiro.
- **Producer:** Módulo de NPS
- **Consumers:** CRM, Performance
- **Side effects:** Atualiza média do barbeiro, avisa gestor se nota for < 6.

#### `referral.created`
- **Quando ocorre:** Cliente compartilha seu link de convite.

#### `referral.converted`
- **Quando ocorre:** O amigo indicado paga o seu primeiro corte.
- **Producer:** Financeiro / Referral
- **Consumers:** Retenção (Cashback)
- **Side effects:** Emite R$ 15,00 de cashback bônus para o cliente que indicou.

---

### Grupo: Retenção (Cashback e Pontos)

#### `cashback.earned` / `loyalty.points_earned`
- **Quando ocorre:** Pós-checkout, quando as regras validam a geração de recompensas.
- **Producer:** Retenção
- **Consumers:** Notificações
- **Side effects:** Grava no ledger, atualiza saldo derivado do cliente e envia push: "Você ganhou R$ 5 de volta!".
- **Idempotency key:** `evt:cashback_earn:{appointment_id}` (Garante que um corte não pague o cashback duas vezes se o sistema falhar).

#### `cashback.redeemed` / `loyalty.points_redeemed`
- **Quando ocorre:** Cliente usa o saldo para abater o preço do corte de hoje.
- **Side effects:** Subtrai ledger. Zera o saldo gasto. Impacta o DRE como despesa de marketing/desconto.

#### `cashback.expired`
- **Quando ocorre:** Job de meia-noite (CRON) detecta saldos com mais de X dias inativos.
- **Producer:** Worker / Cron
- **Consumers:** Retenção, Notificações
- **Side effects:** Zera saldo no ledger, envia aviso "Seu saldo expirou".
