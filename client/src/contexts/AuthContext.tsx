import { createContext, useContext, useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { DashboardSkeleton } from "@/components/LoadingSkeleton";

interface User {
  id: string;
  email: string;
  name: string;
  role: "user" | "developer" | "admin";
}

interface Tenant {
  id: string;
  name: string;
  industry: string;
  size: string;
}

interface AuthContextType {
  user: User | null;
  tenant: Tenant | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (companyData: any, userData: any) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }
  return context;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [isInitialized, setIsInitialized] = useState(false);

  // Query para verificar se o usuário está autenticado
  const { data: authData, isLoading } = useQuery({
    queryKey: ["/api/auth/me"],
    retry: false,
    enabled: isInitialized,
  });

  const user = (authData as any)?.user || null;
  const tenant = (authData as any)?.tenant || null;
  const isAuthenticated = !!user;

  // Mutation para login
  const loginMutation = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      const res = await apiRequest("POST", "/api/auth/login", { email, password });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
    },
  });

  // Mutation para registro
  const registerMutation = useMutation({
    mutationFn: async ({ company, user }: { company: any; user: any }) => {
      const res = await apiRequest("POST", "/api/auth/register", { company, user });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
    },
  });

  // Mutation para logout
  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/auth/logout");
    },
    onSuccess: () => {
      queryClient.clear();
      window.location.href = '/login';
    },
  });

  useEffect(() => {
    setIsInitialized(true);
  }, []);

  const value: AuthContextType = {
    user,
    tenant,
    isLoading: !isInitialized || isLoading,
    isAuthenticated,
    login: async (email: string, password: string) => {
      await loginMutation.mutateAsync({ email, password });
    },
    register: async (companyData: any, userData: any) => {
      await registerMutation.mutateAsync({ company: companyData, user: userData });
    },
    logout: async () => {
      await logoutMutation.mutateAsync();
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}