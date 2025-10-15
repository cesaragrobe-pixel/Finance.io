# FinanceIA - SaaS de Análise Financeira com IA

## Overview
FinanceIA is a multi-tenant SaaS platform providing AI-powered financial analysis for Brazilian businesses. Its core purpose is to offer comprehensive financial reporting and analysis, enabling businesses to gain deep insights into their financial health. Key capabilities include an 8-tab direct-entry interface for financial data, support for multi-branch operations, hierarchical field calculations, a flexible Template System, and generation of essential financial reports like DRE, Balance Sheet, Cash Flow, Cost Centers, and KPIs. The platform operates on a freemium model, offering basic data collection freely while advanced analytical features are paid. The ambition is to provide a robust, intuitive, and AI-enhanced tool for financial management, tapping into the significant market potential for business intelligence in Brazil.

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
- **Backend**: Node.js + Express + TypeScript, Drizzle ORM, PostgreSQL (Neon)
- **Design**: Stripe/Linear inspired, deep blue primary (#215 85% 25%), Inter font, mobile-first
- **Auth**: Session-based with roles (User, Developer, Admin)

### Core Features
- **Multi-tenancy**: Isolated tenant data management.
- **Template System**: Enables creation, editing, and application of reusable financial field structures across different periods.
- **8-Tab Manual Entry Interface**: Dedicated tabs for Caixa/Bancos, Vendas (now RECEITAS), Estoques, Contas a Receber CP/LP, Contas a Pagar CP/LP, Imobilizado, Folha, and Encargos.
- **Hierarchical Fields**: Supports up to 3 levels of parent-child fields with automatic aggregation and calculations.
- **Multi-branch Support**: Allows tenants to manage multiple business units.
- **Historical Periods**: Functionality to navigate and analyze data across different time periods.
- **Business Rules**: Includes field cloning (structure only) and field inheritance (Headquarters to branches).
- **Dynamic DRE (Demonstrativo de Resultado do Exercício)**: Interactive and configurable DRE report with parameters for Vertical Analysis, Horizontal Analysis, Comparative Analysis (e.g., against "Ponto Zero", rolling averages, prior periods), display of multiple historical periods, and breakdown by Cost Centers. Designed for performance with caching and optimized queries, and responsive design for mobile.

### Current Data Structure Example (HiAto Tenant)
- **RECEITAS Tab**: Implements a 3-level hierarchy for "Receitas de Vendas" (e.g., Pães e Salgados -> Pão Francês) and a 1-level for "Receitas Não Operacionais". Uses COMPOSITE parents for auto-sum.
- **DESPESAS Tab**: Uses a 2-group structure (Operacionais/Não Operacionais) with PARENT type for grouping.

## External Dependencies
- **PostgreSQL (Neon)**: Database for data storage, managed with Drizzle ORM.
- **npm packages**: Utilized for various functionalities within the Node.js and React environments (e.g., `Shadcn/UI`, `Tailwind CSS`, `Wouter`, `TanStack Query`).
- **GitHub**: For template management and potentially code hosting/version control.