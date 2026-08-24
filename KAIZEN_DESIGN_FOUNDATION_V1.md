# Kaizen Design Foundation V1

Documento oficial de especificação do Design System do Kaizen — Sprint 10.1.

---

## 1. Princípios de Produto & Identidade

* **Premium Contemporâneo**: Sofisticação equilibrada, sem ostentação ou excesso de efeitos.
* **Operação Ágil**: Densidade e clareza para o gestor e profissional no dia a dia.
* **Confiabilidade**: Feedback imediato, estados contextuais inequívocos e contraste WCAG 2.1 AA.
* **Anti-Clichê**: Sem estética clichê de barbearia (preto + dourado reflexivo) ou dashboards roxos genéricos. Identidade própria baseada em couro nobre, linho natural e grafite profundo.

---

## 2. Paleta de Cores & Tokens Centrais (`globals.css`)

Todos os tokens são declarados como CSS Custom Properties e mapeados para Tailwind CSS v4 via `@theme inline`.

### 2.1 Neutros (Linho & Superfícies)
* `--background: #F7F4EF` — Fundo principal da aplicação (linho claro, acolhedor e natural)
* `--surface: #FFFDFC` — Superfície de cards e containers padrão
* `--surface-subtle: #F1EBE4` — Fundo de elementos secundários, cabeçalhos de tabela, skeletons
* `--surface-elevated: #FFFFFF` — Elementos flutuantes, popovers e modais
* `--foreground: #211E1B` — Tipografia primária (grafite escuro aquecido)
* `--foreground-muted: #746F69` — Textos auxiliares, labels secundárias
* `--foreground-subtle: #9A928B` — Placeholders, ícones inativos
* `--border: #E2DDD7` — Borda sutil padrão
* `--border-strong: #CEC6BE` — Borda em hover e divisórias de destaque

### 2.2 Marca / Couro Nobre
* `--primary: #8A5A3B` — Couro quente principal (botões primários, links de destaque)
* `--primary-hover: #75482E` — Hover de botões primários
* `--primary-active: #5C3826` — Estado pressionado/ativo
* `--primary-soft: #E9DED2` — Fundo para variantes secundárias
* `--primary-soft-hover: #DFCFBF` — Hover do fundo secundário
* `--accent-brand: #B8794A` — Tom de couro acobreado para destaque, badges de status ativo e marca
* `--accent-soft: #F0DFCF` — Background suave para elementos de destaque

### 2.3 Superfície Escura (Sidebar / Dark Foundation)
* `--dark-surface: #1C1B1A` — Grafite profundo para a sidebar de gestão interna
* `--dark-surface-elevated: #252321` — Dropdowns de contexto e cards dentro da sidebar
* `--dark-border: #36322F` — Bordas de separação no tema escuro
* `--dark-foreground: #FAF7F3` — Tipografia primária sobre superfície escura
* `--dark-muted: #B7AEA6` — Navegação secundária e ícones inativos na sidebar

### 2.4 Estados Semânticos
* **Success**: `--success: #357A55` | `--success-soft: #E7F2EB` (Concluído, Pago, Ativo)
* **Warning**: `--warning: #B7791F` | `--warning-soft: #FBF1DB` (Chegou, Em Atendimento, Pendente)
* **Danger**: `--danger: #C64B45` | `--danger-soft: #F9E5E3` (Cancelado, Não Compareceu, Falha)
* **Info**: `--info: #4C6FA8` | `--info-soft: #E8EEF7` (Agendado, Confirmado, Informativo)

---

## 3. Tipografia

* **Família Global**: `Inter`, sans-serif com suporte a tabular figures (`rlig`, `calt`).
* **Display**: 40–48px / 600 (`text-4xl sm:text-5xl font-semibold tracking-tight`)
* **H1**: 32px / 600 (`text-3xl font-semibold tracking-tight`)
* **H2**: 24px / 600 (`text-2xl font-semibold`)
* **H3**: 20px / 600 (`text-xl font-semibold`)
* **H4**: 16px / 600 (`text-base font-semibold`)
* **Body Large**: 16px / 400 (`text-base`)
* **Body**: 14px / 400 (`text-sm`)
* **Body Small**: 13px / 400 (`text-[13px]`)
* **Label**: 12px / 500 (`text-xs font-medium`)
* **Caption**: 11px / 500 (`text-[11px] font-medium tracking-wider uppercase`)

---

## 4. Spacing & Grid System

* **Grid Base**: 4px / 8px incremental.
* **Componentes pequenos / chips**: 4–12px (`gap-1` a `gap-3`)
* **Campos e botões**: 8–16px (`px-3 py-2` / `h-9` no desktop, touch target no mobile)
* **Paddings de Card**: 16–24px (`p-4` a `p-6`)
* **Espaçamento entre seções**: 24–48px (`space-y-6` a `space-y-12`)
* **Breakpoints**:
  * `mobile`: `< 640px` (Drawer ativo, header móvel)
  * `tablet`: `640px – 1024px`
  * `laptop`: `1024px – 1280px` (Sidebar fixa ativa)
  * `desktop`: `1280px+`

---

## 5. Border Radius & Elevações

### 5.1 Radius Tokens
* `--radius-xs: 6px` — Badges, micro-indicadores
* `--radius-sm: 8px` — Inputs, botões, itens de menu
* `--radius-md: 12px` — Cards de gestão interna, tabelas, modais
* `--radius-lg: 16px` — Cards públicos, discovery
* `--radius-xl: 20px` — Banners e modais especiais
* `--radius-full: 9999px` — Badges arredondadas, avatars

### 5.2 Elevações (Sombras Quentes)
* **Elevation 1**: `0 1px 2px 0 rgba(33, 30, 27, 0.04), 0 0 0 1px rgba(33, 30, 27, 0.06)` — Cards e botões padrão
* **Elevation 2**: `0 4px 12px 0 rgba(33, 30, 27, 0.08), 0 1px 3px 0 rgba(33, 30, 27, 0.06)` — Dropdowns, menus flutuantes
* **Elevation 3**: `0 16px 40px 0 rgba(33, 30, 27, 0.12), 0 4px 12px 0 rgba(33, 30, 27, 0.08)` — Dialogs, sheets, drawers

---

## 6. Componentes de Fundação

1. **Button (`src/components/ui/button.tsx`)**:
   * Suporte nativo a prop `loading` com spinner acessível
   * Variantes: `default` (couro nobre), `secondary`, `outline`, `ghost`, `destructive`, `link`
   * Focus ring sutil de 2px baseado em `--primary/30`
2. **Badge (`src/components/ui/badge.tsx`)**:
   * Variantes semânticas completas: `success`, `warning`, `danger`, `info`, `default`, `secondary`, `outline`
3. **StatusBadge (`src/components/ui/status-badge.tsx`)**:
   * Desacoplado de tabelas específicas via tipo semântico `UIStatus`
   * Mapeamento automático de rótulos em PT-BR e ícones contextuais do Lucide
4. **Input (`src/components/ui/input.tsx`)**:
   * Altura touch-safe no mobile (`max-sm:h-11`, `sm:h-9`)
   * Estados de foco em couro e erro via `--danger` com `aria-invalid`
5. **Card (`src/components/ui/card.tsx`)**:
   * API limpa e previsível com composição direta (`CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`)
6. **MetricCard (`src/components/ui/metric-card.tsx`)**:
   * Primitivo dedicado para métricas em Analytics e Financeiro com cálculo de trend e delta
7. **Skeletons (`skeleton.tsx`, `table-skeleton.tsx`, `card-skeleton.tsx`)**:
   * Estados de carregamento limpos usando o token `--surface-subtle`
8. **EmptyState (`src/components/ui/empty-state.tsx`)**:
   * Container padronizado com ícone, título, descrição e CTA contextual
9. **Sidebar & Mobile Header (`src/components/layout/`)**:
   * Sidebar Desktop com dark foundation (`#1C1B1A`) e estados ativos em couro
   * Mobile Header e Drawer deslizante para resoluções `< 1024px`

---

## 7. Rota de Demonstração (Development Only)

* **URL**: `/dev/design-system`
* **Comportamento**: Bloqueada automaticamente em produção via `process.env.NODE_ENV === 'production'` retornando `notFound()`.
