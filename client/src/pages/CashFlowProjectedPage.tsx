import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { CalendarIcon, TrendingUp, TrendingDown, Target, CheckCircle, Clock, AlertCircle } from "lucide-react"
import { FinancialChart } from "@/components/FinancialChart"

// Mock data específico para Fluxo de Caixa Projetado
const projectedCashFlowData = {
  periodoBase: "Junho 2024",
  saldoAtual: 400000,
  saldoCaixaBancos: {
    caixaPrincipal: 45000,
    bancoBradesco: 285000,
    bancoItau: 70000
  },
  
  contasReceber: [
    { cliente: "Empresa XYZ Ltda", valor: 85000, vencimento: "2024-07-05", status: "Em aberto", diasRestantes: 4 },
    { cliente: "ABC Comércio", valor: 42000, vencimento: "2024-07-12", status: "Em aberto", diasRestantes: 11 },
    { cliente: "Tech Solutions", valor: 125000, vencimento: "2024-07-18", status: "Em aberto", diasRestantes: 17 },
    { cliente: "Distribuidora Norte", valor: 68000, vencimento: "2024-07-25", status: "Em aberto", diasRestantes: 24 },
    { cliente: "Varejo Sul", valor: 93000, vencimento: "2024-08-02", status: "Em aberto", diasRestantes: 32 },
    { cliente: "Indústria Oeste", valor: 156000, vencimento: "2024-08-15", status: "Em aberto", diasRestantes: 45 },
    { cliente: "Comercial Leste", valor: 74000, vencimento: "2024-08-28", status: "Em aberto", diasRestantes: 58 },
    { cliente: "Serviços Centro", valor: 189000, vencimento: "2024-09-10", status: "Em aberto", diasRestantes: 71 },
    { cliente: "Grupo Empresarial", valor: 67000, vencimento: "2024-09-22", status: "Em aberto", diasRestantes: 83 },
    { cliente: "Corporação Alpha", valor: 134000, vencimento: "2024-10-05", status: "Em aberto", diasRestantes: 96 }
  ],
  
  contasPagar: [
    { fornecedor: "Fornecedor A", valor: 35000, vencimento: "2024-07-08", categoria: "Matéria Prima", diasRestantes: 7 },
    { fornecedor: "Energia Elétrica", valor: 12000, vencimento: "2024-07-10", categoria: "Utilidades", diasRestantes: 9 },
    { fornecedor: "Folha de Pagamento", valor: 95000, vencimento: "2024-07-15", categoria: "Pessoal", diasRestantes: 14 },
    { fornecedor: "Aluguel Escritório", valor: 18000, vencimento: "2024-07-20", categoria: "Administrativo", diasRestantes: 19 },
    { fornecedor: "Fornecedor B", valor: 52000, vencimento: "2024-07-28", categoria: "Insumos", diasRestantes: 27 },
    { fornecedor: "Banco - Financiamento", valor: 28000, vencimento: "2024-08-05", categoria: "Financeiro", diasRestantes: 35 },
    { fornecedor: "Impostos Federais", valor: 45000, vencimento: "2024-08-10", categoria: "Tributos", diasRestantes: 40 },
    { fornecedor: "Folha de Pagamento", valor: 95000, vencimento: "2024-08-15", categoria: "Pessoal", diasRestantes: 45 },
    { fornecedor: "Fornecedor C", valor: 73000, vencimento: "2024-08-25", categoria: "Matéria Prima", diasRestantes: 55 },
    { fornecedor: "Marketing Digital", valor: 15000, vencimento: "2024-09-02", categoria: "Marketing", diasRestantes: 63 },
    { fornecedor: "Manutenção", valor: 22000, vencimento: "2024-09-12", categoria: "Operacional", diasRestantes: 73 },
    { fornecedor: "Folha de Pagamento", valor: 95000, vencimento: "2024-09-15", categoria: "Pessoal", diasRestantes: 76 }
  ]
}

// Função para calcular saldo projetado baseado em vencimentos
const calculateProjectedBalance = (days: number) => {
  let receitas = 0
  let pagamentos = 0
  
  projectedCashFlowData.contasReceber.forEach(conta => {
    if (conta.diasRestantes <= days) {
      receitas += conta.valor
    }
  })
  
  projectedCashFlowData.contasPagar.forEach(conta => {
    if (conta.diasRestantes <= days) {
      pagamentos += conta.valor
    }
  })
  
  return projectedCashFlowData.saldoAtual + receitas - pagamentos
}

const projectionTimeline = [
  { name: '7 dias', saldoProjetado: calculateProjectedBalance(7) },
  { name: '15 dias', saldoProjetado: calculateProjectedBalance(15) },
  { name: '30 dias', saldoProjetado: calculateProjectedBalance(30) },
  { name: '60 dias', saldoProjetado: calculateProjectedBalance(60) },
  { name: '90 dias', saldoProjetado: calculateProjectedBalance(90) },
  { name: '180 dias', saldoProjetado: calculateProjectedBalance(180) },
]

const monthlyProjection = [
  { name: 'Jul', saldoProjetado: calculateProjectedBalance(30) },
  { name: 'Ago', saldoProjetado: calculateProjectedBalance(60) },
  { name: 'Set', saldoProjetado: calculateProjectedBalance(90) },
  { name: 'Out', saldoProjetado: calculateProjectedBalance(120) },
  { name: 'Nov', saldoProjetado: calculateProjectedBalance(150) },
  { name: 'Dez', saldoProjetado: calculateProjectedBalance(180) },
]

export default function CashFlowProjectedPage() {
  const [selectedPeriod, setSelectedPeriod] = useState("90-days")
  const [includeScenarios, setIncludeScenarios] = useState(false)

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(value)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  const getTotalContasReceber = () => {
    return projectedCashFlowData.contasReceber.reduce((sum, conta) => sum + conta.valor, 0)
  }

  const getTotalContasPagar = () => {
    return projectedCashFlowData.contasPagar.reduce((sum, conta) => sum + conta.valor, 0)
  }

  const getSaldoFinalProjetado = () => {
    return projectedCashFlowData.saldoAtual + getTotalContasReceber() - getTotalContasPagar()
  }

  const getStatusColor = (diasRestantes: number) => {
    if (diasRestantes <= 7) return "destructive"
    if (diasRestantes <= 30) return "secondary"
    return "outline"
  }

  const getStatusIcon = (diasRestantes: number) => {
    if (diasRestantes <= 7) return <AlertCircle className="h-4 w-4" />
    if (diasRestantes <= 30) return <Clock className="h-4 w-4" />
    return <CheckCircle className="h-4 w-4" />
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Fluxo de Caixa Projetado</h1>
          <p className="text-muted-foreground">Projeção baseada em contas a receber e pagar em aberto</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-48" data-testid="select-period">
              <CalendarIcon className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="90-days">Próximos 90 dias</SelectItem>
              <SelectItem value="180-days">Próximos 6 meses</SelectItem>
              <SelectItem value="12-months">Próximos 12 meses</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Cards Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo Atual</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(projectedCashFlowData.saldoAtual)}</div>
            <p className="text-xs text-muted-foreground">Caixa + Bancos</p>
          </CardContent>
        </Card>

        <Card className="border-chart-2/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Contas a Receber</CardTitle>
            <TrendingUp className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-2">
              {formatCurrency(getTotalContasReceber())}
            </div>
            <p className="text-xs text-muted-foreground">
              {projectedCashFlowData.contasReceber.length} contas em aberto
            </p>
          </CardContent>
        </Card>

        <Card className="border-chart-4/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Contas a Pagar</CardTitle>
            <TrendingDown className="h-4 w-4 text-chart-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-4">
              {formatCurrency(getTotalContasPagar())}
            </div>
            <p className="text-xs text-muted-foreground">
              {projectedCashFlowData.contasPagar.length} contas em aberto
            </p>
          </CardContent>
        </Card>

        <Card className="border-chart-1/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo Projetado</CardTitle>
            <CheckCircle className="h-4 w-4 text-chart-1" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-1">
              {formatCurrency(getSaldoFinalProjetado())}
            </div>
            <p className="text-xs text-muted-foreground">
              Resultado líquido projetado
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="projections" className="space-y-4">
        <TabsList>
          <TabsTrigger value="projections" data-testid="tab-projections">Projeções</TabsTrigger>
          <TabsTrigger value="receivables" data-testid="tab-receivables">Contas a Receber</TabsTrigger>
          <TabsTrigger value="payables" data-testid="tab-payables">Contas a Pagar</TabsTrigger>
          <TabsTrigger value="timeline" data-testid="tab-timeline">Linha do Tempo</TabsTrigger>
        </TabsList>

        <TabsContent value="projections" className="space-y-4">
          <div className="space-y-4">
            {/* Opção de Cenários Futuros */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Configurações de Projeção</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      Controles para personalizar as projeções
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="scenarios" 
                      checked={includeScenarios}
                      onCheckedChange={(checked) => setIncludeScenarios(checked as boolean)}
                      disabled={true}
                    />
                    <label 
                      htmlFor="scenarios" 
                      className="text-sm text-muted-foreground cursor-not-allowed"
                    >
                      Incluir cenários de projeção
                    </label>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="p-4 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <AlertCircle className="h-4 w-4" />
                    <span>
                      <strong>Cenários futuros:</strong> Funcionalidade será implementada no módulo de planejamento
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Por enquanto, as projeções consideram apenas contas a receber e pagar com datas de vencimento
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Projeção por Período</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Evolução do saldo baseada em vencimentos das contas
                </p>
              </CardHeader>
              <CardContent>
                <FinancialChart
                  title="Saldo Projetado por Período"
                  data={projectionTimeline}
                  type="line"
                  height={400}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Projeção Mensal</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Saldo projetado mês a mês considerando vencimentos
                </p>
              </CardHeader>
              <CardContent>
                <FinancialChart
                  title="Evolução Mensal do Saldo"
                  data={monthlyProjection}
                  type="bar"
                  height={400}
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="receivables" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Contas a Receber em Aberto</CardTitle>
              <p className="text-sm text-muted-foreground">
                Lista de recebimentos pendentes ordenados por vencimento
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {projectedCashFlowData.contasReceber
                  .sort((a, b) => a.diasRestantes - b.diasRestantes)
                  .map((conta, index) => (
                  <div key={index} className="flex justify-between items-center p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(conta.diasRestantes)}
                      <div>
                        <div className="font-medium">{conta.cliente}</div>
                        <div className="text-sm text-muted-foreground">
                          Vence em {conta.diasRestantes} dias ({formatDate(conta.vencimento)})
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-chart-2">{formatCurrency(conta.valor)}</div>
                      <Badge variant={getStatusColor(conta.diasRestantes)} className="text-xs">
                        {conta.diasRestantes <= 7 ? 'Urgente' : conta.diasRestantes <= 30 ? 'Próximo' : 'Normal'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payables" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Contas a Pagar em Aberto</CardTitle>
              <p className="text-sm text-muted-foreground">
                Lista de pagamentos pendentes ordenados por vencimento
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {projectedCashFlowData.contasPagar
                  .sort((a, b) => a.diasRestantes - b.diasRestantes)
                  .map((conta, index) => (
                  <div key={index} className="flex justify-between items-center p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(conta.diasRestantes)}
                      <div>
                        <div className="font-medium">{conta.fornecedor}</div>
                        <div className="text-sm text-muted-foreground">
                          Vence em {conta.diasRestantes} dias ({formatDate(conta.vencimento)})
                        </div>
                        <Badge variant="outline" className="text-xs mt-1">
                          {conta.categoria}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-chart-4">{formatCurrency(conta.valor)}</div>
                      <Badge variant={getStatusColor(conta.diasRestantes)} className="text-xs">
                        {conta.diasRestantes <= 7 ? 'Urgente' : conta.diasRestantes <= 30 ? 'Próximo' : 'Normal'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timeline" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Linha do Tempo de Vencimentos</CardTitle>
              <p className="text-sm text-muted-foreground">
                Cronograma de recebimentos e pagamentos nos próximos meses
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <FinancialChart
                    title="Recebimentos por Mês"
                    data={[
                      { name: 'Jul', value: projectedCashFlowData.contasReceber.filter(c => c.diasRestantes <= 30).reduce((s, c) => s + c.valor, 0) },
                      { name: 'Ago', value: projectedCashFlowData.contasReceber.filter(c => c.diasRestantes > 30 && c.diasRestantes <= 60).reduce((s, c) => s + c.valor, 0) },
                      { name: 'Set', value: projectedCashFlowData.contasReceber.filter(c => c.diasRestantes > 60 && c.diasRestantes <= 90).reduce((s, c) => s + c.valor, 0) },
                      { name: 'Out', value: projectedCashFlowData.contasReceber.filter(c => c.diasRestantes > 90).reduce((s, c) => s + c.valor, 0) },
                    ]}
                    type="bar"
                    color="hsl(var(--chart-2))"
                    height={300}
                  />
                  
                  <FinancialChart
                    title="Pagamentos por Mês"
                    data={[
                      { name: 'Jul', value: projectedCashFlowData.contasPagar.filter(c => c.diasRestantes <= 30).reduce((s, c) => s + c.valor, 0) },
                      { name: 'Ago', value: projectedCashFlowData.contasPagar.filter(c => c.diasRestantes > 30 && c.diasRestantes <= 60).reduce((s, c) => s + c.valor, 0) },
                      { name: 'Set', value: projectedCashFlowData.contasPagar.filter(c => c.diasRestantes > 60 && c.diasRestantes <= 90).reduce((s, c) => s + c.valor, 0) },
                      { name: 'Out', value: projectedCashFlowData.contasPagar.filter(c => c.diasRestantes > 90).reduce((s, c) => s + c.valor, 0) },
                    ]}
                    type="bar"
                    color="hsl(var(--chart-4))"
                    height={300}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}