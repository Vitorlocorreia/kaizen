# ADR-002: Financial Ledger & Commission Snapshots

**Status:** Accepted
**Date:** 2026-08-14

## Context
O coração do nosso SaaS é garantir que o dono da barbearia confie cegamente nos números que vê no DRE (Demonstrativo do Resultado do Exercício) e que o barbeiro confie no saldo de comissões que tem a receber.
Tabelas de configuração mudam: o preço de um "Corte Degradê" pode subir de R$ 50 para R$ 60 e a taxa de comissão do barbeiro Sênior pode pular de 40% para 50%. Se o sistema calcular o faturamento do mês passado multiplicando a quantidade de cortes pela tabela de preços de *hoje*, os dados contábeis retroativos estarão corrompidos.

## Decision
Adotaremos uma abordagem inspirada em **Ledger Transacional Simplificado** combinada com **Snapshots Históricos** para todas as métricas financeiras.
- **Snapshots:** No momento exato do encerramento de uma comanda (`appointment.completed`), o preço cobrado e o valor exato da comissão calculada (em centavos) serão copiados e persistidos (hardcoded) nas tabelas `transactions` e `commissions`. O valor nunca mais dependerá de uma consulta (*join*) na tabela genérica de `services`.
- **Append-Only simplificado:** Não construiremos um sistema bancário de partidas dobradas (Débito e Crédito puristas) por ser excessivamente complexo para o escopo de uma barbearia. Usaremos transações do tipo `income`, `expense` e `refund`.
- **Imutabilidade e Estornos:** Para corrigir um erro humano (ex: cobrou o cliente errado), a transação original **não é deletada** do banco. O sistema gera uma nova transação de `refund` (estorno/cancelamento) que anula o valor contábil, e a comissão original ganha o status de `cancelled`.
- **Idempotência:** A geração do dinheiro no caixa e na comissão será protegida por chaves de idempotência ligadas ao `appointment_id`, garantindo que falhas de rede ao apertar o botão "Finalizar Atendimento" não engatem duas receitas iguais.

## Alternatives Considered

1. **Cálculo Dinâmico em Tempo de Execução (On-the-fly)**
   - *Como funciona:* O painel financeiro faria um `SELECT count(id) FROM appointments WHERE status = 'completed'` e multiplicaria pelo `base_price` da tabela de `services`.
   - *Por que rejeitamos:* É o erro mais amador de sistemas iniciantes. Ao alterar o `base_price` do serviço hoje, todo o histórico financeiro dos últimos 5 anos da barbearia mudaria retroativamente, destruindo o DRE.
2. **Double-Entry Accounting Completa (Débito/Crédito)**
   - *Como funciona:* Qualquer recebimento debita uma conta "Caixa" e credita uma conta "Receita de Serviços".
   - *Por que rejeitamos:* Complexidade excessiva para o MVP/V1. Barbearias operam em um modelo de fluxo de caixa direto. Apenas registrar entradas, saídas e estornos (Ledger de perna única com `amount_cents` negativo/positivo) satisfaz perfeitamente as necessidades do nicho.

## Consequences

**Impactos Positivos:**
- O DRE da barbearia será um espelho perfeito da realidade, infalível no longo prazo.
- Barbeiros não perderão confiança no sistema, pois sua lista de comissões passadas permanecerá inalterada independentemente das regras futuras.
- **Evita Alterações Silenciosas:** Uma modificação contábil exigirá novos registros ou deixará rastro, sendo impossível ocultar perdas de caixa.

**Impactos Negativos:**
- Maior consumo de disco: Se um check-out foi errado, teremos três registros (A venda original incorreta, o estorno, e a venda nova correta) em vez de apenas uma linha editada. 
- Formulários de edição (ex: "Editar valor pago") no frontend não farão apenas um UPDATE; eles terão que rotear lógicas complexas no backend para tratar o estorno sob os panos.

## Security & Auditability Implications
- Operações financeiras de estorno ou alteração forçada exigirão permissões altíssimas (`finance.edit`).
- Qualquer alteração manual do gestor em uma transação passada gravará obrigatoriamente um registro na tabela `audit_logs`, registrando quem (o gestor), quando e por que (justificativa em texto) o caixa ou a comissão do barbeiro foi alterada artificialmente.
- O uso de *Integers* para armazenar centavos (ex: 50 reais = `5000`) imuniza o sistema contra falhas de segurança e bugs aritméticos associados à flutuação decimal (`float`).
