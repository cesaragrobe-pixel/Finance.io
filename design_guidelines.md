# Design Guidelines for Financial Analysis SaaS

## Design Approach
**Reference-Based Approach**: Drawing inspiration from modern financial platforms like Stripe Dashboard, Linear, and Notion for their clean data presentation and professional aesthetics.

## Design Principles
- **Trust & Professionalism**: Financial data requires absolute credibility
- **Data Clarity**: Complex financial information must be immediately comprehensible
- **Progressive Disclosure**: Layer complexity to avoid overwhelming users
- **Multi-tenant Consistency**: Unified experience across all client accounts

## Core Design Elements

### A. Color Palette
**Primary Colors:**
- Deep Blue: 215 85% 25% (primary brand, trust)
- Light Blue: 215 75% 95% (backgrounds, subtle accents)

**Functional Colors:**
- Success Green: 142 76% 36% (positive metrics, profits)
- Warning Amber: 38 92% 50% (alerts, attention needed)
- Error Red: 0 84% 60% (losses, critical issues)
- Neutral Gray: 220 9% 46% (text, borders)

**Dark Mode:**
- Background: 220 13% 8%
- Cards: 220 13% 12%
- Text: 220 9% 85%

### B. Typography
**Font Family:** Inter (Google Fonts)
- **Headings:** 600 weight, varying sizes
- **Body:** 400 weight, 16px base
- **Data/Numbers:** 500 weight for emphasis
- **Small Labels:** 400 weight, 14px

### C. Layout System
**Spacing Units:** Tailwind 4, 6, 8, 12, 16 units
- Consistent 4-unit grid system
- 6-unit gaps between sections
- 8-unit padding for cards
- 12-unit margins for major sections

### D. Component Library

**Navigation:**
- Clean sidebar with grouped sections
- Breadcrumb navigation for deep pages
- Tab navigation for report switching

**Data Display:**
- Card-based layout for metrics
- Clean tables with alternating row colors
- Charts using subtle gradients
- KPI cards with large numbers and trend indicators

**Forms:**
- Multi-step wizard for data entry
- Clear field groupings
- Inline validation messages
- Progress indicators

**Upload Interface:**
- Drag-and-drop zones with clear visual feedback
- PDF preview capabilities
- Processing status indicators

**Reports:**
- Print-friendly layouts
- Export buttons prominently placed
- AI insights in highlighted callout boxes

### E. Visual Treatments

**Gradients:**
- Subtle blue gradients for hero sections: 215 85% 25% to 215 75% 35%
- Background treatments using light blue to white gradients
- Chart gradients for visual appeal without distraction

**Cards & Shadows:**
- Subtle elevation with soft shadows
- Rounded corners (8px) for modern feel
- Clean borders using neutral gray

**Data Visualization:**
- Consistent color coding across all reports
- Clear legends and labels
- Interactive hover states for charts

## Dashboard Specific Guidelines

**Main Dashboard:**
- Grid layout showcasing key metrics
- Quick access to all report types
- Recent activity timeline
- Benchmark comparison widgets

**Report Pages:**
- Two-column layout: main report + AI insights sidebar
- Export controls in header
- Navigation between related reports

**Data Entry:**
- Progressive forms that save state
- Clear section headers
- Visual connection between manual entry and PDF uploads

## Accessibility & Performance
- High contrast ratios maintained throughout
- Keyboard navigation for all interactions
- Loading states for data processing
- Responsive design for tablet/mobile access

The design emphasizes clarity and professionalism while making complex financial data accessible and actionable for users at all technical levels.