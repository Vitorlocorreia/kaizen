# UI Foundation Changelog — Sprint 10.1 & 10.1.1

Registro de modificações, calibrações e validações da fundação de Design do Kaizen.

---

## Sprint 10.1.1 — Visual Calibration

### 1. Diagnóstico e Correção da Tipografia
* **Causa Raiz Identificada**: O `src/app/layout.tsx` importava fontes Geist definindo `--font-geist-sans`, enquanto o `globals.css` definia `--font-sans: var(--font-sans)`. Pela ausência de definição da variável `--font-sans`, os navegadores caíam no fallback padrão de sistema (serif).
* **Solução Implementada**: 
  - Configurado `next/font/google` com **`Inter`** em `src/app/layout.tsx` definindo explicitamente `variable: '--font-sans'`.
  - Aplicado `className={`${inter.variable} font-sans`}` no `<html>` e `<body>`.
  - Configurada regra global no `globals.css` vinculando `font-family: var(--font-sans), Inter, system-ui, sans-serif` a todos os elementos.

### 2. Eliminação de Hyperlink Blue / Browser Defaults
* Reset global de links em `globals.css` (`a { color: inherit; text-decoration: inherit; } a:hover { color: var(--primary-hover); }`).
* Introduzidos tokens semânticos interativos: `--interactive: #8A5A3B`, `--interactive-hover: #75482E`, `--interactive-active: #5C3826`.
* Variante `link` do botão refatorada para utilizar tokens de couro interativo.

### 3. Refinamento do Estado Ativo da Sidebar
* Substituído o bloco de fundo marrom por fundo escuro de elevação sutil (`bg-white/[0.04]`), mantendo o **grafite profundo como superfície dominante**.
* Indicador lateral fino em couro (`border-l-2 border-[var(--accent-brand)]`).
* Ícone ativo destacado em couro e texto em alto contraste (`text-white font-semibold`).

---

## Validações
* [x] **Next.js Build**: `npm run build` compilou com Turbopack em 11.6s (código 0).
* [x] **Zero alterações de regras de negócio**: Banco, RLS, Server Actions e schemas intactos.
* [x] **Screenshots Recapturadas**:
  - `dev-design-system-desktop.png`
  - `dev-design-system-mobile.png`
  - `dashboard-dark-sidebar-desktop.png`
  - `dashboard-mobile-header.png`
  - `dashboard-mobile-drawer-open.png`
