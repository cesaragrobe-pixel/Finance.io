import { useState } from "react"
import { Building2, TrendingUp, Users, Award, BarChart3, Filter } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FinancialChart } from "@/components/FinancialChart"
import { MetricCard } from "@/components/MetricCard"

// Mock data para Benchmark
const benchmarkData = {
  empresa: {
    setor: "Serviços de Tecnologia",
    porte: "Média",
    regiao: "Sudeste",
    metricas: {
      margemLiquida: 16.2,
      roe: 22.5,
      liquidezCorrente: 2.34,
      endividamento: 45.0
    }
  },
  setorial: {
    margemLiquida: { media: 14.8, percentil25: 8.2, percentil75: 18.9, percentil90: 24.5 },
    roe: { media: 18.6, percentil25: 12.4, percentil75: 24.8, percentil90: 32.1 },
    liquidezCorrente: { media: 2.1, percentil25: 1.5, percentil75: 2.8, percentil90: 3.6 },
    endividamento: { media: 52.3, percentil25: 38.2, percentil75: 64.8, percentil90: 78.5 }
  }
}

const sectorComparison = [
  { name: 'Sua Empresa', margemLiquida: 16.2, roe: 22.5, liquidez: 2.34 },
  { name: 'Média do Setor', margemLiquida: 14.8, roe: 18.6, liquidez: 2.1 },
  { name: 'Top 25%', margemLiquida: 18.9, roe: 24.8, liquidez: 2.8 },
]

const regionalData = [
  { name: 'Norte', empresas: 45, margemMedia: 12.8 },
  { name: 'Nordeste', empresas: 78, margemMedia: 13.2 },
  { name: 'Centro-Oeste', empresas: 62, margemMedia: 14.1 },
  { name: 'Sudeste', empresas: 234, margemMedia: 15.4 },
  { name: 'Sul', empresas: 156, margemMedia: 14.9 },
]

const competitorAnalysis = [
  {
    id: 1,
    nome: "TechCorp",
    porte: "Grande", 
    margemLiquida: 18.5,
    crescimento: 12.8,
    posicao: "Líder"
  },
  {
    id: 2,
    nome: "InnovaSoft",
    porte: "Média",
    margemLiquida: 15.2,
    crescimento: 8.4,
    posicao: "Competidor Direto"
  },
  {
    id: 3,
    nome: "DigitalPlus",
    porte: "Média",
    margemLiquida: 16.8,
    crescimento: 15.2,
    posicao: "Competidor Direto"
  },
  {
    id: 4,
    nome: "Sua Empresa",
    porte: "Média",
    margemLiquida: 16.2,
    crescimento: 14.5,
    posicao: "Sua Posição"
  }
]

export default function BenchmarkPage() {
  const [selectedSector, setSelectedSector] = useState("tecnologia")
  const [selectedRegion, setSelectedRegion] = useState("sudeste")

  const formatPercentage = (value: number) => `${value.toFixed(1)}%`
  const formatNumber = (value: number) => value.toFixed(2)

  const getPerformanceColor = (valor: number, media: number) => {
    if (valor > media * 1.1) return "success"
    if (valor > media * 0.9) return "warning"
    return "destructive"
  }

  const getPercentilePosition = (valor: number, benchmark: any) => {
    if (valor >= benchmark.percentil90) return "Top 10%"
    if (valor >= benchmark.percentil75) return "Top 25%"
    if (valor >= benchmark.media) return "Acima da Média"
    if (valor >= benchmark.percentil25) return "Abaixo da Média"
    return "Bottom 25%"
  }

  const getPositionColor = (position: string) => {
    switch (position) {
      case "Top 10%": return "default"
      case "Top 25%": return "secondary" 
      case "Acima da Média": return "outline"
      case "Abaixo da Média": return "destructive"
      case "Bottom 25%": return "destructive"
      default: return "outline"
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Benchmark Setorial</h1>
          <p className="text-muted-foreground">Compare seu desempenho com empresas similares do mercado</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={selectedSector} onValueChange={setSelectedSector}>
            <SelectTrigger className="w-48" data-testid="select-sector">
              <Building2 className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tecnologia">Serviços de Tecnologia</SelectItem>
              <SelectItem value="varejo">Varejo</SelectItem>
              <SelectItem value="industria">Indústria</SelectItem>
              <SelectItem value="servicos">Outros Serviços</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" data-testid="button-export-benchmark">
            <Filter className="h-4 w-4 mr-2" />
            Filtros Avançados
          </Button>
        </div>
      </div>

      {/* Status da Empresa */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-primary" />
            Posição da Sua Empresa no Setor
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">Margem Líquida</h3>
              <div className="text-3xl font-bold text-chart-2 mb-2">
                {formatPercentage(benchmarkData.empresa.metricas.margemLiquida)}
              </div>
              <Badge variant={getPositionColor(getPercentilePosition(benchmarkData.empresa.metricas.margemLiquida, benchmarkData.setorial.margemLiquida))}>
                {getPercentilePosition(benchmarkData.empresa.metricas.margemLiquida, benchmarkData.setorial.margemLiquida)}
              </Badge>
              <p className="text-xs text-muted-foreground mt-1">
                Média do setor: {formatPercentage(benchmarkData.setorial.margemLiquida.media)}
              </p>
            </div>

            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">ROE</h3>
              <div className="text-3xl font-bold text-chart-2 mb-2">
                {formatPercentage(benchmarkData.empresa.metricas.roe)}
              </div>
              <Badge variant={getPositionColor(getPercentilePosition(benchmarkData.empresa.metricas.roe, benchmarkData.setorial.roe))}>
                {getPercentilePosition(benchmarkData.empresa.metricas.roe, benchmarkData.setorial.roe)}
              </Badge>
              <p className="text-xs text-muted-foreground mt-1">
                Média do setor: {formatPercentage(benchmarkData.setorial.roe.media)}
              </p>
            </div>

            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">Liquidez Corrente</h3>
              <div className="text-3xl font-bold text-chart-2 mb-2">
                {formatNumber(benchmarkData.empresa.metricas.liquidezCorrente)}
              </div>
              <Badge variant={getPositionColor(getPercentilePosition(benchmarkData.empresa.metricas.liquidezCorrente, benchmarkData.setorial.liquidezCorrente))}>
                {getPercentilePosition(benchmarkData.empresa.metricas.liquidezCorrente, benchmarkData.setorial.liquidezCorrente)}
              </Badge>
              <p className="text-xs text-muted-foreground mt-1">
                Média do setor: {formatNumber(benchmarkData.setorial.liquidezCorrente.media)}
              </p>
            </div>

            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">Endividamento</h3>
              <div className="text-3xl font-bold text-chart-2 mb-2">
                {formatPercentage(benchmarkData.empresa.metricas.endividamento)}
              </div>
              <Badge variant={getPositionColor(getPercentilePosition(benchmarkData.setorial.endividamento.media - benchmarkData.empresa.metricas.endividamento + benchmarkData.setorial.endividamento.media, benchmarkData.setorial.endividamento))}>
                Controlado
              </Badge>
              <p className="text-xs text-muted-foreground mt-1">
                Média do setor: {formatPercentage(benchmarkData.setorial.endividamento.media)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs para diferentes análises */}
      <Tabs defaultValue="setorial" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="setorial">Análise Setorial</TabsTrigger>
          <TabsTrigger value="regional">Comparativo Regional</TabsTrigger>
          <TabsTrigger value="competidores">Análise de Competidores</TabsTrigger>
        </TabsList>

        {/* Análise Setorial */}
        <TabsContent value="setorial" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FinancialChart
              title="Comparativo Setorial - Principais Métricas"
              data={sectorComparison}
              type="bar"
              height={350}
            />
            
            <Card>
              <CardHeader>
                <CardTitle>Distribuição Setorial</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Empresas analisadas</span>
                    <span className="font-semibold">847 empresas</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Receita média anual</span>
                    <span className="font-semibold">R$ 15,2M</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Funcionários médio</span>
                    <span className="font-semibold">125 pessoas</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Idade média</span>
                    <span className="font-semibold">8,5 anos</span>
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-3">Percentis do Setor</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Top 10% (Margem Líquida)</span>
                      <span className="font-semibold">{formatPercentage(benchmarkData.setorial.margemLiquida.percentil90)}+</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Top 25% (Margem Líquida)</span>
                      <span className="font-semibold">{formatPercentage(benchmarkData.setorial.margemLiquida.percentil75)}+</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Mediana</span>
                      <span className="font-semibold">{formatPercentage(benchmarkData.setorial.margemLiquida.media)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Comparativo Regional */}
        <TabsContent value="regional" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FinancialChart
              title="Margem Líquida Média por Região"
              data={regionalData.map(item => ({
                name: item.name,
                value: item.margemMedia
              }))}
              type="bar"
              color="hsl(var(--chart-3))"
              height={350}
            />
            
            <Card>
              <CardHeader>
                <CardTitle>Análise Regional</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {regionalData.map((regiao, index) => (
                    <div 
                      key={regiao.name}
                      className={`p-3 rounded-lg border ${regiao.name === 'Sudeste' ? 'bg-primary/10 border-primary/20' : 'bg-muted/30'}`}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-medium">{regiao.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {regiao.empresas} empresas
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">
                            {formatPercentage(regiao.margemMedia)}
                          </div>
                          {regiao.name === 'Sudeste' && (
                            <Badge variant="default" className="mt-1">
                              Sua Região
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Análise de Competidores */}
        <TabsContent value="competidores" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Principais Competidores - Setor de Tecnologia</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {competitorAnalysis.map((empresa) => (
                  <div 
                    key={empresa.id}
                    className={`p-4 rounded-lg border flex items-center justify-between ${
                      empresa.posicao === 'Sua Posição' ? 'bg-primary/10 border-primary/20' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div>
                        <h4 className="font-semibold flex items-center gap-2">
                          {empresa.nome}
                          {empresa.posicao === 'Sua Posição' && (
                            <Badge variant="default">Você</Badge>
                          )}
                          {empresa.posicao === 'Líder' && (
                            <Badge variant="secondary">
                              <Award className="w-3 h-3 mr-1" />
                              Líder
                            </Badge>
                          )}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {empresa.porte} • {empresa.posicao}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground">Margem Líquida</p>
                        <p className="font-semibold">{formatPercentage(empresa.margemLiquida)}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground">Crescimento</p>
                        <p className="font-semibold flex items-center gap-1">
                          <TrendingUp className="w-3 h-3 text-chart-2" />
                          {formatPercentage(empresa.crescimento)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <MetricCard
              title="Posição no Ranking"
              value="2º de 15"
              icon={Award}
              color="success"
              description="Empresas de porte similar"
            />
            <MetricCard
              title="Diferencial Competitivo"
              value="+1.4%"
              icon={TrendingUp}
              color="success"
              description="Margem acima da média"
            />
            <MetricCard
              title="Oportunidade"
              value="18.5%"
              icon={BarChart3}
              color="warning"
              description="Margem do líder do setor"
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}