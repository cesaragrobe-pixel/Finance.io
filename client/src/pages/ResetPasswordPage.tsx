import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { TrendingUp, CheckCircle2 } from "lucide-react";
import { PageTransition, FadeIn } from "@/components/PageTransition";
import { apiRequest } from "@/lib/queryClient";

export default function ResetPasswordPage() {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    // Extrair token da query string
    const params = new URLSearchParams(window.location.search);
    const tokenParam = params.get("token");
    
    if (!tokenParam) {
      toast({
        title: "Token inválido",
        description: "Link de redefinição inválido ou expirado",
        variant: "destructive",
      });
      setTimeout(() => setLocation("/forgot-password"), 3000);
    }
    
    setToken(tokenParam);
  }, [location]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token) {
      toast({
        title: "Token inválido",
        description: "Link de redefinição inválido",
        variant: "destructive",
      });
      return;
    }

    // Validação de senha mínima
    if (formData.password.length < 6) {
      toast({
        title: "Senha muito curta",
        description: "A senha deve ter pelo menos 6 caracteres",
        variant: "destructive",
      });
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Senhas não coincidem",
        description: "As senhas digitadas não são iguais",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      await apiRequest("POST", "/api/auth/reset-password", { 
        token,
        newPassword: formData.password
      });
      
      setSuccess(true);
      
      toast({
        title: "Senha redefinida!",
        description: "Você será redirecionado para o login",
      });
      
      // Redirecionar para login após 3 segundos
      setTimeout(() => {
        setLocation("/login");
      }, 3000);
      
    } catch (error: any) {
      const errorMessage = error.message || "Erro ao redefinir senha. Tente novamente.";
      
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  if (!token) {
    return (
      <PageTransition className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20 p-4">
        <div className="text-center">
          <p className="text-muted-foreground">Redirecionando...</p>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20 p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Logo e Header */}
        <FadeIn className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-2">
            <div className="flex items-center justify-center w-12 h-12 bg-primary rounded-xl">
              <TrendingUp className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold text-foreground">FinanceIA</span>
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold text-foreground">
              {success ? "Senha redefinida!" : "Criar nova senha"}
            </h1>
            <p className="text-muted-foreground">
              {success 
                ? "Agora você pode fazer login com sua nova senha" 
                : "Digite e confirme sua nova senha"}
            </p>
          </div>
        </FadeIn>

        {/* Formulário */}
        <Card className="w-full">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">
              {success ? "Tudo pronto!" : "Nova senha"}
            </CardTitle>
            <CardDescription>
              {success 
                ? "Você será redirecionado para o login" 
                : "A senha deve ter pelo menos 6 caracteres"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!success ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="password">Nova Senha</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Mínimo 6 caracteres"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                    data-testid="input-password"
                  />
                  <p className="text-xs text-muted-foreground">
                    A senha deve ter pelo menos 6 caracteres
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="Digite a senha novamente"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    minLength={6}
                    data-testid="input-confirm-password"
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={isLoading}
                  data-testid="button-submit"
                >
                  {isLoading ? "Redefinindo..." : "Redefinir senha"}
                </Button>
              </form>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 space-y-4">
                <CheckCircle2 className="w-16 h-16 text-primary" />
                <p className="text-center text-muted-foreground">
                  Sua senha foi redefinida com sucesso!
                </p>
                <Button
                  onClick={() => setLocation("/login")}
                  className="w-full"
                  data-testid="button-go-to-login"
                >
                  Ir para o login
                </Button>
              </div>
            )}

            {!success && (
              <div className="mt-6 text-center">
                <button
                  onClick={() => setLocation("/login")}
                  className="text-primary hover:underline text-sm font-medium"
                  data-testid="link-back-to-login"
                >
                  Voltar para o login
                </button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
