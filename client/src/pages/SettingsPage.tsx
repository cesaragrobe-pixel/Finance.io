import { useState } from "react"
import { User, Building, Bell, Shield, CreditCard, Download, Upload, Trash2, Check } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useToast } from "@/hooks/use-toast"

export default function SettingsPage() {
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  
  // Estados para os formulários
  const [userProfile, setUserProfile] = useState({
    nome: "João Silva",
    email: "joao@empresa.com",
    telefone: "(11) 99999-9999",
    cargo: "Diretor Financeiro"
  })

  const [companyProfile, setCompanyProfile] = useState({
    razaoSocial: "Empresa Exemplo Ltda",
    cnpj: "12.345.678/0001-99",
    setor: "tecnologia",
    porte: "media",
    endereco: "Rua Exemplo, 123",
    cidade: "São Paulo",
    estado: "SP"
  })

  const [notifications, setNotifications] = useState({
    relatoriosProcessados: true,
    insightsIA: true,
    alertasFinanceiros: true,
    resumoSemanal: false,
    alertasBenchmark: true
  })

  const [preferences, setPreferences] = useState({
    tema: "system",
    idioma: "pt-BR",
    formato_moeda: "BRL",
    formato_data: "DD/MM/YYYY",
    exportFormat: "PDF"
  })

  const handleSaveProfile = async () => {
    setIsLoading(true)
    // Simular salvamento
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsLoading(false)
    
    toast({
      title: "Perfil atualizado",
      description: "Suas informações foram salvas com sucesso.",
    })
  }

  const handleSaveCompany = async () => {
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsLoading(false)
    
    toast({
      title: "Dados da empresa atualizados",
      description: "As informações da empresa foram salvas com sucesso.",
    })
  }

  const handleSaveNotifications = async () => {
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsLoading(false)
    
    toast({
      title: "Notificações atualizadas",
      description: "Suas preferências de notificação foram salvas.",
    })
  }

  const handleSavePreferences = async () => {
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsLoading(false)
    
    toast({
      title: "Preferências salvas",
      description: "Suas configurações foram aplicadas com sucesso.",
    })
  }

  const handleExportData = () => {
    toast({
      title: "Exportação iniciada",
      description: "Seus dados serão enviados por email em alguns minutos.",
    })
  }

  const handleDeleteAccount = () => {
    toast({
      title: "Exclusão de conta",
      description: "Entre em contato com suporte para excluir sua conta.",
      variant: "destructive"
    })
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Configurações</h1>
          <p className="text-muted-foreground">Gerencie sua conta, empresa e preferências</p>
        </div>
        <Badge variant="outline" className="text-sm">
          Plano Gratuito
        </Badge>
      </div>

      {/* Tabs para diferentes seções */}
      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="profile">Perfil</TabsTrigger>
          <TabsTrigger value="company">Empresa</TabsTrigger>
          <TabsTrigger value="notifications">Notificações</TabsTrigger>
          <TabsTrigger value="preferences">Preferências</TabsTrigger>
          <TabsTrigger value="account">Conta</TabsTrigger>
        </TabsList>

        {/* Perfil do Usuário */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Informações Pessoais
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="h-20 w-20">
                  <AvatarImage src="/avatars/user.png" />
                  <AvatarFallback className="text-lg">JS</AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <Button variant="outline" size="sm">
                    <Upload className="h-4 w-4 mr-2" />
                    Alterar Foto
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    PNG, JPG até 2MB
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="nome">Nome Completo</Label>
                  <Input
                    id="nome"
                    value={userProfile.nome}
                    onChange={(e) => setUserProfile({...userProfile, nome: e.target.value})}
                    data-testid="input-nome"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={userProfile.email}
                    onChange={(e) => setUserProfile({...userProfile, email: e.target.value})}
                    data-testid="input-email"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="telefone">Telefone</Label>
                  <Input
                    id="telefone"
                    value={userProfile.telefone}
                    onChange={(e) => setUserProfile({...userProfile, telefone: e.target.value})}
                    data-testid="input-telefone"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cargo">Cargo</Label>
                  <Input
                    id="cargo"
                    value={userProfile.cargo}
                    onChange={(e) => setUserProfile({...userProfile, cargo: e.target.value})}
                    data-testid="input-cargo"
                  />
                </div>
              </div>

              <Button 
                onClick={handleSaveProfile} 
                disabled={isLoading}
                data-testid="button-save-profile"
              >
                {isLoading ? "Salvando..." : "Salvar Alterações"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Dados da Empresa */}
        <TabsContent value="company" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Dados da Empresa
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="razaoSocial">Razão Social</Label>
                  <Input
                    id="razaoSocial"
                    value={companyProfile.razaoSocial}
                    onChange={(e) => setCompanyProfile({...companyProfile, razaoSocial: e.target.value})}
                    data-testid="input-razao-social"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cnpj">CNPJ</Label>
                  <Input
                    id="cnpj"
                    value={companyProfile.cnpj}
                    onChange={(e) => setCompanyProfile({...companyProfile, cnpj: e.target.value})}
                    data-testid="input-cnpj"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="setor">Setor de Atuação</Label>
                  <Select 
                    value={companyProfile.setor} 
                    onValueChange={(value) => setCompanyProfile({...companyProfile, setor: value})}
                  >
                    <SelectTrigger data-testid="select-setor">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tecnologia">Tecnologia</SelectItem>
                      <SelectItem value="varejo">Varejo</SelectItem>
                      <SelectItem value="industria">Indústria</SelectItem>
                      <SelectItem value="servicos">Serviços</SelectItem>
                      <SelectItem value="consultoria">Consultoria</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="porte">Porte da Empresa</Label>
                  <Select 
                    value={companyProfile.porte} 
                    onValueChange={(value) => setCompanyProfile({...companyProfile, porte: value})}
                  >
                    <SelectTrigger data-testid="select-porte">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="micro">Microempresa</SelectItem>
                      <SelectItem value="pequena">Pequena</SelectItem>
                      <SelectItem value="media">Média</SelectItem>
                      <SelectItem value="grande">Grande</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endereco">Endereço</Label>
                  <Input
                    id="endereco"
                    value={companyProfile.endereco}
                    onChange={(e) => setCompanyProfile({...companyProfile, endereco: e.target.value})}
                    data-testid="input-endereco"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="cidade">Cidade</Label>
                    <Input
                      id="cidade"
                      value={companyProfile.cidade}
                      onChange={(e) => setCompanyProfile({...companyProfile, cidade: e.target.value})}
                      data-testid="input-cidade"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="estado">Estado</Label>
                    <Input
                      id="estado"
                      value={companyProfile.estado}
                      onChange={(e) => setCompanyProfile({...companyProfile, estado: e.target.value})}
                      data-testid="input-estado"
                    />
                  </div>
                </div>
              </div>

              <Button 
                onClick={handleSaveCompany} 
                disabled={isLoading}
                data-testid="button-save-company"
              >
                {isLoading ? "Salvando..." : "Salvar Dados da Empresa"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notificações */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Preferências de Notificação
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Relatórios processados</h4>
                    <p className="text-sm text-muted-foreground">Notificação quando um upload de PDF for processado pela IA</p>
                  </div>
                  <Switch
                    checked={notifications.relatoriosProcessados}
                    onCheckedChange={(checked) => setNotifications({...notifications, relatoriosProcessados: checked})}
                    data-testid="switch-relatorios"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Insights da IA</h4>
                    <p className="text-sm text-muted-foreground">Novos insights e recomendações baseados nos seus dados</p>
                  </div>
                  <Switch
                    checked={notifications.insightsIA}
                    onCheckedChange={(checked) => setNotifications({...notifications, insightsIA: checked})}
                    data-testid="switch-insights"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Alertas financeiros</h4>
                    <p className="text-sm text-muted-foreground">Alertas importantes sobre indicadores financeiros</p>
                  </div>
                  <Switch
                    checked={notifications.alertasFinanceiros}
                    onCheckedChange={(checked) => setNotifications({...notifications, alertasFinanceiros: checked})}
                    data-testid="switch-alertas"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Resumo semanal</h4>
                    <p className="text-sm text-muted-foreground">Resumo semanal da performance da empresa</p>
                  </div>
                  <Switch
                    checked={notifications.resumoSemanal}
                    onCheckedChange={(checked) => setNotifications({...notifications, resumoSemanal: checked})}
                    data-testid="switch-resumo"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Alertas de benchmark</h4>
                    <p className="text-sm text-muted-foreground">Quando sua performance se destaca no setor</p>
                  </div>
                  <Switch
                    checked={notifications.alertasBenchmark}
                    onCheckedChange={(checked) => setNotifications({...notifications, alertasBenchmark: checked})}
                    data-testid="switch-benchmark"
                  />
                </div>
              </div>

              <Button 
                onClick={handleSaveNotifications} 
                disabled={isLoading}
                data-testid="button-save-notifications"
              >
                {isLoading ? "Salvando..." : "Salvar Preferências"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Preferências */}
        <TabsContent value="preferences" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Preferências do Sistema
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="tema">Tema</Label>
                  <Select 
                    value={preferences.tema} 
                    onValueChange={(value) => setPreferences({...preferences, tema: value})}
                  >
                    <SelectTrigger data-testid="select-tema">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Claro</SelectItem>
                      <SelectItem value="dark">Escuro</SelectItem>
                      <SelectItem value="system">Sistema</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="idioma">Idioma</Label>
                  <Select 
                    value={preferences.idioma} 
                    onValueChange={(value) => setPreferences({...preferences, idioma: value})}
                  >
                    <SelectTrigger data-testid="select-idioma">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pt-BR">Português (Brasil)</SelectItem>
                      <SelectItem value="en-US">English (US)</SelectItem>
                      <SelectItem value="es-ES">Español</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="moeda">Formato de Moeda</Label>
                  <Select 
                    value={preferences.formato_moeda} 
                    onValueChange={(value) => setPreferences({...preferences, formato_moeda: value})}
                  >
                    <SelectTrigger data-testid="select-moeda">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BRL">Real (R$)</SelectItem>
                      <SelectItem value="USD">Dólar ($)</SelectItem>
                      <SelectItem value="EUR">Euro (€)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="data">Formato de Data</Label>
                  <Select 
                    value={preferences.formato_data} 
                    onValueChange={(value) => setPreferences({...preferences, formato_data: value})}
                  >
                    <SelectTrigger data-testid="select-data">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                      <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                      <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button 
                onClick={handleSavePreferences} 
                disabled={isLoading}
                data-testid="button-save-preferences"
              >
                {isLoading ? "Salvando..." : "Salvar Preferências"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Conta */}
        <TabsContent value="account" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Plano e Faturamento
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Plano Gratuito</h4>
                  <p className="text-sm text-muted-foreground">3 relatórios processados neste mês • Limite: 5/mês</p>
                </div>
                <Button variant="outline" data-testid="button-upgrade-plan">
                  Fazer Upgrade
                </Button>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">Recursos do Plano Premium:</h4>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• Relatórios ilimitados</li>
                  <li>• Análise setorial completa</li>
                  <li>• Projeções avançadas de fluxo de caixa</li>
                  <li>• Alertas inteligentes personalizados</li>
                  <li>• Suporte prioritário</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Dados da Conta
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Exportar dados</h4>
                  <p className="text-sm text-muted-foreground">Baixe uma cópia de todos os seus dados</p>
                </div>
                <Button variant="outline" onClick={handleExportData} data-testid="button-export-data">
                  <Download className="h-4 w-4 mr-2" />
                  Exportar
                </Button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-destructive">Excluir conta</h4>
                  <p className="text-sm text-muted-foreground">Remover permanentemente sua conta e dados</p>
                </div>
                <Button variant="destructive" onClick={handleDeleteAccount} data-testid="button-delete-account">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Excluir
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}