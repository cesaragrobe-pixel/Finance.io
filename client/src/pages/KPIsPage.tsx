import { useState } from "react"
import { CalendarIcon, Download, TrendingUp, TrendingDown, Target, BarChart3 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { FinancialChart } from "@/components/FinancialChart"
import { MetricCard } from "@/components/MetricCard"

// Mock data para KPIs
const kpisData = {
  rentabilidade: {
    margemBruta: { valor: 50.2, meta: 55.0, tendencia: 2.1 },
    margemLiquida: { valor: 16.0, meta: 18.0, tendencia: -1.2 },
    roe: { valor: 22.5, meta: 25.0, tendencia: 3.4 },
    roa: { valor: 12.8, meta: 15.0, tendencia: 1.8 }
  },
  liquidez: {
    liquidezCorrente: { valor: 2.34, meta: 2.0, tendencia: 0.15 },
    liquidezSeca: { valor: 2.03, meta: 1.5, tendencia: 0.08 },
    liquidezImediata: { valor: 1.45, meta: 1.0, tendencia: 0.22 }
  },
  endividamento: {
    endividamentoGeral: { valor: 45.0, meta: 50.0, tendencia: -2.3 },
    endividamentoLP: { valor: 25.0, meta: 30.0, tendencia: -1.1 },
    coberturaDivida: { valor: 3.2, meta: 2.5, tendencia: 0.4 }
  },
  atividade: {
    giroAtivos: { valor: 0.8, meta: 1.0, tendencia: 0.05 },
    giroEstoque: { valor: 12.5, meta: 15.0, tendencia: 1.2 },
    prazoMedioRecebimento: { valor: 28, meta: 30, tendencia: -3 },
    prazoMedioPagamento: { valor: 35, meta: 40, tendencia: 2 }
  }
}

const evolutionData = [
  { name: 'Jan', margemLiquida: 14.2, roe: 19.5, liquidezCorrente: 2.1 },
  { name: 'Fev', margemLiquida: 15.1, roe: 20.8, liquidezCorrente: 2.2 },
  { name: 'Mar', margemLiquida: 14.8, roe: 21.2, liquidezCorrente: 2.3 },
  { name: 'Abr', margemLiquida: 15.6, roe: 22.1, liquidezCorrente: 2.1 },
  { name: 'Mai', margemLiquida: 16.2, roe: 22.8, liquidezCorrente: 2.4 },
  { name: 'Jun', margemLiquida: 16.0, roe: 22.5, liquidezCorrente: 2.34 },
]

export default function KPIsPage() {
  const [selectedPeriod, setSelectedPeriod] = useState("2024-h1")
  const [selectedCategory, setSelectedCategory] = useState("all")

  const formatPercentage = (value: number) => `${value.toFixed(1)}%`
  const formatNumber = (value: number) => value.toFixed(2)
  const formatDays = (value: number) => `${Math.round(value)} dias`

  const getProgressColor = (valor: number, meta: number) => {
    const percentual = (valor / meta) * 100
    if (percentual >= 90) return "text-chart-2"
    if (percentual >= 70) return "text-chart-3"
    return "text-chart-4"
  }

  const getMetaStatus = (valor: number, meta: number, isHigherBetter: boolean = true) => {
    const achieved = isHigherBetter ? valor >= meta : valor <= meta
    return achieved ? "Atingida" : "Não Atingida"
  }

  const getTrendIcon = (tendencia: number) => {
    return tendencia >= 0 ? 
      <TrendingUp className="h-4 w-4 text-chart-2" /> : 
      <TrendingDown className="h-4 w-4 text-chart-4" />
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Indicadores de Performance (KPIs)</h1>
          <p className="text-muted-foreground">Acompanhamento detalhado dos indicadores financeiros da empresa</p>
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
          <Button variant="outline" data-testid="button-export-kpis">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Resumo Executivo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <MetricCard
          title="Margem Líquida"
          value={formatPercentage(kpisData.rentabilidade.margemLiquida.valor)}
          change={kpisData.rentabilidade.margemLiquida.tendencia}
          changeLabel="vs período anterior"
          icon={Target}
          color={kpisData.rentabilidade.margemLiquida.valor >= kpisData.rentabilidade.margemLiquida.meta ? "success" : "warning"}
        />
        <MetricCard
          title="ROE"
          value={formatPercentage(kpisData.rentabilidade.roe.valor)}
          change={kpisData.rentabilidade.roe.tendencia}
          changeLabel="vs período anterior"
          icon={TrendingUp}
          color="success"
        />
        <MetricCard
          title="Liquidez Corrente"
          value={formatNumber(kpisData.liquidez.liquidezCorrente.valor)}
          change={(kpisData.liquidez.liquidezCorrente.tendencia * 100)}
          changeLabel="vs período anterior"
          icon={BarChart3}
          color="success"
        />
        <MetricCard
          title="Endividamento"
          value={formatPercentage(kpisData.endividamento.endividamentoGeral.valor)}
          change={kpisData.endividamento.endividamentoGeral.tendencia}
          changeLabel="vs período anterior"
          icon={Target}
          color="success"
        />
      </div>

      {/* Tabs para diferentes categorias */}
      <Tabs defaultValue="rentabilidade" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="rentabilidade">Rentabilidade</TabsTrigger>
          <TabsTrigger value="liquidez">Liquidez</TabsTrigger>
          <TabsTrigger value="endividamento">Endividamento</TabsTrigger>
          <TabsTrigger value="atividade">Atividade</TabsTrigger>
          <TabsTrigger value="evolucao">Evolução</TabsTrigger>
        </TabsList>

        {/* Rentabilidade */}
        <TabsContent value="rentabilidade" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Margem Bruta */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Margem Bruta
                  <Badge variant={kpisData.rentabilidade.margemBruta.valor >= kpisData.rentabilidade.margemBruta.meta ? "default" : "secondary"}>
                    {getMetaStatus(kpisData.rentabilidade.margemBruta.valor, kpisData.rentabilidade.margemBruta.meta)}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">{formatPercentage(kpisData.rentabilidade.margemBruta.valor)}</span>
                  <div className="flex items-center gap-1">
                    {getTrendIcon(kpisData.rentabilidade.margemBruta.tendencia)}
                    <span className="text-sm">{Math.abs(kpisData.rentabilidade.margemBruta.tendencia).toFixed(1)}%</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Meta: {formatPercentage(kpisData.rentabilidade.margemBruta.meta)}</span>
                    <span>Progresso: {((kpisData.rentabilidade.margemBruta.valor / kpisData.rentabilidade.margemBruta.meta) * 100).toFixed(0)}%</span>
                  </div>
                  <Progress value={(kpisData.rentabilidade.margemBruta.valor / kpisData.rentabilidade.margemBruta.meta) * 100} />
                </div>
              </CardContent>
            </Card>

            {/* Margem Líquida */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Margem Líquida
                  <Badge variant={kpisData.rentabilidade.margemLiquida.valor >= kpisData.rentabilidade.margemLiquida.meta ? "default" : "secondary"}>
                    {getMetaStatus(kpisData.rentabilidade.margemLiquida.valor, kpisData.rentabilidade.margemLiquida.meta)}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">{formatPercentage(kpisData.rentabilidade.margemLiquida.valor)}</span>
                  <div className="flex items-center gap-1">
                    {getTrendIcon(kpisData.rentabilidade.margemLiquida.tendencia)}
                    <span className="text-sm">{Math.abs(kpisData.rentabilidade.margemLiquida.tendencia).toFixed(1)}%</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Meta: {formatPercentage(kpisData.rentabilidade.margemLiquida.meta)}</span>
                    <span>Progresso: {((kpisData.rentabilidade.margemLiquida.valor / kpisData.rentabilidade.margemLiquida.meta) * 100).toFixed(0)}%</span>
                  </div>
                  <Progress value={(kpisData.rentabilidade.margemLiquida.valor / kpisData.rentabilidade.margemLiquida.meta) * 100} />
                </div>
              </CardContent>
            </Card>

            {/* ROE */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  ROE (Retorno sobre Patrimônio)
                  <Badge variant={kpisData.rentabilidade.roe.valor >= kpisData.rentabilidade.roe.meta ? "default" : "secondary"}>
                    {getMetaStatus(kpisData.rentabilidade.roe.valor, kpisData.rentabilidade.roe.meta)}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">{formatPercentage(kpisData.rentabilidade.roe.valor)}</span>
                  <div className="flex items-center gap-1">
                    {getTrendIcon(kpisData.rentabilidade.roe.tendencia)}
                    <span className="text-sm">{Math.abs(kpisData.rentabilidade.roe.tendencia).toFixed(1)}%</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Meta: {formatPercentage(kpisData.rentabilidade.roe.meta)}</span>
                    <span>Progresso: {((kpisData.rentabilidade.roe.valor / kpisData.rentabilidade.roe.meta) * 100).toFixed(0)}%</span>
                  </div>
                  <Progress value={(kpisData.rentabilidade.roe.valor / kpisData.rentabilidade.roe.meta) * 100} />
                </div>
              </CardContent>
            </Card>

            {/* ROA */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  ROA (Retorno sobre Ativos)
                  <Badge variant={kpisData.rentabilidade.roa.valor >= kpisData.rentabilidade.roa.meta ? "default" : "secondary"}>
                    {getMetaStatus(kpisData.rentabilidade.roa.valor, kpisData.rentabilidade.roa.meta)}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">{formatPercentage(kpisData.rentabilidade.roa.valor)}</span>
                  <div className="flex items-center gap-1">
                    {getTrendIcon(kpisData.rentabilidade.roa.tendencia)}
                    <span className="text-sm">{Math.abs(kpisData.rentabilidade.roa.tendencia).toFixed(1)}%</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Meta: {formatPercentage(kpisData.rentabilidade.roa.meta)}</span>
                    <span>Progresso: {((kpisData.rentabilidade.roa.valor / kpisData.rentabilidade.roa.meta) * 100).toFixed(0)}%</span>
                  </div>
                  <Progress value={(kpisData.rentabilidade.roa.valor / kpisData.rentabilidade.roa.meta) * 100} />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Liquidez */}
        <TabsContent value="liquidez" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {Object.entries(kpisData.liquidez).map(([key, data]) => (
              <Card key={key}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-base">
                    {key === 'liquidezCorrente' ? 'Liquidez Corrente' : 
                     key === 'liquidezSeca' ? 'Liquidez Seca' : 'Liquidez Imediata'}
                    <Badge variant={data.valor >= data.meta ? "default" : "secondary"}>
                      {getMetaStatus(data.valor, data.meta)}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">{formatNumber(data.valor)}</span>
                    <div className="flex items-center gap-1">
                      {getTrendIcon(data.tendencia)}
                      <span className="text-sm">{Math.abs(data.tendencia).toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Meta: {formatNumber(data.meta)}</span>
                      <span>Status: {data.valor >= data.meta ? "✓" : "⚠"}</span>
                    </div>
                    <Progress value={Math.min((data.valor / data.meta) * 100, 100)} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Endividamento */}
        <TabsContent value="endividamento" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {Object.entries(kpisData.endividamento).map(([key, data]) => (
              <Card key={key}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-base">
                    {key === 'endividamentoGeral' ? 'Endividamento Geral' : 
                     key === 'endividamentoLP' ? 'Endividamento LP' : 'Cobertura da Dívida'}
                    <Badge variant={
                      key === 'coberturaDivida' ? 
                        (data.valor >= data.meta ? "default" : "secondary") :
                        (data.valor <= data.meta ? "default" : "secondary")
                    }>
                      {key === 'coberturaDivida' ? 
                        getMetaStatus(data.valor, data.meta, true) :
                        getMetaStatus(data.valor, data.meta, false)
                      }
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">
                      {key === 'coberturaDivida' ? formatNumber(data.valor) : formatPercentage(data.valor)}
                    </span>
                    <div className="flex items-center gap-1">
                      {getTrendIcon(data.tendencia)}
                      <span className="text-sm">{Math.abs(data.tendencia).toFixed(1)}{key === 'coberturaDivida' ? '' : '%'}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Meta: {key === 'coberturaDivida' ? formatNumber(data.meta) : formatPercentage(data.meta)}</span>
                      <span>Status: {
                        key === 'coberturaDivida' ? 
                          (data.valor >= data.meta ? "✓" : "⚠") :
                          (data.valor <= data.meta ? "✓" : "⚠")
                      }</span>
                    </div>
                    <Progress value={
                      key === 'coberturaDivida' ? 
                        Math.min((data.valor / data.meta) * 100, 100) :
                        Math.max(100 - ((data.valor / data.meta) * 100), 0)
                    } />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Atividade */}
        <TabsContent value="atividade" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Object.entries(kpisData.atividade).map(([key, data]) => (
              <Card key={key}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-base">
                    {key === 'giroAtivos' ? 'Giro dos Ativos' : 
                     key === 'giroEstoque' ? 'Giro do Estoque' :
                     key === 'prazoMedioRecebimento' ? 'Prazo Médio Recebimento' : 'Prazo Médio Pagamento'}
                    <Badge variant={
                      key.includes('prazo') ? 
                        (data.valor <= data.meta ? "default" : "secondary") :
                        (data.valor >= data.meta ? "default" : "secondary")
                    }>
                      {key.includes('prazo') ? 
                        getMetaStatus(data.valor, data.meta, false) :
                        getMetaStatus(data.valor, data.meta, true)
                      }
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">
                      {key.includes('prazo') ? formatDays(data.valor) : formatNumber(data.valor)}
                    </span>
                    <div className="flex items-center gap-1">
                      {getTrendIcon(data.tendencia)}
                      <span className="text-sm">{Math.abs(data.tendencia).toFixed(key.includes('prazo') ? 0 : 2)}{key.includes('prazo') ? ' dias' : ''}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Meta: {key.includes('prazo') ? formatDays(data.meta) : formatNumber(data.meta)}</span>
                      <span>Status: {
                        key.includes('prazo') ? 
                          (data.valor <= data.meta ? "✓" : "⚠") :
                          (data.valor >= data.meta ? "✓" : "⚠")
                      }</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Evolução */}
        <TabsContent value="evolucao" className="space-y-6">
          <FinancialChart
            title="Evolução dos Principais Indicadores"
            data={evolutionData.map(item => ({
              name: item.name,
              'Margem Líquida (%)': item.margemLiquida,
              'ROE (%)': item.roe,
              'Liquidez Corrente': item.liquidezCorrente
            }))}
            type="line"
            height={400}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}