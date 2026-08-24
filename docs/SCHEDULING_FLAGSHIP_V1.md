# Kaizen Scheduling & Operational Agenda Flagship V1 — Architecture & Specification

> **Módulo:** Mesa Operacional, Grade por Profissionais, Linha do Tempo & Gestão de Atendimentos  
> **Rota:** `/agenda`  
> **Versão:** 1.0 Flagship  
> **Status:** AUDITADO, HOMOLOGADO & CERTIFICADO ✅  

---

## 1. Princípios Operacionais & Segurança

1. **Mesa Operacional Diária**:
   - Controle total da barbearia em 1 tela: ocupação dos profissionais, atendimentos em andamento e faturamento previsto.
2. **Máquina de Estados de Agendamento**:
   - `scheduled` (Agendado) $\rightarrow$ `confirmed` (Presença confirmada) $\rightarrow$ `arrived` (Chegou na loja) $\rightarrow$ `in_service` (Na cadeira) $\rightarrow$ `completed` (Concluído/Pago).
3. **Design Editorial (Kaizen Foundation V1)**:
   - Fundo linho texturizado, superfícies elevadas, tipografia editorial, avatares em couro (`--primary-soft`) e status badges semânticos.

---

## 2. Componentes da Agenda Flagship

- [`AgendaPageHeader.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/calendar/AgendaPageHeader.tsx): Cabeçalho com botão "Novo Agendamento" para encaixes rápidos.
- [`AgendaMetrics.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/calendar/AgendaMetrics.tsx): Faixa de 4 KPIs integrados (`Agendamentos do Dia`, `Confirmados`, `Em Cadeira`, `Receita Prevista`).
- [`AgendaToolbar.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/calendar/AgendaToolbar.tsx): Barra de ferramentas com navegação de data, seleção de barbeiro, filial e filtros de status.
- [`DesktopScheduleGrid.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/calendar/DesktopScheduleGrid.tsx): Grade diária com colunas por profissional e drag & drop assistido.
- [`ProfessionalHeader.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/calendar/ProfessionalHeader.tsx): Cabeçalho da coluna com taxa de ocupação diária do profissional.
- [`AppointmentCard.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/calendar/AppointmentCard.tsx): Card de agendamento posicionado temporalmente com status semântico.
- [`CurrentTimeIndicator.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/calendar/CurrentTimeIndicator.tsx): Linha laser e relógio digital ao vivo marcando o minuto atual.
- [`MobileTimelineView.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/calendar/MobileTimelineView.tsx): Linha do tempo vertical mobile com alternador de barbeiro.
- [`AppointmentDetailsDrawer.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/calendar/AppointmentDetailsDrawer.tsx): Gaveta lateral/Bottom sheet com transição de status em 1 clique.
