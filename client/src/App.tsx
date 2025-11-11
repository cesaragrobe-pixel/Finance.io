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
import TemplatesPage from "./pages/TemplatesPage";
import EditTemplatePage from "./pages/EditTemplatePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import NotFound from "@/pages/not-found";

function ProtectedRouter() {
  return (
    <ProtectedRoute>
      <SidebarProvider style={{ "--sidebar-width": "20rem", "--sidebar-width-icon": "4rem" } as React.CSSProperties}>
        <div className="flex h-screen w-full">
          <AppSidebar />
          <div className="flex flex-col flex-1 min-w-0">
            <DashboardHeader />
            <main className="flex-1 overflow-y-auto overflow-x-hidden">
              <Switch>
                <Route path="/" component={() => <Dashboard />} />
                <Route path="/upload" component={() => 
                  <div className="p-6">
                    <ReportUpload />
                  </div>
                } />
                <Route path="/entrada-manual/:branchId/:periodId" component={() => <ManualEntryPage />} />
                <Route path="/entrada-manual/:branchId" component={() => <ManualEntryPage />} />
                <Route path="/entrada-manual" component={() => <ManualEntryPage />} />
                
                {/* Templates */}
                <Route path="/templates/:id/edit" component={() => <EditTemplatePage />} />
                <Route path="/templates" component={() => <TemplatesPage />} />
                
                {/* Páginas de Relatórios - Rotas curtas */}
                <Route path="/dre" component={() => <DREPage />} />
                
                {/* Páginas de Relatórios - Rotas em português */}
                <Route path="/relatorios/dre" component={() => <DREPage />} />
                <Route path="/relatorios/centro-custos" component={() => <CostCenterPage />} />
                <Route path="/relatorios/fluxo-caixa-direto" component={() => <CashFlowDirectPage />} />
                <Route path="/relatorios/fluxo-caixa-indireto" component={() => <CashFlowIndirectPage />} />
                <Route path="/relatorios/fluxo-projetado" component={() => <CashFlowProjectedPage />} />
                <Route path="/relatorios/balanco" component={() => <BalanceSheetPage />} />
                <Route path="/relatorios/kpis" component={() => <KPIsPage />} />
                
                {/* Páginas de Relatórios - Rotas em inglês (compatibilidade) */}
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
    </ProtectedRoute>
  );
}

function AuthRouter() {
  const { isAuthenticated, isLoading } = useAuth();
  const [location] = useLocation();

  // Public auth pages
  const publicPages = ["/login", "/register", "/forgot-password", "/reset-password"];
  const isPublicPage = publicPages.some(page => location.startsWith(page));

  // Redirect authenticated users away from auth pages
  if (!isLoading && isAuthenticated && isPublicPage) {
    return <Dashboard />;
  }

  // Redirect unauthenticated users to login (except from public pages)
  if (!isLoading && !isAuthenticated && !isPublicPage) {
    return <LoginPage />;
  }

  return (
    <Switch>
      {/* Auth Routes */}
      <Route path="/login" component={() => <LoginPage />} />
      <Route path="/register" component={() => <RegisterPage />} />
      <Route path="/forgot-password" component={() => <ForgotPasswordPage />} />
      <Route path="/reset-password" component={() => <ResetPasswordPage />} />
      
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
            <AuthRouter />
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
