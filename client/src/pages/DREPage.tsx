import { useState, useEffect, Fragment, createContext, useContext } from "react"
import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { CalendarIcon, Download, ChevronDown, ChevronRight, Settings } from "lucide-react"
import { cn } from "@/lib/utils"

// Type para dados da DRE
interface DREData {
  periodo: string
  vendasBrutas: number
  devolucoes: number
  impostosSobreVendas: number
  descontos: number
  totalDeducoes: number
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
  despesasDetalhadas: {
    administrativas: number
    comerciais: number
    operacionais: number
    total: number
  }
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

// Context para configurações de layout (evita prop-drilling em 100+ células)
interface LayoutConfigContextValue { 
  showAV: boolean;
  showAH: boolean;
}
const LayoutConfigContext = createContext<LayoutConfigContextValue>({ showAV: false, showAH: false });
const useLayoutConfig = () => useContext(LayoutConfigContext);

// ============= GRID HELPERS =============
function getGridTemplateColumns({ showAV, showAH, showComparative, previousCount }: { showAV: boolean; showAH: boolean; showComparative: boolean; previousCount: number }): string {
  const baseColumns = ['300px', '140px'];
  const avColumn = showAV ? ['90px'] : [];
  const ahColumn = showAH && showComparative ? ['90px'] : [];
  const comparativeColumns = showComparative ? (showAV ? ['140px', '90px'] : ['140px']) : [];
  const previousColumns = Array(previousCount).flatMap(() => 
    showAV ? ['140px', '90px'] : ['140px']
  );
  
  return [...baseColumns, ...avColumn, ...ahColumn, ...comparativeColumns, ...previousColumns]
    .filter((col): col is string => col !== null)
    .join(' ');
}

function getStickyOffsets({ showAV, showAH }: { showAV: boolean; showAH: boolean }): { descricao: number; periodoAtual: number; av: number; ah: number } {
  return {
    descricao: 0,
    periodoAtual: 300,
    av: showAV ? 440 : 0,
    ah: (showAV && showAH) ? 530 : (showAV ? 0 : (showAH ? 440 : 0))
  };
}

// Helper: Calcula quantas células cada linha deve ter
function getColumnCount({ showAV, showAH, showComparative, previousCount }: { showAV: boolean; showAH: boolean; showComparative: boolean; previousCount: number }): number {
  // Base: Descrição + Período Atual
  let count = 2;
  
  // A.V. do período atual
  if (showAV) count += 1;
  
  // A.H. do período atual (apenas quando há comparativo)
  if (showAH && showComparative) count += 1;
  
  // Coluna comparativa
  if (showComparative) count += (showAV ? 2 : 1);
  
  // Para cada período anterior: valor + (opcionalmente A.V.)
  count += previousCount * (showAV ? 2 : 1);
  
  return count;
}


// ============= TABLE COMPONENTS =============

type RowVariant = 'header' | 'group' | 'detail' | 'total' | 'final';

interface DRETableProps {
  children: React.ReactNode;
  className?: string;
}

function DRETable({ children, className }: DRETableProps) {
  return (
    <table className={cn("border-collapse w-full", className)} style={{ minWidth: 'max-content' }}>
      {children}
    </table>
  );
}

interface DRERowProps {
  variant: RowVariant;
  children: React.ReactNode;
  onClick?: () => void;
  interactive?: boolean;
}

function DRERow({ variant, children, onClick, interactive }: DRERowProps) {
  const variantClasses: Record<RowVariant, string> = {
    header: 'bg-primary',
    group: 'bg-muted/30',
    detail: 'bg-background',
    total: 'bg-muted/30',
    final: 'bg-primary/10'
  };
  
  return (
    <tr 
      className={cn(variantClasses[variant], interactive && 'cursor-pointer hover-elevate')}
      onClick={onClick}
    >
      {children}
    </tr>
  );
}

interface DRECellProps {
  sticky?: boolean;
  stickyLeft?: number;
  stickyBg?: 'header' | 'group' | 'detail' | 'total' | 'final';
  align?: 'left' | 'right' | 'center';
  indent?: boolean;
  muted?: boolean;
  bold?: boolean;
  children: React.ReactNode;
  className?: string;
  testId?: string;
  customWidth?: string; // Permite sobrescrever largura sticky em casos excepcionais
}

function DRECell({ 
  sticky = false,
  stickyLeft = 0,
  stickyBg = 'detail',
  align = 'left',
  indent = false,
  muted = false,
  bold = false,
  children,
  className,
  testId,
  customWidth
}: DRECellProps) {
  // Acessa configurações de layout via Context (evita prop-drilling)
  const { showAV, showAH } = useLayoutConfig();
  
  // Map align to explicit Tailwind classes (avoid dynamic template strings)
  const alignClass = align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left';
  
  // Background classes for sticky cells - 100% OPACOS
  const stickyBgClasses: Record<string, string> = {
    header: 'bg-primary text-primary-foreground',
    group: 'bg-muted',
    detail: 'bg-background',
    total: 'bg-muted',
    final: 'bg-accent'
  };
  
  // Função dinâmica para calcular larguras sticky baseado no offset e contexto
  const getStickyWidth = (offset: number): string => {
    // Offset 440 é usado por duas colunas diferentes:
    // - A.V. Comparativo (quando A.V. on): 90px
    // - Período Atual (quando A.V. off): 140px
    // Precisamos usar o contexto (showAV) para diferenciar
    if (offset === 440) {
      return showAV ? '90px' : '140px';
    }
    
    // Mapeamento fixo para outros offsets
    const widthMap: Record<number, string> = {
      0: '300px',    // Descrição
      300: '140px',  // Comparativo OU Atual (sem comparativo)
      530: '140px',  // Atual (com comparativo + A.V.)
      580: '90px',   // A.V. Atual (com comparativo, sem A.V. comp) OU A.H. (sem A.V.)
      670: '90px',   // A.V. Atual (com comparativo + A.V.) 
      760: '90px'    // A.H. (com A.V.)
    };
    
    return widthMap[offset] || 'auto';
  };
  
  // Build inline style for sticky cells
  const finalWidth = customWidth || getStickyWidth(stickyLeft);
  const stickyStyle = sticky ? {
    position: 'sticky' as const,
    left: `${stickyLeft}px`,
    width: finalWidth,
    minWidth: finalWidth,
    maxWidth: finalWidth
  } : undefined;
  
  return (
    <td
      className={cn(
        'p-2 border-b whitespace-nowrap text-xs',
        alignClass,
        sticky && 'z-20 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)]',
        sticky && stickyBgClasses[stickyBg],
        indent && 'pl-10',
        muted && 'text-muted-foreground',
        bold && 'font-semibold',
        className
      )}
      style={stickyStyle}
      data-testid={testId}
    >
      {children}
    </td>
  );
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
  
  // Automação: Sincronizar "Mostrar períodos" com "Comparar com" para médias
  useEffect(() => {
    const periodosMap: Record<string, string> = {
      'media-3': '3',
      'media-6': '6',
      'media-12': '12'
    }
    
    // Se selecionou uma média, atualiza automaticamente os períodos
    if (config.comparativoCom in periodosMap) {
      const novoPeriodo = periodosMap[config.comparativoCom]
      
      // Só atualiza se realmente mudou (evita loop infinito)
      if (config.mostrarPeriodos !== novoPeriodo) {
        setConfig(prev => ({
          ...prev,
          mostrarPeriodos: novoPeriodo
        }))
      }
    }
  }, [config.comparativoCom])
  
  // Limpar "Comparar com" quando A.H. for desativada (para evitar queries desnecessárias)
  useEffect(() => {
    if (!config.analiseHorizontal && config.comparativoCom) {
      setConfig(prev => ({
        ...prev,
        comparativoCom: ""
      }))
    }
  }, [config.analiseHorizontal])
  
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
  // Para comparativos pontuais (ponto zero, mês anterior, mesmo mês ano anterior),
  // não mostrar períodos extras - apenas atual + comparativo
  const isComparativoPontual = ['ponto-zero', 'mes-anterior', 'mesmo-mes-ano-anterior'].includes(config.comparativoCom)
  
  const periodCount = isComparativoPontual ? 0
    : config.mostrarPeriodos === '3' ? 3 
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
  
  // Inverter ordem para mostrar períodos mais recentes primeiro (ordem decrescente)
  const previousPeriodsData = (previousPeriodsQueries.data || []).slice().reverse()
  
  // Mapear tipo de comparação da UI para backend (ETAPA 7)
  const getComparisonType = (uiValue: string): string | null => {
    const mapping: Record<string, string> = {
      'media-12': 'avg12m',
      'media-6': 'avg6m',
      'media-3': 'avg3m',
      'mes-anterior': 'prev_month',
      'mesmo-mes-ano-anterior': 'same_month_last_year'
    }
    return mapping[uiValue] || null
  }
  
  // Buscar branch do período selecionado
  const selectedPeriod = periods.find((p: any) => p.id === selectedPeriodId)
  const branchId = selectedPeriod?.branchId
  
  // Buscar dados comparativos (ETAPA 7)
  const comparisonType = getComparisonType(config.comparativoCom)
  const { data: comparativeData } = useQuery<DREData | null>({
    queryKey: ['/api/reports/dre/comparative', branchId, selectedPeriodId, comparisonType],
    queryFn: async () => {
      if (!branchId || !selectedPeriodId || !comparisonType) return null
      const response = await fetch(`/api/reports/dre/comparative/${branchId}/${selectedPeriodId}?comparison=${comparisonType}`)
      if (!response.ok) {
        if (response.status === 404) return null // Sem dados históricos suficientes
        throw new Error(`Erro ao buscar dados comparativos`)
      }
      return response.json()
    },
    enabled: config.analiseHorizontal && !!branchId && !!selectedPeriodId && !!comparisonType,
  })
  
  // Indicador se deve mostrar coluna comparativa (só mostra se A.H. ativo E tem dados)
  const showComparative = config.analiseHorizontal && !!comparativeData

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
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)
  }

  const formatPercent = (value: number) => {
    return `${value.toFixed(1)}%`
  }
  
  // Formatar período de "MM/YYYY" para "Nome do Mês / AA"
  const formatPeriodHeader = (period: string) => {
    const monthNames = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ]
    
    const [month, year] = period.split('/')
    const monthIndex = parseInt(month) - 1
    const shortYear = year.slice(-2)
    
    return `${monthNames[monthIndex]} / ${shortYear}`
  }
  
  // Calcular Análise Vertical (% sobre Vendas Líquidas) - ETAPA 4
  const calculateAV = (value: number, vendasLiquidasBase?: number) => {
    const base = vendasLiquidasBase ?? dreData?.vendasLiquidas ?? 0
    if (base === 0) return 0
    return (value / base) * 100
  }

  // Função para calcular Análise Horizontal (A.H.) - Variação % entre atual e comparativo
  const calculateAH = (currentValue: number, comparativeValue: number): number | null => {
    // Se comparativo é zero mas atual não é, retorna null para indicar N/A
    if (comparativeValue === 0) return null
    return ((currentValue - comparativeValue) / Math.abs(comparativeValue)) * 100
  }

  // Função para formatar A.H. com indicador visual de cor
  const formatAH = (variation: number | null): { text: string; color: string } => {
    // Quando comparativo é zero, retorna N/A
    if (variation === null) {
      return { text: 'N/A', color: 'text-muted-foreground' }
    }
    
    const formattedValue = Math.abs(variation).toFixed(1)
    const sign = variation > 0 ? '+' : variation < 0 ? '-' : ''
    const text = `${sign}${formattedValue}%`
    const color = variation > 0 ? 'text-green-600' : variation < 0 ? 'text-red-600' : 'text-muted-foreground'
    return { text, color }
  }

  // Helper: Calcular posições sticky dinamicamente
  const getStickyPosition = (column: 'descricao' | 'comparativo' | 'av-comparativo' | 'atual' | 'av-atual' | 'ah'): number => {
    const showAV = config.analiseVertical
    const showAH = config.analiseHorizontal
    const showComp = showComparative && comparativeData
    
    switch (column) {
      case 'descricao':
        return 0
      case 'comparativo':
        return 300
      case 'av-comparativo':
        return 440  // Comparativo + 140
      case 'atual':
        // Posição do período atual depende das colunas antes dele
        if (!showComp) return 300  // Sem comparativo
        // Com comparativo
        if (showAV) return 530     // Descricao(300) + Comparativo(140) + A.V.Comp(90)
        return 440                 // Descricao(300) + Comparativo(140)
      case 'av-atual':
        // A.V. do período atual sempre após período atual
        if (!showComp) return 440  // Descricao(300) + Atual(140)
        if (showAV) return 670     // ...530 + Atual(140)
        return 580                 // ...440 + Atual(140)
      case 'ah':
        // A.H. sempre após A.V. do período atual (se A.V. estiver on) ou após período atual
        if (showAV) return 760     // ...670 + A.V.Atual(90)
        return 580                 // ...440 + Atual(140)
      default:
        return 0
    }
  }

  return (
    <div className="p-6 space-y-3">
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

      {/* DRE Grid */}
      {dreData && (
        <Card className="w-full min-w-0">
          <CardHeader className="bg-primary p-3">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <CardTitle className="text-lg font-semibold text-primary-foreground" data-testid="card-title-dre">
                DRE - Demonstração do Resultado do Exercício - {dreData?.periodo && formatPeriodHeader(dreData.periodo)}
              </CardTitle>
              
              <div className="flex items-center gap-2 flex-wrap">
                <Select value={selectedPeriodId} onValueChange={setSelectedPeriodId}>
                  <SelectTrigger className="w-40 bg-transparent text-primary-foreground border-primary-foreground/30" data-testid="select-period">
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Período" />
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
                    <Button variant="outline" size="sm" data-testid="button-config-analyses" className="text-primary-foreground border-primary-foreground/30 hover:bg-primary-foreground/10">
                      <Settings className="h-4 w-4 mr-2" />
                      Configurar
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
                        <Label 
                          htmlFor="comparative-select" 
                          className={cn(
                            "text-sm font-medium",
                            !config.analiseHorizontal && "text-muted-foreground"
                          )}
                        >
                          Comparar com:
                        </Label>
                        <Select 
                          value={config.comparativoCom} 
                          onValueChange={(value) => 
                            setConfig({ ...config, comparativoCom: value })
                          }
                          disabled={!config.analiseHorizontal}
                        >
                          <SelectTrigger 
                            id="comparative-select" 
                            data-testid="select-comparative"
                            disabled={!config.analiseHorizontal}
                            className={cn(!config.analiseHorizontal && "opacity-50 cursor-not-allowed")}
                          >
                            <SelectValue placeholder="Selecione..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="media-12" data-testid="comparative-media-12">Média dos últimos 12 meses</SelectItem>
                            <SelectItem value="media-6" data-testid="comparative-media-6">Média dos últimos 6 meses</SelectItem>
                            <SelectItem value="media-3" data-testid="comparative-media-3">Média dos últimos 3 meses</SelectItem>
                            <SelectItem value="mes-anterior" data-testid="comparative-mes-anterior">Mês anterior</SelectItem>
                            <SelectItem value="mesmo-mes-ano-anterior" data-testid="comparative-mesmo-mes-ano">Mesmo mês ano anterior</SelectItem>
                          </SelectContent>
                        </Select>
                        {!config.analiseHorizontal && (
                          <p className="text-xs text-muted-foreground">
                            Ative A.H. para usar comparativos
                          </p>
                        )}
                      </div>
                      
                      {/* Períodos Anteriores */}
                      <div className="space-y-2">
                        <Label 
                          htmlFor="periods-select" 
                          className={cn(
                            "text-sm font-medium",
                            config.analiseHorizontal && "text-muted-foreground"
                          )}
                        >
                          Mostrar períodos:
                        </Label>
                        <Select 
                          value={config.mostrarPeriodos} 
                          onValueChange={(value) => 
                            setConfig({ ...config, mostrarPeriodos: value })
                          }
                          disabled={config.analiseHorizontal}
                        >
                          <SelectTrigger 
                            id="periods-select" 
                            data-testid="select-periods"
                            disabled={config.analiseHorizontal}
                            className={cn(config.analiseHorizontal && "opacity-50 cursor-not-allowed")}
                          >
                            <SelectValue placeholder="Selecione..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none" data-testid="periods-none">Não mostrar</SelectItem>
                            <SelectItem value="3" data-testid="periods-3">3 últimos meses</SelectItem>
                            <SelectItem value="6" data-testid="periods-6">6 últimos meses</SelectItem>
                            <SelectItem value="12" data-testid="periods-12">12 últimos meses</SelectItem>
                          </SelectContent>
                        </Select>
                        {config.analiseHorizontal && (
                          <p className="text-xs text-muted-foreground">
                            Desabilitado quando A.H. está ativo
                          </p>
                        )}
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
                
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      data-testid="button-export-dre" 
                      className="text-primary-foreground border-primary-foreground/30 hover:bg-primary-foreground/10"
                      disabled
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Exportar
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Funcionalidade em desenvolvimento</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="relative max-w-full overflow-x-auto max-h-[calc(100vh-200px)] overflow-y-auto">
              <LayoutConfigContext.Provider value={{ showAV: config.analiseVertical, showAH: config.analiseHorizontal }}>
                <DRETable>
                  <thead className="sticky top-0 z-30 bg-primary">
                  <DRERow variant="header">
                <DRECell sticky={true} stickyLeft={0} stickyBg="header" bold className="text-sm text-primary-foreground">
                  Descrição
                </DRECell>
                {showComparative && comparativeData && (
                  <Fragment>
                    <DRECell sticky={true} stickyLeft={getStickyPosition('comparativo')} stickyBg="header" align="right" bold className="text-sm text-primary-foreground">
                      <div className="whitespace-pre-line text-center leading-tight">
                        {/* Se período é MM/YYYY, formata como "Nome do Mês / AA". Senão (médias), quebra linha */}
                        {/^\d{2}\/\d{4}$/.test(comparativeData.periodo) 
                          ? formatPeriodHeader(comparativeData.periodo)
                          : comparativeData.periodo.replace('Média últimos', 'Média\núltimos')
                        }
                      </div>
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={getStickyPosition('av-comparativo')} stickyBg="header" align="right" bold className="text-sm text-primary-foreground/70">A.V.</DRECell>
                    )}
                  </Fragment>
                )}
                <DRECell 
                  sticky={true} 
                  stickyLeft={getStickyPosition('atual')} 
                  stickyBg="header" 
                  align="right" 
                  bold 
                  className="text-sm text-primary-foreground"
                >
                  {dreData?.periodo && formatPeriodHeader(dreData.periodo)}
                </DRECell>
                {config.analiseVertical && (
                  <DRECell 
                    sticky={true} 
                    stickyLeft={getStickyPosition('av-atual')} 
                    stickyBg="header" 
                    align="right" 
                    bold 
                    className="text-sm text-primary-foreground/70"
                  >
                    A.V.
                  </DRECell>
                )}
                {config.analiseHorizontal && showComparative && comparativeData && (
                  <DRECell 
                    sticky={true} 
                    stickyLeft={getStickyPosition('ah')} 
                    stickyBg="header" 
                    align="right" 
                    bold 
                    className="text-sm text-primary-foreground/70"
                    data-testid="header-ah"
                  >
                    A.H.
                  </DRECell>
                )}
                {previousPeriodsData.map((prevData, idx) => (
                  <Fragment key={`header-prev-${idx}`}>
                    <DRECell align="right" bold className="text-sm text-primary-foreground">{formatPeriodHeader(prevData.periodo)}</DRECell>
                    {config.analiseVertical && (
                      <DRECell align="right" bold className="text-sm text-primary-foreground/70">A.V.</DRECell>
                    )}
                  </Fragment>
                ))}
                  </DRERow>
                  </thead>
                  <tbody>
              {/* VENDAS BRUTAS - COLAPSÁVEL */}
              <DRERow variant="group" interactive onClick={() => toggleSection('vendas')}>
                <DRECell sticky={true} stickyLeft={getStickyPosition('descricao')} stickyBg="group" className="p-0" testId="label-vendas-brutas">
                  <div className="flex items-center gap-2 p-2 font-semibold">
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
                </DRECell>
                {showComparative && comparativeData && (
                  <Fragment>
                    <DRECell sticky={true} stickyLeft={getStickyPosition('comparativo')} stickyBg="group" align="right" bold>{formatCurrency(comparativeData.vendasBrutas)}</DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={getStickyPosition('av-comparativo')} stickyBg="group" align="right" bold>{formatPercent(calculateAV(comparativeData.vendasBrutas, comparativeData.vendasLiquidas))}</DRECell>
                    )}
                  </Fragment>
                )}
                <DRECell sticky={true} stickyLeft={getStickyPosition('atual')} stickyBg="group" align="right" bold testId="value-vendas-brutas">
                  {formatCurrency(dreData.vendasBrutas)}
                </DRECell>
                {config.analiseVertical && (
                  <DRECell sticky={true} stickyLeft={getStickyPosition('av-atual')} stickyBg="group" align="right" muted bold testId="av-vendas-brutas">
                    {formatPercent(calculateAV(dreData.vendasBrutas))}
                  </DRECell>
                )}
                {config.analiseHorizontal && showComparative && comparativeData && (() => {
                  const ah = calculateAH(dreData.vendasBrutas, comparativeData.vendasBrutas)
                  const formatted = formatAH(ah)
                  return (
                    <DRECell 
                      sticky={true} 
                      stickyLeft={getStickyPosition('ah')} 
                      stickyBg="group" 
                      align="right" 
                      bold 
                      className={formatted.color}
                      testId="ah-vendas-brutas"
                    >
                      {formatted.text}
                    </DRECell>
                  )
                })()}
                {previousPeriodsData.map((prevData, idx) => (
                  <Fragment key={`vendas-brutas-prev-${idx}`}>
                    <DRECell align="right" bold>{formatCurrency(prevData.vendasBrutas)}</DRECell>
                    {config.analiseVertical && (
                      <DRECell align="right" bold>{formatPercent(calculateAV(prevData.vendasBrutas, prevData.vendasLiquidas))}</DRECell>
                    )}
                  </Fragment>
                ))}
              </DRERow>

              {/* CATEGORIAS DE VENDAS (indentadas) */}
              {expandedSections.has('vendas') && Array.isArray(dreData.categorias) && dreData.categorias.map((cat, idx) => (
                <DRERow key={`categoria-${idx}`} variant="detail">
                  <DRECell sticky={true} stickyLeft={0} stickyBg="detail" indent testId={`label-categoria-${idx + 1}`}>
                    {cat.nome}
                  </DRECell>
                  {showComparative && comparativeData && (
                    <Fragment>
                      <DRECell sticky={true} stickyLeft={300} stickyBg="detail" align="right">{formatCurrency(comparativeData.categorias[idx]?.valor || 0)}</DRECell>
                      {config.analiseVertical && (
                        <DRECell sticky={true} stickyLeft={440} stickyBg="detail" align="right">{formatPercent(calculateAV(comparativeData.categorias[idx]?.valor || 0, comparativeData.vendasLiquidas))}</DRECell>
                      )}
                    </Fragment>
                  )}
                  <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="detail" align="right" testId={`value-categoria-${idx + 1}`}>
                    {formatCurrency(cat.valor)}
                  </DRECell>
                  {config.analiseVertical && (
                    <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="detail" align="right" muted testId={`av-categoria-${idx + 1}`}>
                      {formatPercent(calculateAV(cat.valor))}
                    </DRECell>
                  )}
                  {config.analiseHorizontal && showComparative && comparativeData && (() => {
                    const ah = calculateAH(cat.valor, comparativeData.categorias[idx]?.valor || 0)
                    const formatted = formatAH(ah)
                    return (
                      <DRECell 
                        sticky={true} 
                        stickyLeft={getStickyPosition('ah')} 
                        stickyBg="detail" 
                        align="right" 
                        className={formatted.color}
                        testId={`ah-categoria-${idx + 1}`}
                      >
                        {formatted.text}
                      </DRECell>
                    )
                  })()}
                  {previousPeriodsData.map((prevData, prevIdx) => (
                    <Fragment key={`cat-${idx}-prev-${prevIdx}`}>
                      <DRECell align="right">{formatCurrency(prevData.categorias[idx]?.valor || 0)}</DRECell>
                      {config.analiseVertical && (
                        <DRECell align="right">{formatPercent(calculateAV(prevData.categorias[idx]?.valor || 0, prevData.vendasLiquidas))}</DRECell>
                      )}
                    </Fragment>
                  ))}
                </DRERow>
              ))}

              {/* DEDUÇÕES DAS VENDAS - COLAPSÁVEL */}
              <DRERow variant="group" interactive onClick={() => toggleSection('deducoes')}>
                <DRECell sticky={true} stickyLeft={0} stickyBg="group" className="p-0" testId="label-deducoes-vendas">
                  <div className="flex items-center gap-2 p-2 font-semibold">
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
                </DRECell>
                {showComparative && comparativeData && (
                  <Fragment>
                    <DRECell sticky={true} stickyLeft={300} stickyBg="group" align="right" bold className="text-destructive">
                      {formatCurrency(-(comparativeData.totalDeducoes || (comparativeData.devolucoes + comparativeData.descontos)))}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={440} stickyBg="group" align="right" bold className="text-destructive">
                        {formatPercent(calculateAV(comparativeData.totalDeducoes || (comparativeData.devolucoes + comparativeData.descontos), comparativeData.vendasLiquidas))}
                      </DRECell>
                    )}
                  </Fragment>
                )}
                <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="group" align="right" bold className="text-destructive" testId="value-deducoes-vendas">
                  {formatCurrency(-(dreData.totalDeducoes || (dreData.devolucoes + dreData.descontos)))}
                </DRECell>
                {config.analiseVertical && (
                  <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="group" align="right" bold className="text-destructive" testId="av-deducoes-vendas">
                    {formatPercent(calculateAV(dreData.totalDeducoes || (dreData.devolucoes + dreData.descontos)))}
                  </DRECell>
                )}
                {config.analiseHorizontal && showComparative && comparativeData && (() => {
                  const currentTotal = dreData.totalDeducoes || (dreData.devolucoes + dreData.descontos)
                  const compTotal = comparativeData.totalDeducoes || (comparativeData.devolucoes + comparativeData.descontos)
                  const ah = calculateAH(currentTotal, compTotal)
                  const formatted = formatAH(ah)
                  return (
                    <DRECell 
                      sticky={true} 
                      stickyLeft={getStickyPosition('ah')} 
                      stickyBg="group" 
                      align="right" 
                      bold 
                      className={formatted.color}
                      testId="ah-deducoes-vendas"
                    >
                      {formatted.text}
                    </DRECell>
                  )
                })()}
                {previousPeriodsData.map((prevData, idx) => (
                  <Fragment key={`deducoes-prev-${idx}`}>
                    <DRECell align="right" bold className="text-destructive">
                      {formatCurrency(-(prevData.totalDeducoes || (prevData.devolucoes + prevData.descontos)))}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell align="right" bold className="text-destructive">
                        {formatPercent(calculateAV(prevData.totalDeducoes || (prevData.devolucoes + prevData.descontos), prevData.vendasLiquidas))}
                      </DRECell>
                    )}
                  </Fragment>
                ))}
              </DRERow>

              {expandedSections.has('deducoes') && (
                <>
                  <DRERow variant="detail">
                    <DRECell sticky={true} stickyLeft={0} stickyBg="detail" indent testId="label-devolucoes">
                      (-) Devoluções de venda
                    </DRECell>
                    {showComparative && comparativeData && (
                      <Fragment>
                        <DRECell sticky={true} stickyLeft={300} stickyBg="detail" align="right" className="text-destructive">
                          {formatCurrency(-(comparativeData.devolucoes))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell sticky={true} stickyLeft={440} stickyBg="detail" align="right" muted>
                            {formatPercent(calculateAV(Math.abs(comparativeData.devolucoes), comparativeData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    )}
                    <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="detail" align="right" className="text-destructive" testId="value-devolucoes">
                      {formatCurrency(-(dreData.devolucoes))}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="detail" align="right" muted testId="av-devolucoes">
                        {formatPercent(calculateAV(Math.abs(dreData.devolucoes)))}
                      </DRECell>
                    )}
                    {config.analiseHorizontal && showComparative && comparativeData && (() => {
                      const ah = calculateAH(dreData.devolucoes, comparativeData.devolucoes)
                      const formatted = formatAH(ah)
                      return (
                        <DRECell 
                          sticky={true} 
                          stickyLeft={getStickyPosition('ah')} 
                          stickyBg="detail" 
                          align="right" 
                          className={formatted.color}
                          testId="ah-devolucoes"
                        >
                          {formatted.text}
                        </DRECell>
                      )
                    })()}
                    {previousPeriodsData.map((prevData, idx) => (
                      <Fragment key={`devolucoes-prev-${idx}`}>
                        <DRECell align="right" className="text-destructive">
                          {formatCurrency(-(prevData.devolucoes))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell align="right" muted>
                            {formatPercent(calculateAV(Math.abs(prevData.devolucoes), prevData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    ))}
                  </DRERow>
                  
                  {/* IMPOSTOS SOBRE VENDAS */}
                  <DRERow variant="detail">
                    <DRECell sticky={true} stickyLeft={0} stickyBg="detail" indent testId="label-impostos">
                      (-) Impostos sobre vendas
                    </DRECell>
                    {showComparative && comparativeData && (
                      <Fragment>
                        <DRECell sticky={true} stickyLeft={300} stickyBg="detail" align="right" className="text-destructive">
                          {formatCurrency(-(comparativeData.impostosSobreVendas || 0))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell sticky={true} stickyLeft={440} stickyBg="detail" align="right" muted>
                            {formatPercent(calculateAV(Math.abs(comparativeData.impostosSobreVendas || 0), comparativeData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    )}
                    <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="detail" align="right" className="text-destructive" testId="value-impostos">
                      {formatCurrency(-(dreData.impostosSobreVendas || 0))}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="detail" align="right" muted testId="av-impostos">
                        {formatPercent(calculateAV(Math.abs(dreData.impostosSobreVendas || 0)))}
                      </DRECell>
                    )}
                    {config.analiseHorizontal && showComparative && comparativeData && (() => {
                      const ah = calculateAH(dreData.impostosSobreVendas || 0, comparativeData.impostosSobreVendas || 0)
                      const formatted = formatAH(ah)
                      return (
                        <DRECell 
                          sticky={true} 
                          stickyLeft={getStickyPosition('ah')} 
                          stickyBg="detail" 
                          align="right" 
                          className={formatted.color}
                          testId="ah-impostos"
                        >
                          {formatted.text}
                        </DRECell>
                      )
                    })()}
                    {previousPeriodsData.map((prevData, idx) => (
                      <Fragment key={`impostos-prev-${idx}`}>
                        <DRECell align="right" className="text-destructive">
                          {formatCurrency(-(prevData.impostosSobreVendas || 0))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell align="right" muted>
                            {formatPercent(calculateAV(Math.abs(prevData.impostosSobreVendas || 0), prevData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    ))}
                  </DRERow>

                  <DRERow variant="detail">
                    <DRECell sticky={true} stickyLeft={0} stickyBg="detail" indent testId="label-descontos">
                      (-) Descontos concedidos
                    </DRECell>
                    {showComparative && comparativeData && (
                      <Fragment>
                        <DRECell sticky={true} stickyLeft={300} stickyBg="detail" align="right" className="text-destructive">
                          {formatCurrency(-(comparativeData.descontos))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell sticky={true} stickyLeft={440} stickyBg="detail" align="right" muted>
                            {formatPercent(calculateAV(Math.abs(comparativeData.descontos), comparativeData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    )}
                    <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="detail" align="right" className="text-destructive" testId="value-descontos">
                      {formatCurrency(-(dreData.descontos))}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="detail" align="right" muted testId="av-descontos">
                        {formatPercent(calculateAV(Math.abs(dreData.descontos)))}
                      </DRECell>
                    )}
                    {config.analiseHorizontal && showComparative && comparativeData && (() => {
                      const ah = calculateAH(dreData.descontos, comparativeData.descontos)
                      const formatted = formatAH(ah)
                      return (
                        <DRECell 
                          sticky={true} 
                          stickyLeft={getStickyPosition('ah')} 
                          stickyBg="detail" 
                          align="right" 
                          className={formatted.color}
                          testId="ah-descontos"
                        >
                          {formatted.text}
                        </DRECell>
                      )
                    })()}
                    {previousPeriodsData.map((prevData, idx) => (
                      <Fragment key={`descontos-prev-${idx}`}>
                        <DRECell align="right" className="text-destructive">
                          {formatCurrency(-(prevData.descontos))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell align="right" muted>
                            {formatPercent(calculateAV(Math.abs(prevData.descontos), prevData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    ))}
                  </DRERow>
                </>
              )}

              {/* VENDAS LÍQUIDAS */}
              <DRERow variant="total">
                <DRECell sticky={true} stickyLeft={0} stickyBg="total" bold testId="label-vendas-liquidas">
                  VENDAS LÍQUIDAS
                </DRECell>
                {showComparative && comparativeData && (
                  <Fragment>
                    <DRECell sticky={true} stickyLeft={300} stickyBg="total" align="right" bold>{formatCurrency(comparativeData.vendasLiquidas)}</DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={440} stickyBg="total" align="right" bold>{formatPercent(calculateAV(comparativeData.vendasLiquidas, comparativeData.vendasLiquidas))}</DRECell>
                    )}
                  </Fragment>
                )}
                <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="total" align="right" bold testId="value-vendas-liquidas">
                  {formatCurrency(dreData.vendasLiquidas)}
                </DRECell>
                {config.analiseVertical && (
                  <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="total" align="right" muted bold testId="av-vendas-liquidas">
                    {formatPercent(calculateAV(dreData.vendasLiquidas))}
                  </DRECell>
                )}
                {config.analiseHorizontal && showComparative && comparativeData && (() => {
                  const ah = calculateAH(dreData.vendasLiquidas, comparativeData.vendasLiquidas)
                  const formatted = formatAH(ah)
                  return (
                    <DRECell 
                      sticky={true} 
                      stickyLeft={getStickyPosition('ah')} 
                      stickyBg="total" 
                      align="right" 
                      bold 
                      className={formatted.color}
                      testId="ah-vendas-liquidas"
                    >
                      {formatted.text}
                    </DRECell>
                  )
                })()}
                {previousPeriodsData.map((prevData, idx) => (
                  <Fragment key={`vendas-liquidas-prev-${idx}`}>
                    <DRECell align="right" bold>
                      {formatCurrency(prevData.vendasLiquidas)}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell align="right" muted bold>
                        {formatPercent(calculateAV(prevData.vendasLiquidas, prevData.vendasLiquidas))}
                      </DRECell>
                    )}
                  </Fragment>
                ))}
              </DRERow>

              {/* CUSTOS VARIÁVEIS - COLAPSÁVEL */}
              <DRERow variant="group" interactive onClick={() => toggleSection('custos')}>
                <DRECell sticky={true} stickyLeft={0} stickyBg="group" className="p-0" testId="label-custos-variaveis">
                  <div className="flex items-center gap-2 p-2 font-semibold">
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
                </DRECell>
                {showComparative && comparativeData && (
                  <Fragment>
                    <DRECell sticky={true} stickyLeft={300} stickyBg="group" align="right" bold className="text-destructive">
                      {formatCurrency(-(comparativeData.custosVariaveis.total))}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={440} stickyBg="group" align="right" bold className="text-destructive">
                        {formatPercent(calculateAV(Math.abs(comparativeData.custosVariaveis.total), comparativeData.vendasLiquidas))}
                      </DRECell>
                    )}
                  </Fragment>
                )}
                <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="group" align="right" bold className="text-destructive" testId="value-custos-variaveis">
                  {formatCurrency(-(dreData.custosVariaveis.total))}
                </DRECell>
                {config.analiseVertical && (
                  <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="group" align="right" bold className="text-destructive" testId="av-custos-variaveis">
                    {formatPercent(calculateAV(Math.abs(dreData.custosVariaveis.total)))}
                  </DRECell>
                )}
                {config.analiseHorizontal && showComparative && comparativeData && (() => {
                  const ah = calculateAH(dreData.custosVariaveis.total, comparativeData.custosVariaveis.total)
                  const formatted = formatAH(ah)
                  return (
                    <DRECell 
                      sticky={true} 
                      stickyLeft={getStickyPosition('ah')} 
                      stickyBg="group" 
                      align="right" 
                      bold 
                      className={formatted.color}
                      testId="ah-custos-variaveis"
                    >
                      {formatted.text}
                    </DRECell>
                  )
                })()}
                {previousPeriodsData.map((prevData, idx) => (
                  <Fragment key={`custos-variaveis-prev-${idx}`}>
                    <DRECell align="right" bold className="text-destructive">
                      {formatCurrency(-(prevData.custosVariaveis.total))}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell align="right" bold className="text-destructive">
                        {formatPercent(calculateAV(Math.abs(prevData.custosVariaveis.total), prevData.vendasLiquidas))}
                      </DRECell>
                    )}
                  </Fragment>
                ))}
              </DRERow>

              {expandedSections.has('custos') && (
                <>
                  <DRERow variant="detail">
                    <DRECell sticky={true} stickyLeft={0} stickyBg="detail" indent testId="label-cmv">
                      CMV
                    </DRECell>
                    {showComparative && comparativeData && (
                      <Fragment>
                        <DRECell sticky={true} stickyLeft={300} stickyBg="detail" align="right" className="text-destructive">
                          {formatCurrency(-(comparativeData.custosVariaveis.cmv))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell sticky={true} stickyLeft={440} stickyBg="detail" align="right" className="text-destructive">
                            {formatPercent(calculateAV(Math.abs(comparativeData.custosVariaveis.cmv), comparativeData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    )}
                    <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="detail" align="right" className="text-destructive" testId="value-cmv">
                      {formatCurrency(-(dreData.custosVariaveis.cmv))}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="detail" align="right" className="text-destructive" testId="av-cmv">
                        {formatPercent(calculateAV(Math.abs(dreData.custosVariaveis.cmv)))}
                      </DRECell>
                    )}
                    {config.analiseHorizontal && showComparative && comparativeData && (() => {
                      const ah = calculateAH(dreData.custosVariaveis.cmv, comparativeData.custosVariaveis.cmv)
                      const formatted = formatAH(ah)
                      return (
                        <DRECell 
                          sticky={true} 
                          stickyLeft={getStickyPosition('ah')} 
                          stickyBg="detail" 
                          align="right" 
                          className={formatted.color}
                          testId="ah-cmv"
                        >
                          {formatted.text}
                        </DRECell>
                      )
                    })()}
                    {previousPeriodsData.map((prevData, idx) => (
                      <Fragment key={`cmv-prev-${idx}`}>
                        <DRECell align="right" className="text-destructive">
                          {formatCurrency(-(prevData.custosVariaveis.cmv))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell align="right" className="text-destructive">
                            {formatPercent(calculateAV(Math.abs(prevData.custosVariaveis.cmv), prevData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    ))}
                  </DRERow>
                  <DRERow variant="detail">
                    <DRECell sticky={true} stickyLeft={0} stickyBg="detail" indent testId="label-impostos">
                      Impostos
                    </DRECell>
                    {showComparative && comparativeData && (
                      <Fragment>
                        <DRECell sticky={true} stickyLeft={300} stickyBg="detail" align="right" className="text-destructive">
                          {formatCurrency(-(comparativeData.custosVariaveis.impostos))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell sticky={true} stickyLeft={440} stickyBg="detail" align="right" className="text-destructive">
                            {formatPercent(calculateAV(Math.abs(comparativeData.custosVariaveis.impostos), comparativeData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    )}
                    <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="detail" align="right" className="text-destructive" testId="value-impostos">
                      {formatCurrency(-(dreData.custosVariaveis.impostos))}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="detail" align="right" className="text-destructive" testId="av-impostos">
                        {formatPercent(calculateAV(Math.abs(dreData.custosVariaveis.impostos)))}
                      </DRECell>
                    )}
                    {config.analiseHorizontal && showComparative && comparativeData && (() => {
                      const ah = calculateAH(dreData.custosVariaveis.impostos, comparativeData.custosVariaveis.impostos)
                      const formatted = formatAH(ah)
                      return (
                        <DRECell 
                          sticky={true} 
                          stickyLeft={getStickyPosition('ah')} 
                          stickyBg="detail" 
                          align="right" 
                          className={formatted.color}
                          testId="ah-impostos"
                        >
                          {formatted.text}
                        </DRECell>
                      )
                    })()}
                    {previousPeriodsData.map((prevData, idx) => (
                      <Fragment key={`impostos-prev-${idx}`}>
                        <DRECell align="right" className="text-destructive">
                          {formatCurrency(-(prevData.custosVariaveis.impostos))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell align="right" className="text-destructive">
                            {formatPercent(calculateAV(Math.abs(prevData.custosVariaveis.impostos), prevData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    ))}
                  </DRERow>
                  <DRERow variant="detail">
                    <DRECell sticky={true} stickyLeft={0} stickyBg="detail" indent testId="label-comissoes">
                      Comissões
                    </DRECell>
                    {showComparative && comparativeData && (
                      <Fragment>
                        <DRECell sticky={true} stickyLeft={300} stickyBg="detail" align="right" className="text-destructive">
                          {formatCurrency(-(comparativeData.custosVariaveis.comissoes))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell sticky={true} stickyLeft={440} stickyBg="detail" align="right" className="text-destructive">
                            {formatPercent(calculateAV(Math.abs(comparativeData.custosVariaveis.comissoes), comparativeData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    )}
                    <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="detail" align="right" className="text-destructive" testId="value-comissoes">
                      {formatCurrency(-(dreData.custosVariaveis.comissoes))}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="detail" align="right" className="text-destructive" testId="av-comissoes">
                        {formatPercent(calculateAV(Math.abs(dreData.custosVariaveis.comissoes)))}
                      </DRECell>
                    )}
                    {config.analiseHorizontal && showComparative && comparativeData && (() => {
                      const ah = calculateAH(dreData.custosVariaveis.comissoes, comparativeData.custosVariaveis.comissoes)
                      const formatted = formatAH(ah)
                      return (
                        <DRECell 
                          sticky={true} 
                          stickyLeft={getStickyPosition('ah')} 
                          stickyBg="detail" 
                          align="right" 
                          className={formatted.color}
                          testId="ah-comissoes"
                        >
                          {formatted.text}
                        </DRECell>
                      )
                    })()}
                    {previousPeriodsData.map((prevData, idx) => (
                      <Fragment key={`comissoes-prev-${idx}`}>
                        <DRECell align="right" className="text-destructive">
                          {formatCurrency(-(prevData.custosVariaveis.comissoes))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell align="right" className="text-destructive">
                            {formatPercent(calculateAV(Math.abs(prevData.custosVariaveis.comissoes), prevData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    ))}
                  </DRERow>
                </>
              )}

              {/* MARGEM DE CONTRIBUIÇÃO */}
              <DRERow variant="total">
                <DRECell sticky={true} stickyLeft={0} stickyBg="total" bold testId="label-margem-contribuicao">
                  MARGEM DE CONTRIBUIÇÃO
                </DRECell>
                {showComparative && comparativeData && (
                  <Fragment>
                    <DRECell sticky={true} stickyLeft={300} stickyBg="total" align="right" bold className="text-chart-2">{formatCurrency(comparativeData.margemContribuicao)}</DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={440} stickyBg="total" align="right" bold className="text-chart-2">{formatPercent(calculateAV(comparativeData.margemContribuicao, comparativeData.vendasLiquidas))}</DRECell>
                    )}
                  </Fragment>
                )}
                <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="total" align="right" bold className="text-chart-2" testId="value-margem-contribuicao">
                  {formatCurrency(dreData.margemContribuicao)}
                </DRECell>
                {config.analiseVertical && (
                  <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="total" align="right" bold className="text-chart-2" testId="av-margem-contribuicao">
                    {formatPercent(calculateAV(dreData.margemContribuicao))}
                  </DRECell>
                )}
                {config.analiseHorizontal && showComparative && comparativeData && (() => {
                  const ah = calculateAH(dreData.margemContribuicao, comparativeData.margemContribuicao)
                  const formatted = formatAH(ah)
                  return (
                    <DRECell 
                      sticky={true} 
                      stickyLeft={getStickyPosition('ah')} 
                      stickyBg="total" 
                      align="right" 
                      bold 
                      className={formatted.color}
                      testId="ah-margem-contribuicao"
                    >
                      {formatted.text}
                    </DRECell>
                  )
                })()}
                {previousPeriodsData.map((prevData, idx) => (
                  <Fragment key={`margem-contribuicao-prev-${idx}`}>
                    <DRECell align="right" bold className="text-chart-2">
                      {formatCurrency(prevData.margemContribuicao)}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell align="right" bold className="text-chart-2">
                        {formatPercent(calculateAV(prevData.margemContribuicao, prevData.vendasLiquidas))}
                      </DRECell>
                    )}
                  </Fragment>
                ))}
              </DRERow>

              {/* DESPESAS OPERACIONAIS - COLAPSÁVEL */}
              <DRERow variant="group" interactive onClick={() => toggleSection('despesas')}>
                <DRECell sticky={true} stickyLeft={0} stickyBg="group" className="p-0" testId="label-despesas-operacionais">
                  <div className="flex items-center gap-2 p-2 font-semibold">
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
                </DRECell>
                {showComparative && comparativeData && (
                  <Fragment>
                    <DRECell sticky={true} stickyLeft={300} stickyBg="group" align="right" bold className="text-destructive">
                      {formatCurrency(-(comparativeData.totalDespesasOperacionais))}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={440} stickyBg="group" align="right" bold className="text-destructive">
                        {formatPercent(calculateAV(Math.abs(comparativeData.totalDespesasOperacionais), comparativeData.vendasLiquidas))}
                      </DRECell>
                    )}
                  </Fragment>
                )}
                <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="group" align="right" bold className="text-destructive" testId="value-despesas-operacionais">
                  {formatCurrency(-(dreData.totalDespesasOperacionais))}
                </DRECell>
                {config.analiseVertical && (
                  <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="group" align="right" bold className="text-destructive" testId="av-despesas-operacionais">
                    {formatPercent(calculateAV(Math.abs(dreData.totalDespesasOperacionais)))}
                  </DRECell>
                )}
                {config.analiseHorizontal && showComparative && comparativeData && (() => {
                  const ah = calculateAH(dreData.totalDespesasOperacionais, comparativeData.totalDespesasOperacionais)
                  const formatted = formatAH(ah)
                  return (
                    <DRECell 
                      sticky={true} 
                      stickyLeft={getStickyPosition('ah')} 
                      stickyBg="group" 
                      align="right" 
                      bold 
                      className={formatted.color}
                      testId="ah-despesas-operacionais"
                    >
                      {formatted.text}
                    </DRECell>
                  )
                })()}
                {previousPeriodsData.map((prevData, idx) => (
                  <Fragment key={`despesas-operacionais-prev-${idx}`}>
                    <DRECell align="right" bold className="text-destructive">
                      {formatCurrency(-(prevData.totalDespesasOperacionais))}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell align="right" bold className="text-destructive">
                        {formatPercent(calculateAV(Math.abs(prevData.totalDespesasOperacionais), prevData.vendasLiquidas))}
                      </DRECell>
                    )}
                  </Fragment>
                ))}
              </DRERow>

              {/* Despesas Operacionais - Detalhes quando expandido */}
              {expandedSections.has('despesas') && dreData.despesasDetalhadas && (
                <>
                  {/* Despesas Administrativas */}
                  <DRERow variant="detail">
                    <DRECell sticky={true} stickyLeft={0} stickyBg="detail" indent testId="label-despesa-administrativas">
                      (-) Despesas Administrativas
                    </DRECell>
                    {showComparative && comparativeData && (
                      <Fragment>
                        <DRECell sticky={true} stickyLeft={300} stickyBg="detail" align="right" className="text-destructive">
                          {formatCurrency(-(comparativeData.despesasDetalhadas?.administrativas || 0))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell sticky={true} stickyLeft={440} stickyBg="detail" align="right" muted>
                            {formatPercent(calculateAV(Math.abs(comparativeData.despesasDetalhadas?.administrativas || 0), comparativeData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    )}
                    <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="detail" align="right" className="text-destructive" testId="value-despesa-administrativas">
                      {formatCurrency(-(dreData.despesasDetalhadas.administrativas || 0))}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="detail" align="right" muted testId="av-despesa-administrativas">
                        {formatPercent(calculateAV(Math.abs(dreData.despesasDetalhadas.administrativas || 0)))}
                      </DRECell>
                    )}
                    {config.analiseHorizontal && showComparative && comparativeData && (() => {
                      const ah = calculateAH(dreData.despesasDetalhadas.administrativas || 0, comparativeData.despesasDetalhadas?.administrativas || 0)
                      const formatted = formatAH(ah)
                      return (
                        <DRECell 
                          sticky={true} 
                          stickyLeft={getStickyPosition('ah')} 
                          stickyBg="detail" 
                          align="right" 
                          className={formatted.color}
                          testId="ah-despesa-administrativas"
                        >
                          {formatted.text}
                        </DRECell>
                      )
                    })()}
                    {previousPeriodsData.map((prevData, prevIdx) => (
                      <Fragment key={`despesa-admin-prev-${prevIdx}`}>
                        <DRECell align="right" className="text-destructive">
                          {formatCurrency(-(prevData.despesasDetalhadas?.administrativas || 0))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell align="right" muted>
                            {formatPercent(calculateAV(Math.abs(prevData.despesasDetalhadas?.administrativas || 0), prevData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    ))}
                  </DRERow>

                  {/* Despesas Comerciais */}
                  <DRERow variant="detail">
                    <DRECell sticky={true} stickyLeft={0} stickyBg="detail" indent testId="label-despesa-comerciais">
                      (-) Despesas Comerciais
                    </DRECell>
                    {showComparative && comparativeData && (
                      <Fragment>
                        <DRECell sticky={true} stickyLeft={300} stickyBg="detail" align="right" className="text-destructive">
                          {formatCurrency(-(comparativeData.despesasDetalhadas?.comerciais || 0))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell sticky={true} stickyLeft={440} stickyBg="detail" align="right" muted>
                            {formatPercent(calculateAV(Math.abs(comparativeData.despesasDetalhadas?.comerciais || 0), comparativeData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    )}
                    <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="detail" align="right" className="text-destructive" testId="value-despesa-comerciais">
                      {formatCurrency(-(dreData.despesasDetalhadas.comerciais || 0))}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="detail" align="right" muted testId="av-despesa-comerciais">
                        {formatPercent(calculateAV(Math.abs(dreData.despesasDetalhadas.comerciais || 0)))}
                      </DRECell>
                    )}
                    {config.analiseHorizontal && showComparative && comparativeData && (() => {
                      const ah = calculateAH(dreData.despesasDetalhadas.comerciais || 0, comparativeData.despesasDetalhadas?.comerciais || 0)
                      const formatted = formatAH(ah)
                      return (
                        <DRECell 
                          sticky={true} 
                          stickyLeft={getStickyPosition('ah')} 
                          stickyBg="detail" 
                          align="right" 
                          className={formatted.color}
                          testId="ah-despesa-comerciais"
                        >
                          {formatted.text}
                        </DRECell>
                      )
                    })()}
                    {previousPeriodsData.map((prevData, prevIdx) => (
                      <Fragment key={`despesa-comerciais-prev-${prevIdx}`}>
                        <DRECell align="right" className="text-destructive">
                          {formatCurrency(-(prevData.despesasDetalhadas?.comerciais || 0))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell align="right" muted>
                            {formatPercent(calculateAV(Math.abs(prevData.despesasDetalhadas?.comerciais || 0), prevData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    ))}
                  </DRERow>

                  {/* Despesas Operacionais (outras) */}
                  <DRERow variant="detail">
                    <DRECell sticky={true} stickyLeft={0} stickyBg="detail" indent testId="label-despesa-operacionais">
                      (-) Outras Despesas Operacionais
                    </DRECell>
                    {showComparative && comparativeData && (
                      <Fragment>
                        <DRECell sticky={true} stickyLeft={300} stickyBg="detail" align="right" className="text-destructive">
                          {formatCurrency(-(comparativeData.despesasDetalhadas?.operacionais || 0))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell sticky={true} stickyLeft={440} stickyBg="detail" align="right" muted>
                            {formatPercent(calculateAV(Math.abs(comparativeData.despesasDetalhadas?.operacionais || 0), comparativeData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    )}
                    <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="detail" align="right" className="text-destructive" testId="value-despesa-operacionais">
                      {formatCurrency(-(dreData.despesasDetalhadas.operacionais || 0))}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="detail" align="right" muted testId="av-despesa-operacionais">
                        {formatPercent(calculateAV(Math.abs(dreData.despesasDetalhadas.operacionais || 0)))}
                      </DRECell>
                    )}
                    {config.analiseHorizontal && showComparative && comparativeData && (() => {
                      const ah = calculateAH(dreData.despesasDetalhadas.operacionais || 0, comparativeData.despesasDetalhadas?.operacionais || 0)
                      const formatted = formatAH(ah)
                      return (
                        <DRECell 
                          sticky={true} 
                          stickyLeft={getStickyPosition('ah')} 
                          stickyBg="detail" 
                          align="right" 
                          className={formatted.color}
                          testId="ah-despesa-operacionais"
                        >
                          {formatted.text}
                        </DRECell>
                      )
                    })()}
                    {previousPeriodsData.map((prevData, prevIdx) => (
                      <Fragment key={`despesa-operacionais-prev-${prevIdx}`}>
                        <DRECell align="right" className="text-destructive">
                          {formatCurrency(-(prevData.despesasDetalhadas?.operacionais || 0))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell align="right" muted>
                            {formatPercent(calculateAV(Math.abs(prevData.despesasDetalhadas?.operacionais || 0), prevData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    ))}
                  </DRERow>
                </>
              )}

              {/* LUCRO OPERACIONAL */}
              <DRERow variant="total">
                <DRECell sticky={true} stickyLeft={0} stickyBg="total" bold testId="label-lucro-operacional">
                  LUCRO OPERACIONAL
                </DRECell>
                {showComparative && comparativeData && (
                  <Fragment>
                    <DRECell sticky={true} stickyLeft={300} stickyBg="total" align="right" bold className="text-chart-2">{formatCurrency(comparativeData.lucroOperacional)}</DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={440} stickyBg="total" align="right" bold className="text-chart-2">{formatPercent(calculateAV(comparativeData.lucroOperacional, comparativeData.vendasLiquidas))}</DRECell>
                    )}
                  </Fragment>
                )}
                <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="total" align="right" bold className="text-chart-2" testId="value-lucro-operacional">
                  {formatCurrency(dreData.lucroOperacional)}
                </DRECell>
                {config.analiseVertical && (
                  <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="total" align="right" bold className="text-chart-2" testId="av-lucro-operacional">
                    {formatPercent(calculateAV(dreData.lucroOperacional))}
                  </DRECell>
                )}
                {config.analiseHorizontal && showComparative && comparativeData && (() => {
                  const ah = calculateAH(dreData.lucroOperacional, comparativeData.lucroOperacional)
                  const formatted = formatAH(ah)
                  return (
                    <DRECell 
                      sticky={true} 
                      stickyLeft={getStickyPosition('ah')} 
                      stickyBg="total" 
                      align="right" 
                      bold 
                      className={formatted.color}
                      testId="ah-lucro-operacional"
                    >
                      {formatted.text}
                    </DRECell>
                  )
                })()}
                {previousPeriodsData.map((prevData, idx) => (
                  <Fragment key={`lucro-operacional-prev-${idx}`}>
                    <DRECell align="right" bold className="text-chart-2">
                      {formatCurrency(prevData.lucroOperacional)}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell align="right" bold className="text-chart-2">
                        {formatPercent(calculateAV(prevData.lucroOperacional, prevData.vendasLiquidas))}
                      </DRECell>
                    )}
                  </Fragment>
                ))}
              </DRERow>

              {/* SALDO NÃO OPERACIONAL - COLAPSÁVEL */}
              <DRERow variant="group" interactive onClick={() => toggleSection('nao-op')}>
                <DRECell sticky={true} stickyLeft={0} stickyBg="group" className="p-0" testId="label-saldo-nao-operacional">
                  <div className="flex items-center gap-2 p-2 font-semibold">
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
                </DRECell>
                {showComparative && comparativeData && (
                  <Fragment>
                    <DRECell sticky={true} stickyLeft={300} stickyBg="group" align="right" bold>{formatCurrency(comparativeData.saldoNaoOperacional)}</DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={440} stickyBg="group" align="right" bold>{formatPercent(calculateAV(comparativeData.saldoNaoOperacional, comparativeData.vendasLiquidas))}</DRECell>
                    )}
                  </Fragment>
                )}
                <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="group" align="right" bold testId="value-saldo-nao-operacional">
                  {formatCurrency(dreData.saldoNaoOperacional)}
                </DRECell>
                {config.analiseVertical && (
                  <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="group" align="right" bold testId="av-saldo-nao-operacional">
                    {formatPercent(calculateAV(dreData.saldoNaoOperacional))}
                  </DRECell>
                )}
                {config.analiseHorizontal && showComparative && comparativeData && (() => {
                  const ah = calculateAH(dreData.saldoNaoOperacional, comparativeData.saldoNaoOperacional)
                  const formatted = formatAH(ah)
                  return (
                    <DRECell 
                      sticky={true} 
                      stickyLeft={getStickyPosition('ah')} 
                      stickyBg="group" 
                      align="right" 
                      bold 
                      className={formatted.color}
                      testId="ah-saldo-nao-operacional"
                    >
                      {formatted.text}
                    </DRECell>
                  )
                })()}
                {previousPeriodsData.map((prevData, idx) => (
                  <Fragment key={`saldo-nao-operacional-prev-${idx}`}>
                    <DRECell align="right" bold>
                      {formatCurrency(prevData.saldoNaoOperacional)}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell align="right" bold>
                        {formatPercent(calculateAV(prevData.saldoNaoOperacional, prevData.vendasLiquidas))}
                      </DRECell>
                    )}
                  </Fragment>
                ))}
              </DRERow>

              {expandedSections.has('nao-op') && (
                <>
                  {/* RECEITAS NÃO OPERACIONAIS */}
                  <DRERow variant="detail">
                    <DRECell sticky={true} stickyLeft={0} stickyBg="detail" indent bold testId="label-receitas-nao-op">
                      Receitas não operacionais
                    </DRECell>
                    {showComparative && comparativeData && (
                      <Fragment>
                        <DRECell sticky={true} stickyLeft={300} stickyBg="detail" align="right" bold>
                          {formatCurrency(comparativeData.receitasNaoOperacionais.total)}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell sticky={true} stickyLeft={440} stickyBg="detail" align="right">
                            {formatPercent(calculateAV(comparativeData.receitasNaoOperacionais.total, comparativeData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    )}
                    <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="detail" align="right" bold testId="value-receitas-nao-op">
                      {formatCurrency(dreData.receitasNaoOperacionais.total)}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="detail" align="right" testId="av-receitas-nao-op">
                        {formatPercent(calculateAV(dreData.receitasNaoOperacionais.total))}
                      </DRECell>
                    )}
                    {config.analiseHorizontal && showComparative && comparativeData && (() => {
                      const ah = calculateAH(dreData.receitasNaoOperacionais.total, comparativeData.receitasNaoOperacionais.total)
                      const formatted = formatAH(ah)
                      return (
                        <DRECell 
                          sticky={true} 
                          stickyLeft={getStickyPosition('ah')} 
                          stickyBg="detail" 
                          align="right" 
                          bold 
                          className={formatted.color}
                          testId="ah-receitas-nao-op"
                        >
                          {formatted.text}
                        </DRECell>
                      )
                    })()}
                    {previousPeriodsData.map((prevData, idx) => (
                      <Fragment key={`receitas-nao-op-prev-${idx}`}>
                        <DRECell align="right" bold>
                          {formatCurrency(prevData.receitasNaoOperacionais.total)}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell align="right">
                            {formatPercent(calculateAV(prevData.receitasNaoOperacionais.total, prevData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    ))}
                  </DRERow>

                  {Array.isArray(dreData.receitasNaoOperacionais?.detalhes) && dreData.receitasNaoOperacionais.detalhes.map((rec, idx) => (
                    <DRERow key={`rec-nao-op-${idx}`} variant="detail">
                      <DRECell sticky={true} stickyLeft={0} stickyBg="detail" indent className="pl-16 text-sm" testId={`label-rec-nao-op-${idx}`}>
                        {rec.nome}
                      </DRECell>
                      {showComparative && comparativeData && (
                        <Fragment>
                          <DRECell sticky={true} stickyLeft={300} stickyBg="detail" align="right" className="text-sm">
                            {formatCurrency(comparativeData.receitasNaoOperacionais.detalhes[idx]?.valor || 0)}
                          </DRECell>
                          {config.analiseVertical && (
                            <DRECell sticky={true} stickyLeft={440} stickyBg="detail" align="right" className="text-sm">
                              {formatPercent(calculateAV(comparativeData.receitasNaoOperacionais.detalhes[idx]?.valor || 0, comparativeData.vendasLiquidas))}
                            </DRECell>
                          )}
                        </Fragment>
                      )}
                      <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="detail" align="right" className="text-sm" testId={`value-rec-nao-op-${idx}`}>
                        {formatCurrency(rec.valor)}
                      </DRECell>
                      {config.analiseVertical && (
                        <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="detail" align="right" className="text-sm" testId={`av-rec-nao-op-${idx}`}>
                          {formatPercent(calculateAV(rec.valor))}
                        </DRECell>
                      )}
                      {config.analiseHorizontal && showComparative && comparativeData && (() => {
                        const ah = calculateAH(rec.valor, comparativeData.receitasNaoOperacionais.detalhes[idx]?.valor || 0)
                        const formatted = formatAH(ah)
                        return (
                          <DRECell 
                            sticky={true} 
                            stickyLeft={getStickyPosition('ah')} 
                            stickyBg="detail" 
                            align="right" 
                            className={`${formatted.color} text-sm`}
                            testId={`ah-rec-nao-op-${idx}`}
                          >
                            {formatted.text}
                          </DRECell>
                        )
                      })()}
                      {previousPeriodsData.map((prevData, prevIdx) => (
                        <Fragment key={`rec-nao-op-${idx}-prev-${prevIdx}`}>
                          <DRECell align="right" className="text-sm">
                            {formatCurrency(prevData.receitasNaoOperacionais.detalhes[idx]?.valor || 0)}
                          </DRECell>
                          {config.analiseVertical && (
                            <DRECell align="right" className="text-sm">
                              {formatPercent(calculateAV(prevData.receitasNaoOperacionais.detalhes[idx]?.valor || 0, prevData.vendasLiquidas))}
                            </DRECell>
                          )}
                        </Fragment>
                      ))}
                    </DRERow>
                  ))}

                  {/* DESPESAS NÃO OPERACIONAIS */}
                  <DRERow variant="detail">
                    <DRECell sticky={true} stickyLeft={0} stickyBg="detail" indent bold testId="label-despesas-nao-op">
                      Despesas não operacionais
                    </DRECell>
                    {showComparative && comparativeData && (
                      <Fragment>
                        <DRECell sticky={true} stickyLeft={300} stickyBg="detail" align="right" bold className="text-destructive">
                          {formatCurrency(-(comparativeData.despesasNaoOperacionais.total))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell sticky={true} stickyLeft={440} stickyBg="detail" align="right" className="text-destructive">
                            {formatPercent(calculateAV(Math.abs(comparativeData.despesasNaoOperacionais.total), comparativeData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    )}
                    <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="detail" align="right" bold className="text-destructive" testId="value-despesas-nao-op">
                      {formatCurrency(-(dreData.despesasNaoOperacionais.total))}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="detail" align="right" className="text-destructive" testId="av-despesas-nao-op">
                        {formatPercent(calculateAV(Math.abs(dreData.despesasNaoOperacionais.total)))}
                      </DRECell>
                    )}
                    {config.analiseHorizontal && showComparative && comparativeData && (() => {
                      const ah = calculateAH(dreData.despesasNaoOperacionais.total, comparativeData.despesasNaoOperacionais.total)
                      const formatted = formatAH(ah)
                      return (
                        <DRECell 
                          sticky={true} 
                          stickyLeft={getStickyPosition('ah')} 
                          stickyBg="detail" 
                          align="right" 
                          bold 
                          className={formatted.color}
                          testId="ah-despesas-nao-op"
                        >
                          {formatted.text}
                        </DRECell>
                      )
                    })()}
                    {previousPeriodsData.map((prevData, idx) => (
                      <Fragment key={`despesas-nao-op-prev-${idx}`}>
                        <DRECell align="right" bold className="text-destructive">
                          {formatCurrency(-(prevData.despesasNaoOperacionais.total))}
                        </DRECell>
                        {config.analiseVertical && (
                          <DRECell align="right" className="text-destructive">
                            {formatPercent(calculateAV(Math.abs(prevData.despesasNaoOperacionais.total), prevData.vendasLiquidas))}
                          </DRECell>
                        )}
                      </Fragment>
                    ))}
                  </DRERow>

                  {Array.isArray(dreData.despesasNaoOperacionais?.detalhes) && dreData.despesasNaoOperacionais.detalhes.map((desp, idx) => (
                    <DRERow key={`desp-nao-op-${idx}`} variant="detail">
                      <DRECell sticky={true} stickyLeft={0} stickyBg="detail" indent className="pl-16 text-sm" testId={`label-desp-nao-op-${idx}`}>
                        {desp.nome}
                      </DRECell>
                      {showComparative && comparativeData && (
                        <Fragment>
                          <DRECell sticky={true} stickyLeft={300} stickyBg="detail" align="right" className="text-destructive text-sm">
                            {formatCurrency(-(comparativeData.despesasNaoOperacionais.detalhes[idx]?.valor || 0))}
                          </DRECell>
                          {config.analiseVertical && (
                            <DRECell sticky={true} stickyLeft={440} stickyBg="detail" align="right" className="text-destructive text-sm">
                              {formatPercent(calculateAV(Math.abs(comparativeData.despesasNaoOperacionais.detalhes[idx]?.valor || 0), comparativeData.vendasLiquidas))}
                            </DRECell>
                          )}
                        </Fragment>
                      )}
                      <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="detail" align="right" className="text-destructive text-sm" testId={`value-desp-nao-op-${idx}`}>
                        {formatCurrency(-(desp.valor))}
                      </DRECell>
                      {config.analiseVertical && (
                        <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="detail" align="right" className="text-destructive text-sm" testId={`av-desp-nao-op-${idx}`}>
                          {formatPercent(calculateAV(Math.abs(desp.valor)))}
                        </DRECell>
                      )}
                      {config.analiseHorizontal && showComparative && comparativeData && (() => {
                        const ah = calculateAH(desp.valor, comparativeData.despesasNaoOperacionais.detalhes[idx]?.valor || 0)
                        const formatted = formatAH(ah)
                        return (
                          <DRECell 
                            sticky={true} 
                            stickyLeft={getStickyPosition('ah')} 
                            stickyBg="detail" 
                            align="right" 
                            className={`${formatted.color} text-sm`}
                            testId={`ah-desp-nao-op-${idx}`}
                          >
                            {formatted.text}
                          </DRECell>
                        )
                      })()}
                      {previousPeriodsData.map((prevData, prevIdx) => (
                        <Fragment key={`desp-nao-op-${idx}-prev-${prevIdx}`}>
                          <DRECell align="right" className="text-destructive text-sm">
                            {formatCurrency(-(prevData.despesasNaoOperacionais.detalhes[idx]?.valor || 0))}
                          </DRECell>
                          {config.analiseVertical && (
                            <DRECell align="right" className="text-destructive text-sm">
                              {formatPercent(calculateAV(Math.abs(prevData.despesasNaoOperacionais.detalhes[idx]?.valor || 0), prevData.vendasLiquidas))}
                            </DRECell>
                          )}
                        </Fragment>
                      ))}
                    </DRERow>
                  ))}
                </>
              )}

              {/* RESULTADO LÍQUIDO MENSAL (R$) */}
              <DRERow variant="final">
                <DRECell sticky={true} stickyLeft={0} stickyBg="final" className="font-bold" testId="label-resultado-liquido-rs">
                  RESULTADO LÍQUIDO MENSAL (R$)
                </DRECell>
                {showComparative && comparativeData && (
                  <Fragment>
                    <DRECell sticky={true} stickyLeft={300} stickyBg="final" align="right" className="font-bold text-sm text-chart-2">
                      {formatCurrency(comparativeData.resultadoLiquidoMensal)}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={440} stickyBg="final" align="right" className="font-bold text-chart-2">
                        {formatPercent(calculateAV(comparativeData.resultadoLiquidoMensal, comparativeData.vendasLiquidas))}
                      </DRECell>
                    )}
                  </Fragment>
                )}
                <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="final" align="right" className="font-bold text-sm text-chart-2" testId="value-resultado-liquido-rs">
                  {formatCurrency(dreData.resultadoLiquidoMensal)}
                </DRECell>
                {config.analiseVertical && (
                  <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="final" align="right" className="font-bold text-chart-2" testId="av-resultado-liquido-rs">
                    {formatPercent(calculateAV(dreData.resultadoLiquidoMensal))}
                  </DRECell>
                )}
                {config.analiseHorizontal && showComparative && comparativeData && (() => {
                  const ah = calculateAH(dreData.resultadoLiquidoMensal, comparativeData.resultadoLiquidoMensal)
                  const formatted = formatAH(ah)
                  return (
                    <DRECell 
                      sticky={true} 
                      stickyLeft={getStickyPosition('ah')} 
                      stickyBg="final" 
                      align="right" 
                      className={`${formatted.color} font-bold`}
                      testId="ah-resultado-liquido-rs"
                    >
                      {formatted.text}
                    </DRECell>
                  )
                })()}
                {previousPeriodsData.map((prevData, idx) => (
                  <Fragment key={`resultado-liquido-prev-${idx}`}>
                    <DRECell align="right" className="font-bold text-sm text-chart-2">
                      {formatCurrency(prevData.resultadoLiquidoMensal)}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell align="right" className="font-bold text-chart-2">
                        {formatPercent(calculateAV(prevData.resultadoLiquidoMensal, prevData.vendasLiquidas))}
                      </DRECell>
                    )}
                  </Fragment>
                ))}
              </DRERow>

              {/* RESULTADO LÍQUIDO MENSAL (%) */}
              <DRERow variant="final">
                <DRECell sticky={true} stickyLeft={0} stickyBg="final" className="font-bold" testId="label-resultado-liquido-pct">
                  RESULTADO LÍQUIDO MENSAL (%)
                </DRECell>
                {showComparative && comparativeData && (
                  <Fragment>
                    <DRECell sticky={true} stickyLeft={300} stickyBg="final" align="right" className="font-bold text-sm text-chart-2">
                      {formatPercent(comparativeData.margemLiquida)}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell sticky={true} stickyLeft={440} stickyBg="final" align="right" className="font-bold text-chart-2">
                        {formatPercent(comparativeData.margemLiquida)}
                      </DRECell>
                    )}
                  </Fragment>
                )}
                <DRECell sticky={true} stickyLeft={showComparative ? (config.analiseVertical ? 530 : 440) : 300} stickyBg="final" align="right" className="font-bold text-sm text-chart-2" testId="value-resultado-liquido-pct">
                  {formatPercent(dreData.margemLiquida)}
                </DRECell>
                {config.analiseVertical && (
                  <DRECell sticky={true} stickyLeft={showComparative ? 670 : 440} stickyBg="final" align="right" className="font-bold text-chart-2" testId="av-margem-liquida">
                    {formatPercent(dreData.margemLiquida)}
                  </DRECell>
                )}
                {config.analiseHorizontal && showComparative && comparativeData && (() => {
                  const ah = calculateAH(dreData.margemLiquida, comparativeData.margemLiquida)
                  const formatted = formatAH(ah)
                  return (
                    <DRECell 
                      sticky={true} 
                      stickyLeft={getStickyPosition('ah')} 
                      stickyBg="final" 
                      align="right" 
                      className={`${formatted.color} font-bold`}
                      testId="ah-margem-liquida"
                    >
                      {formatted.text}
                    </DRECell>
                  )
                })()}
                {previousPeriodsData.map((prevData, idx) => (
                  <Fragment key={`margem-liquida-prev-${idx}`}>
                    <DRECell align="right" className="font-bold text-sm text-chart-2">
                      {formatPercent(prevData.margemLiquida)}
                    </DRECell>
                    {config.analiseVertical && (
                      <DRECell align="right" muted className="font-bold">
                        {formatPercent(prevData.margemLiquida)}
                      </DRECell>
                    )}
                  </Fragment>
                ))}
                  </DRERow>
                  </tbody>
                </DRETable>
              </LayoutConfigContext.Provider>
            </div>
          </CardContent>
      </Card>
      )}
    </div>
  )
}
