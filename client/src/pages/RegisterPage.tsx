import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Building2, TrendingUp, Users } from "lucide-react";

export default function RegisterPage() {
  const [, setLocation] = useLocation();
  const { register, isLoading } = useAuth();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    // Dados da empresa
    companyName: "",
    industry: "",
    size: "",
    // Dados do usuário
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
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
        title: "Erro na validação",
        description: "As senhas não coincidem",
        variant: "destructive",
      });
      return;
    }

    try {
      await register(
        {
          name: formData.companyName,
          industry: formData.industry,
          size: formData.size,
        },
        {
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }
      );
      
      toast({
        title: "Conta criada com sucesso!",
        description: "Bem-vindo ao FinanceIA",
      });
      setLocation("/");
    } catch (error: any) {
      const errorMessage = error.message || "Erro ao criar conta. Tente novamente.";
      
      toast({
        title: "Erro no cadastro",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSelectChange = (field: string) => (value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20 p-4">
      <div className="w-full max-w-2xl space-y-8">
        {/* Logo e Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-2">
            <div className="flex items-center justify-center w-12 h-12 bg-primary rounded-xl">
              <TrendingUp className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold text-foreground">FinanceIA</span>
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold text-foreground">Crie sua conta</h1>
            <p className="text-muted-foreground">
              Registre sua empresa e comece a usar análises financeiras inteligentes
            </p>
          </div>
        </div>

        {/* Formulário de Registro */}
        <Card className="w-full">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">Registrar</CardTitle>
            <CardDescription>
              Preencha os dados da sua empresa e crie sua conta
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Dados da Empresa */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-sm font-medium text-muted-foreground">
                  <Building2 className="w-4 h-4" />
                  <span>Informações da Empresa</span>
                </div>
                
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Nome da Empresa</Label>
                    <Input
                      id="companyName"
                      name="companyName"
                      placeholder="Sua Empresa Ltda"
                      value={formData.companyName}
                      onChange={handleChange}
                      required
                      data-testid="input-company-name"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="industry">Setor</Label>
                      <Select onValueChange={handleSelectChange("industry")} required>
                        <SelectTrigger data-testid="select-industry">
                          <SelectValue placeholder="Selecione o setor" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Services">Serviços</SelectItem>
                          <SelectItem value="Manufacturing">Indústria</SelectItem>
                          <SelectItem value="Retail">Varejo</SelectItem>
                          <SelectItem value="NGO">ONGs</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="size">Tamanho</Label>
                      <Select onValueChange={handleSelectChange("size")} required>
                        <SelectTrigger data-testid="select-size">
                          <SelectValue placeholder="Porte da empresa" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Small">Pequena (até 50 funcionários)</SelectItem>
                          <SelectItem value="Medium">Média (51-200 funcionários)</SelectItem>
                          <SelectItem value="Large">Grande (200+ funcionários)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dados do Usuário */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-sm font-medium text-muted-foreground">
                  <Users className="w-4 h-4" />
                  <span>Suas Informações</span>
                </div>
                
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome Completo</Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="Seu nome completo"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      data-testid="input-name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="seu@email.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      data-testid="input-email"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="password">Senha</Label>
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
                    <Label htmlFor="confirmPassword">Confirmar Senha</Label>
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      placeholder="Confirme sua senha"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      minLength={6}
                      data-testid="input-confirm-password"
                    />
                  </div>
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                disabled={isLoading}
                data-testid="button-register"
              >
                {isLoading ? "Criando conta..." : "Criar Conta"}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-muted-foreground text-sm">
                Já tem uma conta?{" "}
                <button
                  onClick={() => setLocation("/login")}
                  className="text-primary hover:underline font-medium"
                  data-testid="link-login"
                >
                  Entrar
                </button>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Features */}
        <div className="text-center space-y-4">
          <p className="text-sm text-muted-foreground">
            Comece gratuitamente e acompanhe o crescimento da sua empresa
          </p>
          <div className="flex items-center justify-center space-x-6 text-xs text-muted-foreground">
            <div className="flex items-center space-x-1">
              <Building2 className="w-3 h-3" />
              <span>Isolamento Multi-tenant</span>
            </div>
            <div className="flex items-center space-x-1">
              <TrendingUp className="w-3 h-3" />
              <span>Relatórios IA</span>
            </div>
            <div className="flex items-center space-x-1">
              <Users className="w-3 h-3" />
              <span>Benchmarks Setoriais</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}