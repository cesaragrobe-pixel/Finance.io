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