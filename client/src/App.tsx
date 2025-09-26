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
import DREPage from "./pages/DREPage";
import CostCenterPage from "./pages/CostCenterPage";
import CashFlowDirectPage from "./pages/CashFlowDirectPage";
import CashFlowIndirectPage from "./pages/CashFlowIndirectPage";
import CashFlowProjectedPage from "./pages/CashFlowProjectedPage";
import BalanceSheetPage from "./pages/BalanceSheetPage";
import KPIsPage from "./pages/KPIsPage";
import BenchmarkPage from "./pages/BenchmarkPage";
import SettingsPage from "./pages/SettingsPage";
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
      
      {/* Páginas de Relatórios */}
      <Route path="/reports/dre" component={() => <DREPage />} />
      <Route path="/reports/cost-center" component={() => <CostCenterPage />} />
      <Route path="/reports/direct-cashflow" component={() => <CashFlowDirectPage />} />
      <Route path="/reports/indirect-cashflow" component={() => <CashFlowIndirectPage />} />
      <Route path="/reports/projected-cashflow" component={() => <CashFlowProjectedPage />} />
      <Route path="/reports/balance-sheet" component={() => <BalanceSheetPage />} />
      <Route path="/reports/kpis" component={() => <KPIsPage />} />
      
      {/* Páginas de Benchmark */}
      <Route path="/benchmark/sector" component={() => <BenchmarkPage />} />
      <Route path="/benchmark/regional" component={() => <BenchmarkPage />} />
      
      {/* Configurações */}
      <Route path="/settings" component={() => <SettingsPage />} />
      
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
