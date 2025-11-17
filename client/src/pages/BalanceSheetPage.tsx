import { useState, useEffect, Fragment, createContext, useContext } from "react"
import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { CalendarIcon, Download, ChevronDown, ChevronRight, Settings, Landmark } from "lucide-react"
import { cn } from "@/lib/utils"

// ============= TYPES & INTERFACES =============

// Linha individual do Balanço
interface BalanceSheetLine {
  fieldKey: string
  label: string
  value: number
  type: 'group' | 'detail' | 'total' | 'final'
  level: number  // 0, 1, 2, 3 para indentação
  children?: BalanceSheetLine[]
  isExpanded?: boolean
  hasNoSource?: boolean  // Flag para "Formulário não informa"
}

// Estrutura completa do Balanço Patrimonial
interface BalanceSheetData {
  periodo: string
  
  // ATIVO
  ativo: {
    circulante: {
      disponivel: {
        caixa: number
        bancos: {
          bradesco: number
          itau: number
          outros: number
          total: number
        }
        aplicacoes: number
        total: number
      }
      contasReceber: number
      estoques: {
        produtoAcabado: number
        materiaPrima: number
        produtoElaboracao: number
        mercadorias: number
        total: number
      }
      total: number
    }
    naoCirculante: {
      exigivelLongoPrazo: number  // Sempre 0 no MVP
      imobilizado: {
        imoveis: number
        veiculos: number
        maquinas: number
        moveis: number
        equipamentosTI: number
        depreciacaoAcumulada: number  // Sempre negativo
        total: number
      }
      total: number
    }
    total: number
  }
  
  // PASSIVO
  passivo: {
    circulante: {
      fornecedores: number
      impostos: number  // 0 no MVP
      financiamentos: number
      outros: number  // 0 no MVP
      total: number
    }
    naoCirculante: {
      fornecedores: number
      impostos: number  // 0 no MVP
      financiamentos: number  // 0 no MVP
      outros: number  // 0 no MVP
      total: number
    }
    total: number
  }
  
  // PATRIMÔNIO LÍQUIDO
  patrimonioLiquido: number  // Calculado: Ativo Total - Passivo Total
  
  // TOTAIS
  totalPassivo: number  // Passivo + PL (DEVE igualar Ativo Total)
  
  // Validação
  isBalanced: boolean  // Total Ativo === Total Passivo?
  difference: number  // Diferença (se houver)
}

// Configurações de análise
interface BalanceSheetConfig {
  analiseVertical: boolean
  analiseHorizontal: boolean
  comparativoCom: string  // "", "soma-3", "soma-6", "soma-12", "mes-anterior", "mesmo-mes-ano-passado"
  mostrarPeriodos: string  // "", "3", "6", "12"
}

// Context para configurações de layout (evita prop-drilling)
interface LayoutConfigContextValue {
  showAV: boolean
  showAH: boolean
}
const LayoutConfigContext = createContext<LayoutConfigContextValue>({ showAV: false, showAH: false })
const useLayoutConfig = () => useContext(LayoutConfigContext)

// ============= GRID HELPERS =============

function getGridTemplateColumns({ 
  showAV, 
  showAH, 
  showComparative, 
  previousCount 
}: { 
  showAV: boolean
  showAH: boolean
  showComparative: boolean
  previousCount: number
}): string {
  const baseColumns = ['300px', '140px']  // Descrição + Período Atual
  const avColumn = showAV ? ['90px'] : []
  const ahColumn = showAH && showComparative ? ['90px'] : []
  const comparativeColumns = showComparative ? (showAV ? ['140px', '90px'] : ['140px']) : []
  const previousColumns = Array(previousCount).flatMap(() => 
    showAV ? ['140px', '90px'] : ['140px']
  )
  
  return [...baseColumns, ...avColumn, ...ahColumn, ...comparativeColumns, ...previousColumns]
    .filter((col): col is string => col !== null)
    .join(' ')
}

function getStickyOffsets({ 
  showAV, 
  showAH 
}: { 
  showAV: boolean
  showAH: boolean
}): { descricao: number; periodoAtual: number; av: number; ah: number } {
  return {
    descricao: 0,
    periodoAtual: 300,
    av: showAV ? 440 : 0,
    ah: (showAV && showAH) ? 530 : (showAV ? 0 : (showAH ? 440 : 0))
  }
}

function getColumnCount({ 
  showAV, 
  showAH, 
  showComparative, 
  previousCount 
}: { 
  showAV: boolean
  showAH: boolean
  showComparative: boolean
  previousCount: number
}): number {
  let count = 2  // Descrição + Período Atual
  if (showAV) count += 1
  if (showAH && showComparative) count += 1
  if (showComparative) count += (showAV ? 2 : 1)
  count += previousCount * (showAV ? 2 : 1)
  return count
}

// ============= TABLE COMPONENTS =============

type RowVariant = 'header' | 'group' | 'detail' | 'total' | 'final'

interface BalanceSheetTableProps {
  children: React.ReactNode
  className?: string
}

function BalanceSheetTable({ children, className }: BalanceSheetTableProps) {
  return (
    <table className={cn("border-collapse w-full", className)} style={{ minWidth: 'max-content' }}>
      {children}
    </table>
  )
}

interface BalanceSheetRowProps {
  variant: RowVariant
  children: React.ReactNode
  onClick?: () => void
  className?: string
}

function BalanceSheetRow({ variant, children, onClick, className }: BalanceSheetRowProps) {
  const variantStyles = {
    header: 'bg-primary text-primary-foreground font-bold text-sm',
    group: 'bg-muted/30 font-bold text-base cursor-pointer hover-elevate',
    detail: 'bg-background font-normal text-sm',
    total: 'bg-muted/30 font-bold text-base border-t-2',
    final: 'bg-primary/10 font-extrabold text-sm border-t-2 border-b-2'
  }
  
  return (
    <tr 
      className={cn(variantStyles[variant], className)} 
      onClick={onClick}
      data-testid={`row-${variant}`}
    >
      {children}
    </tr>
  )
}

interface BalanceSheetCellProps {
  children: React.ReactNode
  sticky?: 'descricao' | 'periodoAtual' | 'av' | 'ah'
  className?: string
  align?: 'left' | 'right'
  variant?: RowVariant
}

function BalanceSheetCell({ children, sticky, className, align = 'right', variant = 'detail' }: BalanceSheetCellProps) {
  const { showAV, showAH } = useLayoutConfig()
  const offsets = getStickyOffsets({ showAV, showAH })
  
  const stickyStyles = sticky ? {
    position: 'sticky' as const,
    left: `${offsets[sticky]}px`,
    zIndex: variant === 'header' ? 30 : 20
  } : {}
  
  const stickyBgClasses: Record<RowVariant, string> = {
    header: 'bg-primary text-primary-foreground',
    group: 'bg-muted',
    detail: 'bg-background',
    total: 'bg-muted',
    final: 'bg-accent'
  }
  
  const bgClass = sticky ? stickyBgClasses[variant] : ''
  
  return (
    <td 
      className={cn(
        "p-2 border-b",
        align === 'right' ? 'text-right' : 'text-left',
        bgClass,
        className
      )}
      style={stickyStyles}
    >
      {children}
    </td>
  )
}

// ============= FORMATAÇÃO =============

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value)
}

function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`
}

function formatPeriodHeader(period: string): string {
  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ]
  const [month, year] = period.split('/')
  return `${months[parseInt(month) - 1]} / ${year.slice(-2)}`
}

// ============= ANÁLISES =============

function calculateAV(value: number, base: number): number {
  return base === 0 ? 0 : (Math.abs(value) / base) * 100
}

function calculateAH(current: number, comparative: number): number {
  return comparative === 0 ? 0 : ((current - comparative) / Math.abs(comparative)) * 100
}

// ============= MAIN COMPONENT =============

export default function BalanceSheetPage() {
  // Estado local
  const [selectedPeriodId, setSelectedPeriodId] = useState<number | null>(null)
  const [selectedBranchId, setSelectedBranchId] = useState<number | null>(null)
  const [configSheetOpen, setConfigSheetOpen] = useState(false)
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set([
    'ativo-circulante',
    'ativo-nao-circulante',
    'passivo-circulante',
    'passivo-nao-circulante'
  ]))
  
  // Configurações de análise
  const [config, setConfig] = useState<BalanceSheetConfig>(() => {
    const saved = localStorage.getItem('balance-sheet-config-default')
    return saved ? JSON.parse(saved) : {
      analiseVertical: true,
      analiseHorizontal: false,
      comparativoCom: "",
      mostrarPeriodos: ""
    }
  })
  
  // Sincronização automática de configs
  useEffect(() => {
    const map: Record<string, string> = { 
      'soma-3': '3', 
      'soma-6': '6', 
      'soma-12': '12' 
    }
    if (config.comparativoCom in map) {
      setConfig(prev => ({ ...prev, mostrarPeriodos: map[config.comparativoCom] }))
    }
  }, [config.comparativoCom])
  
  useEffect(() => {
    if (!config.analiseHorizontal) {
      setConfig(prev => ({ ...prev, comparativoCom: "" }))
    }
  }, [config.analiseHorizontal])
  
  // CHECKPOINT: Queries de teste para validar backend
  const { data: branches } = useQuery<any[]>({
    queryKey: ['/api/branches'],
  })
  
  const { data: periods } = useQuery<any[]>({
    queryKey: ['/api/manual-entry-periods', selectedBranchId],
    enabled: !!selectedBranchId,
  })
  
  const { data: balanceSheetData, isLoading, error } = useQuery<BalanceSheetData>({
    queryKey: ['/api/reports/balance-sheet', selectedPeriodId],
    enabled: !!selectedPeriodId,
  })
  
  // Auto-selecionar primeira filial e primeiro período para teste
  useEffect(() => {
    if (branches && branches.length > 0 && !selectedBranchId) {
      setSelectedBranchId(branches[0].id)
    }
  }, [branches, selectedBranchId])
  
  useEffect(() => {
    if (periods && periods.length > 0 && !selectedPeriodId) {
      setSelectedPeriodId(periods[0].id)
    }
  }, [periods, selectedPeriodId])
  
  return (
    <div className="container mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Landmark className="h-8 w-8 text-primary" />
              <CardTitle className="text-2xl font-bold">Balanço Patrimonial - CHECKPOINT</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setConfigSheetOpen(true)}
                data-testid="button-config"
              >
                <Settings className="h-4 w-4 mr-2" />
                Configurar
              </Button>
              <Button variant="outline" size="sm" data-testid="button-export">
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Seletor de Filial e Período */}
          <div className="flex gap-4">
            <div className="flex-1">
              <Label>Filial</Label>
              {!branches || branches.length === 0 ? (
                <div className="flex h-9 items-center rounded-md border border-input bg-muted px-3 text-sm text-muted-foreground">
                  Nenhuma filial cadastrada
                </div>
              ) : (
                <Select 
                  value={selectedBranchId?.toString()} 
                  onValueChange={(v) => setSelectedBranchId(parseInt(v))}
                >
                  <SelectTrigger data-testid="select-branch">
                    <SelectValue placeholder="Selecione a filial" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id.toString()}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            
            <div className="flex-1">
              <Label>Período</Label>
              {!selectedBranchId ? (
                <div className="flex h-9 items-center rounded-md border border-input bg-muted px-3 text-sm text-muted-foreground">
                  Selecione uma filial primeiro
                </div>
              ) : !periods || periods.length === 0 ? (
                <div className="flex h-9 items-center rounded-md border border-input bg-muted px-3 text-sm text-muted-foreground">
                  Nenhum período cadastrado
                </div>
              ) : (
                <Select 
                  value={selectedPeriodId?.toString()} 
                  onValueChange={(v) => setSelectedPeriodId(parseInt(v))}
                >
                  <SelectTrigger data-testid="select-period">
                    <SelectValue placeholder="Selecione o período" />
                  </SelectTrigger>
                  <SelectContent>
                    {periods.map((period) => (
                      <SelectItem key={period.id} value={period.id.toString()}>
                        {period.month}/{period.year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>
          
          {/* Status do Checkpoint */}
          <div className="text-muted-foreground">
            <p className="font-semibold">🔍 Checkpoint - Validação Backend:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li className="text-chart-2">✅ ETAPA 1: Schema & Types - CONCLUÍDA</li>
              <li className="text-chart-2">✅ ETAPA 2: Backend - Função de Cálculo - CONCLUÍDA</li>
              <li className="text-chart-2">✅ ETAPA 3: Backend - API Route - CONCLUÍDA</li>
              <li>⏳ ETAPA 4-11: Frontend e Testes</li>
            </ul>
          </div>
          
          {/* Resultado da API */}
          {isLoading && (
            <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-md">
              <p className="text-blue-700 dark:text-blue-300">⏳ Carregando dados do Balanço...</p>
            </div>
          )}
          
          {error && (
            <div className="bg-destructive/10 p-4 rounded-md">
              <p className="text-destructive font-semibold">❌ Erro ao carregar Balanço:</p>
              <pre className="text-sm mt-2">{JSON.stringify(error, null, 2)}</pre>
            </div>
          )}
          
          {balanceSheetData && (
            <div className="space-y-4">
              <div className="bg-chart-2/10 p-4 rounded-md">
                <p className="text-chart-2 font-semibold">✅ API Funcionando! Dados retornados:</p>
                <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
                  <div>
                    <p className="font-semibold">Período:</p>
                    <p>{balanceSheetData.periodo}</p>
                  </div>
                  <div>
                    <p className="font-semibold">Total Ativo:</p>
                    <p className="text-lg font-bold">{formatCurrency(balanceSheetData.ativo.total)}</p>
                  </div>
                  <div>
                    <p className="font-semibold">Total Passivo:</p>
                    <p className="text-lg font-bold">{formatCurrency(balanceSheetData.totalPassivo)}</p>
                  </div>
                  <div>
                    <p className="font-semibold">Patrimônio Líquido:</p>
                    <p className="text-lg font-bold">{formatCurrency(balanceSheetData.patrimonioLiquido)}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="font-semibold">Validação:</p>
                    <p className={balanceSheetData.isBalanced ? "text-chart-2" : "text-destructive"}>
                      {balanceSheetData.isBalanced 
                        ? "✅ Balanço Equilibrado (Total Ativo = Total Passivo)" 
                        : `❌ Desbalanceado (diferença: ${formatCurrency(balanceSheetData.difference)})`
                      }
                    </p>
                  </div>
                </div>
              </div>
              
              <details className="bg-muted/30 p-4 rounded-md">
                <summary className="cursor-pointer font-semibold">📊 Ver JSON completo da resposta</summary>
                <pre className="text-xs mt-4 overflow-auto max-h-96 bg-background p-4 rounded">
                  {JSON.stringify(balanceSheetData, null, 2)}
                </pre>
              </details>
            </div>
          )}
          
          <div className="bg-muted/30 p-4 rounded-md">
            <h3 className="font-semibold mb-2">Estrutura de Dados Definida:</h3>
            <div className="text-sm space-y-1">
              <p>• <strong>38 linhas hierárquicas</strong> mapeadas (Ativo, Passivo, PL)</p>
              <p>• <strong>Análise Vertical</strong>: Ativo → % Total Ativo, Passivo → % Total Passivo+PL</p>
              <p>• <strong>Análise Horizontal</strong>: Variação % entre períodos</p>
              <p>• <strong>Comparativos</strong>: SOMA (não média) 3/6/12 meses</p>
              <p>• <strong>Validação</strong>: Total Ativo === Total Passivo</p>
              <p>• <strong>Linha especial</strong>: Lucro/Prejuízo do Período (PL atual - PL anterior)</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
