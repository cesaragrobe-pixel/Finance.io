import { useState, useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { CalendarIcon, Download, ChevronDown, ChevronRight, Settings } from "lucide-react"

// Type para dados da DRE
interface DREData {
  periodo: string
  vendasBrutas: number
  devolucoes: number
  descontos: number
  vendasLiquidas: number
  categorias: Array<{ nome: string; valor: number }>
  custosVariaveis: {
    cmv: number
    impostos: number
    comissoes: number
    total: number
  }
  margemContribuicao: number
  despesasOperacionais: Array<{ nome: string; valor: number }>
  totalDespesasOperacionais: number
  lucroOperacional: number
  receitasNaoOperacionais: {
    total: number
    detalhes: Array<{ nome: string; valor: number }>
  }
  despesasNaoOperacionais: {
    total: number
    detalhes: Array<{ nome: string; valor: number }>
  }
  saldoNaoOperacional: number
  resultadoLiquidoMensal: number
  margemLiquida: number
}

// Type para configurações de análise da DRE
interface DREConfig {
  analiseVertical: boolean
  analiseHorizontal: boolean
  comparativoCom: string
  mostrarPeriodos: string
}

export default function DREPage() {
  const [selectedPeriodId, setSelectedPeriodId] = useState<string>("")
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set())
  const [configSheetOpen, setConfigSheetOpen] = useState(false)
  
  // Configurações da DRE (ETAPA 3 - Estado Local + localStorage)
  const [config, setConfig] = useState<DREConfig>({
    analiseVertical: false,
    analiseHorizontal: false,
    comparativoCom: "",
    mostrarPeriodos: ""
  })
  
  // Carregar configurações do localStorage ao montar (ETAPA 3)
  useEffect(() => {
    const savedConfig = localStorage.getItem('dre-config-default')
    if (savedConfig) {
      try {
        setConfig(JSON.parse(savedConfig))
      } catch (e) {
        console.error('Erro ao carregar configurações salvas:', e)
      }
    }
  }, [])
  
  // Handler para aplicar configurações
  const handleApplyConfig = () => {
    setConfigSheetOpen(false)
  }
  
  // Handler para fixar configurações como padrão (ETAPA 3)
  const handleFixDefault = () => {
    localStorage.setItem('dre-config-default', JSON.stringify(config))
    setConfigSheetOpen(false)
  }
  
  // Handler para restaurar configurações padrão (ETAPA 3)
  const handleRestoreDefault = () => {
    const savedConfig = localStorage.getItem('dre-config-default')
    if (savedConfig) {
      try {
        setConfig(JSON.parse(savedConfig))
      } catch (e) {
        console.error('Erro ao restaurar configurações:', e)
      }
    }
  }

  // Buscar lista de períodos disponíveis
  const { data: periods = [] } = useQuery<any[]>({
    queryKey: ['/api/manual-entry-periods'],
  })

  // Calcular períodos anteriores baseado na configuração
  const getPreviousPeriods = (currentPeriodId: string, count: number): string[] => {
    if (count === 0 || !periods.length) return []
    
    const currentIndex = periods.findIndex(p => p.id === currentPeriodId)
    if (currentIndex === -1) return []
    
    // Ordenar períodos cronologicamente (mais antigos primeiro)
    const sortedPeriods = [...periods].sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year
      return a.month - b.month
    })
    
    const currentSortedIndex = sortedPeriods.findIndex(p => p.id === currentPeriodId)
    const previousPeriods: string[] = []
    
    // Buscar os N períodos anteriores
    for (let i = 1; i <= count && (currentSortedIndex - i) >= 0; i++) {
      previousPeriods.push(sortedPeriods[currentSortedIndex - i].id)
    }
    
    return previousPeriods.reverse() // Mais recente primeiro
  }
  
  // Determinar quantos períodos anteriores buscar
  const periodCount = config.mostrarPeriodos === '3' ? 3 
    : config.mostrarPeriodos === '6' ? 6
    : config.mostrarPeriodos === '12' ? 12
    : 0
  
  const previousPeriodIds = getPreviousPeriods(selectedPeriodId, periodCount)
  
  // Buscar dados da DRE para o período selecionado
  const { data: dreData, isLoading, error } = useQuery<DREData>({
    queryKey: ['/api/reports/dre', selectedPeriodId],
    enabled: !!selectedPeriodId,
  })
  
  // Buscar dados dos períodos anteriores
  const previousPeriodsQueries = useQuery({
    queryKey: ['/api/reports/dre-multiple', previousPeriodIds],
    queryFn: async () => {
      if (previousPeriodIds.length === 0) return []
      
      const results = await Promise.all(
        previousPeriodIds.map(async (periodId) => {
          const response = await fetch(`/api/reports/dre/${periodId}`)
          if (!response.ok) throw new Error(`Erro ao buscar período ${periodId}`)
          return response.json()
        })
      )
      return results as DREData[]
    },
    enabled: previousPeriodIds.length > 0,
  })
  
  const previousPeriodsData = previousPeriodsQueries.data || []

  // Selecionar o período mais recente por padrão (usando useEffect para evitar re-renders)
  useEffect(() => {
    if (!selectedPeriodId && periods.length > 0) {
      const sortedPeriods = [...periods].sort((a, b) => {
        if (b.year !== a.year) return b.year - a.year
        return b.month - a.month
      })
      setSelectedPeriodId(sortedPeriods[0].id)
    }
  }, [periods, selectedPeriodId])

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections)
    if (newExpanded.has(section)) {
      newExpanded.delete(section)
    } else {
      newExpanded.add(section)
    }
    setExpandedSections(newExpanded)
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
    }).format(value)
  }

  const formatPercent = (value: number) => {
    return `${value.toFixed(1)}%`
  }
  
  // Calcular Análise Vertical (% sobre Receita Bruta) - ETAPA 4
  const calculateAV = (value: number, vendasBrutasBase?: number) => {
    const base = vendasBrutasBase ?? dreData?.vendasBrutas ?? 0
    if (base === 0) return 0
    return (value / base) * 100
  }

  return (
    <div className="p-6 space-y-6 overflow-x-hidden">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground" data-testid="title-dre">
            DRE - Demonstração do Resultado do Exercício
          </h1>
          <p className="text-muted-foreground" data-testid="subtitle-dre">
            Análise detalhada do resultado financeiro
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={selectedPeriodId} onValueChange={setSelectedPeriodId}>
            <SelectTrigger className="w-48" data-testid="select-period">
              <CalendarIcon className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Selecione o período" />
            </SelectTrigger>
            <SelectContent>
              {periods.map((period: any) => (
                <SelectItem key={period.id} value={period.id} data-testid={`period-${period.month}-${period.year}`}>
                  {period.month}/{period.year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Sheet open={configSheetOpen} onOpenChange={setConfigSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" data-testid="button-config-analyses">
                <Settings className="h-4 w-4 mr-2" />
                Configurar Análises
              </Button>
            </SheetTrigger>
            <SheetContent className="w-[400px] sm:w-[540px]">
              <SheetHeader>
                <SheetTitle>Configurações de Análise</SheetTitle>
                <SheetDescription>
                  Configure as análises vertical, horizontal e períodos comparativos
                </SheetDescription>
              </SheetHeader>
              
              <div className="space-y-6 mt-6">
                {/* Análise Vertical */}
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="av-checkbox" 
                    data-testid="checkbox-analise-vertical"
                    checked={config.analiseVertical}
                    onCheckedChange={(checked) => 
                      setConfig({ ...config, analiseVertical: checked as boolean })
                    }
                  />
                  <Label htmlFor="av-checkbox" className="text-sm font-medium cursor-pointer">
                    Análise Vertical (A.V.)
                  </Label>
                </div>
                
                {/* Análise Horizontal */}
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="ah-checkbox" 
                    data-testid="checkbox-analise-horizontal"
                    checked={config.analiseHorizontal}
                    onCheckedChange={(checked) => 
                      setConfig({ ...config, analiseHorizontal: checked as boolean })
                    }
                  />
                  <Label htmlFor="ah-checkbox" className="text-sm font-medium cursor-pointer">
                    Análise Horizontal (A.H.)
                  </Label>
                </div>
                
                {/* Análise Comparativa */}
                <div className="space-y-2">
                  <Label htmlFor="comparative-select" className="text-sm font-medium">
                    Comparar com:
                  </Label>
                  <Select 
                    value={config.comparativoCom} 
                    onValueChange={(value) => 
                      setConfig({ ...config, comparativoCom: value })
                    }
                  >
                    <SelectTrigger id="comparative-select" data-testid="select-comparative">
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ponto-zero" data-testid="comparative-ponto-zero">Ponto Zero</SelectItem>
                      <SelectItem value="media-12" data-testid="comparative-media-12">Média dos últimos 12 meses</SelectItem>
                      <SelectItem value="media-6" data-testid="comparative-media-6">Média dos últimos 6 meses</SelectItem>
                      <SelectItem value="media-3" data-testid="comparative-media-3">Média dos últimos 3 meses</SelectItem>
                      <SelectItem value="mes-anterior" data-testid="comparative-mes-anterior">Mês anterior</SelectItem>
                      <SelectItem value="mesmo-mes-ano-anterior" data-testid="comparative-mesmo-mes-ano">Mesmo mês ano anterior</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                {/* Períodos Anteriores */}
                <div className="space-y-2">
                  <Label htmlFor="periods-select" className="text-sm font-medium">
                    Mostrar períodos:
                  </Label>
                  <Select 
                    value={config.mostrarPeriodos} 
                    onValueChange={(value) => 
                      setConfig({ ...config, mostrarPeriodos: value })
                    }
                  >
                    <SelectTrigger id="periods-select" data-testid="select-periods">
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none" data-testid="periods-none">Não mostrar</SelectItem>
                      <SelectItem value="3" data-testid="periods-3">3 últimos meses</SelectItem>
                      <SelectItem value="6" data-testid="periods-6">6 últimos meses</SelectItem>
                      <SelectItem value="12" data-testid="periods-12">12 últimos meses</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                {/* Botões de ação */}
                <div className="space-y-3 pt-4">
                  <Button 
                    className="w-full" 
                    data-testid="button-apply-config"
                    onClick={handleApplyConfig}
                  >
                    Aplicar
                  </Button>
                  <div className="flex gap-3">
                    <Button 
                      variant="outline" 
                      className="flex-1" 
                      data-testid="button-fix-default"
                      onClick={handleFixDefault}
                    >
                      Fixar Padrão
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-1" 
                      data-testid="button-restore-default"
                      onClick={handleRestoreDefault}
                    >
                      Restaurar Padrão
                    </Button>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
          
          <Button variant="outline" data-testid="button-export-dre">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Loading/Error States */}
      {isLoading && (
        <Card>
          <CardContent className="p-6">
            <p className="text-center text-muted-foreground">Carregando dados da DRE...</p>
          </CardContent>
        </Card>
      )}

      {error && (
        <Card>
          <CardContent className="p-6">
            <p className="text-center text-destructive">Erro ao carregar dados da DRE</p>
          </CardContent>
        </Card>
      )}

      {/* DRE Table */}
      {dreData && (
        <Card className="w-full min-w-0">
          <CardHeader className="bg-primary">
            <CardTitle className="text-lg text-primary-foreground" data-testid="card-title-dre">
              DRE - {dreData.periodo}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto w-full">
              <table className="min-w-max">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-0 w-[300px]">
                    <div className="sticky left-0 z-20 bg-muted/50 p-3 text-left font-semibold text-sm">Descrição</div>
                  </th>
                  
                  {/* Período atual - STICKY */}
                  <th className="p-0 w-[140px]">
                    <div className="sticky left-[300px] z-20 bg-muted/50 p-3 text-right font-semibold text-sm">{dreData?.periodo}</div>
                  </th>
                  {config.analiseVertical && (
                    <th className="p-0 w-[90px]">
                      <div className="sticky left-[440px] z-20 bg-muted/50 p-3 text-right font-semibold text-sm text-muted-foreground">A.V.</div>
                    </th>
                  )}
                  
                  {/* Períodos anteriores */}
                  {previousPeriodsData.map((prevData, idx) => (
                    <>
                      <th key={`period-${idx}`} className="p-3 text-right font-semibold text-sm">{prevData.periodo}</th>
                      {config.analiseVertical && (
                        <th key={`av-${idx}`} className="p-3 text-right font-semibold text-sm text-muted-foreground">A.V.</th>
                      )}
                    </>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* VENDAS BRUTAS - COLAPSÁVEL */}
                <tr className="border-b bg-muted/30 hover-elevate cursor-pointer" onClick={() => toggleSection('vendas')}>
                  <td className="p-0 w-[300px]" data-testid="label-vendas-brutas">
                    <div className="sticky left-0 z-20 bg-background p-3 font-semibold flex items-center gap-2">
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-5 w-5"
                        data-testid="button-toggle-vendas"
                      >
                        {expandedSections.has('vendas') ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      </Button>
                      VENDAS BRUTAS
                    </div>
                  </td>
                  <td className="p-0 w-[140px]" data-testid="value-vendas-brutas">
                    <div className="sticky left-[300px] z-20 bg-background p-3 font-semibold text-right">
                      {formatCurrency(dreData.vendasBrutas)}
                    </div>
                  </td>
                  {config.analiseVertical && (
                    <td className="p-0 w-[90px]" data-testid="av-vendas-brutas">
                      <div className="sticky left-[440px] z-20 bg-background p-3 font-semibold text-right text-muted-foreground">
                        {formatPercent(100)}
                      </div>
                    </td>
                  )}
                  
                  {/* Períodos anteriores */}
                  {previousPeriodsData.map((prevData, idx) => (
                    <>
                      <td key={`prev-vendas-brutas-${idx}`} className="p-3 font-semibold text-right">
                        {formatCurrency(prevData.vendasBrutas)}
                      </td>
                      {config.analiseVertical && (
                        <td key={`prev-av-vendas-brutas-${idx}`} className="p-3 font-semibold text-right text-muted-foreground">
                          {formatPercent(100)}
                        </td>
                      )}
                    </>
                  ))}
                </tr>

                {/* CATEGORIAS DE VENDAS (indentadas) */}
                {expandedSections.has('vendas') && dreData.categorias.map((cat, idx) => (
                  <tr key={idx} className="border-b">
                    <td className="p-0 w-[300px]" data-testid={`label-categoria-${idx + 1}`}>
                      <div className="sticky left-0 z-20 bg-background p-3 pl-12">{cat.nome}</div>
                    </td>
                    <td className="p-0 w-[140px]" data-testid={`value-categoria-${idx + 1}`}>
                      <div className="sticky left-[300px] z-20 bg-background p-3 text-right">
                        {formatCurrency(cat.valor)}
                      </div>
                    </td>
                    {config.analiseVertical && (
                      <td className="p-0 w-[90px]" data-testid={`av-categoria-${idx + 1}`}>
                        <div className="sticky left-[440px] z-20 bg-background p-3 text-right text-muted-foreground">
                          {formatPercent(calculateAV(cat.valor))}
                        </div>
                      </td>
                    )}
                    
                    {/* Períodos anteriores */}
                    {previousPeriodsData.map((prevData, prevIdx) => (
                      <>
                        <td key={`prev-categoria-${idx}-${prevIdx}`} className="p-3 text-right">
                          {formatCurrency(prevData.categorias[idx]?.valor || 0)}
                        </td>
                        {config.analiseVertical && (
                          <td key={`prev-av-categoria-${idx}-${prevIdx}`} className="p-3 text-right text-muted-foreground">
                            {formatPercent(calculateAV(prevData.categorias[idx]?.valor || 0, prevData.vendasBrutas))}
                          </td>
                        )}
                      </>
                    ))}
                  </tr>
                ))}

                {/* DEDUÇÕES DAS VENDAS - COLAPSÁVEL */}
                <tr className="border-b bg-muted/30 hover-elevate cursor-pointer" onClick={() => toggleSection('deducoes')}>
                  <td className="p-0 w-[300px]" data-testid="label-deducoes-vendas">
                    <div className="sticky left-0 z-20 bg-background p-3 font-semibold flex items-center gap-2">
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-5 w-5"
                        data-testid="button-toggle-deducoes"
                      >
                        {expandedSections.has('deducoes') ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      </Button>
                      DEDUÇÕES DAS VENDAS
                    </div>
                  </td>
                  <td className="p-0 w-[140px]" data-testid="value-deducoes-vendas">
                    <div className="sticky left-[300px] z-20 bg-background p-3 font-semibold text-right text-destructive">
                      ({formatCurrency(dreData.devolucoes + dreData.descontos)})
                    </div>
                  </td>
                  {config.analiseVertical && (
                    <td className="p-0 w-[90px]" data-testid="av-deducoes-vendas">
                      <div className="sticky left-[440px] z-20 bg-background p-3 font-semibold text-right text-muted-foreground">
                        {formatPercent(calculateAV(Math.abs(dreData.devolucoes + dreData.descontos)))}
                      </div>
                    </td>
                  )}
                  
                  {/* Períodos anteriores */}
                  {previousPeriodsData.map((prevData, idx) => (
                    <>
                      <td key={`prev-deducoes-${idx}`} className="p-3 font-semibold text-right text-destructive">
                        ({formatCurrency(prevData.devolucoes + prevData.descontos)})
                      </td>
                      {config.analiseVertical && (
                        <td key={`prev-av-deducoes-${idx}`} className="p-3 font-semibold text-right text-muted-foreground">
                          {formatPercent(calculateAV(Math.abs(prevData.devolucoes + prevData.descontos), prevData.vendasBrutas))}
                        </td>
                      )}
                    </>
                  ))}
                </tr>

                {expandedSections.has('deducoes') && (
                  <>
                    <tr className="border-b">
                      <td className="p-0 w-[300px]" data-testid="label-devolucoes">
                        <div className="sticky left-0 z-20 bg-background p-3 pl-12">(-) Devoluções de venda</div>
                      </td>
                      <td className="p-0 w-[140px]" data-testid="value-devolucoes">
                        <div className="sticky left-[300px] z-20 bg-background p-3 text-right text-destructive">
                          ({formatCurrency(dreData.devolucoes)})
                        </div>
                      </td>
                      {config.analiseVertical && (
                        <td className="p-0 w-[90px]" data-testid="av-devolucoes">
                          <div className="sticky left-[440px] z-20 bg-background p-3 text-right text-muted-foreground">
                            {formatPercent(calculateAV(Math.abs(dreData.devolucoes)))}
                          </div>
                        </td>
                      )}
                      
                      {/* Períodos anteriores */}
                      {previousPeriodsData.map((prevData, idx) => (
                        <>
                          <td key={`prev-devolucoes-${idx}`} className="p-3 text-right text-destructive">
                            ({formatCurrency(prevData.devolucoes)})
                          </td>
                          {config.analiseVertical && (
                            <td key={`prev-av-devolucoes-${idx}`} className="p-3 text-right text-muted-foreground">
                              {formatPercent(calculateAV(Math.abs(prevData.devolucoes), prevData.vendasBrutas))}
                            </td>
                          )}
                        </>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <td className="p-0 w-[300px]" data-testid="label-descontos">
                        <div className="sticky left-0 z-20 bg-background p-3 pl-12">(-) Descontos concedidos</div>
                      </td>
                      <td className="p-0 w-[140px]" data-testid="value-descontos">
                        <div className="sticky left-[300px] z-20 bg-background p-3 text-right text-destructive">
                          ({formatCurrency(dreData.descontos)})
                        </div>
                      </td>
                      {config.analiseVertical && (
                        <td className="p-0 w-[90px]" data-testid="av-descontos">
                          <div className="sticky left-[440px] z-20 bg-background p-3 text-right text-muted-foreground">
                            {formatPercent(calculateAV(Math.abs(dreData.descontos)))}
                          </div>
                        </td>
                      )}
                      
                      {/* Períodos anteriores */}
                      {previousPeriodsData.map((prevData, idx) => (
                        <>
                          <td key={`prev-descontos-${idx}`} className="p-3 text-right text-destructive">
                            ({formatCurrency(prevData.descontos)})
                          </td>
                          {config.analiseVertical && (
                            <td key={`prev-av-descontos-${idx}`} className="p-3 text-right text-muted-foreground">
                              {formatPercent(calculateAV(Math.abs(prevData.descontos), prevData.vendasBrutas))}
                            </td>
                          )}
                        </>
                      ))}
                    </tr>
                  </>
                )}

                {/* VENDAS LÍQUIDAS */}
                <tr className="border-b bg-muted/30">
                  <td className="p-0 w-[300px]" data-testid="label-vendas-liquidas">
                    <div className="sticky left-0 z-20 bg-background p-3 font-semibold">VENDAS LÍQUIDAS</div>
                  </td>
                  <td className="p-0 w-[140px]" data-testid="value-vendas-liquidas">
                    <div className="sticky left-[300px] z-20 bg-background p-3 font-semibold text-right">
                      {formatCurrency(dreData.vendasLiquidas)}
                    </div>
                  </td>
                  {config.analiseVertical && (
                    <td className="p-0 w-[90px]" data-testid="av-vendas-liquidas">
                      <div className="sticky left-[440px] z-20 bg-background p-3 font-semibold text-right text-muted-foreground">
                        {formatPercent(calculateAV(dreData.vendasLiquidas))}
                      </div>
                    </td>
                  )}
                  
                  {/* Períodos anteriores */}
                  {previousPeriodsData.map((prevData, idx) => (
                    <>
                      <td key={`prev-vendas-liquidas-${idx}`} className="p-3 font-semibold text-right">
                        {formatCurrency(prevData.vendasLiquidas)}
                      </td>
                      {config.analiseVertical && (
                        <td key={`prev-av-vendas-liquidas-${idx}`} className="p-3 font-semibold text-right text-muted-foreground">
                          {formatPercent(calculateAV(prevData.vendasLiquidas, prevData.vendasBrutas))}
                        </td>
                      )}
                    </>
                  ))}
                </tr>

                {/* CUSTOS VARIÁVEIS - COLAPSÁVEL */}
                <tr className="border-b bg-muted/30 hover-elevate cursor-pointer" onClick={() => toggleSection('custos')}>
                  <td className="p-0 w-[300px]" data-testid="label-custos-variaveis">
                    <div className="sticky left-0 z-20 bg-background p-3 font-semibold flex items-center gap-2">
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-5 w-5"
                        data-testid="button-toggle-custos"
                      >
                        {expandedSections.has('custos') ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      </Button>
                      CUSTOS VARIÁVEIS
                    </div>
                  </td>
                  <td className="p-0 w-[140px]" data-testid="value-custos-variaveis">
                    <div className="sticky left-[300px] z-20 bg-background p-3 font-semibold text-right text-destructive">
                      ({formatCurrency(dreData.custosVariaveis.total)})
                    </div>
                  </td>
                  {config.analiseVertical && (
                    <td className="p-0 w-[90px]" data-testid="av-custos-variaveis">
                      <div className="sticky left-[440px] z-20 bg-background p-3 font-semibold text-right text-muted-foreground">
                        {formatPercent(calculateAV(Math.abs(dreData.custosVariaveis.total)))}
                      </div>
                    </td>
                  )}
                  
                  {/* Períodos anteriores */}
                  {previousPeriodsData.map((prevData, idx) => (
                    <>
                      <td key={`prev-custos-variaveis-${idx}`} className="p-3 font-semibold text-right text-destructive">
                        ({formatCurrency(prevData.custosVariaveis.total)})
                      </td>
                      {config.analiseVertical && (
                        <td key={`prev-av-custos-variaveis-${idx}`} className="p-3 font-semibold text-right text-muted-foreground">
                          {formatPercent(calculateAV(Math.abs(prevData.custosVariaveis.total), prevData.vendasBrutas))}
                        </td>
                      )}
                    </>
                  ))}
                </tr>

                {expandedSections.has('custos') && (
                  <>
                    <tr className="border-b">
                      <td className="p-0 w-[300px]" data-testid="label-cmv">
                        <div className="sticky left-0 z-20 bg-background p-3 pl-12">CMV</div>
                      </td>
                      <td className="p-0 w-[140px]" data-testid="value-cmv">
                        <div className="sticky left-[300px] z-20 bg-background p-3 text-right text-destructive">
                          ({formatCurrency(dreData.custosVariaveis.cmv)})
                        </div>
                      </td>
                      {config.analiseVertical && (
                        <td className="p-0 w-[90px]" data-testid="av-cmv">
                          <div className="sticky left-[440px] z-20 bg-background p-3 text-right text-muted-foreground">
                            {formatPercent(calculateAV(Math.abs(dreData.custosVariaveis.cmv)))}
                          </div>
                        </td>
                      )}
                      
                      {/* Períodos anteriores */}
                      {previousPeriodsData.map((prevData, idx) => (
                        <>
                          <td key={`prev-cmv-${idx}`} className="p-3 text-right text-destructive">
                            ({formatCurrency(prevData.custosVariaveis.cmv)})
                          </td>
                          {config.analiseVertical && (
                            <td key={`prev-av-cmv-${idx}`} className="p-3 text-right text-muted-foreground">
                              {formatPercent(calculateAV(Math.abs(prevData.custosVariaveis.cmv), prevData.vendasBrutas))}
                            </td>
                          )}
                        </>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <td className="p-0 w-[300px]" data-testid="label-impostos">
                        <div className="sticky left-0 z-20 bg-background p-3 pl-12">Impostos</div>
                      </td>
                      <td className="p-0 w-[140px]" data-testid="value-impostos">
                        <div className="sticky left-[300px] z-20 bg-background p-3 text-right text-destructive">
                          ({formatCurrency(dreData.custosVariaveis.impostos)})
                        </div>
                      </td>
                      {config.analiseVertical && (
                        <td className="p-0 w-[90px]" data-testid="av-impostos">
                          <div className="sticky left-[440px] z-20 bg-background p-3 text-right text-muted-foreground">
                            {formatPercent(calculateAV(Math.abs(dreData.custosVariaveis.impostos)))}
                          </div>
                        </td>
                      )}
                      
                      {/* Períodos anteriores */}
                      {previousPeriodsData.map((prevData, idx) => (
                        <>
                          <td key={`prev-impostos-${idx}`} className="p-3 text-right text-destructive">
                            ({formatCurrency(prevData.custosVariaveis.impostos)})
                          </td>
                          {config.analiseVertical && (
                            <td key={`prev-av-impostos-${idx}`} className="p-3 text-right text-muted-foreground">
                              {formatPercent(calculateAV(Math.abs(prevData.custosVariaveis.impostos), prevData.vendasBrutas))}
                            </td>
                          )}
                        </>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <td className="p-0 w-[300px]" data-testid="label-comissoes">
                        <div className="sticky left-0 z-20 bg-background p-3 pl-12">Comissões</div>
                      </td>
                      <td className="p-0 w-[140px]" data-testid="value-comissoes">
                        <div className="sticky left-[300px] z-20 bg-background p-3 text-right text-destructive">
                          ({formatCurrency(dreData.custosVariaveis.comissoes)})
                        </div>
                      </td>
                      {config.analiseVertical && (
                        <td className="p-0 w-[90px]" data-testid="av-comissoes">
                          <div className="sticky left-[440px] z-20 bg-background p-3 text-right text-muted-foreground">
                            {formatPercent(calculateAV(Math.abs(dreData.custosVariaveis.comissoes)))}
                          </div>
                        </td>
                      )}
                      
                      {/* Períodos anteriores */}
                      {previousPeriodsData.map((prevData, idx) => (
                        <>
                          <td key={`prev-comissoes-${idx}`} className="p-3 text-right text-destructive">
                            ({formatCurrency(prevData.custosVariaveis.comissoes)})
                          </td>
                          {config.analiseVertical && (
                            <td key={`prev-av-comissoes-${idx}`} className="p-3 text-right text-muted-foreground">
                              {formatPercent(calculateAV(Math.abs(prevData.custosVariaveis.comissoes), prevData.vendasBrutas))}
                            </td>
                          )}
                        </>
                      ))}
                    </tr>
                  </>
                )}

                {/* MARGEM DE CONTRIBUIÇÃO */}
                <tr className="border-b bg-muted/30">
                  <td className="p-0 w-[300px]" data-testid="label-margem-contribuicao">
                    <div className="sticky left-0 z-20 bg-background p-3 font-semibold">MARGEM DE CONTRIBUIÇÃO</div>
                  </td>
                  <td className="p-0 w-[140px]" data-testid="value-margem-contribuicao">
                    <div className="sticky left-[300px] z-20 bg-background p-3 font-semibold text-right text-chart-2">
                      {formatCurrency(dreData.margemContribuicao)}
                    </div>
                  </td>
                  {config.analiseVertical && (
                    <td className="p-0 w-[90px]" data-testid="av-margem-contribuicao">
                      <div className="sticky left-[440px] z-20 bg-background p-3 font-semibold text-right text-muted-foreground">
                        {formatPercent(calculateAV(dreData.margemContribuicao))}
                      </div>
                    </td>
                  )}
                  
                  {/* Períodos anteriores */}
                  {previousPeriodsData.map((prevData, idx) => (
                    <>
                      <td key={`prev-margem-contribuicao-${idx}`} className="p-3 font-semibold text-right text-chart-2">
                        {formatCurrency(prevData.margemContribuicao)}
                      </td>
                      {config.analiseVertical && (
                        <td key={`prev-av-margem-contribuicao-${idx}`} className="p-3 font-semibold text-right text-muted-foreground">
                          {formatPercent(calculateAV(prevData.margemContribuicao, prevData.vendasBrutas))}
                        </td>
                      )}
                    </>
                  ))}
                </tr>

                {/* DESPESAS OPERACIONAIS - COLAPSÁVEL */}
                <tr className="border-b bg-muted/30 hover-elevate cursor-pointer" onClick={() => toggleSection('despesas')}>
                  <td className="p-0 w-[300px]" data-testid="label-despesas-operacionais">
                    <div className="sticky left-0 z-20 bg-background p-3 font-semibold flex items-center gap-2">
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-5 w-5"
                        data-testid="button-toggle-despesas"
                      >
                        {expandedSections.has('despesas') ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      </Button>
                      DESPESAS OPERACIONAIS (FIXAS)
                    </div>
                  </td>
                  <td className="p-0 w-[140px]" data-testid="value-despesas-operacionais">
                    <div className="sticky left-[300px] z-20 bg-background p-3 font-semibold text-right text-destructive">
                      ({formatCurrency(dreData.totalDespesasOperacionais)})
                    </div>
                  </td>
                  {config.analiseVertical && (
                    <td className="p-0 w-[90px]" data-testid="av-despesas-operacionais">
                      <div className="sticky left-[440px] z-20 bg-background p-3 font-semibold text-right text-muted-foreground">
                        {formatPercent(calculateAV(Math.abs(dreData.totalDespesasOperacionais)))}
                      </div>
                    </td>
                  )}
                  
                  {/* Períodos anteriores */}
                  {previousPeriodsData.map((prevData, idx) => (
                    <>
                      <td key={`prev-despesas-operacionais-${idx}`} className="p-3 font-semibold text-right text-destructive">
                        ({formatCurrency(prevData.totalDespesasOperacionais)})
                      </td>
                      {config.analiseVertical && (
                        <td key={`prev-av-despesas-operacionais-${idx}`} className="p-3 font-semibold text-right text-muted-foreground">
                          {formatPercent(calculateAV(Math.abs(prevData.totalDespesasOperacionais), prevData.vendasBrutas))}
                        </td>
                      )}
                    </>
                  ))}
                </tr>

                {expandedSections.has('despesas') && dreData.despesasOperacionais.map((desp, idx) => (
                  <tr key={idx} className="border-b">
                    <td className="p-0 w-[300px]" data-testid={`label-despesa-${idx}`}>
                      <div className="sticky left-0 z-20 bg-background p-3 pl-12">{desp.nome}</div>
                    </td>
                    <td className="p-0 w-[140px]" data-testid={`value-despesa-${idx}`}>
                      <div className="sticky left-[300px] z-20 bg-background p-3 text-right text-destructive">
                        ({formatCurrency(desp.valor)})
                      </div>
                    </td>
                    {config.analiseVertical && (
                      <td className="p-0 w-[90px]" data-testid={`av-despesa-${idx}`}>
                        <div className="sticky left-[440px] z-20 bg-background p-3 text-right text-muted-foreground">
                          {formatPercent(calculateAV(Math.abs(desp.valor)))}
                        </div>
                      </td>
                    )}
                    
                    {/* Períodos anteriores */}
                    {previousPeriodsData.map((prevData, prevIdx) => (
                      <>
                        <td key={`prev-despesa-${idx}-${prevIdx}`} className="p-3 text-right text-destructive">
                          ({formatCurrency(prevData.despesasOperacionais[idx]?.valor || 0)})
                        </td>
                        {config.analiseVertical && (
                          <td key={`prev-av-despesa-${idx}-${prevIdx}`} className="p-3 text-right text-muted-foreground">
                            {formatPercent(calculateAV(Math.abs(prevData.despesasOperacionais[idx]?.valor || 0), prevData.vendasBrutas))}
                          </td>
                        )}
                      </>
                    ))}
                  </tr>
                ))}

                {/* LUCRO OPERACIONAL */}
                <tr className="border-b bg-muted/30">
                  <td className="p-0 w-[300px]" data-testid="label-lucro-operacional">
                    <div className="sticky left-0 z-20 bg-background p-3 font-semibold">LUCRO OPERACIONAL</div>
                  </td>
                  <td className="p-0 w-[140px]" data-testid="value-lucro-operacional">
                    <div className="sticky left-[300px] z-20 bg-background p-3 font-semibold text-right text-chart-2">
                      {formatCurrency(dreData.lucroOperacional)}
                    </div>
                  </td>
                  {config.analiseVertical && (
                    <td className="p-0 w-[90px]" data-testid="av-lucro-operacional">
                      <div className="sticky left-[440px] z-20 bg-background p-3 font-semibold text-right text-muted-foreground">
                        {formatPercent(calculateAV(dreData.lucroOperacional))}
                      </div>
                    </td>
                  )}
                  
                  {/* Períodos anteriores */}
                  {previousPeriodsData.map((prevData, idx) => (
                    <>
                      <td key={`prev-lucro-operacional-${idx}`} className="p-3 font-semibold text-right text-chart-2">
                        {formatCurrency(prevData.lucroOperacional)}
                      </td>
                      {config.analiseVertical && (
                        <td key={`prev-av-lucro-operacional-${idx}`} className="p-3 font-semibold text-right text-muted-foreground">
                          {formatPercent(calculateAV(prevData.lucroOperacional, prevData.vendasBrutas))}
                        </td>
                      )}
                    </>
                  ))}
                </tr>

                {/* SALDO NÃO OPERACIONAL - COLAPSÁVEL */}
                <tr className="border-b bg-muted/30 hover-elevate cursor-pointer" onClick={() => toggleSection('nao-op')}>
                  <td className="p-0 w-[300px]" data-testid="label-saldo-nao-operacional">
                    <div className="sticky left-0 z-20 bg-background p-3 font-semibold flex items-center gap-2">
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-5 w-5"
                        data-testid="button-toggle-nao-op"
                      >
                        {expandedSections.has('nao-op') ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      </Button>
                      SALDO NÃO OPERACIONAL
                    </div>
                  </td>
                  <td className="p-0 w-[140px]" data-testid="value-saldo-nao-operacional">
                    <div className="sticky left-[300px] z-20 bg-background p-3 font-semibold text-right">
                      {formatCurrency(dreData.saldoNaoOperacional)}
                    </div>
                  </td>
                  {config.analiseVertical && (
                    <td className="p-0 w-[90px]" data-testid="av-saldo-nao-operacional">
                      <div className="sticky left-[440px] z-20 bg-background p-3 font-semibold text-right text-muted-foreground">
                        {formatPercent(calculateAV(dreData.saldoNaoOperacional))}
                      </div>
                    </td>
                  )}
                  
                  {/* Períodos anteriores */}
                  {previousPeriodsData.map((prevData, idx) => (
                    <>
                      <td key={`prev-saldo-nao-operacional-${idx}`} className="p-3 font-semibold text-right">
                        {formatCurrency(prevData.saldoNaoOperacional)}
                      </td>
                      {config.analiseVertical && (
                        <td key={`prev-av-saldo-nao-operacional-${idx}`} className="p-3 font-semibold text-right text-muted-foreground">
                          {formatPercent(calculateAV(prevData.saldoNaoOperacional, prevData.vendasBrutas))}
                        </td>
                      )}
                    </>
                  ))}
                </tr>

                {expandedSections.has('nao-op') && (
                  <>
                    {/* RECEITAS NÃO OPERACIONAIS */}
                    <tr className="border-b">
                      <td className="p-0 w-[300px]" data-testid="label-receitas-nao-op">
                        <div className="sticky left-0 z-20 bg-background p-3 pl-12 font-semibold">Receitas não operacionais</div>
                      </td>
                      <td className="p-0 w-[140px]" data-testid="value-receitas-nao-op">
                        <div className="sticky left-[300px] z-20 bg-background p-3 text-right font-semibold">
                          {formatCurrency(dreData.receitasNaoOperacionais.total)}
                        </div>
                      </td>
                      {config.analiseVertical && (
                        <td className="p-0 w-[90px]" data-testid="av-receitas-nao-op">
                          <div className="sticky left-[440px] z-20 bg-background p-3 text-right text-muted-foreground">
                            {formatPercent(calculateAV(dreData.receitasNaoOperacionais.total))}
                          </div>
                        </td>
                      )}
                      
                      {/* Períodos anteriores */}
                      {previousPeriodsData.map((prevData, idx) => (
                        <>
                          <td key={`prev-receitas-nao-op-${idx}`} className="p-3 text-right font-semibold">
                            {formatCurrency(prevData.receitasNaoOperacionais.total)}
                          </td>
                          {config.analiseVertical && (
                            <td key={`prev-av-receitas-nao-op-${idx}`} className="p-3 text-right text-muted-foreground">
                              {formatPercent(calculateAV(prevData.receitasNaoOperacionais.total, prevData.vendasBrutas))}
                            </td>
                          )}
                        </>
                      ))}
                    </tr>

                    {dreData.receitasNaoOperacionais.detalhes.map((rec, idx) => (
                      <tr key={idx} className="border-b">
                        <td className="p-0 w-[300px]" data-testid={`label-rec-nao-op-${idx}`}>
                          <div className="sticky left-0 z-20 bg-background p-3 pl-16 text-sm">
                            {rec.nome}
                          </div>
                        </td>
                        <td className="p-0 w-[140px]" data-testid={`value-rec-nao-op-${idx}`}>
                          <div className="sticky left-[300px] z-20 bg-background p-3 text-right text-sm">
                            {formatCurrency(rec.valor)}
                          </div>
                        </td>
                        {config.analiseVertical && (
                          <td className="p-0 w-[90px]" data-testid={`av-rec-nao-op-${idx}`}>
                            <div className="sticky left-[440px] z-20 bg-background p-3 text-right text-muted-foreground text-sm">
                              {formatPercent(calculateAV(rec.valor))}
                            </div>
                          </td>
                        )}
                        
                        {/* Períodos anteriores */}
                        {previousPeriodsData.map((prevData, prevIdx) => (
                          <>
                            <td key={`prev-rec-nao-op-${idx}-${prevIdx}`} className="p-3 text-right text-sm">
                              {formatCurrency(prevData.receitasNaoOperacionais.detalhes[idx]?.valor || 0)}
                            </td>
                            {config.analiseVertical && (
                              <td key={`prev-av-rec-nao-op-${idx}-${prevIdx}`} className="p-3 text-right text-muted-foreground text-sm">
                                {formatPercent(calculateAV(prevData.receitasNaoOperacionais.detalhes[idx]?.valor || 0, prevData.vendasBrutas))}
                              </td>
                            )}
                          </>
                        ))}
                      </tr>
                    ))}

                    {/* DESPESAS NÃO OPERACIONAIS */}
                    <tr className="border-b">
                      <td className="p-0 w-[300px]" data-testid="label-despesas-nao-op">
                        <div className="sticky left-0 z-20 bg-background p-3 pl-12 font-semibold">Despesas não operacionais</div>
                      </td>
                      <td className="p-0 w-[140px]" data-testid="value-despesas-nao-op">
                        <div className="sticky left-[300px] z-20 bg-background p-3 text-right text-destructive font-semibold">
                          ({formatCurrency(dreData.despesasNaoOperacionais.total)})
                        </div>
                      </td>
                      {config.analiseVertical && (
                        <td className="p-0 w-[90px]" data-testid="av-despesas-nao-op">
                          <div className="sticky left-[440px] z-20 bg-background p-3 text-right text-muted-foreground">
                            {formatPercent(calculateAV(Math.abs(dreData.despesasNaoOperacionais.total)))}
                          </div>
                        </td>
                      )}
                      
                      {/* Períodos anteriores */}
                      {previousPeriodsData.map((prevData, idx) => (
                        <>
                          <td key={`prev-despesas-nao-op-${idx}`} className="p-3 text-right text-destructive font-semibold">
                            ({formatCurrency(prevData.despesasNaoOperacionais.total)})
                          </td>
                          {config.analiseVertical && (
                            <td key={`prev-av-despesas-nao-op-${idx}`} className="p-3 text-right text-muted-foreground">
                              {formatPercent(calculateAV(Math.abs(prevData.despesasNaoOperacionais.total), prevData.vendasBrutas))}
                            </td>
                          )}
                        </>
                      ))}
                    </tr>

                    {dreData.despesasNaoOperacionais.detalhes.map((desp, idx) => (
                      <tr key={idx} className="border-b">
                        <td className="p-0 w-[300px]" data-testid={`label-desp-nao-op-${idx}`}>
                          <div className="sticky left-0 z-20 bg-background p-3 pl-16 text-sm">
                            {desp.nome}
                          </div>
                        </td>
                        <td className="p-0 w-[140px]" data-testid={`value-desp-nao-op-${idx}`}>
                          <div className="sticky left-[300px] z-20 bg-background p-3 text-right text-destructive text-sm">
                            ({formatCurrency(desp.valor)})
                          </div>
                        </td>
                        {config.analiseVertical && (
                          <td className="p-0 w-[90px]" data-testid={`av-desp-nao-op-${idx}`}>
                            <div className="sticky left-[440px] z-20 bg-background p-3 text-right text-muted-foreground text-sm">
                              {formatPercent(calculateAV(Math.abs(desp.valor)))}
                            </div>
                          </td>
                        )}
                        
                        {/* Períodos anteriores */}
                        {previousPeriodsData.map((prevData, prevIdx) => (
                          <>
                            <td key={`prev-desp-nao-op-${idx}-${prevIdx}`} className="p-3 text-right text-destructive text-sm">
                              ({formatCurrency(prevData.despesasNaoOperacionais.detalhes[idx]?.valor || 0)})
                            </td>
                            {config.analiseVertical && (
                              <td key={`prev-av-desp-nao-op-${idx}-${prevIdx}`} className="p-3 text-right text-muted-foreground text-sm">
                                {formatPercent(calculateAV(Math.abs(prevData.despesasNaoOperacionais.detalhes[idx]?.valor || 0), prevData.vendasBrutas))}
                              </td>
                            )}
                          </>
                        ))}
                      </tr>
                    ))}
                  </>
                )}

                {/* RESULTADO LÍQUIDO MENSAL (R$) */}
                <tr className="border-b bg-primary/10">
                  <td className="p-0 w-[300px]" data-testid="label-resultado-liquido-rs">
                    <div className="sticky left-0 z-20 bg-background p-3 font-bold">
                      RESULTADO LÍQUIDO MENSAL (R$)
                    </div>
                  </td>
                  <td className="p-0 w-[140px]" data-testid="value-resultado-liquido-rs">
                    <div className="sticky left-[300px] z-20 bg-background p-3 font-bold text-right text-lg text-chart-2">
                      {formatCurrency(dreData.resultadoLiquidoMensal)}
                    </div>
                  </td>
                  {config.analiseVertical && (
                    <td className="p-0 w-[90px]" data-testid="av-resultado-liquido-rs">
                      <div className="sticky left-[440px] z-20 bg-background p-3 font-bold text-right text-muted-foreground">
                        {formatPercent(calculateAV(dreData.resultadoLiquidoMensal))}
                      </div>
                    </td>
                  )}
                  
                  {/* Períodos anteriores */}
                  {previousPeriodsData.map((prevData, idx) => (
                    <>
                      <td key={`prev-resultado-liquido-${idx}`} className="p-3 font-bold text-right text-lg text-chart-2">
                        {formatCurrency(prevData.resultadoLiquidoMensal)}
                      </td>
                      {config.analiseVertical && (
                        <td key={`prev-av-resultado-liquido-${idx}`} className="p-3 font-bold text-right text-muted-foreground">
                          {formatPercent(calculateAV(prevData.resultadoLiquidoMensal, prevData.vendasBrutas))}
                        </td>
                      )}
                    </>
                  ))}
                </tr>

                {/* RESULTADO LÍQUIDO MENSAL (%) */}
                <tr className="border-b bg-primary/10">
                  <td className="p-0 w-[300px]" data-testid="label-resultado-liquido-pct">
                    <div className="sticky left-0 z-20 bg-background p-3 font-bold">
                      RESULTADO LÍQUIDO MENSAL (%)
                    </div>
                  </td>
                  <td className="p-0 w-[140px]" data-testid="value-resultado-liquido-pct">
                    <div className="sticky left-[300px] z-20 bg-background p-3 font-bold text-right text-lg text-chart-2">
                      {formatPercent(dreData.margemLiquida)}
                    </div>
                  </td>
                  {config.analiseVertical && (
                    <td className="p-0 w-[90px]" data-testid="av-margem-liquida">
                      <div className="sticky left-[440px] z-20 bg-background p-3 font-bold text-right text-muted-foreground">
                        {formatPercent(dreData.margemLiquida)}
                      </div>
                    </td>
                  )}
                  
                  {/* Períodos anteriores */}
                  {previousPeriodsData.map((prevData, idx) => (
                    <>
                      <td key={`prev-margem-liquida-${idx}`} className="p-3 font-bold text-right text-lg text-chart-2">
                        {formatPercent(prevData.margemLiquida)}
                      </td>
                      {config.analiseVertical && (
                        <td key={`prev-av-margem-liquida-${idx}`} className="p-3 font-bold text-right text-muted-foreground">
                          {formatPercent(prevData.margemLiquida)}
                        </td>
                      )}
                    </>
                  ))}
                </tr>
              </tbody>
            </table>
            </div>
          </CardContent>
      </Card>
      )}
    </div>
  )
}
