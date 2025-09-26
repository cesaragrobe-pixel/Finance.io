import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { CalendarIcon, TrendingUp, TrendingDown, DollarSign, ArrowDownCircle, ArrowUpCircle } from "lucide-react"
import { FinancialChart } from "@/components/FinancialChart"

// Mock data específico para Fluxo de Caixa Direto
const directCashFlowData = {
  periodo: "Janeiro - Junho 2024",
  saldoInicial: 180000,
  entradas: [
    { categoria: "Vendas à Vista", valor: 520000, tipo: "Operacional" },
    { categoria: "Recebimento de Clientes", valor: 385000, tipo: "Operacional" },
    { categoria: "Empréstimos Bancários", valor: 150000, tipo: "Financiamento" },
    { categoria: "Venda de Ativos", valor: 45000, tipo: "Investimento" },
    { categoria: "Rendimentos Financeiros", valor: 28000, tipo: "Operacional" },
    { categoria: "Outras Receitas", valor: 22000, tipo: "Operacional" }
  ],
  saidas: [
    { categoria: "Fornecedores", valor: 245000, tipo: "Operacional" },
    { categoria: "Folha de Pagamento", valor: 195000, tipo: "Operacional" },
    { categoria: "Impostos e Taxas", valor: 85000, tipo: "Operacional" },
    { categoria: "Financiamentos", valor: 65000, tipo: "Financiamento" },
    { categoria: "Despesas Operacionais", valor: 125000, tipo: "Operacional" },
    { categoria: "Investimentos", valor: 75000, tipo: "Investimento" },
    { categoria: "Dividendos", valor: 40000, tipo: "Financiamento" }
  ],
  saldoFinal: 400000
}

const weeklyDirectFlow = [
  { name: 'Sem 1', entradas: 185000, saidas: 142000, saldoLiquido: 43000 },
  { name: 'Sem 2', entradas: 210000, saidas: 158000, saldoLiquido: 52000 },
  { name: 'Sem 3', entradas: 175000, saidas: 135000, saldoLiquido: 40000 },
  { name: 'Sem 4', entradas: 195000, saidas: 165000, saldoLiquido: 30000 },
  { name: 'Sem 5', entradas: 220000, saidas: 185000, saldoLiquido: 35000 },
  { name: 'Sem 6', entradas: 165000, saidas: 145000, saldoLiquido: 20000 },
]

const operationalFlow = [
  { name: 'Jan', recebimentos: 145000, pagamentos: 125000, liquido: 20000 },
  { name: 'Fev', recebimentos: 160000, pagamentos: 135000, liquido: 25000 },
  { name: 'Mar', recebimentos: 175000, pagamentos: 148000, liquido: 27000 },
  { name: 'Abr', recebimentos: 165000, pagamentos: 152000, liquido: 13000 },
  { name: 'Mai', recebimentos: 185000, pagamentos: 165000, liquido: 20000 },
  { name: 'Jun', recebimentos: 220000, pagamentos: 185000, liquido: 35000 },
]

export default function CashFlowDirectPage() {
  const [selectedPeriod, setSelectedPeriod] = useState("2024-h1")
  const [selectedView, setSelectedView] = useState("summary")

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(value)
  }

  const totalEntradas = directCashFlowData.entradas.reduce((sum, item) => sum + item.valor, 0)
  const totalSaidas = directCashFlowData.saidas.reduce((sum, item) => sum + item.valor, 0)
  const fluxoLiquidoPeriodo = totalEntradas - totalSaidas
  const saldoFinalCalculado = directCashFlowData.saldoInicial + fluxoLiquidoPeriodo

  const getTypeColor = (tipo: string) => {
    switch (tipo) {
      case "Operacional": return "default"
      case "Investimento": return "secondary" 
      case "Financiamento": return "outline"
      default: return "default"
    }
  }

  const getTypeIcon = (tipo: string) => {
    switch (tipo) {
      case "Operacional": return <DollarSign className="h-4 w-4" />
      case "Investimento": return <TrendingUp className="h-4 w-4" />
      case "Financiamento": return <ArrowUpCircle className="h-4 w-4" />
      default: return <DollarSign className="h-4 w-4" />
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Fluxo de Caixa Direto</h1>
          <p className="text-muted-foreground">Acompanhamento de recebimentos e pagamentos efetivos</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-48" data-testid="select-period">
              <CalendarIcon className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2024-h1">1º Semestre 2024</SelectItem>
              <SelectItem value="2024-q2">2º Trimestre 2024</SelectItem>
              <SelectItem value="2024-q1">1º Trimestre 2024</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Cards Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo Inicial</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(directCashFlowData.saldoInicial)}</div>
            <p className="text-xs text-muted-foreground">Caixa + Bancos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Entradas</CardTitle>
            <ArrowUpCircle className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-2">{formatCurrency(totalEntradas)}</div>
            <p className="text-xs text-muted-foreground">Recebimentos efetivos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Saídas</CardTitle>
            <ArrowDownCircle className="h-4 w-4 text-chart-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-4">{formatCurrency(totalSaidas)}</div>
            <p className="text-xs text-muted-foreground">Pagamentos efetivos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo Final</CardTitle>
            {fluxoLiquidoPeriodo >= 0 ? (
              <TrendingUp className="h-4 w-4 text-chart-2" />
            ) : (
              <TrendingDown className="h-4 w-4 text-chart-4" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${fluxoLiquidoPeriodo >= 0 ? 'text-chart-2' : 'text-chart-4'}`}>
              {formatCurrency(saldoFinalCalculado)}
            </div>
            <p className="text-xs text-muted-foreground">
              Fluxo líquido: {formatCurrency(fluxoLiquidoPeriodo)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="detailed" className="space-y-4">
        <TabsList>
          <TabsTrigger value="detailed" data-testid="tab-detailed">Detalhado</TabsTrigger>
          <TabsTrigger value="weekly" data-testid="tab-weekly">Semanal</TabsTrigger>
          <TabsTrigger value="operational" data-testid="tab-operational">Operacional</TabsTrigger>
          <TabsTrigger value="charts" data-testid="tab-charts">Gráficos</TabsTrigger>
        </TabsList>

        <TabsContent value="detailed" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Entradas */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <ArrowUpCircle className="h-5 w-5 text-chart-2" />
                    Entradas de Caixa
                  </CardTitle>
                  <div className="text-xl font-bold text-chart-2">
                    {formatCurrency(totalEntradas)}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {directCashFlowData.entradas.map((entrada, index) => (
                  <div key={index} className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3">
                      {getTypeIcon(entrada.tipo)}
                      <div>
                        <div className="font-medium">{entrada.categoria}</div>
                        <Badge variant={getTypeColor(entrada.tipo)} className="text-xs">
                          {entrada.tipo}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{formatCurrency(entrada.valor)}</div>
                      <div className="text-xs text-muted-foreground">
                        {((entrada.valor / totalEntradas) * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Saídas */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <ArrowDownCircle className="h-5 w-5 text-chart-4" />
                    Saídas de Caixa
                  </CardTitle>
                  <div className="text-xl font-bold text-chart-4">
                    {formatCurrency(totalSaidas)}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {directCashFlowData.saidas.map((saida, index) => (
                  <div key={index} className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3">
                      {getTypeIcon(saida.tipo)}
                      <div>
                        <div className="font-medium">{saida.categoria}</div>
                        <Badge variant={getTypeColor(saida.tipo)} className="text-xs">
                          {saida.tipo}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{formatCurrency(saida.valor)}</div>
                      <div className="text-xs text-muted-foreground">
                        {((saida.valor / totalSaidas) * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="weekly" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Fluxo de Caixa Semanal</CardTitle>
              <p className="text-sm text-muted-foreground">
                Análise semanal de entradas, saídas e saldo líquido
              </p>
            </CardHeader>
            <CardContent>
              <FinancialChart
                title="Fluxo Semanal - Método Direto"
                data={weeklyDirectFlow.map(week => ({
                  name: week.name,
                  'Entradas': week.entradas,
                  'Saídas': week.saidas,
                  'Saldo Líquido': week.saldoLiquido
                }))}
                type="bar"
                height={400}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="operational" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Fluxo Operacional Mensal</CardTitle>
              <p className="text-sm text-muted-foreground">
                Foco exclusivo nas atividades operacionais da empresa
              </p>
            </CardHeader>
            <CardContent>
              <FinancialChart
                title="Fluxo Operacional - Recebimentos vs Pagamentos"
                data={operationalFlow.map(item => ({
                  name: item.name,
                  'Recebimentos': item.recebimentos,
                  'Pagamentos': item.pagamentos,
                  'Líquido Operacional': item.liquido
                }))}
                type="line"
                height={400}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="charts" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FinancialChart
              title="Composição das Entradas"
              data={directCashFlowData.entradas.map(item => ({
                name: item.categoria,
                value: item.valor
              }))}
              type="pie"
              height={350}
            />
            
            <FinancialChart
              title="Composição das Saídas"
              data={directCashFlowData.saidas.map(item => ({
                name: item.categoria,
                value: item.valor
              }))}
              type="pie"
              height={350}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}