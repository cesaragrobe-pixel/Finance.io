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