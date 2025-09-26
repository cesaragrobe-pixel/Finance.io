import { useState } from "react"
import { CalendarIcon, Download, Building, CreditCard, Landmark } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FinancialChart } from "@/components/FinancialChart"

// Mock data para Balanço Patrimonial
const balanceData = {
  ativos: {
    circulante: {
      caixa: 425000,
      contasReceber: 180000,
      estoques: 95000,
      outrosAtivos: 25000,
      total: 725000
    },
    naoCirculante: {
      imobilizado: 580000,
      intangivel: 120000,
      investimentos: 75000,
      outrosAtivos: 45000,
      total: 820000
    },
    totalAtivos: 1545000
  },
  passivos: {
    circulante: {
      fornecedores: 125000,
      emprestimos: 85000,
      impostos: 45000,
      salarios: 35000,
      outrosPassivos: 20000,
      total: 310000
    },
    naoCirculante: {
      financiamentos: 280000,
      provisoes: 65000,
      outrosPassivos: 40000,
      total: 385000
    },
    totalPassivos: 695000
  },
  patrimonioLiquido: {
    capitalSocial: 500000,
    reservas: 150000,
    lucrosAcumulados: 200000,
    total: 850000
  }
}

const evolutionData = [
  { name: 'Q1 2023', ativos: 1200000, passivos: 580000, pl: 620000 },
  { name: 'Q2 2023', ativos: 1285000, passivos: 615000, pl: 670000 },
  { name: 'Q3 2023', ativos: 1380000, passivos: 640000, pl: 740000 },
  { name: 'Q4 2023', ativos: 1420000, passivos: 665000, pl: 755000 },
  { name: 'Q1 2024', ativos: 1480000, passivos: 680000, pl: 800000 },
  { name: 'Q2 2024', ativos: 1545000, passivos: 695000, pl: 850000 },
]

export default function BalanceSheetPage() {
  const [selectedPeriod, setSelectedPeriod] = useState("2024-q2")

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

  // Indicadores financeiros
  const liquidezCorrente = balanceData.ativos.circulante.total / balanceData.passivos.circulante.total
  const liquidezSeca = (balanceData.ativos.circulante.total - balanceData.ativos.circulante.estoques) / balanceData.passivos.circulante.total
  const endividamentoGeral = (balanceData.passivos.totalPassivos / balanceData.ativos.totalAtivos) * 100
  const patrimonioSobreAtivos = (balanceData.patrimonioLiquido.total / balanceData.ativos.totalAtivos) * 100

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Balanço Patrimonial</h1>
          <p className="text-muted-foreground">Análise da situação patrimonial e financeira da empresa</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-48" data-testid="select-period">
              <CalendarIcon className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2024-q2">2º Trimestre 2024</SelectItem>
              <SelectItem value="2024-q1">1º Trimestre 2024</SelectItem>
              <SelectItem value="2023-q4">4º Trimestre 2023</SelectItem>
              <SelectItem value="2023-q3">3º Trimestre 2023</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" data-testid="button-export-balance">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Indicadores Principais */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Liquidez Corrente</p>
                <h3 className="text-2xl font-bold mt-2">{liquidezCorrente.toFixed(2)}</h3>
                <Badge variant={liquidezCorrente >= 1.5 ? "default" : "destructive"} className="mt-1">
                  {liquidezCorrente >= 1.5 ? "Adequada" : "Atenção"}
                </Badge>
              </div>
              <CreditCard className="h-8 w-8 text-chart-1" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Liquidez Seca</p>
                <h3 className="text-2xl font-bold mt-2">{liquidezSeca.toFixed(2)}</h3>
                <Badge variant={liquidezSeca >= 1.0 ? "default" : "secondary"} className="mt-1">
                  {liquidezSeca >= 1.0 ? "Boa" : "Regular"}
                </Badge>
              </div>
              <Landmark className="h-8 w-8 text-chart-2" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Endividamento</p>
                <h3 className="text-2xl font-bold mt-2">{endividamentoGeral.toFixed(1)}%</h3>
                <Badge variant={endividamentoGeral <= 50 ? "default" : "destructive"} className="mt-1">
                  {endividamentoGeral <= 50 ? "Controlado" : "Alto"}
                </Badge>
              </div>
              <Building className="h-8 w-8 text-chart-3" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Patrimônio/Ativos</p>
                <h3 className="text-2xl font-bold mt-2">{patrimonioSobreAtivos.toFixed(1)}%</h3>
                <Badge variant="default" className="mt-1">
                  Solvência
                </Badge>
              </div>
              <CreditCard className="h-8 w-8 text-chart-4" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs para diferentes visualizações */}
      <Tabs defaultValue="detailed" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="detailed">Balanço Detalhado</TabsTrigger>
          <TabsTrigger value="charts">Gráficos</TabsTrigger>
          <TabsTrigger value="evolution">Evolução</TabsTrigger>
        </TabsList>

        {/* Balanço Detalhado */}
        <TabsContent value="detailed" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* ATIVOS */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl text-chart-1">ATIVOS</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Ativo Circulante */}
                <div>
                  <h3 className="font-semibold mb-3 text-lg">Ativo Circulante</h3>
                  <div className="space-y-2 pl-4">
                    <div className="flex justify-between">
                      <span className="text-sm">Caixa e Equivalentes</span>
                      <span className="font-medium">{formatCurrency(balanceData.ativos.circulante.caixa)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Contas a Receber</span>
                      <span className="font-medium">{formatCurrency(balanceData.ativos.circulante.contasReceber)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Estoques</span>
                      <span className="font-medium">{formatCurrency(balanceData.ativos.circulante.estoques)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Outros Ativos</span>
                      <span className="font-medium">{formatCurrency(balanceData.ativos.circulante.outrosAtivos)}</span>
                    </div>
                    <hr className="my-2" />
                    <div className="flex justify-between font-semibold">
                      <span>Total Circulante</span>
                      <span>{formatCurrency(balanceData.ativos.circulante.total)}</span>
                    </div>
                  </div>
                </div>

                {/* Ativo Não Circulante */}
                <div>
                  <h3 className="font-semibold mb-3 text-lg">Ativo Não Circulante</h3>
                  <div className="space-y-2 pl-4">
                    <div className="flex justify-between">
                      <span className="text-sm">Imobilizado</span>
                      <span className="font-medium">{formatCurrency(balanceData.ativos.naoCirculante.imobilizado)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Intangível</span>
                      <span className="font-medium">{formatCurrency(balanceData.ativos.naoCirculante.intangivel)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Investimentos</span>
                      <span className="font-medium">{formatCurrency(balanceData.ativos.naoCirculante.investimentos)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Outros Ativos</span>
                      <span className="font-medium">{formatCurrency(balanceData.ativos.naoCirculante.outrosAtivos)}</span>
                    </div>
                    <hr className="my-2" />
                    <div className="flex justify-between font-semibold">
                      <span>Total Não Circulante</span>
                      <span>{formatCurrency(balanceData.ativos.naoCirculante.total)}</span>
                    </div>
                  </div>
                </div>

                <hr className="border-2" />
                <div className="flex justify-between font-bold text-xl text-chart-1">
                  <span>TOTAL DOS ATIVOS</span>
                  <span>{formatCurrency(balanceData.ativos.totalAtivos)}</span>
                </div>
              </CardContent>
            </Card>

            {/* PASSIVOS + PATRIMÔNIO LÍQUIDO */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl text-chart-4">PASSIVOS + PATRIMÔNIO LÍQUIDO</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Passivo Circulante */}
                <div>
                  <h3 className="font-semibold mb-3 text-lg">Passivo Circulante</h3>
                  <div className="space-y-2 pl-4">
                    <div className="flex justify-between">
                      <span className="text-sm">Fornecedores</span>
                      <span className="font-medium">{formatCurrency(balanceData.passivos.circulante.fornecedores)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Empréstimos</span>
                      <span className="font-medium">{formatCurrency(balanceData.passivos.circulante.emprestimos)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Impostos a Pagar</span>
                      <span className="font-medium">{formatCurrency(balanceData.passivos.circulante.impostos)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Salários a Pagar</span>
                      <span className="font-medium">{formatCurrency(balanceData.passivos.circulante.salarios)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Outros Passivos</span>
                      <span className="font-medium">{formatCurrency(balanceData.passivos.circulante.outrosPassivos)}</span>
                    </div>
                    <hr className="my-2" />
                    <div className="flex justify-between font-semibold">
                      <span>Total Circulante</span>
                      <span>{formatCurrency(balanceData.passivos.circulante.total)}</span>
                    </div>
                  </div>
                </div>

                {/* Passivo Não Circulante */}
                <div>
                  <h3 className="font-semibold mb-3 text-lg">Passivo Não Circulante</h3>
                  <div className="space-y-2 pl-4">
                    <div className="flex justify-between">
                      <span className="text-sm">Financiamentos</span>
                      <span className="font-medium">{formatCurrency(balanceData.passivos.naoCirculante.financiamentos)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Provisões</span>
                      <span className="font-medium">{formatCurrency(balanceData.passivos.naoCirculante.provisoes)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Outros Passivos</span>
                      <span className="font-medium">{formatCurrency(balanceData.passivos.naoCirculante.outrosPassivos)}</span>
                    </div>
                    <hr className="my-2" />
                    <div className="flex justify-between font-semibold">
                      <span>Total Não Circulante</span>
                      <span>{formatCurrency(balanceData.passivos.naoCirculante.total)}</span>
                    </div>
                  </div>
                </div>

                {/* Patrimônio Líquido */}
                <div>
                  <h3 className="font-semibold mb-3 text-lg text-chart-2">Patrimônio Líquido</h3>
                  <div className="space-y-2 pl-4">
                    <div className="flex justify-between">
                      <span className="text-sm">Capital Social</span>
                      <span className="font-medium">{formatCurrency(balanceData.patrimonioLiquido.capitalSocial)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Reservas</span>
                      <span className="font-medium">{formatCurrency(balanceData.patrimonioLiquido.reservas)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Lucros Acumulados</span>
                      <span className="font-medium">{formatCurrency(balanceData.patrimonioLiquido.lucrosAcumulados)}</span>
                    </div>
                    <hr className="my-2" />
                    <div className="flex justify-between font-semibold text-chart-2">
                      <span>Total Patrimônio Líquido</span>
                      <span>{formatCurrency(balanceData.patrimonioLiquido.total)}</span>
                    </div>
                  </div>
                </div>

                <hr className="border-2" />
                <div className="flex justify-between font-bold text-xl text-chart-4">
                  <span>TOTAL PASSIVO + PL</span>
                  <span>{formatCurrency(balanceData.passivos.totalPassivos + balanceData.patrimonioLiquido.total)}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Gráficos */}
        <TabsContent value="charts" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FinancialChart
              title="Composição dos Ativos"
              data={[
                { name: 'Ativo Circulante', value: balanceData.ativos.circulante.total },
                { name: 'Ativo Não Circulante', value: balanceData.ativos.naoCirculante.total }
              ]}
              type="pie"
              height={300}
            />
            
            <FinancialChart
              title="Estrutura de Capital"
              data={[
                { name: 'Passivo Circulante', value: balanceData.passivos.circulante.total },
                { name: 'Passivo Não Circulante', value: balanceData.passivos.naoCirculante.total },
                { name: 'Patrimônio Líquido', value: balanceData.patrimonioLiquido.total }
              ]}
              type="pie"
              height={300}
            />
          </div>
        </TabsContent>

        {/* Evolução */}
        <TabsContent value="evolution" className="space-y-6">
          <FinancialChart
            title="Evolução Patrimonial (Últimos 6 Trimestres)"
            data={evolutionData.map(item => ({
              name: item.name,
              'Ativos': item.ativos,
              'Passivos': item.passivos,
              'Patrimônio Líquido': item.pl
            }))}
            type="line"
            height={400}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}