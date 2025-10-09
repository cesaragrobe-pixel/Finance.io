# FinanceIA - SaaS de Análise Financeira com IA

## Overview

FinanceIA is a multi-tenant SaaS platform for AI-powered financial analysis. It allows businesses to upload financial reports, generate automated insights, and access industry benchmarks. The platform provides automated DRE generation, comprehensive cash flow analysis, cost center reporting, balance sheets, and AI-driven recommendations. Operating on a freemium model, it offers basic features for data collection and advanced functionalities through paid subscriptions. Data is collected via manual input, AI-driven document extraction, and API integrations, aiming to streamline financial analysis and provide actionable, AI-powered insights.

## User Preferences

Preferred communication style: Simple, everyday language.

### Working Preferences

- **Responsabilidades do Agente (CRÍTICO):** O agente deve ser **EXTREMAMENTE ATENTO** em todos os aspectos técnicos: prevenção de bugs, testes obrigatórios (usar `run_test` tool sempre que aplicável), diagnóstico proativo, correção completa, comunicação clara (sem jargões técnicos), e qualidade inquestionável.
- **Regra de Proatividade:** **SEMPRE** que o agente quiser propor uma funcionalidade ou regra de negócio que **NÃO está nas solicitações do usuário**, deve **PRIMEIRO consultar o usuário** e aguardar aprovação. Esta regra se aplica a comportamentos do sistema, regras de negócio, fluxos de trabalho e recursos adicionais não solicitados. Não se aplica a decisões técnicas, arquitetura de código ou escolha de ferramentas.
- **Otimização de Custos - Abordagem Template-First:** **SEMPRE antes de codificar do zero:** buscar integrações Replit, verificar GitHub por templates/bibliotecas open-source, procurar pacotes npm existentes, e usar frameworks e ferramentas estabelecidas (Shadcn/UI, Drizzle, etc.).
- **Abordagem Híbrida de Desenvolvimento:**
    - Para **funcionalidades NOVAS ou INCERTAS**: Desenvolver primeiro o frontend com dados mockados para aprovação do usuário, e somente após aprovação, implementar o backend.
    - Para **funcionalidades BEM DEFINIDAS**: Desenvolver frontend e backend juntos.
    - O agente deve propor a abordagem, mas o usuário tem a palavra final.
- **Protocolo de Testes:** Todos os testes de funcionalidade devem ser feitos em **Nova Aba** (navegador real), não no Preview do Replit. O console do navegador (F12) deve ser aberto para verificar erros, e o cache limpo se necessário.
- **Estratégia de Testes Automáticos (App Testing):** Usar a ferramenta `run_test` do Replit Agent para todas as funcionalidades críticas/novas, lógicas complexas, fluxos críticos, integrações com APIs externas e mudanças importantes. Não usar para mudanças triviais de texto, cores, espaçamentos ou correções visuais sem lógica. O Agent deve gerar vídeos de teste e executar testes em "Nova Aba".
- **Metodologia: Desenvolvimento em Fases Curtas:** **SEMPRE** planejar e executar o projeto em **fases curtas e incrementais**, quebrando funcionalidades grandes em entregas de 2-3 dias. Cada fase deve ser testável e aprovável independentemente.

## System Architecture

### UI/UX Decisions
- **Framework**: React 18 with TypeScript (Vite).
- **UI Library**: Shadcn/ui components with Radix UI primitives.
- **Styling**: Tailwind CSS, inspired by Stripe Dashboard and Linear, with a professional financial color palette (deep blue primary #215 85% 25%), Inter font, and mobile-first responsiveness.
- **Charts**: Recharts for financial data visualization.

### Technical Implementations
- **Backend**: Node.js with Express.js and TypeScript.
- **Database ORM**: Drizzle ORM with PostgreSQL.
- **State Management**: TanStack React Query.
- **Routing**: Wouter.
- **Multi-tenancy**: Isolated tenant data with shared benchmark aggregations.
- **Authentication & Authorization**: User, Developer, Admin roles with feature-gated access and secure session management.

### Feature Specifications
- **Data Architecture**: Structured schemas for DRE, balance sheets, cash flows, and cost center data.
- **AI Integration**: Document processing pipeline for financial report extraction with confidence scoring.
- **Benchmark System**: Aggregated industry data segmented by sector, size, and region.
- **Core Business Rules**:
    - **Field Cloning**: Automatically copies field structure from the previous period to a new period for the same branch, without copying values.
    - **Field Inheritance**: New branches inherit field structure from headquarters for the same period; branch-specific customizations are preserved for that branch in subsequent periods.
    - **Pre-configured Templates (Planned)**: System for 2-3 industry-specific templates (Services, Manufacturing/Industry, Retail/Commerce, NGOs) for rapid onboarding, managed by Developer/Admin roles.
- **Template System**:
    - **Database Schema**: `templates` table (id, name, description, sector, userId, createdAt) and `template_fields` table (id, templateId, label, fieldType, tabName, parentFieldId, position) with hierarchical relationship and cascade delete.
    - **Backend APIs**: `POST /api/templates` (creates template with fields), `GET /api/templates` (lists user templates), `GET /api/templates/:id/fields` (fetches fields for a template), `DELETE /api/templates/:id` (deletes template and fields). Zod validation and authentication required.
    - **Frontend**: "Salvar como Template" functionality in ManualEntryPage, TemplatesPage for listing, viewing, editing (navigation), and deleting templates with cache invalidation and feedback.

## External Dependencies

### Core Infrastructure
- **Database**: PostgreSQL (Neon serverless).

### UI & Design
- **Component Library**: Radix UI primitives.
- **Icons**: Lucide React.
- **Fonts**: Google Fonts (Inter).
- **Charts**: Recharts.

### Data Processing
- **File Uploads**: React Dropzone.
- **Form Handling**: React Hook Form.
- **Validation**: Zod.
- **Date Processing**: Date-fns.

### Development & Deployment
- **Package Management**: NPM.
- **Type Checking**: TypeScript.

## Project Status & Roadmap

### ✅ **Completed Features**

#### **1. Infrastructure & Base System**
- Multi-tenant architecture with data isolation (requireAuth middleware, tenant-scoped queries)
- Authentication & authorization (session-based with role middleware)
- PostgreSQL database configured
- File upload system (local storage with tenant isolation)
- Responsive professional interface

#### **2. Data Entry System**
- **Template System**: Create, edit, reuse field structures
- **Manual Entry Interface**: 8 tabs (Caixa/Bancos, Vendas, Estoques, Contas a Receber CP/LP, Contas a Pagar CP/LP, Imobilizado, Folha, Encargos)
- **Hierarchical Fields**: Parent-child with automatic calculations
- **Multi-branch**: Manage multiple business units
- **Historical Periods**: Navigate through time periods
- **Sample Data**: 60 periods (Jan 2020 - Dec 2024) for HiAto - Indústria Alimentícia with 83 fields

#### **3. Report Interfaces (with mock data)**
- DRE (Income Statement)
- Balance Sheet
- Cash Flow (Direct, Indirect, Projected)
- Cost Center
- KPIs & Indicators

### 🔴 **Pending for Client Deployment**

#### **1. Link Real Data to Reports** ⚠️ **(CRITICAL - Next Phase)**
- **Design & implement** data aggregation APIs (transform Manual Entry → Reports)
- **Define field mapping** from 8-tab structure to financial reports (awaiting Excel from user)
- Build transformation layer to process mapped fields
- Replace mock data with real aggregated data from Manual Entry
- **Blockers**: Need Excel mapping AND aggregation API implementation

#### **2. Essential Features**
- Comparative reports (current vs previous period, budget vs actual)
- PDF/Excel export functionality
- Executive dashboards (company overview)
- AI-powered analysis (automated insights)

#### **3. Pre-configured Templates**
- Services template
- Retail/Commerce template
- Manufacturing/Industry template (draft exists)
- NGO template

#### **4. Client Onboarding**
- Initial setup wizard
- Historical data import
- Interactive tutorial

#### **5. Production Readiness**
- Comprehensive automated tests
- User documentation
- Subscription plans (freemium + paid tiers)

### 🎯 **Development Phases (Priority Order)**

#### **PHASE 1: Functional Reports** ⭐ **(MOST URGENT)**
1. Receive Excel field mapping from user
2. Create data aggregation APIs
3. Connect real data to reports
4. Validate with HiAto data

#### **PHASE 2: MVP Features**
1. PDF report export
2. Period-to-period comparisons
3. Basic executive dashboard

#### **PHASE 3: Templates & Onboarding**
1. Create 3-4 industry-specific templates
2. Initial setup wizard
3. Getting started tutorial

#### **PHASE 4: AI & Insights**
1. Automatic indicator analysis
2. Alerts and recommendations
3. Industry benchmarking

#### **PHASE 5: Production**
1. Complete testing suite
2. Payment plans
3. Final documentation
4. Client deployment

### 📌 **Current Status Summary**
The system has a **solid foundation** with complete data entry capabilities and template management. The **critical next step** is to connect Manual Entry data to financial reports. Once the user provides the Excel field mapping, Phase 1 can be completed to deliver a functional MVP for client testing.