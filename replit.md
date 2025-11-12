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
- **8-Tab Manual Entry Interface**: Dedicated tabs for various financial categories (Caixa/Bancos, Vendas, Estoques, Contas a Receber/Pagar, Imobilizado, Folha, Encargos).
- **Hierarchical Fields**: Up to 3 levels of parent-child fields with automatic aggregation and calculations.
- **Multi-branch Support**: Management of multiple business units per tenant.
- **Historical Periods**: Navigation and analysis of data across different time periods.
- **Business Rules**: Field cloning (structure only) and field inheritance (Headquarters to branches).

### Dynamic DRE Report Specifications
- **Initial View**: Collapsed groups, current month values, A.V. and A.H. off by default.
- **Configuration Panel**: Right-side drawer for advanced analysis settings (Vertical Analysis, Horizontal Analysis, Comparative Analysis, Historical Periods).
- **Comparative Analysis Options**: Compare with Point Zero, 12/6/3-month averages, previous month, or same month last year.
- **Point Zero**: Defined as the average of a selected range of periods, configurable per branch.
- **Persistence**: User preferences for DRE settings stored in localStorage (MVP) with future backend persistence.
- **UI/UX Decisions**:
    - Responsive layout with horizontal scroll for multiple periods.
    - Sticky columns for description and analysis, with fully opaque backgrounds.
    - Consolidated header for maximum vertical space utilization.
    - Semantic HTML `<table>` for structure.
    - Parallel fetching for performance with multiple historical periods.
    - Strict `z-index` hierarchy for sticky elements.

### Data Handling and Quality Protocols
- **Data Format Consistency**: Sandbox validation for all data format changes.
- **Monetary Field Contract**: Values stored as string cents (e.g., "10000"); user input in Reais, system converts. API and frontend display adhere to this.
- **Hierarchical Calculation Rules**: COMPOSITE fields sum all children (CALCULATED + MONEY); CALCULATED fields sum MONEY children; MONEY fields accept direct user input. Changes in MONEY fields update parent COMPOSITE fields.
- **Mandatory Testing**: Comprehensive testing for changes to data storage, hierarchical logic, API endpoints, or monetary components.

## External Dependencies
- **PostgreSQL (Neon)**: Main database.
- **npm packages**: Used for frontend and backend functionalities (e.g., Shadcn/UI, Tailwind CSS, Wouter, TanStack Query).
- **GitHub**: Code hosting and version control.