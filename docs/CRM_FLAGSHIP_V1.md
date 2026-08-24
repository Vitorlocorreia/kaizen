# Kaizen CRM Flagship V1 — Architecture & Feature Specification

> **Módulo:** CRM & Relacionamento com Clientes  
> **Rotas:** `/customers`, `/customers/[customerId]`  
> **Versão:** 1.0 Flagship  
> **Status:** AUDITADO, HOMOLOGADO & CERTIFICADO ✅  

---

## 1. Princípios Arquiteturais & Single Customer Entity

1. **Entidade Central Única (`customers`)**:
   - Uma única entidade `customers` representa a identidade do cliente em todas as camadas do ecossistema Kaizen (Gestão Interna, Recepção, Booking Público e Futuro Portal/App do Cliente).
   - Deduplicação determinística por `normalized_phone` (`DDD + 9 dígitos`).
2. **Design Editorial (Kaizen Foundation V1)**:
   - Fundo linho texturizado, superfícies elevadas, tipografia limpa, tons de couro (`--primary`), acentos de estado (`--success`, `--warning`, `--danger`) usados com propósito funcional e sem poluição de SaaS genérico.

---

## 2. Estrutura de Componentes

### A. CRM Overview (`/customers`)
- [`CustomersPageHeader.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/customers/CustomersPageHeader.tsx): Header editorial com título, subtítulo, botão e modal de criação de clientes com deduplicação por telefone.
- [`CustomerBaseIntelligence.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/customers/CustomerBaseIntelligence.tsx): Faixa de 5 métricas agregadas da base (Total de Clientes, Ativos 30d, Em Risco 31-60d, VIPs 10+, Ticket Médio Global).
- [`CustomerSearchInput.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/customers/CustomerSearchInput.tsx): Busca rápida com debounce de 350ms e botão de limpeza instantânea.
- [`CustomerSegmentTabs.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/customers/CustomerSegmentTabs.tsx): Pílulas de filtro comportamental com contadores dinâmicos ao vivo (`Todos`, `Ativos`, `Em Risco`, `VIP`, `Novos`, `Inativos`).
- [`CustomerList.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/customers/CustomerList.tsx): Listagem híbrida de alta fidelidade (tabela editorial com hover suave no desktop e cartões verticais touch-safe no mobile).

### B. Customer Profile 360° (`/customers/[customerId]`)
- [`CustomerProfileHeader.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/customers/CustomerProfileHeader.tsx): Avatar grande, nome, telefone formatado com link direto para WhatsApp, data de cadastro, badge VIP e botão de reativação.
- [`CustomerRelationshipSnapshot.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/customers/CustomerRelationshipSnapshot.tsx): Faixa de relacionamento 360° (LTV, Visitas, Ticket Médio Individual, Frequência Média em dias e Preferências de Serviço/Profissional).
- [`CustomerPhotoGallery.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/customers/CustomerPhotoGallery.tsx): Galeria de fotos de cortes anteriores, barbas e fichas técnicas com upload direto e lightbox em tela cheia.
- [`CustomerHistoryTimeline.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/customers/CustomerHistoryTimeline.tsx): Histórico cronológico de agendamentos com data, horário, serviço, barbeiro e status.
- [`CustomerNotesSection.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/customers/CustomerNotesSection.tsx): Painel de anotações da equipe com destaque para notas de sistema e anotações manuais.
- [`ReactivationButton.tsx`](file:///c:/Users/Adels/OneDrive/Documentos/kaizen/src/components/customers/ReactivationButton.tsx): Motor de reativação via WhatsApp com diálogo de pré-visualização, link público de booking e cooldown de 7 dias.

---

## 3. Camada de Dados & Tabelas Envolvidas

- `customers`: Identidade do cliente, métricas agregadas (`total_visits`, `total_revenue`, `last_visit_date`).
- `customer_notes`: Anotações manuais da equipe e logs de eventos de sistema (reativação).
- `customer_attachments`: Galeria de fotos de cortes, barbas, referências e antes/depois.
- `appointments`: Histórico de agendamentos e transações vinculadas.
