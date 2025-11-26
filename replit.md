# FinanceIA - SaaS de Análise Financeira com IA

## Overview
FinanceIA is a multi-tenant SaaS platform offering AI-powered financial analysis for Brazilian businesses. Its purpose is to provide a robust, intuitive, and AI-enhanced tool for financial management, featuring a 10-tab direct-entry interface, multi-branch support, hierarchical field calculations, and a flexible Template System. The platform generates essential financial reports such as DRE, Balance Sheet, Cash Flow, Cost Centers, and KPIs, operating on a freemium model.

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

## System Architecture

### Tech Stack
- **Frontend**: React 18 + TypeScript + Vite, Shadcn/UI, Tailwind CSS, Wouter routing, TanStack Query
- **Backend**: Node.js + Express + TypeScript, Drizzle ORM
- **Design**: Stripe/Linear inspired, deep blue primary (#215 85% 25%), Inter font, mobile-first
- **Authentication**: Session-based with roles (User, Developer, Admin)

### Core Features
- **Multi-tenancy**: Isolated tenant data management.
- **Template System**: Creation, editing, and application of reusable financial field structures.
- **10-Tab Manual Entry Interface**: Dedicated tabs for various financial categories (VENDAS, CUSTOS_SERVICOS, DESPESAS_OPERACIONAIS, DESPESAS_TRIBUTARIAS, DESPESAS_PESSOAL, DESPESAS_FINANCEIRAS, ATIVO_PASSIVO, CAPITAL_DIVIDENDOS, RECEBIMENTOS, PAGAMENTOS).
- **Hierarchical Fields**: Up to 3 levels of parent-child fields with automatic aggregation and calculations.
- **Multi-branch Support**: Management of multiple business units per tenant.
- **Historical Periods**: Navigation and analysis of data across different time periods.
- **Business Rules**: Field cloning (structure only) and field inheritance (Headquarters to branches).
- **Dynamic Report Specifications**: Configurable views for reports like DRE (collapsed groups, current month values, configurable Vertical/Horizontal/Comparative Analysis, historical periods, point zero calculation). User preferences for these are persisted.

### UI/UX Decisions
- **Responsive Layout**: Horizontal scroll for multiple periods, sticky columns with 100% opaque backgrounds, consolidated header, `minWidth: 'max-content'` for tables.
- **Semantic HTML**: `<table>` for report structure.
- **Performance**: Parallel data fetching for historical periods.
- **Sticky Elements**: Strict `z-index` hierarchy (`z-30` for `<thead>`, `z-20` for sticky cells).
- **Visual Hierarchy**: Five row variants (`header`, `group`, `detail`, `total`, `final`) with distinct styling, typography, and indentation.
- **Semantic Colors**: `text-chart-2` (green) for gains, `text-destructive` (red) for losses. AV columns inherit color from nominal value columns.
- **Spacing**: Standardized padding (`p-2`), borders (`border-b`), and gaps (`gap-2`, `space-y-4`, `space-y-6`).
- **Interactivity**: Clickable rows with expand/collapse icons, standard Shadcn button variants and sizes.
- **Drawer**: Always `side="right"` with responsive widths (`w-[400px] sm:w-[540px]`).
- **Loading/Error States**: Clear messages for loading, errors, or no data.
- **Accessibility**: Semantic HTML, keyboard navigation, descriptive labels.

### Data Handling and Quality Protocols
- **Data Format Consistency**: Sandbox validation for all data format changes.
- **Monetary Field Contract**: Values stored as string cents; user input in Reais, system converts.
- **Hierarchical Calculation Rules**: COMPOSITE fields sum all children; CALCULATED fields sum MONEY children; MONEY fields accept direct user input.
- **Mandatory Testing**: Comprehensive testing for changes to data storage, hierarchical logic, API endpoints, or monetary components.

### Semantic Keys System - Field Identification Architecture
**Purpose**: Ensure report calculations remain stable when users rename fields by using immutable identifiers.
**Core Principles**: Stable Identifiers (`semantic_key` or `fieldKey`), database storage only for MONEY fields, report integrity using stable identifiers, and fallback for legacy fields.

**🔄 REFATORAÇÃO EM ANDAMENTO (Fase 2 - Pausada):**
- **Objetivo:** Migrar de semantic keys específicos (ex: `bolo_simples`) para genéricos (ex: `produto_1`) para suportar multi-tenancy verdadeiro
- **Status:** Tasks 1-4 completas (código refatorado), Task 5 pausada (aguardando completar mapeamentos)
- **Progresso:** 16/171 campos mapeados (9%) - 155 campos pendentes
- **Arquitetura Nova:** 
  - Tabelas `balance_sheet_field_mapping` e `dre_field_mapping` criadas
  - Métodos dinâmicos implementados: `computeBalanceSheetFromManualDataDynamic()` e `computeDREFromManualDataDynamic()`
  - Helper `sumSemanticKeys()` com suporte a polaridade (`isDeductive`)
- **Próxima Fase:** Completar 155 mapeamentos → Executar migração SQL → Validar relatórios
- **Documentação:** Ver `docs/fase2-pendencias-mapeamento.md` para detalhes completos

**Implementation (Legacy):** DRE uses `semantic_key` with label fallback (`DRE_SEMANTIC_KEYS` in `server/report-semantic-mappings.ts`). Balance Sheet uses `fieldKey` for stable lookups.

### Módulos de Relatórios - Framework de Planejamento

**Purpose**: Sistema estruturado de planejamento para novos módulos garantindo consistência, redução de retrabalho e controle de custos.

**Proven Benefits**: 
- 60-70% redução no retrabalho (problemas de scroll, formatação, cores já resolvidos)
- 40-50% economia de tempo em refinamentos de design
- 100% consistência visual entre todos os módulos
- Contexto preservado via documentação estruturada
- Desenvolvimento previsível com estimativas claras

Ver documentação completa detalhada em arquivo separado: `framework-modulos.md`

**4-Phase Process**:
1. **Survey (30-60 min)**: Structured questionnaire (25 questions in 7 sections).
2. **Planning (30-45 min)**: Create 11-step module-specific plan.
3. **Documentation (15 min)**: Register questionnaire, answers, and plan in replit.md.
4. **Development**: Implement step-by-step with continuous validation and testing.

### Módulos Implementados
- **Módulo 1: DRE (Demonstrativo de Resultados do Exercício)**: ✅ Implemented, tested, and approved. Features Vertical/Horizontal analysis, comparatives, expand/collapse, semantic colors.
- **Módulo 2: Balanço Patrimonial**: 🚧 In planning. Ver detalhes completos em `framework-modulos.md` (questionário completo, 38 linhas mapeadas, plano de 11 etapas).

### Cash Flow Infrastructure (November 2025)
**Status**: ✅ Backend infrastructure complete, frontend report pending.

**Implemented Components**:
1. **Manual Entry Tabs** (RECEBIMENTOS & PAGAMENTOS):
   - RECEBIMENTOS (10 fields): Cliente accounts, financial income, asset sales, financing, capital entries
   - PAGAMENTOS (16 fields): Supplier payments, operating expenses, taxes, personnel, financing costs, investments
   - Generic semantic keys (recebimento_cliente_1, pagamento_fornecedor_1, etc.)
   - Full hierarchical field support with COMPOSITE/CALCULATED/MONEY types

2. **Database Schema**:
   - Table `cash_flow_field_mapping` created following DRE/Balance Sheet pattern
   - Supports tenant-specific mappings with fallback to default mappings
   - Maps semantic keys to report line items with aggregation metadata

3. **Backend Methods**:
   - `computeCashFlowFromManualData()`: Calculates cash flow from manual entry data
   - `getCashFlowData()`: Retrieves computed cash flow data for a period
   - `getCashFlowMappings()`: Retrieves tenant-specific or default mappings

4. **API Endpoints**:
   - `GET /api/reports/cash-flow/:periodId`: Serves computed cash flow report data

**Next Steps**:
- Populate `cash_flow_field_mapping` table with complete mappings
- Create frontend CashFlowReport component (following DRE/Balance Sheet patterns)
- Implement Cash Flow report UI with proper formatting and calculations

### Módulos Futuros (Templates)
- **Módulo 3: Centros de Custo**: 📋 Awaiting survey.
- **Módulo 4: Indicadores/KPIs**: 📋 Awaiting survey.

## Fonte de Dados Oficial (CRÍTICO)
**Arquivo fonte para importação de dados financeiros:**
- **Nome:** `DADOS REAIS PARA BENCO DE DADOS_1764115969894.xlsx`
- **Localização:** `attached_assets/DADOS REAIS PARA BENCO DE DADOS_1764115969894.xlsx`
- **Data de importação:** 26/Nov/2025
- **Branch de teste:** `b70f1afe-a999-4a43-8d06-e3626ec3f598` (admin@hiato.com)

**⚠️ IMPORTANTE:** Este é o ÚNICO arquivo válido para importação de dados. NÃO usar outros arquivos Excel que possam existir no projeto. Sempre confirmar com o usuário antes de reimportar dados.

## External Dependencies
- **PostgreSQL**: Main database (via Neon).
- **npm packages**: Utilized for frontend and backend functionalities (e.g., Shadcn/UI, Tailwind CSS, Wouter, TanStack Query).
- **GitHub**: Code hosting and version control.