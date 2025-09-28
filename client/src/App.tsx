import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ThemeProvider } from "./components/ThemeProvider";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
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
import ManualEntryPage from "./pages/ManualEntryPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import NotFound from "@/pages/not-found";

function ProtectedRouter() {
  return (
    // TEMPORÁRIO: Login removido para agilizar testes
    // <ProtectedRoute>
      <SidebarProvider style={{ "--sidebar-width": "20rem", "--sidebar-width-icon": "4rem" } as React.CSSProperties}>
        <div className="flex h-screen w-full">
          <AppSidebar />
          <div className="flex flex-col flex-1">
            <DashboardHeader />
            <main className="flex-1 overflow-auto">
              <Switch>
                <Route path="/" component={() => <Dashboard />} />
                <Route path="/upload" component={() => 
                  <div className="p-6">
                    <ReportUpload />
                  </div>
                } />
                <Route path="/entrada-manual" component={() => <ManualEntryPage />} />
                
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
            </main>
          </div>
        </div>
      </SidebarProvider>
    // </ProtectedRoute>
  );
}

function AuthRouter() {
  const { isAuthenticated, isLoading } = useAuth();
  const [location] = useLocation();

  // Redirect authenticated users away from auth pages
  if (!isLoading && isAuthenticated && (location === "/login" || location === "/register")) {
    return <Dashboard />;
  }

  // Redirect unauthenticated users to login (except from auth pages)
  if (!isLoading && !isAuthenticated && location !== "/login" && location !== "/register") {
    return <LoginPage />;
  }

  return (
    <Switch>
      {/* Auth Routes */}
      <Route path="/login" component={() => <LoginPage />} />
      <Route path="/register" component={() => <RegisterPage />} />
      
      {/* Protected Routes */}
      <Route component={() => <ProtectedRouter />} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeProvider>
          <AuthProvider>
            {/* TEMPORÁRIO: Acesso direto sem login para testes */}
            <ProtectedRouter />
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
