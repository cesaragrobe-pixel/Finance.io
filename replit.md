# FinanceIA - SaaS de Análise Financeira com IA

## Overview

FinanceIA is a comprehensive multi-tenant SaaS platform for financial analysis powered by artificial intelligence. The system enables businesses to upload financial reports, generate automated insights, and access industry benchmarks. Key features include automated DRE generation, cash flow analysis (direct, indirect, and projected), cost center reporting, balance sheets, and KPI dashboards. The platform provides AI-driven recommendations and benchmarking data across different industry sectors (Services, Manufacturing, Retail, NGOs).

The system follows a freemium model where basic functionality is offered free to collect benchmark data, with advanced features available through paid tiers. Data collection occurs through three methods: manual form input, AI-powered document extraction from uploaded reports, and API integrations with client systems.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript, built using Vite for optimal development experience
- **UI Library**: Shadcn/ui components with Radix UI primitives for accessible, professional financial interfaces
- **Styling**: Tailwind CSS with custom design system inspired by Stripe Dashboard and Linear for trust and professionalism
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management and caching
- **Charts**: Recharts library for comprehensive financial data visualization

### Backend Architecture  
- **Runtime**: Node.js with Express.js server framework
- **Language**: TypeScript throughout the stack for type safety
- **Database ORM**: Drizzle ORM with PostgreSQL for robust financial data storage
- **Multi-tenancy**: Designed with tenant isolation patterns for SaaS scalability
- **File Processing**: Document upload and AI processing pipeline for financial report extraction

### Design System
- **Color Palette**: Professional financial theme with deep blue primary (#215 85% 25%), functional colors for metrics (green for profits, red for losses, amber for warnings)
- **Typography**: Inter font family for readability and professionalism
- **Component Philosophy**: Trust-first design with progressive disclosure to handle complex financial data
- **Responsive**: Mobile-first approach with sidebar navigation and dashboard layouts

### Data Architecture
- **Multi-tenant Database**: Isolated tenant data with shared benchmark aggregations
- **Financial Reports**: Structured schemas for DRE, balance sheets, cash flows, and cost center data  
- **AI Integration**: Document processing pipeline with confidence scoring and validation
- **Benchmark System**: Aggregated industry data segmented by sector, size, and region

### Authentication & Authorization
- **User Roles**: User, Developer, Admin with feature-gated access
- **Permission System**: Role-based access control for benchmark features and administrative functions
- **Session Management**: Secure session handling with multi-tenant context

## External Dependencies

### Core Infrastructure
- **Database**: PostgreSQL via Neon serverless for scalable multi-tenant data storage
- **Development Tools**: Replit integration with hot reload and runtime error handling
- **Build System**: Vite with TypeScript compilation and optimization

### UI & Design
- **Component Library**: Radix UI primitives for accessibility and behavior
- **Icons**: Lucide React for consistent iconography
- **Fonts**: Google Fonts (Inter) for professional typography
- **Charts**: Recharts for comprehensive financial data visualization

### Data Processing
- **File Uploads**: React Dropzone for document upload interface
- **Form Handling**: React Hook Form with Zod validation for type-safe forms  
- **Date Processing**: Date-fns for financial date calculations and formatting

### AI & Analytics
- **Document AI**: Planned integration for financial report extraction and processing
- **Benchmark Analytics**: Data aggregation system for industry comparisons
- **Insights Engine**: AI-powered recommendation system for financial decision support

### Development & Deployment
- **Package Management**: NPM with lock file for dependency stability
- **TypeScript**: Full-stack type safety with shared schemas
- **Hot Reload**: Development server with instant feedback
- **Environment**: Replit-optimized deployment with banner integration

### Future Integrations
- **Payment Processing**: Stripe integration for subscription management
- **API Connections**: Client system integrations for automated data collection
- **Advanced AI**: Enhanced document processing and predictive analytics
- **Financial Planning**: Automated planning module with goal-setting capabilities

## Development Progress

### Completed Phases ✅

#### Phase 1: Foundation & Authentication (COMPLETED - Sept 26, 2025)
- **Multi-tenant Authentication System**: Complete login/register with tenant isolation
- **Frontend Architecture**: React + TypeScript + Vite setup with Shadcn/ui
- **Backend Foundation**: Express + Drizzle + PostgreSQL with session management
- **User Experience**: Professional animations system with accessibility compliance
  - Framer Motion integration with reduced-motion support
  - Hover elevation effects using CSS utility classes
  - Smooth page transitions and micro-interactions
- **Design System**: Tailwind CSS with financial-focused color palette
- **Protected Routes**: Full authentication flow with role-based access
- **Development Environment**: Hot reload, error handling, LSP diagnostics

#### UX Improvements (COMPLETED - Sept 26, 2025)
- **Animation System**: PageTransition, FadeIn, StaggerContainer, StaggerItem components
- **Accessibility**: useReducedMotion hook respecting prefers-reduced-motion
- **Interactive Elements**: Stable hover effects without layout shifts
- **Code Quality**: Removed dead code, cleaned up unused imports
- **Professional Feel**: Nintendo-style smooth animations with trust-first design

### Current Status 🎯

**System is fully functional with:**
- Multi-tenant authentication working perfectly
- Professional UX with smooth, accessible animations  
- Clean, maintainable codebase with TypeScript throughout
- Dashboard with placeholder content and working navigation

### Next Phase: Data Entry System (PLANNED)

**Phase 2A: Core Financial Data Entry**
Based on our analysis, the logical next step is implementing data entry methods since users need to input financial data before any analysis can occur.

#### Implementation Strategy (AGREED PLAN):
**Priority**: Develop both upload system and manual entry forms in parallel

**1. Financial Data Models (shared/schema.ts)**
- DRE (Demonstração do Resultado do Exercício)
- Balanço Patrimonial
- Fluxo de Caixa (Direto, Indireto, Projetado)
- Centro de Custos
- Multi-tenant data isolation patterns

**2. Document Upload System**
- Implementation location: Dashboard upload button already exists
- Features needed:
  - Drag-and-drop interface using React Dropzone
  - PDF preview and validation
  - Processing status indicators
  - File storage integration with object storage
  - Error handling and retry logic

**3. Manual Entry Forms**
- Multi-step form wizards for complex financial data
- Real-time validation using Zod schemas
- Progressive saving to prevent data loss  
- Field groupings matching financial report structures
- Responsive design for tablet/mobile access

**4. Backend APIs (server/routes.ts)**
- File upload endpoints with validation
- CRUD operations for financial data
- Multi-tenant data isolation
- Integration with AI processing pipeline (future)

#### Identified TODOs from Codebase:
- `Dashboard.tsx`: handleUploadClick() - Navigate to upload page  
- `Dashboard.tsx`: handleReportClick() - Navigate to specific reports
- `Dashboard.tsx`: handleGenerateReport() - Generate financial reports
- `DashboardHeader.tsx`: Notification modal implementation
- Auth pages: Password reset functionality

#### Technical Decisions Made:
- Data entry takes priority over report generation/visualization
- Parallel development of upload + manual entry forms
- Use existing Shadcn/ui form components with React Hook Form
- Maintain consistent UX patterns established in Phase 1
- Follow multi-tenant architecture established in authentication system

### Next Session Action Plan 🚀

**Immediate Tasks:**
1. Create financial data models in shared/schema.ts
2. Implement document upload page with drag-and-drop interface  
3. Build manual entry forms for financial data
4. Create backend APIs for data storage and file handling
5. Connect frontend forms to backend APIs

**User Decision Needed:**
- Start with upload page or manual entry forms? (Both will be developed in parallel)
- Priority order for financial data types (DRE, Cash Flow, Balance Sheet, etc.)

### Development Environment Status
- **Application**: Running successfully on port 5000
- **Hot Reload**: Working perfectly, instant updates
- **Database**: PostgreSQL connected and operational
- **LSP Diagnostics**: No errors, clean codebase
- **Authentication**: Fully functional, tested and verified

## Business Rules: Field Cloning and Inheritance

### 1. Field Cloning Between Periods (Same Branch)
When a new period is created for a branch, the system must **automatically copy the entire field structure from the previous period** of the same branch, but **without copying the values**.

**Purpose**: Avoid manual recreation of field structures every month. Users only need to fill in new values.

**Example:**
- **Period Jan/2025 - Headquarters** has fields:
  - "Sales Revenue" (R$ 100,000.00)
  - "Product Costs" (R$ 40,000.00)  
  - "Administrative Expenses" with subfields: "Salaries", "Rent"

- **When creating Period Feb/2025 - Headquarters**, the system automatically creates:
  - "Sales Revenue" (empty)
  - "Product Costs" (empty)
  - "Administrative Expenses" with subfields: "Salaries", "Rent" (all empty)

- User only needs to fill in the new values, not recreate the entire structure

### 2. Field Inheritance Between Branches (Headquarters → Branch)
When a **new branch is created**, it must **inherit the field structure from headquarters** for the same period. The branch can make changes (add, edit, remove fields), and these **branch customizations are preserved** in the next periods **only for that branch**.

**Purpose**: New branches start with a consistent base structure but can be customized according to their operational reality.

**Example:**
- **Period Jan/2025 - Headquarters** has fields:
  - "Sales Revenue"
  - "Product Costs"
  - "Administrative Expenses"

- **When creating Branch SP** in the same period, it automatically receives:
  - "Sales Revenue"
  - "Product Costs"
  - "Administrative Expenses"

- **Branch SP adds a specific field**: "Franchise Fee"

- **When creating Period Feb/2025 - Branch SP**, it will have:
  - "Sales Revenue"
  - "Product Costs"
  - "Administrative Expenses"
  - "Franchise Fee" ← branch-specific customized field

- **Headquarters continues without** the "Franchise Fee" field (each branch has its independent structure after inheriting the base)

### 3. Implementation Purpose
During **onboarding of new clients**, the FinanceIA team will structure custom fields according to each company's operational and accounting reality. This initial structure will be the **base that automatically replicates** in subsequent periods, saving time and ensuring consistency.

**Key Benefits:**
- Reduces monthly data entry time
- Ensures consistency across periods
- Allows branch-specific customizations
- Facilitates client onboarding and implementation

### 4. Pre-configured Templates System (PLANNED)
To accelerate client onboarding, the system will provide **2-3 pre-configured field structure templates** based on industry sectors. These templates will be applied when closing a contract with a new client, serving as a professional starting point that the FinanceIA consultant team can customize.

**Template Types by Sector:**
- **Services**: Focus on recurring revenue, personnel costs, projects, professional services
- **Manufacturing/Industry**: Production costs, raw materials, inventory, machinery, manufacturing expenses
- **Retail/Commerce**: Cost of goods sold (CMV), margins, resale inventory, store expenses, sales revenue
- **NGOs (optional)**: Specific nomenclature, donations, social projects, grants, program expenses

**Access Control:**
- Template management menu visible **only to consultant team** (Developer/Admin roles)
- **Not visible to end clients** - clients only see their customized structure
- Consultants can apply a template and then customize it for each client's specific reality

**Benefits:**
- Rapid onboarding: Apply template in seconds instead of creating 50-100 fields from scratch
- Sector standardization: Facilitates benchmarking between similar companies
- Professionalism: Clients start with a complete, professional structure
- Scalability: Enables handling multiple client implementations per month
- Consistency: Ensures industry best practices are followed