import { useState } from "react"
import { CalendarIcon, Download, Filter, TrendingUp, TrendingDown } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FinancialChart } from "@/components/FinancialChart"

// Mock data para DRE
const dreData = {
  periodo: "Janeiro - Junho 2024",
  receitas: {
    receitaBruta: 2850000,
    deducoes: 285000,
    receitaLiquida: 2565000
  },
  custos: {
    custoProdutos: 1282500,
    lucroBruto: 1282500
  },
  despesas: {
    vendas: 256500,
    administrativas: 384750,
    financeiras: 128250,
    totalDespesas: 769500
  },
  resultado: {
    lucroOperacional: 513000,
    lucroAntesIR: 513000,
    impostoRenda: 102600,
    lucroLiquido: 410400
  }
}

const evolutionData = [
  { name: 'Jan', receita: 420000, custo: 210000, lucro: 65000 },
  { name: 'Fev', receita: 445000, custo: 220000, lucro: 70000 },
  { name: 'Mar', receita: 480000, custo: 235000, lucro: 82000 },
  { name: 'Abr', receita: 465000, custo: 228000, lucro: 78000 },
  { name: 'Mai', receita: 520000, custo: 260000, lucro: 88000 },
  { name: 'Jun', receita: 535000, custo: 269500, lucro: 87400 },
]

export default function DREPage() {
  const [selectedPeriod, setSelectedPeriod] = useState("2024-h1")

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(value)
  }

  const getPercentage = (value: number, total: number) => {
    return ((value / total) * 100).toFixed(1)
  }

  const getVariation = (current: number, previous: number) => {
    const variation = ((current - previous) / previous) * 100
    return {
      value: Math.abs(variation),
      isPositive: variation >= 0
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">DRE - Demonstração do Resultado</h1>
          <p className="text-muted-foreground">Análise completa da demonstração do resultado do exercício</p>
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
              <SelectItem value="2023-h2">2º Semestre 2023</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" data-testid="button-export-dre">
            <Download className="h-4 w-4 mr-2" />
            Exportar PDF
          </Button>
        </div>
      </div>

      {/* Tabs para diferentes visualizações */}
      <Tabs defaultValue="detailed" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="detailed">Visão Detalhada</TabsTrigger>
          <TabsTrigger value="charts">Gráficos</TabsTrigger>
          <TabsTrigger value="evolution">Evolução</TabsTrigger>
        </TabsList>

        {/* Visão Detalhada */}
        <TabsContent value="detailed" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Receitas */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  Receitas
                  <Badge variant="outline" className="text-chart-2">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    +12.5%
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Receita Bruta</span>
                    <span className="font-medium">{formatCurrency(dreData.receitas.receitaBruta)}</span>
                  </div>
                  <div className="flex justify-between items-center text-destructive">
                    <span className="text-sm">(-) Deduções</span>
                    <span className="font-medium">({formatCurrency(dreData.receitas.deducoes)})</span>
                  </div>
                  <hr className="border-border" />
                  <div className="flex justify-between items-center font-semibold text-lg">
                    <span>Receita Líquida</span>
                    <span className="text-chart-2">{formatCurrency(dreData.receitas.receitaLiquida)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Custos */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  Custos
                  <Badge variant="outline" className="text-chart-4">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    +8.2%
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-destructive">
                    <span className="text-sm">(-) Custo dos Produtos/Serviços</span>
                    <span className="font-medium">({formatCurrency(dreData.custos.custoProdutos)})</span>
                  </div>
                  <hr className="border-border" />
                  <div className="flex justify-between items-center font-semibold text-lg">
                    <span>Lucro Bruto</span>
                    <span className="text-chart-2">{formatCurrency(dreData.custos.lucroBruto)}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Margem: {getPercentage(dreData.custos.lucroBruto, dreData.receitas.receitaLiquida)}%
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Despesas */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Despesas Operacionais</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">(-) Vendas</span>
                    <span className="font-medium text-destructive">({formatCurrency(dreData.despesas.vendas)})</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">(-) Administrativas</span>
                    <span className="font-medium text-destructive">({formatCurrency(dreData.despesas.administrativas)})</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">(-) Financeiras</span>
                    <span className="font-medium text-destructive">({formatCurrency(dreData.despesas.financeiras)})</span>
                  </div>
                  <hr className="border-border" />
                  <div className="flex justify-between items-center font-semibold">
                    <span>Total de Despesas</span>
                    <span className="text-destructive">({formatCurrency(dreData.despesas.totalDespesas)})</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Resultado */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  Resultado
                  <Badge variant="default" className="bg-chart-2">
                    Positivo
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Lucro Operacional</span>
                    <span className="font-medium">{formatCurrency(dreData.resultado.lucroOperacional)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">(-) Imposto de Renda</span>
                    <span className="font-medium text-destructive">({formatCurrency(dreData.resultado.impostoRenda)})</span>
                  </div>
                  <hr className="border-border" />
                  <div className="flex justify-between items-center font-bold text-xl">
                    <span>Lucro Líquido</span>
                    <span className="text-chart-2">{formatCurrency(dreData.resultado.lucroLiquido)}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Margem Líquida: {getPercentage(dreData.resultado.lucroLiquido, dreData.receitas.receitaLiquida)}%
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Gráficos */}
        <TabsContent value="charts" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FinancialChart
              title="Composição da Receita"
              data={[
                { name: 'Receita Líquida', value: dreData.receitas.receitaLiquida },
                { name: 'Deduções', value: dreData.receitas.deducoes }
              ]}
              type="pie"
              height={300}
            />
            
            <FinancialChart
              title="Distribuição de Custos e Despesas"
              data={[
                { name: 'Custo dos Produtos', value: dreData.custos.custoProdutos },
                { name: 'Despesas de Vendas', value: dreData.despesas.vendas },
                { name: 'Despesas Administrativas', value: dreData.despesas.administrativas },
                { name: 'Despesas Financeiras', value: dreData.despesas.financeiras }
              ]}
              type="bar"
              height={300}
            />
          </div>
        </TabsContent>

        {/* Evolução */}
        <TabsContent value="evolution" className="space-y-6">
          <FinancialChart
            title="Evolução Mensal - Receita vs Custo vs Lucro"
            data={evolutionData.map(item => ({
              name: item.name,
              'Receita': item.receita,
              'Custo': item.custo,
              'Lucro': item.lucro
            }))}
            type="line"
            height={400}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}