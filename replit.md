# FinanceIA - SaaS de Análise Financeira com IA

## Overview
FinanceIA is a multi-tenant SaaS platform providing AI-powered financial analysis for Brazilian businesses. It features an 8-tab direct-entry interface, supporting multi-branch operations, hierarchical field calculations, and a flexible Template System. The platform generates essential financial reports (DRE, Balance Sheet, Cash Flow, Cost Centers, KPIs) and operates on a freemium model, aiming to be a robust, intuitive, and AI-enhanced tool for financial management in the Brazilian market.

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
- **8-Tab Manual Entry Interface**: Dedicated tabs for various financial categories.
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

#### Core Principles
1. **Stable Identifiers**: Financial fields use immutable identifiers (`semantic_key` or `fieldKey`) separate from user-editable `label`.
2. **Database Storage**: ONLY MONEY fields stored; CALCULATED/COMPOSITE values computed on-the-fly.
3. **Report Integrity**: Reports use stable identifiers for field lookup, never mutable labels.
4. **Backward Compatibility**: Fallback mechanisms for legacy fields without stable identifiers.

#### Implementation by Report Type

**DRE (Demonstrativo de Resultados do Exercício)**:
- **Approach**: Uses `semantic_key` with label fallback
- **Reason**: DRE previously used `.label` for lookups (mutable), causing calculation errors when users renamed fields
- **Schema**: `semanticKey: varchar("semantic_key", { length: 255 }).unique()`
- **Canonical Mappings**: `DRE_SEMANTIC_KEYS` in `server/report-semantic-mappings.ts`
- **Helper**: `findFieldBySemanticKeyWithFallback()` for safe lookups with fallback
- **Locations**: 3 critical lookups replaced (impostos filter, despesas não operacionais, deduction classification)
- **Status**: ✅ Implemented, tested, and approved

**Balanço Patrimonial (Balance Sheet)**:
- **Approach**: Uses `fieldKey` (immutable database field)
- **Reason**: `fieldKey` is already stable and does not change when users rename fields (confirmed in codebase)
- **Helper**: Direct lookup via `allFields.find(f => f.fieldKey === fieldKey)`
- **Decision**: No semantic_keys needed; existing implementation is stable
- **Status**: ✅ Verified stable, no changes required

**Rationale for Hybrid Approach**:
- DRE had a real problem (label-based lookup → breaking on rename) → Fixed with semantic_keys
- Balanço never had this problem (fieldKey-based lookup → already stable) → No changes needed
- Different strategies justified by different historical implementations

#### Acceptable Label Usage
Labels are ONLY used for display, fallback for legacy fields, or legacy support.

### Module Planning Framework
**Purpose**: Structured planning system for new modules to ensure consistency, reduce rework, and control costs.

**Framework Components**:
1. **Replicable Technical Patterns**: DRE-proven patterns for scroll/sticky, state management, TanStack Query parallel fetching, drawer configuration, number formatting, analysis calculations, dynamic grid, test IDs.
2. **Replicable Design Patterns**: Visual hierarchy (5 row variants), semantic colors, typography, spacing, interactivity, responsiveness, loading/error states.
3. **Structured Questionnaire**: 25 questions across 7 sections (identification, data structure, data sources, analyses, business rules, extra features, MVP prioritization).
4. **4-Phase Process**: Levantamento (questionnaire) → Planejamento (11-step plan) → Documentação (replit.md) → Desenvolvimento (incremental + validation).

## External Dependencies
- **PostgreSQL**: Main database (via Neon).
- **npm packages**: Used for frontend and backend functionalities (e.g., Shadcn/UI, Tailwind CSS, Wouter, TanStack Query).
- **GitHub**: Code hosting and version control.