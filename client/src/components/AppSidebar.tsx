import {
  BarChart3,
  Building2,
  Calculator,
  DollarSign,
  FileText,
  Home,
  PieChart,
  Settings,
  Target,
  TrendingUp,
  Upload,
  Users,
  Edit3,
  LayoutTemplate
} from "lucide-react"
import { Link, useLocation } from "wouter"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { canUserAccessBenchmark } from "@/lib/permissions"

// Menu items for navigation
const menuItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
    badge: null,
  },
  {
    title: "Upload de Relatórios",
    url: "/upload",
    icon: Upload,
    badge: null,
  },
  {
    title: "Entrada Manual",
    url: "/entrada-manual",
    icon: Edit3,
    badge: null,
  },
]

const reportItems = [
  {
    title: "DRE",
    url: "/reports/dre",
    icon: FileText,
    badge: null,
  },
  {
    title: "Centro de Custos",
    url: "/reports/cost-center",
    icon: Building2,
    badge: null,
  },
  {
    title: "Fluxo de Caixa Direto",
    url: "/reports/direct-cashflow",
    icon: TrendingUp,
    badge: null,
  },
  {
    title: "Fluxo de Caixa Indireto",
    url: "/reports/indirect-cashflow",
    icon: BarChart3,
    badge: null,
  },
  {
    title: "Fluxo Projetado",
    url: "/reports/projected-cashflow",
    icon: Target,
    badge: "Novo",
  },
  {
    title: "Balanço Patrimonial",
    url: "/reports/balance-sheet",
    icon: Calculator,
    badge: null,
  },
  {
    title: "Indicadores KPIs",
    url: "/reports/kpis",
    icon: PieChart,
    badge: null,
  },
]

const benchmarkItems = [
  {
    title: "Análise Setorial",
    url: "/benchmark/sector",
    icon: Users,
    badge: "Beta",
  },
  {
    title: "Comparativo Regional",
    url: "/benchmark/regional",
    icon: DollarSign,
    badge: null,
  },
]

const templateItems = [
  {
    title: "Templates",
    url: "/templates",
    icon: LayoutTemplate,
    badge: null,
  },
]

const configItems = [
  {
    title: "Configurações",
    url: "/settings",
    icon: Settings,
    badge: null,
  },
]

export function AppSidebar() {
  const [location] = useLocation()
  const canAccessBenchmark = canUserAccessBenchmark()

  const isActive = (url: string) => {
    return location === url || (url !== "/" && location.startsWith(url))
  }

  return (
    <Sidebar className="z-30">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Principal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild
                    isActive={isActive(item.url)}
                    data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                      {item.badge && (
                        <div className="ml-auto px-1.5 py-0.5 text-xs bg-primary text-primary-foreground rounded">
                          {item.badge}
                        </div>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        
        <SidebarGroup>
          <SidebarGroupLabel>Relatórios</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {reportItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild
                    isActive={isActive(item.url)}
                    data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                      {item.badge && (
                        <div className="ml-auto px-1.5 py-0.5 text-xs bg-chart-3 text-foreground rounded">
                          {item.badge}
                        </div>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Seção Templates - Visível apenas para desenvolvedores/admin */}
        {canAccessBenchmark && (
          <SidebarGroup>
            <SidebarGroupLabel>
              Gerenciamento
              <span className="ml-2 text-xs text-muted-foreground">(Dev/Admin)</span>
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {templateItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild
                      isActive={isActive(item.url)}
                      data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                        {item.badge && (
                          <div className="ml-auto px-1.5 py-0.5 text-xs bg-chart-1 text-foreground rounded">
                            {item.badge}
                          </div>
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Seção Benchmark - Visível apenas para desenvolvedores */}
        {canAccessBenchmark && (
          <SidebarGroup>
            <SidebarGroupLabel>
              Benchmark
              <span className="ml-2 text-xs text-muted-foreground">(Dev Only)</span>
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {benchmarkItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild
                      isActive={isActive(item.url)}
                      data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                        {item.badge && (
                          <div className="ml-auto px-1.5 py-0.5 text-xs bg-chart-2 text-foreground rounded">
                            {item.badge}
                          </div>
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              {configItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild
                    isActive={isActive(item.url)}
                    data-testid={`nav-${item.title.toLowerCase()}`}
                  >
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}