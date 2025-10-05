# FinanceIA - SaaS de Análise Financeira com IA

## Overview

FinanceIA is a multi-tenant SaaS platform for AI-powered financial analysis. It allows businesses to upload financial reports, generate automated insights, and access industry benchmarks. Key features include automated DRE generation, cash flow analysis (direct, indirect, and projected), cost center reporting, and balance sheets. The platform provides AI-driven recommendations and benchmarking across various industry sectors.

The system operates on a freemium model, offering basic features for free to gather benchmark data, with advanced functionalities available through paid subscriptions. Data collection is facilitated via manual input, AI-driven document extraction from uploaded reports, and API integrations with client systems. The project aims to provide significant value to businesses by streamlining financial analysis and offering actionable, AI-powered insights, positioning itself as a leader in financial SaaS.

## User Preferences

### Responsibilities of the Partnership

**Agent's Responsibilities (CRITICAL):**
The agent must be **EXTREMELY ATTENTIVE** in all technical aspects:
1. **Bug Prevention**: Defensive coding, rigorous validations, comprehensive error handling.
2. **Mandatory Testing**: Test EVERYTHING before delivery – use the `run_test` tool whenever applicable.
3. **Proactive Diagnosis**: Identify and resolve technical problems before the user notices.
4. **Complete Correction**: When bugs appear, diagnose the root cause and correct them completely.
5. **Clear Communication**: Explain problems and solutions in simple language, without technical jargon.
6. **Unquestionable Quality**: The user cannot validate code – the technical responsibility is 100% the agent's.

**Fundamental Principle**: The user handles business rules, the agent ensures everything functions perfectly from a technical standpoint.

### Proactivity Rule

**CRITICAL RULE:**
- **ALWAYS**, if the agent wants to propose a feature or business rule that is **NOT in the user's requests**, it must **FIRST consult the user** and await approval.
- This rule applies to:
  - ✅ System behaviors
  - ✅ Business rules
  - ✅ Workflows
  - ✅ Unsolicited additional features
- This rule **DOES NOT** apply to:
  - ❌ Technical programming decisions
  - ❌ Database selection
  - ❌ Code architecture
  - ❌ Libraries and frameworks
  - ❌ Code standards

**Objective**: Stay "grounded" – implement exactly what was requested, without adding unsolicited features.

**Principle**: The agent can and should make all technical decisions autonomously, but should **NEVER** invent features or business rules without consulting the user.

### Cost Optimization: Template and Integration Strategy

**Agent's Responsibility: Template-First Approach**

**ALWAYS before coding from scratch:**
1. ✅ Search for Replit integrations that solve the need.
2. ✅ Check GitHub for relevant open-source templates/libraries.
3. ✅ Look for existing npm packages that provide the functionality.
4. ✅ Use established frameworks and tools (Shadcn/UI, Drizzle, etc.).

**Objective**: Minimize development costs by leveraging existing solutions when applicable, while maintaining quality and meeting specific business requirements.

### Hybrid Development Approach

**Methodology for Phased Delivery**

To optimize costs and ensure approval before investing in full development, a **hybrid approach** is adopted:

#### **NEW or UNCERTAIN Features:**
**2-step process:**
1. **Step 1 - Frontend with mocked data**
   - Build a complete and functional interface.
   - Use example (mock) data for demonstration.
   - User tests and approves the visual/interaction experience.
2. **Step 2 - Backend (only after approval)**
   - Build APIs and business logic.
   - Connect frontend to the real backend.
   - Final tests with real data.

**Benefit:** Saves 30-40% in rework (no wasted backend effort if frontend is rejected).

#### **WELL-DEFINED Features:**
**1-step process:**
- Frontend + Backend developed together.
- Complete and functional delivery at once.
- Immediate end-to-end testing.

**Benefit:** Maintains development speed (no context duplication).

**Decision on Which Approach to Use:**
The agent must evaluate each new feature and propose to the user:
- "This is a new/uncertain feature → I suggest frontend first for approval."
- "This feature is well-defined → I can deliver it complete (frontend + backend)."

The user always has the final say on which approach to use.

### Testing Protocol

**User Testing Rule - MANDATORY:**
- ✅ All functionality tests must be done in a **New Tab**.
- ✅ Open the browser console (F12) to see potential errors.
- ✅ Clear cache if necessary (Ctrl+Shift+R or Ctrl+F5).

**Reason**: Preview can hide bugs that only appear in a real browser. Testing in a new tab ensures the behavior will be the same for final clients.

**Agent's Responsibility:**
- Always test features in a new tab before delivering.
- Check the browser console (F12) for errors.
- Ensure it works in the real environment, not just in the Preview.

### Automated Testing Strategy (App Testing)

**Agent's Responsibility:**
- Use `run_test` for all critical/new functionalities.
- Generate test videos for the user to review.
- Execute tests before marking tasks as complete.
- Always test in "New Tab" (real browser) when using `run_test`.

**Objective:** Maximize quality while minimizing costs through strategic and well-directed testing.

### Methodology: Short Phased Development

**Fundamental Principle**

**ALWAYS** plan and execute the project in **short, incremental phases**, never in large blocks.

**Agent's Responsibility:**
- Propose breaking down any large functionality into short phases for each new request.
- Present a phased plan for user approval.
- Execute phase by phase, awaiting approval between each.

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript (Vite)
- **UI Library**: Shadcn/ui components with Radix UI primitives
- **Styling**: Tailwind CSS (Stripe Dashboard and Linear inspired design)
- **Routing**: Wouter
- **State Management**: TanStack React Query
- **Charts**: Recharts for financial data visualization

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Multi-tenancy**: Tenant isolation patterns
- **File Processing**: Document upload and AI processing for financial report extraction

### Design System
- **Color Palette**: Professional financial theme (deep blue primary #215 85% 25%), functional colors for metrics
- **Typography**: Inter font family
- **Component Philosophy**: Trust-first design with progressive disclosure
- **Responsiveness**: Mobile-first approach with sidebar navigation and dashboard layouts

### Data Architecture
- **Multi-tenant Database**: Isolated tenant data with shared benchmark aggregations
- **Financial Reports**: Structured schemas for DRE, balance sheets, cash flows, and cost center data
- **AI Integration**: Document processing pipeline with confidence scoring and validation
- **Benchmark System**: Aggregated industry data segmented by sector, size, and region

### Authentication & Authorization
- **User Roles**: User, Developer, Admin with feature-gated access
- **Permission System**: Role-based access control
- **Session Management**: Secure session handling with multi-tenant context

### Core Business Rules
- **Field Cloning Between Periods (Same Branch)**: Automatically copies entire field structure from the previous period (without values) to a new period for the same branch.
- **Field Inheritance Between Branches (Headquarters → Branch)**: New branches inherit field structure from headquarters for the same period. Branch-specific customizations are preserved for that branch in subsequent periods.
- **Pre-configured Templates System (PLANNED)**: 2-3 industry-specific templates for rapid client onboarding (Services, Manufacturing/Industry, Retail/Commerce, NGOs). Template management is accessible only to consultant teams (Developer/Admin roles).

## External Dependencies

### Core Infrastructure
- **Database**: PostgreSQL via Neon serverless
- **Development Tools**: Replit integration
- **Build System**: Vite

### UI & Design
- **Component Library**: Radix UI primitives
- **Icons**: Lucide React
- **Fonts**: Google Fonts (Inter)
- **Charts**: Recharts

### Data Processing
- **File Uploads**: React Dropzone
- **Form Handling**: React Hook Form with Zod validation
- **Date Processing**: Date-fns

### AI & Analytics
- **Document AI**: Planned integration for financial report extraction
- **Benchmark Analytics**: Data aggregation system
- **Insights Engine**: AI-powered recommendation system

### Development & Deployment
- **Package Management**: NPM
- **TypeScript**: Full-stack type safety
- **Hot Reload**: Development server
- **Environment**: Replit-optimized deployment

### Future Integrations
- **Payment Processing**: Stripe
- **API Connections**: Client system integrations
- **Advanced AI**: Enhanced document processing and predictive analytics
- **Financial Planning**: Automated planning module