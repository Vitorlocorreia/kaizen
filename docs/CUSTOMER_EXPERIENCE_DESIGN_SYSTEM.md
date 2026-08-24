# Customer Experience Design System — Kaizen Barbershop

> **Autoridade Visual Máxima:** `docs/customer_experience_reference.jpg`  
> **Identidade Oficial da Marca:** `public/kaizen-logo.png`  
> **Propósito:** Definir e governar todos os padrões de layout, tipografia, superfícies, cores, cartões e componentes proprietários da experiência pública e da Área do Cliente Kaizen.

---

## 1. O DNA Visual da Experiência

A Customer Experience do Kaizen é uma **experiência digital editorial e proprietária de lifestyle para barbearias de alto padrão**, rompendo integralmente com a estética genérica de SaaS e formulários administrativos.

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                           ESTRUTURA DE DESIGN                               │
├─────────────────────────────────────────────────────────────────────────────┤
│ • Desktop (≥ 1024px):                                                       │
│   - Sidebar Fixa à Esquerda (#141312) com a Logo Oficial Kaizen             │
│   - Canvas Central Flutuante em Linho/Creme (#F7F4EE) com cantos de 28px    │
│   - Topbar de Descoberta com Seletor de Cidade em Pill e Barra de Busca     │
│                                                                             │
│ • Mobile (375px):                                                           │
│   - Topbar compacta com Logo Kaizen e Notificações                          │
│   - Fluxo vertical fluido em camadas com espaçamento generoso               │
│   - Bottom Navigation fixa com 5 abas ativas táteis (Touch Targets ≥ 44px)   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Paleta de Cores & Tokens de Superfície

| Token | Valor Hex / CSS | Aplicação |
| :--- | :--- | :--- |
| `--cx-canvas` | `#F7F4EE` | Fundo acolhedor do Canvas Central em linho/creme suave |
| `--cx-sidebar` | `#141312` | Fundo da Sidebar institucional grafite luxo |
| `--cx-sidebar-active` | `linear-gradient(135deg, #8B4513, #70380E)` | Item de menu ativo na Sidebar com textura de couro |
| `--cx-card-light` | `#FFFFFF` | Superfície dos cards de Unidades e Profissionais |
| `--cx-card-dark` | `#181614` | Card noturno do Clube Kaizen e Sequência de Visitas |
| `--cx-card-ticket` | `linear-gradient(135deg, #9C4E1B, #73340D)` | Card de cupom 15% OFF recortado em couro legítimo |
| `--cx-leather` | `#8B4513` | Cor primária dos botões de ação e conversão |
| `--cx-leather-hover` | `#70380E` | Hover dos botões de ação |
| `--cx-gold` | `#D4AF37` | Realces dourados, estrelas de rating, selos e badges |
| `--cx-border-subtle` | `#EBE6DC` | Bordas suaves dos cards claros e separadores |
| `--cx-border-sidebar` | `#262320` | Divisores e bordas dos cards da sidebar |

---

## 3. Tipografia & Hierarquia Editorial

- **Headings & Títulos de Impacto**: Fontes Serifadas ou Sans condensadas de alto contraste editorial.
  - Título Principal do Hero: `font-serif font-black text-2xl sm:text-4xl text-[#181614]` com ênfase em couro texturizado para *"experiência Kaizen"*.
- **Subtítulos & Microcopy**: `text-xs sm:text-sm text-[#736B5E] font-medium leading-relaxed`.
- **Badges & Tags**: `text-[10px] sm:text-[11px] font-bold uppercase tracking-wider`.

---

## 4. Componentes Proprietários

1. **`PublicSidebar` (Desktop)**:
   - Topo: Emblema oficial Kaizen Barbershop.
   - Navegação: Links para *Início*, *Buscar*, *Agendamentos*, *Favoritos*, *Clube Kaizen*, *Ajuda*.
   - Rodapé: Card do cliente com avatar, badge *"Membro Bronze"*, pontuação acumulada e mini barra de progresso.
2. **`PublicHero`**:
   - Título editorial amplo com detalhes gráficos dourados.
   - Ilustração de barbeiro estilizado com avental de couro e tesouras.
3. **`QuickCategoryPills`**:
   - 5 pills táteis: `Corte` (ícone tesoura), `Barba` (ícone barba), `Combo` (ícone corte+barba), `Degradê` (ícone máquina), `Infantil` (ícone infantil).
4. **`HighlightTrio` (Destaques da Home)**:
   - **Card Clube Kaizen**: Fundo escuro luxo com ícone de presente luminoso e barra de progresso.
   - **Card Ticket 15% OFF**: Fundo em couro com recortes laterais de ticket físico e botão de uso.
   - **Card Sequência Kaizen**: Noturno com ícone de fogo e 5 marcadores circulares de consistência.
5. **`BranchCard` (Unidades)**:
   - Imagem de alta qualidade com iluminação âmbar, badge *"Mais próxima"*, botão de favoritar, rating ★ dourado, distância e botão em couro *"Ver horários"*.
6. **`ProfessionalCard` (Barbeiros)**:
   - Foto do barbeiro, badge dourada *"Top Pro"*, rating ★ e número de cortes realizados.
7. **`CustomerBottomNav` (Mobile)**:
   - Barra inferior fixa com 5 abas integradas: *Início*, *Buscar*, *Reservas*, *Favoritos*, *Perfil*.
