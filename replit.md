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

### Replicable Technical Patterns
- **Component Structure**: Single file per page (`/client/src/pages/[ModuleName]Page.tsx`), including imports, types, context, layout helpers, custom table components, and the main page component.
- **Scroll & Sticky Columns**: Specific HTML/CSS structure and `z-index` hierarchy for sticky headers and columns.
- **State Management**: `useState` for configurations, `useEffect` for synchronization, and `localStorage` for MVP persistence.
- **Data Fetching**: TanStack Query for parallel and conditional data fetching for current, historical, and comparative periods.
- **Configuration Drawer**: Shadcn Sheet component for analysis settings.
- **Number Formatting**: Standardized `pt-BR` formatting for currency (without "R$") and percentages (1 decimal place). Period formatting `MM/YYYY` to `Nome Mês / AA`.
- **Analysis Calculations**: Standardized `calculateAV` (percentage over base, default Vendas Líquidas) and `calculateAH` (percentage variation) with semantic color application.
- **Dynamic Grid**: `getGridTemplateColumns` helper function to dynamically adjust column widths based on enabled analyses and historical periods.
- **Test IDs**: Mandatory `data-testid` attributes following a defined convention for E2E testing.

## External Dependencies
- **PostgreSQL**: Main database (via Neon).
- **npm packages**: Used for frontend and backend functionalities (e.g., Shadcn/UI, Tailwind CSS, Wouter, TanStack Query).
- **GitHub**: Code hosting and version control.