import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ThemeProvider } from "./components/ThemeProvider";
import { AppSidebar } from "./components/AppSidebar";
import { DashboardHeader } from "./components/DashboardHeader";
import { Dashboard } from "./components/Dashboard";
import { ReportUpload } from "./components/ReportUpload";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <Dashboard />} />
      <Route path="/upload" component={() => 
        <div className="p-6">
          <ReportUpload />
        </div>
      } />
      {/* TODO: Adicionar outras páginas de relatórios */}
      <Route path="/reports/*" component={() => 
        <div className="p-6">
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold mb-2">Relatório em Desenvolvimento</h2>
            <p className="text-muted-foreground">
              Esta página será implementada na próxima fase do desenvolvimento.
            </p>
          </div>
        </div>
      } />
      <Route path="/benchmark/*" component={() => 
        <div className="p-6">
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold mb-2">Benchmark Setorial</h2>
            <p className="text-muted-foreground">
              Funcionalidade de benchmark será implementada na próxima fase.
            </p>
          </div>
        </div>
      } />
      <Route path="/settings" component={() => 
        <div className="p-6">
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold mb-2">Configurações</h2>
            <p className="text-muted-foreground">
              Página de configurações será implementada na próxima fase.
            </p>
          </div>
        </div>
      } />
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Configuração customizada da sidebar para o SaaS financeiro
  const sidebarStyle = {
    "--sidebar-width": "20rem",       // 320px para melhor conteúdo
    "--sidebar-width-icon": "4rem",   // largura padrão do ícone
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeProvider>
          <SidebarProvider style={sidebarStyle as React.CSSProperties}>
            <div className="flex h-screen w-full">
              <AppSidebar />
              <div className="flex flex-col flex-1">
                <DashboardHeader />
                <main className="flex-1 overflow-auto">
                  <Router />
                </main>
              </div>
            </div>
          </SidebarProvider>
          <Toaster />
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
