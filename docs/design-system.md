# Design System: SaaS de Gestão para Barbearias

Este documento define os alicerces visuais, componentes e padrões de experiência do usuário (UX/UI) da plataforma. Como um sistema premium B2B, a interface foca em **alta utilidade, legibilidade extrema e estética refinada**, fugindo de dashboards genéricos e excessos decorativos.

---

## Estratégia de Dispositivos e Responsividade

Para refletir a realidade operacional das barbearias, o design obedece a duas diretrizes fundamentais:

**Mobile-First (Foco em velocidade e toque)**
- **Barbeiro:** Consulta a agenda no celular entre os cortes, checa comissões rapidamente. A UI deve ter *touch targets* grandes, navegação bottom-bar (se PWA) e cards focados em uma única ação.
- **Cliente:** Agenda pelo smartphone. Experiência estilo "App Nativo", fluida, com foco em conversão (poucos cliques para marcar horário).

**Desktop-First (Foco em densidade de dados e teclado)**
- **Recepção:** Opera no computador local. Precisa de visualização lado a lado de 10 barbeiros na agenda, usar atalhos de teclado, e fluxo rápido de check-out com o mouse.
- **Gestor:** Analisa planilhas, gráficos do DRE e relatórios densos no notebook ou monitor grande.

---

## Fundamentos Visuais

### 1. Princípios visuais
- **Utilitarismo Elegante:** A interface é uma ferramenta de trabalho. Cada pixel deve ter um propósito. Inspiração na sobriedade e refinamento tipográfico de ferramentas como Linear e Vercel.
- **Redução de Ruído:** Sem fundos puramente brancos cegantes (`#FFFFFF`), sem bordas neon. Texturas e separações são feitas com escalas de cinza muito sutis e linhas de 1px.
- **Menos Cards, Mais Conteúdo:** Evitaremos aninhar cards dentro de cards. Layouts limpos, agrupados por espaçamento em vez de caixas fechadas.

### 2. Hierarquia
O olho do usuário deve ser guiado pelo peso tipográfico e contraste de cor, não por tamanhos de fonte exagerados. A ação primária da tela (ex: "Novo Agendamento") deve ser inconfundível.

### 3. Tipografia
- Fonte primária: Sem serifa, moderna e geométrica (ex: *Inter*, *Geist* ou *SF Pro*).
- **Tracking/Kerning:** Ajustado milimetricamente. Títulos grandes recebem tracking levemente negativo (mais juntos). Letras miúdas em uppercase (como badges) recebem tracking positivo.
- Uso intenso de `font-medium` e `font-semibold` para cabeçalhos de tabela e labels.

### 4. Espaçamento
Sistema baseado numa escala rígida de 4pt (`4, 8, 12, 16, 24, 32, 48, 64...`). Ritmo vertical consistente é obrigatório.

### 5. Border radius
Sutil. `rounded-md` (6px) para inputs e botões, `rounded-lg` (8px) para modais e cards maiores. Evitaremos o estilo "Pill" (totalmente arredondado) exceto em *Badges* de status.

### 6. Shadows
Minimalistas. Sombras não são usadas para dar profundidade estética, mas sim elevação hierárquica (Z-index).
- Cards comuns: Sem sombra, apenas borda de 1px `gray-200`.
- Modais e Dropdowns: Sombra suave e difusa, com múltiplas camadas (ex: `shadow-lg` do Tailwind refinada) para flutuar acima do conteúdo.

### 7. Backgrounds
Para o tema claro, o fundo base da aplicação será um off-white sutil (ex: `#FAFAFA`), enquanto o fundo dos componentes será branco puro (`#FFFFFF`) para criar contraste natural sem depender de bordas pesadas.

---

## Componentes Essenciais

### 8. Cards
Planos e secos. Borda de 1px (`border-gray-200` no light mode). O conteúdo respira (padding generoso de 24px interno). 

### 9. Inputs
Altura de `40px` no desktop, `48px` no mobile. Borda sutil, fundo transparente ou levemente cinza. Foco (Focus-ring) explícito, utilizando um outline duplo na cor primária para garantir acessibilidade sem "pular" o layout.

### 10. Tables
Densidade de dados acima de tudo.
- **Desktop:** Linhas horizontais de 1px separando itens, cabeçalhos fixos (sticky header), sem fundo zebrado (apenas hover state na linha inteira).
- **Mobile:** Tabelas se transformam em Listas de Cards para não quebrar a tela.

### 11. Forms
Organizados em seções (ex: Dados Pessoais, Endereço). Labels sempre acima do input (facilita a leitura rápida). Descrições de ajuda (`help text`) em cinza sutil abaixo do input.

### 12. Modals
Usados com moderação para ações disruptivas ou fluxos curtos (ex: "Novo Cliente"). Sempre possuem overlay escuro/desfocado (backdrop) atrás. Fecham com clique fora, tecla `ESC`, ou botão X no canto.

### 13. Drawers (Painéis Laterais)
Preferíveis em relação aos Modals para visualização e edição de detalhes complexos (ex: "Detalhes do Agendamento"). Deslizam da direita no desktop ou sobem da parte inferior no mobile (Bottom Sheets).

### 14. Tooltips
Usados apenas em ícones sem label textual ou métricas truncadas. Abrem com delay de 200ms no hover para não poluir a tela.

### 15. Dropdowns
Para ações secundárias (ex: menu de três pontos). Devem reagir imediatamente e prever navegação total por setas do teclado.

### 16. Status e 17. Badges
Estilo pílula suave. Cores padronizadas:
- **Verde/Success:** Concluído, Pago.
- **Amarelo/Warning:** Pendente, Atrasado.
- **Azul/Info:** Agendado, Informacional.
- **Cinza/Neutral:** Rascunho, Inativo, Cancelado.

### 18. Charts (Gráficos)
Minimalistas. Sem grades (grids) pesadas no fundo. Eixos limpos, tooltips no hover com o valor exato. Preferência para gráficos de barras e linhas sutis.

---

## Feedback e Estados

### 19. Empty states
Nunca mostrar apenas "Nada encontrado". Todo Empty State deve ter uma ilustração simples/ícone, uma frase clara e um **Call to Action (CTA)** óbvio (ex: "Nenhum cliente cadastrado. [Botão: Cadastrar Primeiro Cliente]").

### 20. Loading states e 21. Skeletons
- Ações rápidas (< 1s): Spinner discreto dentro do botão.
- Carregamento de página (Dashboard, Tabelas): Uso de **Skeletons** mantendo o layout projetado piscando suavemente. Evita o pulo de layout quando o dado chega.

### 22. Errors
- Formulários: Erros *inline* abaixo do campo afetado. Cor vermelha com ícone de alerta (!).
- Erros globais: Toasts (notificações) no topo/canto da tela.

### 23. Success feedback
Notificações Toast sutis no canto inferior direito, que desaparecem após 3 segundos. Sem pop-ups modais intrusivos atrapalhando o próximo clique da recepção.

---

## Layout e Estrutura

### 24. Sidebar
No desktop (gestor/recepção), menu lateral expansível contendo a navegação principal (Agenda, Clientes, Financeiro, Configurações). Fundo um tom mais escuro que o painel principal.

### 25. Header
A barra superior (Header) serve para pão-de-migalhas (Breadcrumbs), perfil do usuário logado (Tenant switcher), pesquisa global (Command K / Ctrl+K) e notificações.

### 26. Mobile navigation
Uma barra inferior (Bottom Navigation) com no máximo 5 ícones fundamentais (ex: Início, Agenda, Clientes, Conta). As demais opções entram em um menu "Mais".

### 27. Responsive breakpoints
- `< 768px` (Mobile)
- `>= 768px e < 1024px` (Tablet - transição onde painéis começam a virar modais/drawers)
- `>= 1024px` (Desktop - layout lateral ativado)

### 28. Dashboard patterns
No topo: 3 a 4 **Metric Cards** essenciais. Logo abaixo: Gráficos de fácil leitura. Na lateral/abaixo: Listas rápidas acionáveis (ex: "Próximos clientes").

### 29. Data-heavy pages
Tabelas financeiras (DRE) e extratos de comissão precisam suportar scroll infinito virtualizado ou paginação densa. Colunas numéricas alinhadas à direita.

### 30. Accessibility (Acessibilidade)
A cor de contraste deve obedecer WCAG AA (Mínimo de 4.5:1). Tudo precisa ser navegável por teclado (`Tab`, `Enter`, `Space`). Componentes interativos recebem `aria-labels` claros.

---

## Estratégia de Branding por Tenant (White-Label)

Para o **Portal do Cliente** ou tela de Agendamento Online, a barbearia terá identidade visual própria.

**O que o Tenant pode alterar:**
- **Logo:** Upload em formato quadrado e retangular.
- **Primary Color:** Usada para os botões primários e detalhes de marca (ex: cor principal da barbearia).
- **Secondary Color:** Usada para apoios visuais sutis.
- **Accent Color:** Usada para destaques ou badges.

**Regras de Proteção (Fallback) para Garantir Legibilidade:**
- O Tenant **NÃO** altera as fontes do sistema.
- O Tenant **NÃO** altera cores de erro (vermelho) e sucesso (verde) para não quebrar padrões cognitivos universais.
- O backend injetará essas cores como variáveis CSS nativas (`--color-primary`, etc).
- **Segurança de Contraste Automática:** O sistema validará via função matemática a luminância da `primary-color` escolhida. Se o dono da barbearia escolher "Amarelo Claro" (`#FFFF00`) como cor primária, o texto do botão sobre esse amarelo será forçado para **Preto** para dar leitura. Se escolher "Preto Fundo" (`#000000`), o texto do botão será **Branco**. O dono do salão não consegue quebrar a usabilidade gerando um botão impossível de ler.

---

## Componentes Reutilizáveis Importantes (Arquitetura UI)

Para mantermos o código React padronizado (com shadcn/ui customizado), criaremos estes blocos centrais:

- **`PageHeader`**: Cabeçalho padrão das páginas com Título, Breadcrumb e slot para botões de ação primários (ex: "Exportar", "Adicionar").
- **`MetricCard`**: Card pequeno usado em dashboards contendo Título, Valor, Ícone e variação percentual (`StatTrend`).
- **`DataTable`**: Um wrapper altamente abstraído em volta das tabelas HTML (ou TanStack Table) suportando paginação, sorting por coluna e loading states.
- **`FilterBar`**: Barra de buscas superior contendo input de texto, seletores rápidos e botões de filtro.
- **`EmptyState`**: Layout padrão com ícone/ilustração, texto descritivo e botão de ação para telas sem dados.
- **`FormSection`**: Divisor de áreas dentro de formulários complexos (Ex: separar Cadastro Pessoal de Endereço).
- **`ConfirmationDialog`**: Modal genérico de segurança (Ex: "Tem certeza que deseja deletar este agendamento?"). Requer duplo clique ou redigitação em ações críticas.
- **`MoneyInput`**: Input específico que formata centavos automaticamente enquanto o usuário digita no padrão da moeda local (`currency`).
- **`DateRangePicker`**: Seleção de datas e períodos complexos (Últimos 7 dias, Mês Atual) vital para relatórios.
- **`BranchSelector`**: Um dropdown onipresente no painel superior (para Gestores) permitindo alternar de qual filial eles estão analisando os dados sem precisar recarregar o app.
- **`EmployeeSelector` / `CustomerSearch`**: ComboBoxes com autocomplete server-side veloz, usados na agenda e check-out para buscar clientes/profissionais pelo telefone ou nome parcial sem travar a renderização.
