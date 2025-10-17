# FinanceIA - SaaS de Análise Financeira com IA

## Overview
FinanceIA is a multi-tenant SaaS platform providing AI-powered financial analysis for Brazilian businesses. Its core purpose is to offer comprehensive financial reporting and analysis, enabling businesses to gain deep insights into their financial health. Key capabilities include an 8-tab direct-entry interface for financial data, multi-branch operations, hierarchical field calculations, a flexible Template System, and generation of essential financial reports (DRE, Balance Sheet, Cash Flow, Cost Centers, KPIs). The platform operates on a freemium model, offering basic data collection freely while advanced analytical features are paid. The ambition is to provide a robust, intuitive, and AI-enhanced tool for financial management, tapping into the significant market potential for business intelligence in Brazil.

## User Preferences
**Communication**: Portuguese, simple everyday language, non-technical.

### Working Preferences (CRITICAL)
- **Extreme Attention**: Bug prevention, mandatory testing (`run_test` when applicable), proactive diagnosis, complete fixes, clear communication
- **Proactivity Rule**: ALWAYS consult user FIRST before proposing business rules/features NOT explicitly requested
- **Cost Optimization**: Template-first approach (Replit integrations, GitHub templates, npm packages, established frameworks)
- **Hybrid Development**: New/uncertain features → mock frontend first → user approval → backend. Well-defined features → full-stack together
- **Testing Protocol**: All tests in NEW TAB (real browser), F12 console open, clear cache if needed
- **Automated Testing**: Use `run_test` for critical/new features, complex logic, critical flows, external API integrations
- **Phased Development**: ALWAYS short phases (2-3 days), independently testable deliveries

## ⚠️ PROBLEMAS PENDENTES

### 🐛 ETAPA 5 - Scroll Horizontal DRE (CRÍTICO)
**Status:** NÃO RESOLVIDO - Precisa solução definitiva na próxima sessão

**Problema:**
- Scroll horizontal está aparecendo na **página inteira** (move sidebar e tudo)
- Deveria estar **APENAS dentro do Card da DRE** (isolado)

**Comportamento esperado:**
1. ✅ Scroll VERTICAL (↑↓) → Página inteira (normal)
2. ✅ Scroll HORIZONTAL (←→) → **SOMENTE dentro do Card da DRE**
3. ✅ Sidebar **SEMPRE visível** (nunca move horizontalmente)
4. ✅ Colunas fixas (sticky): Descrição + Período Atual + A.V.
5. ✅ Períodos anteriores (09/2024, 10/2024...) rolam horizontalmente

**Tentativas realizadas:**
- Container página: `overflow-x-hidden` ❌
- Card: `max-w-full` ❌  
- Div interna: `overflow-x-auto` ❌
- Tabela: `min-w-max` ❌

**Próxima sessão:**
- Revisar toda estrutura de containers
- Testar solução com `position: relative` nos containers
- Considerar usar `display: grid` ou `flex` com `min-width: 0`
- Analisar se `min-w-max` na tabela está causando o problema

---

## System Architecture

### Tech Stack
- **Frontend**: React 18 + TypeScript + Vite, Shadcn/UI, Tailwind CSS, Wouter routing, TanStack Query
- **Backend**: Node.js + Express + TypeScript, Drizzle ORM, PostgreSQL (Neon)
- **Design**: Stripe/Linear inspired, deep blue primary (#215 85% 25%), Inter font, mobile-first
- **Auth**: Session-based with roles (User, Developer, Admin)

### Core Features
- **Multi-tenancy**: Isolated tenant data management.
- **Template System**: Enables creation, editing, and application of reusable financial field structures.
- **8-Tab Manual Entry Interface**: Dedicated tabs for Caixa/Bancos, Vendas (RECEITAS), Estoques, Contas a Receber CP/LP, Contas a Pagar CP/LP, Imobilizado, Folha, and Encargos.
- **Hierarchical Fields**: Supports up to 3 levels of parent-child fields with automatic aggregation and calculations.
- **Multi-branch Support**: Allows tenants to manage multiple business units.
- **Historical Periods**: Functionality to navigate and analyze data across different time periods.
- **Business Rules**: Includes field cloning (structure only) and field inheritance (Headquarters to branches).

### DRE Dinâmica - Especificação Completa

#### 🎯 Visão Geral
Ao acessar o relatório DRE, o usuário verá inicialmente a **forma mais simples**:
- Grupos colapsados
- Valores do mês selecionado
- **SEM** Análise Vertical (desligada por padrão)
- **SEM** Análise Horizontal (desligada por padrão)

O usuário pode configurar análises avançadas através de um painel de configurações.

#### 🎨 Layout e UX

**Menu de Configurações:**
- **Localização:** Botão `⚙️ Configurar Análises` no header da DRE
- **Formato:** Painel lateral (Drawer) que abre do lado direito
- **Vantagens:** Não ocupa espaço vertical da DRE, melhor organização dos parâmetros, mobile-friendly (tela inteira em mobile)

**Responsividade:**
- **Desktop:** Tabela completa com scroll horizontal suave
- **Mobile:** Scroll horizontal com primeira coluna (nomes) fixa (sticky)
- Múltiplos períodos sempre visíveis simultaneamente

#### ⚙️ Parâmetros de Configuração

**PARÂMETRO 1 - Análise Vertical (A.V.):**
- **Padrão:** Desligada
- **Quando ligada:** Adiciona coluna "A.V." em TODOS os períodos visíveis
- **Cálculo:** % que cada item representa sobre a Receita Bruta
- **Exemplo:** CMV = 35,2% das vendas

**PARÂMETRO 2 - Análise Horizontal (A.H.):**
- **Padrão:** Desligada
- **Quando ligada:** Adiciona coluna "A.H." em TODOS os períodos visíveis
- **Cálculo:** % de variação em relação ao parâmetro comparativo escolhido
- **Exemplo:** +12% vs média dos últimos 12 meses

**PARÂMETRO 3 - Análise Comparativa:**
Comparar com:
- Ponto Zero
- Média dos últimos 12 meses
- Média dos últimos 6 meses
- Média dos últimos 3 meses
- Mês anterior
- Mesmo mês ano anterior

**PARÂMETRO 4 - Períodos Anteriores:**
Mostrar períodos:
- Não mostrar
- 3 últimos meses
- 6 últimos meses
- 12 últimos meses

#### 📍 Ponto Zero - Definição Final

**Conceito:** Baseline média de referência para medir evolução da empresa ao longo do tempo.

**Configuração:**
- **Tipo:** Média de um **range de períodos** (não um mês isolado)
- **Exemplo:** CFO seleciona Jan/2023 a Dez/2023 → Sistema calcula média desses 12 meses
- **Escopo:** **Por Filial** (cada filial tem seu próprio Ponto Zero)
  - Matriz pode ter Ponto Zero = Média 2020
  - Filial 2 pode ter Ponto Zero = Média 2023
- **Interface:** Tela de configuração para selecionar período inicial e final

**Uso:**
Quando usuário seleciona "Ponto Zero" no Parâmetro 3:
- DRE mostra coluna adicional com valores médios do Ponto Zero
- A.H. calcula variação % em relação a essa média

**Consolidação (Futuro - Fase 2):**
- **MVP:** Ponto Zero apenas por filial
- **Fase 2:** Se implementarmos DRE consolidada, teremos Ponto Zero do tenant também

#### 💾 Persistência de Configurações

**Botões de Controle:**
- **Fixar Padrão:** Salva configurações atuais como padrão para próximos acessos  
- **Restaurar Padrão:** Volta às configurações fixadas (durante análise exploratória)

**Armazenamento:**
- **MVP (Fase 1):** localStorage (rápido, funcional)
- **Fase 2:** Backend por tenant (sincroniza entre dispositivos)

#### ✅ Decisões Finais Aprovadas

1. ✅ Layout em **Painel Lateral (Drawer)**
2. ✅ A.V. e A.H. **desligadas por padrão**, mas quando ligadas aplicam em **todas as colunas**
3. ✅ **Scroll horizontal** para múltiplos períodos (mobile e desktop)
4. ✅ Persistência no **backend** (mas começar com localStorage no MVP)
5. ✅ **Ponto Zero = Média de range de períodos** (não mês isolado)
6. ✅ **Ponto Zero por Filial** (cada uma tem o seu)
7. ✅ Consolidação tenant fica para **Fase 2**

#### 📋 Plano de Implementação (11 Etapas)

**Fluxo:** Implementar → Testar (run_test) → **✋ PAUSAR** → Validação do usuário → Autorização → Próxima etapa

1. **Drawer de Configurações (UI)** - Botão + Drawer + Formulário (sem lógica)
2. **Estado Local** - React state conectado ao formulário
3. **Persistência localStorage** - Fixar/Restaurar padrão
4. **Análise Vertical (Frontend)** - Coluna A.V. com % sobre Receita Bruta
5. **Períodos Anteriores (Frontend)** - 3/6/12 meses com scroll horizontal
6. **Análise Comparativa (Backend)** - Endpoint médias 12/6/3 meses, mês anterior, ano anterior
7. **Análise Comparativa (Frontend)** - Integrar coluna comparativa (sem Ponto Zero)
8. **Análise Horizontal (Frontend)** - Coluna A.H. com % variação e cores
9. **Ponto Zero (Backend)** - Tabela branch_settings + endpoint + cálculo média range
10. **Ponto Zero (Frontend)** - Tela configuração + integração
11. **Polimento Final** - Sticky column mobile + responsividade + loading states

### Data Handling and Quality Protocols
- **Data Format Consistency**: Critical rule to validate any data format changes in a sandbox environment before production.
- **Monetary Field Contract**: Values stored as string cents (e.g., "10000" for R$100,00); user input in Reais, converted by system. API responses and frontend display must adhere to this contract.
- **Hierarchical Calculation Rules**: COMPOSITE fields sum all children (CALCULATED + MONEY); CALCULATED fields sum MONEY children; MONEY fields accept direct user input. Changes in MONEY fields must update parent COMPOSITE fields automatically.
- **Mandatory Testing**: Comprehensive testing (backend contract, API contract, frontend display, calculation logic, end-to-end with Playwright) required for changes to data storage, hierarchical logic, API endpoints, or monetary input/display components.

## External Dependencies
- **PostgreSQL (Neon)**: Database for data storage.
- **npm packages**: Utilized for various functionalities within the Node.js and React environments (e.g., `Shadcn/UI`, `Tailwind CSS`, `Wouter`, `TanStack Query`).
- **GitHub**: For template management and code hosting/version control.