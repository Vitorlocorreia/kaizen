# Master Spec: SaaS de Gestão para Barbearias

## 1. Visão geral do produto
Plataforma SaaS multi-tenant para gestão completa de barbearias, integrando agendamento, financeiro, CRM, performance e fidelidade em um único ecossistema. O produto visa substituir múltiplas ferramentas fragmentadas por uma solução unificada, inteligente e voltada para o crescimento do negócio.

## 2. Problema que estamos resolvendo
Barbearias enfrentam grande dificuldade para gerir suas operações de forma unificada. Geralmente, utilizam um sistema isolado para agenda, planilhas para comissões e fluxo de caixa, e não possuem dados concretos sobre a performance dos profissionais ou a retenção de clientes. Isso causa perda de informações, falta de previsibilidade financeira e incapacidade de escalar a operação de forma estruturada.

## 3. Público-alvo
- Gestores e donos de barbearias (de unidades únicas a redes/franquias).
- Barbeiros e profissionais parceiros.
- Recepcionistas e gerentes operacionais.
- Clientes finais da barbearia.

## 4. Modelo SaaS multi-tenant
O sistema foi concebido desde o dia zero para suportar múltiplas barbearias (organizações/tenants) na mesma infraestrutura, sob o modelo SaaS. O isolamento lógico dos dados garante que nenhuma barbearia veja dados de outra. O primeiro cliente parceiro atuará apenas como o Tenant #1. O SaaS possui sua própria identidade, e nenhuma regra ou dado de um cliente específico será "hardcoded" no sistema.

## 5. Tipos de usuário
- **Super Admin (SaaS):** Acesso à gestão da plataforma (criação de tenants, configuração de planos, faturamento do SaaS).
- **Owner / Gestor (Tenant):** Acesso irrestrito dentro da sua organização (DRE, configurações de marca, relatórios globais).
- **Recepcionista (Tenant):** Acesso focado no fluxo operacional diário (caixa, agendas de todos os barbeiros, cadastro de clientes).
- **Barbeiro (Tenant):** Acesso restrito à sua própria agenda, histórico de seus clientes, comissões acumuladas e métricas de performance.
- **Cliente Final:** Acesso ao agendamento online white-label, histórico de cortes e saldos de fidelidade.

## 6. Conceito de organizações e unidades
- **Organização (Tenant):** Entidade principal (A Barbearia). Concentra as configurações de marca, regras de negócio gerais e as assinaturas ativas com o SaaS.
- **Unidade (Filial):** Locais físicos pertencentes à mesma Organização. Compartilham a base de clientes do Tenant, mas possuem agendas, profissionais, estoques e caixas separados.

## 7. MVP
Foco na operação interna básica da barbearia:
- Estrutura multi-tenant funcional com isolamento de dados.
- Cadastro básico de serviços, produtos e barbeiros.
- Agenda do dia gerida pela recepção.
- Check-out simples (pagamento e finalização da comanda).
- Histórico transacional básico de clientes.
- Relatório de comissões.

## 8. V1
Foco na adoção pelo cliente final e autoatendimento operacional:
- Agendamento online pelo cliente (Web Responsiva).
- Gestão de caixa completa (abertura, sangria, fechamento).
- Dashboard financeiro (contas a pagar, receber, receitas e despesas).
- Programa de Fidelidade e Cashback básico integrados ao check-out.
- Painel individual e transparente para o barbeiro.

## 9. Funcionalidades que ficam para fases futuras
- Integrações avançadas via WhatsApp (disparos automatizados de lembretes).
- DRE avançado com projeções de fluxo de caixa e cenários financeiros.
- Gamificação complexa para a equipe.
- IA para análise preditiva (churn e sugestão de precificação).
- Aplicativos móveis nativos (iOS/Android).

## 10. Área do gestor
Visão macro, analítica e de configuração. Acesso ao DRE, parametrização de comissões por profissional, aprovação de despesas, visão global de todas as agendas (de todas as unidades) e relatórios executivos de performance.

## 11. Área da recepção
Visão focada em velocidade, sem fricção. Permite visualizar a agenda de múltiplos profissionais simultaneamente, criar clientes rapidamente, adicionar serviços/produtos no momento do checkout de forma fluida e gerir filas de espera no local.

## 12. Área do barbeiro
Visão focada na sua rotina produtiva. Exibe sua agenda do dia, permite consultar o histórico de preferências de seus próximos clientes (ex: "tamanho da máquina no último corte") e fornece total transparência sobre suas comissões acumuladas no mês.

## 13. Área do cliente
Interface Web Responsiva "white-label" (exibindo logotipo e cores da barbearia). Permite consultar a disponibilidade de horários, escolher o profissional preferido, ver o saldo do programa de fidelidade/cashback, além de agendar, cancelar e reagendar horários conforme as regras definidas pelo gestor.

## 14. Agenda
Coração operacional do sistema. Precisa ser veloz, responsiva e lidar com múltiplos status (Agendado, Confirmado, Em Atendimento, Finalizado, Cancelado, No-show). Deve suportar bloqueios de horário (pausas e almoço), serviços com durações distintas e visualização lado a lado dos profissionais.

## 15. CRM
Visão unificada e inteligente do cliente: frequência média de visitas, ticket médio, último serviço, profissional favorito e anotações. Segmentação ativa para identificar clientes fiéis e os que estão em risco de abandono (churn).

## 16. Gestão estratégica
Dashboards que cruzam dados operacionais com financeiros. Permitirá ao gestor analisar a taxa de ocupação das cadeiras ao longo da semana, quais serviços são os mais rentáveis e quais profissionais retêm mais clientes novos.

## 17. Financeiro
Controle vital para o negócio. Abrange fluxo de caixa diário, Contas a Pagar (despesas fixas e variáveis da barbearia, contas de luz, fornecedores), Contas a Receber e a separação automática entre o que é faturamento da barbearia e o que é repasse (comissão) aos barbeiros.

## 18. DRE
Demonstração do Resultado do Exercício. Um relatório contábil gerado automaticamente cruzando receitas realizadas, comissões pagas e despesas fixas, revelando se a barbearia teve lucro ou prejuízo real em um determinado período.

## 19. Precificação
Motor flexível de preços. Permite configurar valores padrão de serviços e também suportar regras de preços dinâmicos (ex: variação de preço por nível de senioridade do barbeiro), promoções e pacotes promocionais.

## 20. Performance
Módulo de acompanhamento de resultados operacionais. Mede métricas como o tempo médio de execução de serviços por profissional, taxa de conversão (novos agendamentos vs clientes recorrentes) e vendas de produtos extras (cross-sell na recepção).

## 21. Gamificação
Sistema de metas e recompensas focado nos colaboradores (barbeiros e recepção). Exemplo: atingir a meta de venda de pomadas destrava um bônus percentual na comissão da semana, mantendo a equipe engajada.

## 22. Fidelidade
Programa de pontos gerido pelo sistema. A cada checkout, o sistema contabiliza regras (ex: 10 cortes = 1 grátis) ou avança o cliente em níveis de fidelidade automaticamente, reduzindo o uso de cartões de papel e fraudes.

## 23. Cashback
Sistema financeiro virtual de recompensas. O cliente ganha um percentual do valor gasto (configurado pelo gestor) como crédito para ser utilizado como desconto na sua próxima visita, estimulando a recorrência a curto prazo.

## 24. NPS
Net Promoter Score. Disparo automatizado para o cliente avaliar o atendimento recebido (nota de 0 a 10 e comentários). A nota é atrelada diretamente ao cliente, à unidade e ao profissional que realizou o serviço.

## 25. Indicações
Módulo de incentivo à aquisição (Referral). Clientes atuais podem gerar links ou códigos únicos para convidar amigos. Se o amigo realizar e pagar um corte, o cliente indicador ganha uma recompensa predefinida (ex: bônus em cashback).

## 26. Personalização por barbearia
As interfaces voltadas para o cliente final devem ser "White-Label". O sistema vai renderizar as cores da barbearia, sua logomarca, seu nome e parametrizar regras exclusivas daquele tenant (como tempo limite de tolerância para atrasos).

## 27. Múltiplas unidades
Suporte nativo a filiais. Um gestor pode alternar entre unidades da sua rede para gerenciar operações distintas, mas o cliente da barbearia terá um perfil único no tenant, podendo usar seu saldo de fidelidade na "Unidade Centro" ou "Unidade Shopping".

## 28. Regras importantes do produto
- **Isolamento Total de Dados:** Uma organização não tem, em hipótese alguma, acesso a dados de outra (Tenant A não vê as agendas, clientes ou métricas do Tenant B).
- **Sem Hardcoding:** O sistema não possui regras específicas inseridas no código para o "primeiro cliente". O produto é um SaaS agnóstico desde o primeiro commit.
- **Identidade do SaaS:** A plataforma de gestão terá a sua própria marca, enquanto a área do cliente final carrega a marca do tenant configurável.
- **Single Source of Truth:** Todos os módulos usam a mesma base de dados. Um dado atualizado na agenda se reflete instantaneamente no caixa.
- **Automação Atômica:** Um atendimento concluído processa automaticamente todos os efeitos colaterais: baixa no estoque (se vendeu produto), gera lançamento financeiro, debita cashback usado, adiciona novo cashback, pontua no NPS e calcula comissão.
- **Sem Interfaces "Fake":** O sistema não deve ter componentes visuais ou mockados em produção que não correspondam a uma funcionalidade real por trás.
- **Desenvolvido para Escala e Uso Real:** O MVP e a V1 não são protótipos de baixa fidelidade; são produtos operacionais que devem sustentar a rotina pesada de uma barbearia com usuários reais (evitando, porém, overengineering desnecessário).

## 29. Integrações futuras
- Pagamentos integrados (Stripe, Mercado Pago) para viabilizar split automático de pagamentos, assinaturas e cobrança antecipada (para mitigar no-shows).
- Integração oficial com WhatsApp Business API (para lembretes transacionais e campanhas de marketing).
- Emissão automatizada de Notas Fiscais (NFS-e).
- Exportação de dados para sistemas ERPs contábeis padrão.

## 30. IA futura
- Motor de predição de risco de churn baseado no distanciamento dos padrões de retorno do cliente.
- Otimização inteligente de agenda (sugerindo horários para evitar "buracos" invendáveis na agenda dos barbeiros).
- Assistente virtual para os gestores com insights de negócio ("Seu ticket médio nas quintas-feiras caiu 10%, deseja lançar uma promoção de barba?").

## 31. Requisitos para produção
- Performance excepcional e carregamento ultrarrápido da agenda em dispositivos móveis (usados na recepção e pelos barbeiros).
- Segurança de dados rigorosa e arquitetura de backup robusta (barbearias não podem perder o histórico de pagamentos).
- Logs de auditoria para ações críticas (como estorno de recebimentos, exclusão de agendamentos e alterações manuais em comissões).

## 32. Critérios de conclusão do MVP
- Infraestrutura e arquitetura multi-tenant validadas e operacionais.
- Cadastro e parametrização bem-sucedida do "Tenant #1" sem a necessidade de intervenção no código-fonte.
- Recepção consegue efetuar todo o ciclo: agendar cliente, realizar check-out, registrar meio de pagamento e o sistema calcula corretamente a comissão do barbeiro.

## 33. Critérios de conclusão da V1
- Todos os critérios do MVP satisfeitos e estáveis.
- Área do cliente web responsiva concluída, com as cores e logo do tenant injetados dinamicamente, permitindo auto-agendamento.
- Módulos de Fidelidade e Cashback em funcionamento, deduzindo/acumulando valores a cada atendimento finalizado.
- O Gestor consegue ter uma visão clara de Entradas, Saídas e Comissões a pagar.
- O sistema é utilizado integralmente e sem falhas críticas pela barbearia parceira por 30 dias contínuos em um ambiente real.

## 34. Funcionalidades explicitamente fora do escopo atual
- Aplicativo mobile nativo (iOS/Android) nas App Stores (o foco inicial é uma Web App / PWA excelente).
- Chat interno em tempo real entre barbeiros e clientes no aplicativo.
- Controle complexo de RH, como gestão de férias, FGTS, vale-transporte e ponto eletrônico.
- Funcionalidades relacionadas a roteirização e logística de atendimento a domicílio.
