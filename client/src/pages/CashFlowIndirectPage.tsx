import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { CalendarIcon, TrendingUp, TrendingDown, Calculator, Plus, Minus } from "lucide-react"
import { FinancialChart } from "@/components/FinancialChart"

// Mock data específico para Fluxo de Caixa Indireto
const indirectCashFlowData = {
  periodo: "Janeiro - Junho 2024",
  lucroLiquido: 410400,
  
  ajustesNaoCaixa: [
    { item: "Depreciação", valor: 85000, tipo: "Adicionar", impacto: "positivo" },
    { item: "Amortização", valor: 25000, tipo: "Adicionar", impacto: "positivo" },
    { item: "Provisão para Devedores", valor: 15000, tipo: "Adicionar", impacto: "positivo" },
    { item: "Ganho na Venda de Ativo", valor: -8000, tipo: "Subtrair", impacto: "negativo" }
  ],
  
  mudancasCapitalGiro: [
    { item: "Aumento em Contas a Receber", valor: -45000, tipo: "Subtrair", impacto: "negativo" },
    { item: "Aumento em Estoques", valor: -22000, tipo: "Subtrair", impacto: "negativo" },
    { item: "Aumento em Fornecedores", valor: 18000, tipo: "Adicionar", impacto: "positivo" },
    { item: "Diminuição em Despesas a Pagar", valor: -12000, tipo: "Subtrair", impacto: "negativo" }
  ],
  
  atividadesInvestimento: [
    { item: "Compra de Equipamentos", valor: -125000, tipo: "Saída", impacto: "negativo" },
    { item: "Venda de Veículo", valor: 35000, tipo: "Entrada", impacto: "positivo" },
    { item: "Investimentos Financeiros", valor: -50000, tipo: "Saída", impacto: "negativo" }
  ],
  
  atividadesFinanciamento: [
    { item: "Empréstimos Obtidos", valor: 150000, tipo: "Entrada", impacto: "positivo" },
    { item: "Pagamento de Financiamentos", valor: -65000, tipo: "Saída", impacto: "negativo" },
    { item: "Pagamento de Dividendos", valor: -40000, tipo: "Saída", impacto: "negativo" }
  ]
}

const monthlyIndirectFlow = [
  { name: 'Jan', lucroLiquido: 62000, ajustes: 18000, capitalGiro: -8000, fluxoOperacional: 72000 },
  { name: 'Fev', lucroLiquido: 68000, ajustes: 20000, capitalGiro: -5000, fluxoOperacional: 83000 },
  { name: 'Mar', lucroLiquido: 74000, ajustes: 22000, capitalGiro: -12000, fluxoOperacional: 84000 },
  { name: 'Abr', lucroLiquido: 70000, ajustes: 19000, capitalGiro: -15000, fluxoOperacional: 74000 },
  { name: 'Mai', lucroLiquido: 78000, ajustes: 21000, capitalGiro: -8000, fluxoOperacional: 91000 },
  { name: 'Jun', lucroLiquido: 82000, ajustes: 18000, capitalGiro: -11000, fluxoOperacional: 89000 },
]

const cashFlowActivities = [
  { name: 'Operacional', valor: 478400 },
  { name: 'Investimento', valor: -140000 },
  { name: 'Financiamento', valor: 45000 }
]

export default function CashFlowIndirectPage() {
  const [selectedPeriod, setSelectedPeriod] = useState("2024-h1")

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(value)
  }

  // Cálculos do Fluxo Indireto
  const totalAjustes = indirectCashFlowData.ajustesNaoCaixa.reduce((sum, item) => sum + item.valor, 0)
  const totalCapitalGiro = indirectCashFlowData.mudancasCapitalGiro.reduce((sum, item) => sum + item.valor, 0)
  const fluxoOperacional = indirectCashFlowData.lucroLiquido + totalAjustes + totalCapitalGiro
  
  const totalInvestimento = indirectCashFlowData.atividadesInvestimento.reduce((sum, item) => sum + item.valor, 0)
  const totalFinanciamento = indirectCashFlowData.atividadesFinanciamento.reduce((sum, item) => sum + item.valor, 0)
  
  const fluxoLiquidoTotal = fluxoOperacional + totalInvestimento + totalFinanciamento

  const getImpactColor = (impacto: string) => {
    return impacto === "positivo" ? "text-chart-2" : "text-chart-4"
  }

  const getImpactIcon = (impacto: string) => {
    return impacto === "positivo" ? 
      <Plus className="h-4 w-4 text-chart-2" /> : 
      <Minus className="h-4 w-4 text-chart-4" />
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Fluxo de Caixa Indireto</h1>
          <p className="text-muted-foreground">Parte do lucro líquido com ajustes de itens não-caixa</p>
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
            <CardTitle className="text-sm font-medium">Lucro Líquido</CardTitle>
            <Calculator className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(indirectCashFlowData.lucroLiquido)}</div>
            <p className="text-xs text-muted-foreground">Base do cálculo</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fluxo Operacional</CardTitle>
            <TrendingUp className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-2">{formatCurrency(fluxoOperacional)}</div>
            <p className="text-xs text-muted-foreground">Após ajustes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Investimento</CardTitle>
            <TrendingDown className="h-4 w-4 text-chart-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-4">{formatCurrency(totalInvestimento)}</div>
            <p className="text-xs text-muted-foreground">Aplicações</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fluxo Líquido</CardTitle>
            {fluxoLiquidoTotal >= 0 ? (
              <TrendingUp className="h-4 w-4 text-chart-2" />
            ) : (
              <TrendingDown className="h-4 w-4 text-chart-4" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${fluxoLiquidoTotal >= 0 ? 'text-chart-2' : 'text-chart-4'}`}>
              {formatCurrency(fluxoLiquidoTotal)}
            </div>
            <p className="text-xs text-muted-foreground">Resultado final</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="calculation" className="space-y-4">
        <TabsList>
          <TabsTrigger value="calculation" data-testid="tab-calculation">Cálculo Indireto</TabsTrigger>
          <TabsTrigger value="monthly" data-testid="tab-monthly">Evolução Mensal</TabsTrigger>
          <TabsTrigger value="activities" data-testid="tab-activities">Por Atividade</TabsTrigger>
          <TabsTrigger value="charts" data-testid="tab-charts">Gráficos</TabsTrigger>
        </TabsList>

        <TabsContent value="calculation" className="space-y-4">
          <div className="space-y-6">
            {/* Ponto de Partida */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">1. Lucro Líquido do Período</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center text-xl">
                  <span>Lucro Líquido</span>
                  <span className="font-bold">{formatCurrency(indirectCashFlowData.lucroLiquido)}</span>
                </div>
              </CardContent>
            </Card>

            {/* Ajustes Não-Caixa */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">2. Ajustes de Itens Não-Caixa</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {indirectCashFlowData.ajustesNaoCaixa.map((ajuste, index) => (
                  <div key={index} className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3">
                      {getImpactIcon(ajuste.impacto)}
                      <div>
                        <div className="font-medium">{ajuste.item}</div>
                        <Badge variant="outline" className="text-xs">
                          {ajuste.tipo}
                        </Badge>
                      </div>
                    </div>
                    <div className={`font-semibold ${getImpactColor(ajuste.impacto)}`}>
                      {formatCurrency(ajuste.valor)}
                    </div>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-3 border-t font-semibold">
                  <span>Subtotal Ajustes:</span>
                  <span className="text-chart-2">{formatCurrency(totalAjustes)}</span>
                </div>
              </CardContent>
            </Card>

            {/* Mudanças no Capital de Giro */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">3. Variações no Capital de Giro</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {indirectCashFlowData.mudancasCapitalGiro.map((mudanca, index) => (
                  <div key={index} className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3">
                      {getImpactIcon(mudanca.impacto)}
                      <div>
                        <div className="font-medium">{mudanca.item}</div>
                        <Badge variant="outline" className="text-xs">
                          {mudanca.tipo}
                        </Badge>
                      </div>
                    </div>
                    <div className={`font-semibold ${getImpactColor(mudanca.impacto)}`}>
                      {formatCurrency(mudanca.valor)}
                    </div>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-3 border-t font-semibold">
                  <span>Subtotal Capital de Giro:</span>
                  <span className="text-chart-4">{formatCurrency(totalCapitalGiro)}</span>
                </div>
              </CardContent>
            </Card>

            {/* Resultado Operacional */}
            <Card className="border-2 border-primary/20">
              <CardHeader>
                <CardTitle className="text-lg text-chart-2">Fluxo de Caixa Operacional</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Lucro Líquido</span>
                    <span>{formatCurrency(indirectCashFlowData.lucroLiquido)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>(+) Ajustes Não-Caixa</span>
                    <span className="text-chart-2">{formatCurrency(totalAjustes)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>(-) Variação Capital de Giro</span>
                    <span className="text-chart-4">{formatCurrency(Math.abs(totalCapitalGiro))}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center pt-3 border-t text-xl font-bold">
                  <span>Fluxo Operacional:</span>
                  <span className="text-chart-2">{formatCurrency(fluxoOperacional)}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="monthly" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Evolução Mensal do Fluxo Indireto</CardTitle>
              <p className="text-sm text-muted-foreground">
                Acompanhamento da geração operacional de caixa por mês
              </p>
            </CardHeader>
            <CardContent>
              <FinancialChart
                title="Componentes do Fluxo de Caixa Indireto"
                data={monthlyIndirectFlow.map(item => ({
                  name: item.name,
                  'Lucro Líquido': item.lucroLiquido,
                  'Ajustes': item.ajustes,
                  'Capital de Giro': item.capitalGiro,
                  'Fluxo Operacional': item.fluxoOperacional
                }))}
                type="line"
                height={400}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activities" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Fluxo de Caixa por Tipo de Atividade</CardTitle>
              <p className="text-sm text-muted-foreground">
                Classificação das atividades em operacional, investimento e financiamento
              </p>
            </CardHeader>
            <CardContent>
              <FinancialChart
                title="Fluxo por Atividade"
                data={cashFlowActivities}
                type="bar"
                height={350}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="charts" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FinancialChart
              title="Composição dos Ajustes Não-Caixa"
              data={indirectCashFlowData.ajustesNaoCaixa.map(item => ({
                name: item.item,
                value: Math.abs(item.valor)
              }))}
              type="pie"
              height={350}
            />
            
            <FinancialChart
              title="Variações no Capital de Giro"
              data={indirectCashFlowData.mudancasCapitalGiro.map(item => ({
                name: item.item,
                value: Math.abs(item.valor)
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