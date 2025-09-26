import { AppSidebar } from '../AppSidebar'
import { SidebarProvider } from '@/components/ui/sidebar'
import { ThemeProvider } from '../ThemeProvider'

export default function AppSidebarExample() {
  const style = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  }

  return (
    <ThemeProvider>
      <SidebarProvider style={style as React.CSSProperties}>
        <div className="flex h-[500px] w-full border rounded-lg overflow-hidden">
          <AppSidebar />
          <div className="flex-1 p-4 bg-background">
            <h2 className="text-xl font-semibold mb-2">Sidebar de Navegação</h2>
            <p className="text-muted-foreground">
              Menu lateral com todas as seções do SaaS: Dashboard, Upload, Relatórios, Benchmark e Configurações.
            </p>
          </div>
        </div>
      </SidebarProvider>
    </ThemeProvider>
  )
}