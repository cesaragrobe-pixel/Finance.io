# FinanceIA - SaaS de Análise Financeira com IA

## Overview
FinanceIA is a multi-tenant SaaS platform offering AI-powered financial analysis for Brazilian businesses. It provides comprehensive financial reporting and analysis through an 8-tab direct-entry interface, supporting multi-branch operations, hierarchical field calculations, and a flexible Template System. The platform generates essential financial reports (DRE, Balance Sheet, Cash Flow, Cost Centers, KPIs) and operates on a freemium model, aiming to be a robust, intuitive, and AI-enhanced tool for financial management in the Brazilian market.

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
- **Sticky Elements**: Strict `z-index` hierarchy (`z-30` for `<thead>`, `z-20` for sticky cells). Anti-patterns for sticky elements are strictly avoided.
- **Visual Hierarchy**: Five row variants (`header`, `group`, `detail`, `total`, `final`) with distinct styling, typography, and indentation.
- **Semantic Colors**: `text-chart-2` (green) for gains, `text-destructive` (red) for losses. AV columns inherit color from nominal value columns.
- **Spacing**: Standardized padding (`p-2`), borders (`border-b`), and gaps (`gap-2`, `space-y-4`, `space-y-6`).
- **Interactivity**: Clickable rows with expand/collapse icons, standard Shadcn button variants and sizes.
- **Drawer**: Always `side="right"` with responsive widths (`w-[400px] sm:w-[540px]`).
- **Loading/Error States**: Clear messages for loading, errors, or no data.
- **Accessibility**: Semantic HTML, keyboard navigation, descriptive labels.

### Data Handling and Quality Protocols
- **Data Format Consistency**: Sandbox validation for all data format changes.
- **Monetary Field Contract**: Values stored as string cents (e.g., "10000"); user input in Reais, system converts.
- **Hierarchical Calculation Rules**: COMPOSITE fields sum all children; CALCULATED fields sum MONEY children; MONEY fields accept direct user input.
- **Mandatory Testing**: Comprehensive testing for changes to data storage, hierarchical logic, API endpoints, or monetary components.

### Module Planning Framework

**Purpose**: Structured planning system for new modules (Balance Sheet, Cash Flow, etc.) to ensure consistency, reduce rework, and control costs. Framework created after DRE development identified areas of significant rework (especially scroll/sticky implementation).

**Framework Location**: See `framework-modulos.md` for complete documentation.

**Framework Components**:
1. **Replicable Technical Patterns** (Part 1) - DRE-proven patterns: scroll/sticky (critical anti-patterns documented), state management, TanStack Query parallel fetching, drawer configuration, number formatting, analysis calculations, dynamic grid, test IDs
2. **Replicable Design Patterns** (Part 2) - Visual hierarchy (5 row variants), semantic colors (HSL tokens), typography, spacing, interactivity, responsiveness, loading/error states
3. **Structured Questionnaire** (Part 3) - 25 questions across 7 sections (identification, data structure, data sources, analyses, business rules, extra features, MVP prioritization)
4. **4-Phase Process** - Levantamento (questionnaire) → Planejamento (11-step plan) → Documentação (replit.md) → Desenvolvimento (incremental + validation)

**Key Technical Patterns**:
- **Component Structure**: Single file per page (`/client/src/pages/[ModuleName]Page.tsx`), including imports, types, context, layout helpers, custom table components, and the main page component.
- **Scroll & Sticky Columns**: Specific HTML/CSS structure, strict `z-index` hierarchy (z-30 thead, z-20 sticky cells), 100% opaque backgrounds, anti-patterns documented (overflow-hidden breaks sticky, dynamic z-index, transparent backgrounds, nested scroll containers).
- **State Management**: `useState` for configurations, `useEffect` for synchronization, `localStorage` for MVP persistence.
- **Data Fetching**: TanStack Query for parallel and conditional data fetching for current, historical, and comparative periods.
- **Configuration Drawer**: Shadcn Sheet component (`side="right"`, `w-[400px] sm:w-[540px]`).
- **Number Formatting**: Standardized `pt-BR` formatting for currency (without "R$"), percentages (1 decimal), periods (MM/YYYY → Nome Mês / AA).
- **Analysis Calculations**: `calculateAV` (percentage over base), `calculateAH` (percentage variation) with semantic color application.
- **Dynamic Grid**: `getGridTemplateColumns` helper function to dynamically adjust column widths based on enabled analyses and historical periods.
- **Test IDs**: Mandatory `data-testid` attributes following defined convention for E2E testing.

**Key Design Patterns**:
- **Visual Hierarchy**: 5 row variants (header: `bg-primary text-primary-foreground font-bold text-sm`, group: `bg-muted/30 font-bold text-base`, detail: `bg-background font-normal text-sm`, total: `bg-muted/30 font-bold text-base`, final: `bg-primary/10 font-extrabold text-sm`)
- **Semantic Colors**: Gains/revenues `text-chart-2` (HSL 142 76% 36%), losses/expenses `text-destructive` (HSL 0 84% 60%), neutral `text-foreground`, secondary `text-muted-foreground`. **Critical**: AV columns inherit color from nominal value columns.
- **Typography**: text-sm (14px) for headers/details/final, text-base (16px) for groups/totals. Indentation: pl-4 (level 1), pl-8 (level 2), pl-16 (level 3).
- **Spacing**: Padding `p-2` (8px), borders `border-b` horizontal only, gaps `gap-2` (buttons), `space-y-4/6` (drawer sections).
- **Interactivity**: Clickable rows `cursor-pointer hover-elevate`, expand icons `ChevronDown/ChevronRight`, button variants `default/outline/ghost` size `sm`.

**Expected Benefits**: 60-70% reduction in rework, 40-50% time savings on design refinements, 100% visual consistency, preserved context via documentation, fewer agent hallucinations, predictable development (11 steps + estimates), controlled costs.

## External Dependencies
- **PostgreSQL**: Main database (via Neon).
- **npm packages**: Used for frontend and backend functionalities (e.g., Shadcn/UI, Tailwind CSS, Wouter, TanStack Query).
- **GitHub**: Code hosting and version control.