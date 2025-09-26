import { useState } from "react"
import { CalendarIcon, Download, ArrowUpCircle, ArrowDownCircle, Wallet } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FinancialChart } from "@/components/FinancialChart"

// Mock data para Fluxo de Caixa
const cashFlowData = {
  saldoInicial: 180000,
  entradas: [
    { categoria: "Vendas à Vista", valor: 320000 },
    { categoria: "Recebimento de Clientes", valor: 185000 },
    { categoria: "Empréstimos", valor: 50000 },
    { categoria: "Outras Receitas", valor: 15000 }
  ],
  saidas: [
    { categoria: "Fornecedores", valor: 145000 },
    { categoria: "Folha de Pagamento", valor: 95000 },
    { categoria: "Impostos", valor: 45000 },
    { categoria: "Financiamentos", valor: 25000 },
    { categoria: "Despesas Operacionais", valor: 65000 }
  ],
  saldoFinal: 425000
}

const weeklyFlow = [
  { name: 'Sem 1', entradas: 120000, saidas: 85000, saldo: 35000 },
  { name: 'Sem 2', entradas: 145000, saidas: 92000, saldo: 53000 },
  { name: 'Sem 3', entradas: 108000, saidas: 78000, saldo: 30000 },
  { name: 'Sem 4', entradas: 167000, saidas: 120000, saldo: 47000 },
]

const projectionData = [
  { name: '7 dias', valor: 425000 },
  { name: '15 dias', valor: 385000 },
  { name: '30 dias', valor: 445000 },
  { name: '60 dias', valor: 520000 },
  { name: '90 dias', valor: 580000 },
]

export default function CashFlowPage() {
  const [selectedMethod, setSelectedMethod] = useState("direto")
  const [selectedPeriod, setSelectedPeriod] = useState("current-month")

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(value)
  }

  const totalEntradas = cashFlowData.entradas.reduce((sum, item) => sum + item.valor, 0)
  const totalSaidas = cashFlowData.saidas.reduce((sum, item) => sum + item.valor, 0)
  const fluxoLiquido = totalEntradas - totalSaidas

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Fluxo de Caixa</h1>
          <p className="text-muted-foreground">Controle completo das entradas e saídas financeiras</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-48" data-testid="select-period">
              <CalendarIcon className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="current-month">Mês Atual</SelectItem>
              <SelectItem value="last-month">Mês Anterior</SelectItem>
              <SelectItem value="current-quarter">Trimestre Atual</SelectItem>
              <SelectItem value="last-quarter">Trimestre Anterior</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" data-testid="button-export-cashflow">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Resumo do Fluxo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Saldo Inicial</p>
                <h3 className="text-2xl font-bold mt-2">{formatCurrency(cashFlowData.saldoInicial)}</h3>
              </div>
              <Wallet className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Entradas</p>
                <h3 className="text-2xl font-bold mt-2 text-chart-2">{formatCurrency(totalEntradas)}</h3>
              </div>
              <ArrowUpCircle className="h-8 w-8 text-chart-2" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Saídas</p>
                <h3 className="text-2xl font-bold mt-2 text-chart-4">{formatCurrency(totalSaidas)}</h3>
              </div>
              <ArrowDownCircle className="h-8 w-8 text-chart-4" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Saldo Final</p>
                <h3 className="text-2xl font-bold mt-2 text-primary">{formatCurrency(cashFlowData.saldoFinal)}</h3>
                <Badge variant={fluxoLiquido >= 0 ? "default" : "destructive"} className="mt-1">
                  {fluxoLiquido >= 0 ? "+" : ""}{formatCurrency(fluxoLiquido)}
                </Badge>
              </div>
              <Wallet className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs para diferentes visualizações */}
      <Tabs defaultValue="detailed" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="detailed">Detalhado</TabsTrigger>
          <TabsTrigger value="weekly">Semanal</TabsTrigger>
          <TabsTrigger value="projection">Projeção</TabsTrigger>
          <TabsTrigger value="charts">Gráficos</TabsTrigger>
        </TabsList>

        {/* Visão Detalhada */}
        <TabsContent value="detailed" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Entradas */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <ArrowUpCircle className="h-5 w-5 text-chart-2" />
                  Entradas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {cashFlowData.entradas.map((entrada, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-chart-2/5 rounded-lg">
                      <span className="text-sm font-medium">{entrada.categoria}</span>
                      <span className="font-semibold text-chart-2">{formatCurrency(entrada.valor)}</span>
                    </div>
                  ))}
                  <div className="pt-3 border-t">
                    <div className="flex justify-between items-center font-bold text-lg">
                      <span>Total Entradas</span>
                      <span className="text-chart-2">{formatCurrency(totalEntradas)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Saídas */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <ArrowDownCircle className="h-5 w-5 text-chart-4" />
                  Saídas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {cashFlowData.saidas.map((saida, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-chart-4/5 rounded-lg">
                      <span className="text-sm font-medium">{saida.categoria}</span>
                      <span className="font-semibold text-chart-4">({formatCurrency(saida.valor)})</span>
                    </div>
                  ))}
                  <div className="pt-3 border-t">
                    <div className="flex justify-between items-center font-bold text-lg">
                      <span>Total Saídas</span>
                      <span className="text-chart-4">({formatCurrency(totalSaidas)})</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Fluxo Semanal */}
        <TabsContent value="weekly" className="space-y-6">
          <FinancialChart
            title="Fluxo de Caixa Semanal"
            data={weeklyFlow.map(week => ({
              name: week.name,
              'Entradas': week.entradas,
              'Saídas': week.saidas,
              'Saldo': week.saldo
            }))}
            type="bar"
            height={400}
          />
        </TabsContent>

        {/* Projeção */}
        <TabsContent value="projection" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Projeção de Fluxo de Caixa</CardTitle>
            </CardHeader>
            <CardContent>
              <FinancialChart
                title="Projeção dos Próximos 90 Dias"
                data={projectionData}
                type="line"
                color="hsl(var(--chart-3))"
                height={350}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Gráficos */}
        <TabsContent value="charts" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FinancialChart
              title="Entradas por Categoria"
              data={cashFlowData.entradas.map(item => ({
                name: item.categoria,
                value: item.valor
              }))}
              type="pie"
              height={300}
            />
            
            <FinancialChart
              title="Saídas por Categoria"
              data={cashFlowData.saidas.map(item => ({
                name: item.categoria,
                value: item.valor
              }))}
              type="pie"
              height={300}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}