import { DashboardHeader } from '../DashboardHeader'
import { SidebarProvider } from '@/components/ui/sidebar'
import { ThemeProvider } from '../ThemeProvider'

export default function DashboardHeaderExample() {
  return (
    <ThemeProvider>
      <SidebarProvider>
        <div className="w-full">
          <DashboardHeader />
          <div className="p-4">
            <p className="text-muted-foreground">
              Header com menu do usuário, notificações, toggle de tema e informações da empresa.
            </p>
          </div>
        </div>
      </SidebarProvider>
    </ThemeProvider>
  )
}