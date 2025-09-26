import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { CalendarIcon, TrendingUp, TrendingDown, Target, AlertTriangle, CheckCircle } from "lucide-react"
import { FinancialChart } from "@/components/FinancialChart"

// Mock data específico para Fluxo de Caixa Projetado
const projectedCashFlowData = {
  periodoBase: "Junho 2024",
  saldoAtual: 400000,
  
  cenarios: {
    otimista: {
      nome: "Cenário Otimista",
      probabilidade: 25,
      crescimentoReceitas: 15,
      eficienciaOperacional: 8
    },
    realista: {
      nome: "Cenário Realista", 
      probabilidade: 50,
      crescimentoReceitas: 8,
      eficienciaOperacional: 3
    },
    pessimista: {
      nome: "Cenário Pessimista",
      probabilidade: 25,
      crescimentoReceitas: -2,
      eficienciaOperacional: -5
    }
  },
  
  projecoes: {
    7: { otimista: 485000, realista: 445000, pessimista: 385000 },
    15: { otimista: 520000, realista: 465000, pessimista: 365000 },
    30: { otimista: 580000, realista: 520000, pessimista: 420000 },
    60: { otimista: 685000, realista: 580000, pessimista: 465000 },
    90: { otimista: 785000, realista: 650000, pessimista: 520000 },
    180: { otimista: 950000, realista: 780000, pessimista: 580000 }
  },
  
  premissas: [
    { categoria: "Receitas", item: "Crescimento mensal médio", otimista: "12%", realista: "6%", pessimista: "-1%" },
    { categoria: "Receitas", item: "Novos clientes/mês", otimista: "25", realista: "15", pessimista: "5" },
    { categoria: "Custos", item: "Otimização operacional", otimista: "8%", realista: "3%", pessimista: "-5%" },
    { categoria: "Custos", item: "Inflação de insumos", otimista: "2%", realista: "4%", pessimista: "7%" },
    { categoria: "Investimentos", item: "Expansão prevista", otimista: "R$ 200K", realista: "R$ 120K", pessimista: "R$ 50K" },
    { categoria: "Financiamento", item: "Necessidade crédito", otimista: "0%", realista: "15%", pessimista: "35%" }
  ],
  
  riscos: [
    { risco: "Inadimplência elevada", impacto: "Alto", probabilidade: "Média", mitigacao: "Análise rigorosa de crédito" },
    { risco: "Atraso de grandes clientes", impacto: "Alto", probabilidade: "Baixa", mitigacao: "Diversificação da carteira" },
    { risco: "Alta dos juros", impacto: "Médio", probabilidade: "Alta", mitigacao: "Antecipação de financiamentos" },
    { risco: "Queda na demanda", impacto: "Alto", probabilidade: "Baixa", mitigacao: "Flexibilidade operacional" }
  ]
}

const projectionTimeline = [
  { name: '7 dias', otimista: 485000, realista: 445000, pessimista: 385000 },
  { name: '15 dias', otimista: 520000, realista: 465000, pessimista: 365000 },
  { name: '30 dias', otimista: 580000, realista: 520000, pessimista: 420000 },
  { name: '60 dias', otimista: 685000, realista: 580000, pessimista: 465000 },
  { name: '90 dias', otimista: 785000, realista: 650000, pessimista: 520000 },
  { name: '180 dias', otimista: 950000, realista: 780000, pessimista: 580000 },
]

const monthlyProjection = [
  { name: 'Jul', otimista: 520000, realista: 465000, pessimista: 420000 },
  { name: 'Ago', otimista: 585000, realista: 485000, pessimista: 385000 },
  { name: 'Set', otimista: 650000, realista: 520000, pessimista: 365000 },
  { name: 'Out', otimista: 720000, realista: 565000, pessimista: 385000 },
  { name: 'Nov', otimista: 795000, realista: 615000, pessimista: 420000 },
  { name: 'Dez', otimista: 875000, realista: 680000, pessimista: 465000 },
]

export default function CashFlowProjectedPage() {
  const [selectedScenario, setSelectedScenario] = useState("realista")
  const [selectedPeriod, setSelectedPeriod] = useState("90-days")

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(value)
  }

  const formatPercentage = (value: number) => `${value > 0 ? '+' : ''}${value}%`

  const getScenarioColor = (cenario: string) => {
    switch (cenario) {
      case "otimista": return "text-chart-2"
      case "realista": return "text-chart-1"
      case "pessimista": return "text-chart-4"
      default: return "text-foreground"
    }
  }

  const getRiskColor = (nivel: string) => {
    switch (nivel) {
      case "Alto": return "destructive"
      case "Médio": return "secondary"
      case "Baixo": return "outline"
      default: return "outline"
    }
  }

  const getRiskIcon = (nivel: string) => {
    switch (nivel) {
      case "Alto": return <AlertTriangle className="h-4 w-4" />
      case "Médio": return <Target className="h-4 w-4" />
      case "Baixo": return <CheckCircle className="h-4 w-4" />
      default: return <Target className="h-4 w-4" />
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Fluxo de Caixa Projetado</h1>
          <p className="text-muted-foreground">Projeções e cenários futuros baseados em premissas estratégicas</p>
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

      {/* Cards dos Cenários */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo Atual</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(projectedCashFlowData.saldoAtual)}</div>
            <p className="text-xs text-muted-foreground">Base para projeções</p>
          </CardContent>
        </Card>

        <Card className="border-chart-2/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cenário Otimista</CardTitle>
            <TrendingUp className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-2">
              {formatCurrency(projectedCashFlowData.projecoes[90].otimista)}
            </div>
            <p className="text-xs text-muted-foreground">
              {projectedCashFlowData.cenarios.otimista.probabilidade}% probabilidade - 90d
            </p>
          </CardContent>
        </Card>

        <Card className="border-chart-1/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cenário Realista</CardTitle>
            <Target className="h-4 w-4 text-chart-1" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-1">
              {formatCurrency(projectedCashFlowData.projecoes[90].realista)}
            </div>
            <p className="text-xs text-muted-foreground">
              {projectedCashFlowData.cenarios.realista.probabilidade}% probabilidade - 90d
            </p>
          </CardContent>
        </Card>

        <Card className="border-chart-4/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cenário Pessimista</CardTitle>
            <TrendingDown className="h-4 w-4 text-chart-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-4">
              {formatCurrency(projectedCashFlowData.projecoes[90].pessimista)}
            </div>
            <p className="text-xs text-muted-foreground">
              {projectedCashFlowData.cenarios.pessimista.probabilidade}% probabilidade - 90d
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="projections" className="space-y-4">
        <TabsList>
          <TabsTrigger value="projections" data-testid="tab-projections">Projeções</TabsTrigger>
          <TabsTrigger value="scenarios" data-testid="tab-scenarios">Cenários</TabsTrigger>
          <TabsTrigger value="assumptions" data-testid="tab-assumptions">Premissas</TabsTrigger>
          <TabsTrigger value="risks" data-testid="tab-risks">Riscos</TabsTrigger>
        </TabsList>

        <TabsContent value="projections" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Projeção por Período</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Evolução projetada do saldo de caixa nos três cenários
                </p>
              </CardHeader>
              <CardContent>
                <FinancialChart
                  title="Fluxo de Caixa Projetado - Todos os Cenários"
                  data={projectionTimeline.map(item => ({
                    name: item.name,
                    'Otimista': item.otimista,
                    'Realista': item.realista,
                    'Pessimista': item.pessimista
                  }))}
                  type="line"
                  height={400}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Projeção Mensal Detalhada</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Saldo projetado mês a mês para os próximos 6 meses
                </p>
              </CardHeader>
              <CardContent>
                <FinancialChart
                  title="Evolução Mensal por Cenário"
                  data={monthlyProjection.map(item => ({
                    name: item.name,
                    'Otimista': item.otimista,
                    'Realista': item.realista,
                    'Pessimista': item.pessimista
                  }))}
                  type="bar"
                  height={400}
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="scenarios" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {Object.entries(projectedCashFlowData.cenarios).map(([key, cenario]) => (
              <Card key={key} className={`border-2 ${key === 'otimista' ? 'border-chart-2/20' : key === 'realista' ? 'border-chart-1/20' : 'border-chart-4/20'}`}>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${getScenarioColor(key)}`}>
                    {key === 'otimista' ? <TrendingUp className="h-5 w-5" /> : 
                     key === 'realista' ? <Target className="h-5 w-5" /> : 
                     <TrendingDown className="h-5 w-5" />}
                    {cenario.nome}
                  </CardTitle>
                  <div className="text-sm text-muted-foreground">
                    Probabilidade: {cenario.probabilidade}%
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Crescimento Receitas:</span>
                      <span className={`font-medium ${cenario.crescimentoReceitas >= 0 ? 'text-chart-2' : 'text-chart-4'}`}>
                        {formatPercentage(cenario.crescimentoReceitas)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Eficiência Operacional:</span>
                      <span className={`font-medium ${cenario.eficienciaOperacional >= 0 ? 'text-chart-2' : 'text-chart-4'}`}>
                        {formatPercentage(cenario.eficienciaOperacional)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-2 pt-4 border-t">
                    <h4 className="font-medium text-sm">Projeções:</h4>
                    <div className="text-xs space-y-1">
                      <div className="flex justify-between">
                        <span>30 dias:</span>
                        <span className="font-medium">{formatCurrency(projectedCashFlowData.projecoes[30][key as keyof typeof projectedCashFlowData.projecoes[30]])}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>90 dias:</span>
                        <span className="font-medium">{formatCurrency(projectedCashFlowData.projecoes[90][key as keyof typeof projectedCashFlowData.projecoes[90]])}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>180 dias:</span>
                        <span className="font-medium">{formatCurrency(projectedCashFlowData.projecoes[180][key as keyof typeof projectedCashFlowData.projecoes[180]])}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="assumptions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Premissas dos Cenários</CardTitle>
              <p className="text-sm text-muted-foreground">
                Bases utilizadas para construção das projeções
              </p>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2 font-medium">Categoria</th>
                      <th className="text-left p-2 font-medium">Variável</th>
                      <th className="text-left p-2 font-medium text-chart-2">Otimista</th>
                      <th className="text-left p-2 font-medium text-chart-1">Realista</th>
                      <th className="text-left p-2 font-medium text-chart-4">Pessimista</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projectedCashFlowData.premissas.map((premissa, index) => (
                      <tr key={index} className="border-b">
                        <td className="p-2">
                          <Badge variant="outline" className="text-xs">
                            {premissa.categoria}
                          </Badge>
                        </td>
                        <td className="p-2 font-medium">{premissa.item}</td>
                        <td className="p-2 text-chart-2">{premissa.otimista}</td>
                        <td className="p-2 text-chart-1">{premissa.realista}</td>
                        <td className="p-2 text-chart-4">{premissa.pessimista}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="risks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Análise de Riscos</CardTitle>
              <p className="text-sm text-muted-foreground">
                Principais riscos que podem impactar as projeções
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {projectedCashFlowData.riscos.map((risco, index) => (
                  <div key={index} className="p-4 rounded-lg border bg-card">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getRiskIcon(risco.impacto)}
                        <h4 className="font-medium">{risco.risco}</h4>
                      </div>
                      <div className="flex gap-2">
                        <Badge variant={getRiskColor(risco.impacto)}>
                          {risco.impacto} Impacto
                        </Badge>
                        <Badge variant="outline">
                          {risco.probabilidade} Prob.
                        </Badge>
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      <strong>Mitigação:</strong> {risco.mitigacao}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}