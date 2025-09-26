import { DashboardSkeleton } from './LoadingSkeleton';

interface LoadingProviderProps {
  isLoading: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function LoadingProvider({ 
  isLoading, 
  children, 
  fallback = <DashboardSkeleton /> 
}: LoadingProviderProps) {
  if (isLoading) {
    return <>{fallback}</>;
  }
  
  return <>{children}</>;
}

export function FullscreenLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    </div>
  );
}