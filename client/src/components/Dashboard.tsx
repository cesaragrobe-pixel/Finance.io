import { DollarSign, TrendingUp, Users, BarChart3, Upload, Brain, FileText } from 'lucide-react'
import { MetricCard } from './MetricCard'
import { FinancialChart } from './FinancialChart'
import { AIInsightCard } from './AIInsightCard'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PageTransition, FadeIn, StaggerContainer, StaggerItem, ScaleOnHover } from './PageTransition'

// Mock data para demonstração - TODO: remove mock functionality
const revenueData = [
  { name: 'Jan', value: 320000 },
  { name: 'Fev', value: 285000 },
  { name: 'Mar', value: 410000 },
  { name: 'Abr', value: 378000 },
  { name: 'Mai', value: 450000 },
  { name: 'Jun', value: 520000 },
]

const expensesByCategory = [
  { name: 'Pessoal', value: 180000 },
  { name: 'Marketing', value: 45000 },
  { name: 'Operacional', value: 80000 },
  { name: 'Financeiro', value: 25000 },
]

const cashFlowProjection = [
  { name: '7 dias', value: 45000 },
  { name: '15 dias', value: 52000 },
  { name: '30 dias', value: 38000 },
  { name: '60 dias', value: 61000 },
  { name: '90 dias', value: 75000 },
]

const mockInsights = [
  {
    id: "1",
    type: "positive" as const,
    title: "Crescimento consistente da receita",
    description: "Sua receita cresceu 12% nos últimos 3 meses, mantendo uma tendência positiva estável.",
    confidence: 0.92,
    category: "Receita",
    action: "Continue investindo nas estratégias atuais de crescimento"
  },
  {
    id: "2",
    type: "warning" as const,
    title: "Despesas operacionais em alta",
    description: "As despesas operacionais aumentaram 8% no último mês. Esse crescimento pode impactar a margem.",
    confidence: 0.85,
    category: "Despesas",
    action: "Revise os contratos de fornecedores e otimize processos"
  },
]

const recentReports = [
  {
    id: "1",
    name: "DRE - Maio 2024",
    type: "DRE",
    status: "Processado",
    date: "2024-05-31",
    accuracy: 95
  },
  {
    id: "2", 
    name: "Fluxo de Caixa - Maio 2024",
    type: "Fluxo de Caixa",
    status: "Processando",
    date: "2024-05-31",
    accuracy: null
  },
  {
    id: "3",
    name: "Balanço Patrimonial - Abril 2024", 
    type: "Balanço",
    status: "Processado",
    date: "2024-04-30",
    accuracy: 88
  },
]

export function Dashboard() {
  const handleUploadClick = () => {
    console.log("Redirecionando para upload de relatórios")
    // TODO: Implementar navegação para página de upload
  }

  const handleReportClick = (reportId: string) => {
    console.log(`Abrindo relatório: ${reportId}`)
    // TODO: Implementar navegação para relatório específico
  }

  const handleGenerateReport = (reportType: string) => {
    console.log(`Gerando relatório: ${reportType}`)
    // TODO: Implementar geração de relatórios
  }

  return (
    <PageTransition className="p-6 space-y-6">
      {/* Header do Dashboard */}
      <FadeIn className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard Financeiro</h1>
          <p className="text-muted-foreground">Visão geral da saúde financeira da sua empresa</p>
        </div>
        <ScaleOnHover>
          <Button onClick={handleUploadClick} data-testid="button-upload-reports">
            <Upload className="w-4 h-4 mr-2" />
            Enviar Relatórios
          </Button>
        </ScaleOnHover>
      </FadeIn>

      {/* Métricas Principais */}
      <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StaggerItem>
          <ScaleOnHover>
            <MetricCard
              title="Receita Total"
              value="R$ 520.000"
              change={12.5}
              changeLabel="vs mês anterior"
              icon={DollarSign}
              color="success"
              description="Junho 2024"
            />
          </ScaleOnHover>
        </StaggerItem>
        <StaggerItem>
          <ScaleOnHover>
            <MetricCard
              title="Margem Líquida"
              value="23,4%"
              change={-2.1}
              changeLabel="vs mês anterior"
              icon={TrendingUp}
              color="warning"
            />
          </ScaleOnHover>
        </StaggerItem>
        <StaggerItem>
          <ScaleOnHover>
            <MetricCard
              title="Despesas Totais"
              value="R$ 330.000"
              change={5.8}
              changeLabel="vs mês anterior"
              icon={BarChart3}
              color="destructive"
            />
          </ScaleOnHover>
        </StaggerItem>
        <StaggerItem>
          <ScaleOnHover>
            <MetricCard
              title="Fluxo de Caixa"
              value="R$ 190.000"
              change={8.2}
              changeLabel="vs mês anterior"
              icon={Users}
              description="Posição atual"
            />
          </ScaleOnHover>
        </StaggerItem>
      </StaggerContainer>

      {/* Gráficos Principais */}
      <FadeIn delay={0.3} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ScaleOnHover>
          <FinancialChart
            title="Evolução da Receita (6 meses)"
            data={revenueData}
            type="area"
            color="hsl(var(--chart-1))"
            height={300}
          />
        </ScaleOnHover>
        
        <ScaleOnHover>
          <FinancialChart
            title="Despesas por Categoria"
            data={expensesByCategory}
            type="pie"
            height={300}
          />
        </ScaleOnHover>
      </FadeIn>

      {/* Projeção de Fluxo de Caixa */}
      <FadeIn delay={0.4} className="grid grid-cols-1 gap-6">
        <ScaleOnHover>
          <FinancialChart
            title="Projeção de Fluxo de Caixa"
            data={cashFlowProjection}
            type="bar"
            color="hsl(var(--chart-2))"
            height={250}
          />
        </ScaleOnHover>
      </FadeIn>

      {/* Insights da IA e Relatórios Recentes */}
      <FadeIn delay={0.5} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Insights da IA */}
        <ScaleOnHover>
          <AIInsightCard 
            insights={mockInsights}
            title="Insights da IA"
          />
        </ScaleOnHover>

        {/* Relatórios Recentes */}
        <ScaleOnHover>
          <Card data-testid="recent-reports-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Relatórios Recentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentReports.map((report, index) => (
                  <FadeIn key={report.id} delay={0.6 + (index * 0.1)}>
                    <ScaleOnHover scale={1.01}>
                      <div 
                        className="flex items-center justify-between p-3 border rounded-lg hover-elevate cursor-pointer"
                        onClick={() => handleReportClick(report.id)}
                        data-testid={`report-${report.id}`}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium text-sm">{report.name}</h4>
                            <Badge variant="outline" className="text-xs">
                              {report.type}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {new Date(report.date).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {report.accuracy && (
                            <Badge variant="secondary" className="text-xs">
                              {report.accuracy}% IA
                            </Badge>
                          )}
                          <Badge 
                            variant={report.status === "Processado" ? "default" : "outline"}
                            className="text-xs"
                          >
                            {report.status}
                          </Badge>
                        </div>
                      </div>
                    </ScaleOnHover>
                  </FadeIn>
                ))}
              </div>
              
              {/* Ações Rápidas */}
              <div className="mt-6 pt-4 border-t space-y-2">
                <h4 className="font-medium text-sm mb-3">Gerar Relatórios</h4>
                <div className="grid grid-cols-2 gap-2">
                  <ScaleOnHover>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleGenerateReport("DRE")}
                      data-testid="button-generate-dre"
                    >
                      Nova DRE
                    </Button>
                  </ScaleOnHover>
                  <ScaleOnHover>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleGenerateReport("Fluxo")}
                      data-testid="button-generate-cashflow"
                    >
                      Fluxo de Caixa
                    </Button>
                  </ScaleOnHover>
                  <ScaleOnHover>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleGenerateReport("Balanço")}
                      data-testid="button-generate-balance"
                    >
                      Balanço
                    </Button>
                  </ScaleOnHover>
                  <ScaleOnHover>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleGenerateReport("KPIs")}
                      data-testid="button-generate-kpis"
                    >
                      Indicadores
                    </Button>
                  </ScaleOnHover>
                </div>
              </div>
            </CardContent>
          </Card>
        </ScaleOnHover>
      </FadeIn>

      {/* Seção de Benchmark (Preview) */}
      <FadeIn delay={0.7}>
        <ScaleOnHover>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                Benchmark Setorial
                <Badge variant="outline">Em Breve</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <div className="space-y-2">
                  <p className="font-medium">Compare seu desempenho com empresas similares</p>
                  <p className="text-sm">
                    Análise comparativa por setor: Serviços, Indústria, Varejo e ONGs
                  </p>
                  <Button variant="outline" className="mt-4" disabled>
                    Acessar Benchmark
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </ScaleOnHover>
      </FadeIn>
    </PageTransition>
  )
}