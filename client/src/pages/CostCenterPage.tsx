import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { CalendarIcon, Building2, Users, Laptop, TrendingUp, TrendingDown } from "lucide-react"
import { FinancialChart } from "@/components/FinancialChart"

// Mock data para Centro de Custo
const costCenterData = {
  periodo: "Janeiro - Junho 2024",
  centros: [
    {
      nome: "Vendas e Marketing",
      orcamento: 320000,
      realizado: 295000,
      categoria: "Comercial",
      despesas: [
        { item: "Salários", valor: 145000, tipo: "Fixa" },
        { item: "Comissões", valor: 85000, tipo: "Variável" },
        { item: "Marketing Digital", valor: 35000, tipo: "Variável" },
        { item: "Material de Vendas", valor: 18000, tipo: "Variável" },
        { item: "Eventos", valor: 12000, tipo: "Variável" }
      ]
    },
    {
      nome: "Administrativo",
      orcamento: 180000,
      realizado: 165000,
      categoria: "Suporte",
      despesas: [
        { item: "Salários", valor: 95000, tipo: "Fixa" },
        { item: "Material de Escritório", valor: 8000, tipo: "Variável" },
        { item: "Serviços Jurídicos", valor: 25000, tipo: "Variável" },
        { item: "Consultoria", valor: 22000, tipo: "Variável" },
        { item: "Seguros", valor: 15000, tipo: "Fixa" }
      ]
    },
    {
      nome: "Tecnologia",
      orcamento: 140000,
      realizado: 158000,
      categoria: "Operacional",
      despesas: [
        { item: "Salários", valor: 110000, tipo: "Fixa" },
        { item: "Infraestrutura Cloud", valor: 28000, tipo: "Variável" },
        { item: "Software e Licenças", valor: 15000, tipo: "Fixa" },
        { item: "Equipamentos", valor: 5000, tipo: "Variável" }
      ]
    },
    {
      nome: "Produção",
      orcamento: 420000,
      realizado: 385000,
      categoria: "Operacional",
      despesas: [
        { item: "Salários", valor: 185000, tipo: "Fixa" },
        { item: "Matéria Prima", valor: 120000, tipo: "Variável" },
        { item: "Energia Elétrica", valor: 35000, tipo: "Variável" },
        { item: "Manutenção", valor: 25000, tipo: "Variável" },
        { item: "Equipamentos", valor: 20000, tipo: "Variável" }
      ]
    },
    {
      nome: "Recursos Humanos",
      orcamento: 85000,
      realizado: 78000,
      categoria: "Suporte",
      despesas: [
        { item: "Salários", valor: 45000, tipo: "Fixa" },
        { item: "Benefícios", valor: 18000, tipo: "Fixa" },
        { item: "Recrutamento", valor: 8000, tipo: "Variável" },
        { item: "Treinamentos", valor: 7000, tipo: "Variável" }
      ]
    }
  ]
}

const evolutionData = [
  { name: 'Jan', vendas: 48000, admin: 26000, ti: 25000, producao: 62000, rh: 12000 },
  { name: 'Fev', vendas: 52000, admin: 28000, ti: 24000, producao: 65000, rh: 13000 },
  { name: 'Mar', vendas: 55000, admin: 27000, ti: 26000, producao: 68000, rh: 14000 },
  { name: 'Abr', vendas: 49000, admin: 29000, ti: 28000, producao: 63000, rh: 12500 },
  { name: 'Mai', vendas: 46000, admin: 27500, ti: 27000, producao: 64000, rh: 13200 },
  { name: 'Jun', vendas: 45000, admin: 27500, ti: 28000, producao: 63000, rh: 13300 },
]

const centerComparison = [
  { name: 'Vendas', orcado: 320000, realizado: 295000 },
  { name: 'Produção', orcado: 420000, realizado: 385000 },
  { name: 'Administrativo', orcado: 180000, realizado: 165000 },
  { name: 'Tecnologia', orcado: 140000, realizado: 158000 },
  { name: 'RH', orcado: 85000, realizado: 78000 },
]

export default function CostCenterPage() {
  const [selectedPeriod, setSelectedPeriod] = useState("2024-h1")
  const [selectedCenter, setSelectedCenter] = useState("all")

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(value)
  }

  const getVariation = (realizado: number, orcado: number) => {
    const variation = ((realizado - orcado) / orcado) * 100
    return {
      value: Math.abs(variation),
      isPositive: variation <= 0, // Para centro de custo, gastar menos é positivo
      percentage: variation
    }
  }

  const getCenterIcon = (categoria: string) => {
    switch (categoria) {
      case "Comercial": return <TrendingUp className="h-5 w-5" />
      case "Suporte": return <Users className="h-5 w-5" />
      case "Operacional": return <Building2 className="h-5 w-5" />
      default: return <Laptop className="h-5 w-5" />
    }
  }

  const totalOrcado = costCenterData.centros.reduce((sum, centro) => sum + centro.orcamento, 0)
  const totalRealizado = costCenterData.centros.reduce((sum, centro) => sum + centro.realizado, 0)
  const economia = totalOrcado - totalRealizado

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Centro de Custo</h1>
          <p className="text-muted-foreground">Análise de despesas organizadas por departamentos e centros</p>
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
            <CardTitle className="text-sm font-medium">Total Orçado</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalOrcado)}</div>
            <p className="text-xs text-muted-foreground">Orçamento planejado</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Realizado</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalRealizado)}</div>
            <p className="text-xs text-muted-foreground">Despesas executadas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Economia</CardTitle>
            <TrendingDown className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-2">{formatCurrency(economia)}</div>
            <p className="text-xs text-muted-foreground">
              {((economia / totalOrcado) * 100).toFixed(1)}% abaixo do orçamento
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Centros Ativos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{costCenterData.centros.length}</div>
            <p className="text-xs text-muted-foreground">Departamentos monitorados</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="detailed" className="space-y-4">
        <TabsList>
          <TabsTrigger value="detailed" data-testid="tab-detailed">Visão Detalhada</TabsTrigger>
          <TabsTrigger value="comparison" data-testid="tab-comparison">Comparativo</TabsTrigger>
          <TabsTrigger value="evolution" data-testid="tab-evolution">Evolução</TabsTrigger>
        </TabsList>

        <TabsContent value="detailed" className="space-y-4">
          <div className="grid gap-4">
            {costCenterData.centros.map((centro, index) => {
              const variation = getVariation(centro.realizado, centro.orcamento)
              return (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {getCenterIcon(centro.categoria)}
                        <div>
                          <CardTitle className="text-lg">{centro.nome}</CardTitle>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline">{centro.categoria}</Badge>
                            <span className="text-sm text-muted-foreground">
                              {centro.despesas.length} itens de despesa
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold">{formatCurrency(centro.realizado)}</div>
                        <div className="flex items-center gap-1 text-sm">
                          {variation.isPositive ? (
                            <TrendingDown className="h-3 w-3 text-chart-2" />
                          ) : (
                            <TrendingUp className="h-3 w-3 text-chart-4" />
                          )}
                          <span className={variation.isPositive ? "text-chart-2" : "text-chart-4"}>
                            {variation.value.toFixed(1)}% vs orçado
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span>Orçado:</span>
                        <span className="font-medium">{formatCurrency(centro.orcamento)}</span>
                      </div>
                      
                      <div className="space-y-2">
                        <h4 className="font-medium text-sm">Detalhamento:</h4>
                        {centro.despesas.map((despesa, idx) => (
                          <div key={idx} className="flex justify-between items-center text-sm">
                            <div className="flex items-center gap-2">
                              <span>{despesa.item}</span>
                              <Badge variant={despesa.tipo === "Fixa" ? "default" : "secondary"} className="text-xs">
                                {despesa.tipo}
                              </Badge>
                            </div>
                            <span>{formatCurrency(despesa.valor)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        <TabsContent value="comparison" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Orçado vs Realizado por Centro</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <FinancialChart
                  title="Orçado vs Realizado por Centro"
                  data={centerComparison.map(item => ({
                    name: item.name,
                    'Orçado': item.orcado,
                    'Realizado': item.realizado
                  }))}
                  type="bar"
                  height={300}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="evolution" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Evolução Mensal por Centro de Custo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <FinancialChart
                  title="Evolução Mensal por Centro de Custo"
                  data={evolutionData.map(item => ({
                    name: item.name,
                    'Vendas': item.vendas,
                    'Produção': item.producao,
                    'Administrativo': item.admin,
                    'Tecnologia': item.ti,
                    'RH': item.rh
                  }))}
                  type="line"
                  height={300}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}