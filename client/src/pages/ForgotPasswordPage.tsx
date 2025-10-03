import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { TrendingUp, ArrowLeft } from "lucide-react";
import { PageTransition, FadeIn } from "@/components/PageTransition";
import { apiRequest } from "@/lib/queryClient";

export default function ForgotPasswordPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      toast({
        title: "Email obrigatório",
        description: "Por favor, informe seu email",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      await apiRequest("POST", "/api/auth/forgot-password", { email });
      
      setSubmitted(true);
      
      toast({
        title: "Email enviado!",
        description: "Se o email existir, você receberá instruções para redefinir sua senha",
      });
      
    } catch (error: any) {
      const errorMessage = error.message || "Erro ao processar solicitação. Tente novamente.";
      
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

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
            <h1 className="text-2xl font-semibold text-foreground">Esqueceu sua senha?</h1>
            <p className="text-muted-foreground">
              Sem problemas! Digite seu email e enviaremos instruções para redefinir sua senha
            </p>
          </div>
        </FadeIn>

        {/* Formulário */}
        <Card className="w-full">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">Redefinir senha</CardTitle>
            <CardDescription>
              {submitted 
                ? "Verifique sua caixa de entrada" 
                : "Informe o email cadastrado"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    data-testid="input-email"
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={isLoading}
                  data-testid="button-submit"
                >
                  {isLoading ? "Enviando..." : "Enviar instruções"}
                </Button>
              </form>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Se o email {email} estiver cadastrado, você receberá um link para redefinir sua senha em instantes.
                </p>
                <p className="text-sm text-muted-foreground">
                  Não esqueça de verificar sua caixa de spam!
                </p>
              </div>
            )}

            <div className="mt-6 text-center">
              <button
                onClick={() => setLocation("/login")}
                className="text-primary hover:underline text-sm font-medium inline-flex items-center gap-2"
                data-testid="link-back-to-login"
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar para o login
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Info */}
        <div className="text-center">
          <p className="text-xs text-muted-foreground">
            Lembrou sua senha?{" "}
            <button
              onClick={() => setLocation("/login")}
              className="text-primary hover:underline font-medium"
              data-testid="link-login"
            >
              Fazer login
            </button>
          </p>
        </div>
      </div>
    </PageTransition>
  );
}
