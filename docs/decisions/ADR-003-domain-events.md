# ADR-003: Domain Events no Monólito Modular

**Status:** Accepted
**Date:** 2026-08-14

## Context
O processo de finalizar um atendimento (`appointment.completed`) é o evento central de captura de valor da barbearia. Ao clicar em "Finalizar", o sistema precisa:
1. Fechar a comanda (Agenda).
2. Gerar receita no caixa (Financeiro).
3. Calcular a fatia do barbeiro (Comissões).
4. Avançar a barra de vendas do barbeiro (Gamificação e Performance).
5. Pontuar a cartela de cortes do cliente (Loyalty).
6. Depositar 5% do valor na carteira virtual (Cashback).
7. Disparar uma mensagem de pesquisa de qualidade (NPS).

Se a função principal que finaliza a comanda precisasse importar os módulos de todos esses 7 domínios e executá-los em sequência, teríamos criado uma "Função Deus" (*God Function*). Essa função seria frágil (se o envio do NPS falhar, o caixa do salão não pode ser desfeito), massiva, e impossível de testar de forma isolada.

Por outro lado, o negócio ainda está na fase MVP/V1. Adicionar imediatamente um Kafka, RabbitMQ ou AWS SQS externos para distribuir essas 7 tarefas em microsserviços distribuídos causaria uma explosão de custos de infraestrutura e complexidade de DevOps, ferindo nosso princípio de pragmatismo.

## Decision
Adotaremos o padrão de **Eventos de Domínio Internos (In-Process Domain Events)** dentro de nossa arquitetura de **Monólito Modular**. 

- A função responsável apenas registrará a conclusão na tabela da Agenda e publicará o evento interno `appointment.completed` em um *Event Bus* simplificado.
- Módulos independentes (ex: `FinanceModule`, `LoyaltyModule`) atuarão como *Consumers/Subscribers* desse evento. Eles escutam a assinatura e executam suas lógicas em seus próprios escopos.
- O desacoplamento acontece no código, não na infraestrutura física.

## Alternatives Considered

1. **A Abordagem Monolítica Procedural Tradicional ("God Function")**
   - *Como funciona:* `finalizarAtendimento()` possui 400 linhas chamando `addCashback()`, `sendNPS()`, etc.
   - *Por que rejeitamos:* Torna o código insustentável rapidamente. A quebra de um módulo satélite (ex: NPS fora do ar) faria transações financeiras críticas (checkout) falharem e darem timeout na recepção.
2. **Event-Driven Microservices (Event Brokers Complexos)**
   - *Como funciona:* Dividir o sistema em dezenas de microsserviços Node.js/Go conectados por um barramento pub/sub maduro (Kafka/RabbitMQ/Google PubSub).
   - *Por que rejeitamos:* Overengineering extremo para o Estágio 0. Para o MVP e V1, onde o tráfego e o volume de concorrência são plenamente suportados pela Vercel e PostgreSQL, essa infraestrutura demandaria meses de DevOps em vez de focar no Produto.

## Evolução Arquitetural

**Para o MVP (Fase 1): Internal Event Dispatcher**
Utilizaremos um emissor de eventos nativo no Next.js/Node (como um `EventEmitter` adaptado ou biblioteca leve como `mitt`). Os módulos se inscrevem (subscribe) durante a inicialização do app.
- *Processamento Síncrono:* Os eventos cruciais de segurança (Cashout e Comissão) atuarão na mesma transação de banco de dados para garantir integridade atômica imediata.
- *Processamento Assíncrono:* Os secundários (NPS, E-mails) atuarão de forma não-bloqueante via callbacks de background simples da Vercel (`waitUntil`).

**Para o Futuro (Escala): Durable Queue / Event Infrastructure**
Caso o produto alcance milhares de tenants, ou se módulos não-críticos precisarem garantir entrega à prova de falhas (Retries, Backoffs e Dead-Letter Queues).
- *Evolução natural:* Substituiremos o *Event Dispatcher Interno* por gatilhos de banco de dados robustos (Supabase Edge Functions invocadas via PostgreSQL triggers) ou filas Serverless especializadas (ex: Inngest ou Trigger.dev).
- O código dos Subscribers/Consumers permanecerá o mesmo; apenas a camada de transporte mudará.

## Consequences

**Prós:**
- O código se mantém limpo, altamente testável e segue o *Single Responsibility Principle* (SRP). A equipe pode trabalhar no módulo de Gamificação sem correr o risco de quebrar o Caixa da barbearia.
- A transição do MVP para uma estrutura baseada em filas e workers em nuvem será suave, visto que as fronteiras dos eventos (`payload`, `idempotency_key`) já estão desenhadas logicamente.

**Contras (Riscos do In-Process):**
- O *Event Dispatcher* em memória no ambiente Serverless da Vercel tem ciclo de vida curtíssimo. Se a função serverless morrer repentinamente (timeout de 10s), um Consumer assíncrono atrasado (ex: disparar um e-mail longo) pode não ser finalizado. (Riscos secundários aceitáveis no MVP em troca da velocidade).
