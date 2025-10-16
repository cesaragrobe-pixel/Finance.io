import { useState, useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CalendarIcon, Download, ChevronDown, ChevronRight } from "lucide-react"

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
  resultadoAcumuladoAno: number
}

export default function DREPage() {
  const [selectedPeriodId, setSelectedPeriodId] = useState<string>("")
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set())

  // Buscar lista de períodos disponíveis
  const { data: periods = [] } = useQuery<any[]>({
    queryKey: ['/api/manual-entry-periods'],
  })

  // Buscar dados da DRE para o período selecionado
  const { data: dreData, isLoading, error } = useQuery<DREData>({
    queryKey: ['/api/reports/dre', selectedPeriodId],
    enabled: !!selectedPeriodId,
  })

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

  return (
    <div className="p-6 space-y-6">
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
        <Card>
          <CardHeader className="bg-primary">
            <CardTitle className="text-lg text-primary-foreground" data-testid="card-title-dre">
              DRE - Demonstração do Resultado do Exercício - {dreData.periodo}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <tbody>
                {/* VENDAS BRUTAS - COLAPSÁVEL */}
                <tr className="border-b bg-muted/30 hover-elevate cursor-pointer" onClick={() => toggleSection('vendas')}>
                  <td className="p-3 font-semibold w-2/3 flex items-center gap-2" data-testid="label-vendas-brutas">
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-5 w-5"
                      data-testid="button-toggle-vendas"
                    >
                      {expandedSections.has('vendas') ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </Button>
                    VENDAS BRUTAS
                  </td>
                  <td className="p-3 font-semibold text-right w-1/3" data-testid="value-vendas-brutas">
                    {formatCurrency(dreData.vendasBrutas)}
                  </td>
                </tr>

                {/* CATEGORIAS DE VENDAS (indentadas) */}
                {expandedSections.has('vendas') && dreData.categorias.map((cat, idx) => (
                  <tr key={idx} className="border-b">
                    <td className="p-3 pl-12 text-muted-foreground" data-testid={`label-categoria-${idx + 1}`}>{cat.nome}</td>
                    <td className="p-3 text-right text-muted-foreground" data-testid={`value-categoria-${idx + 1}`}>
                      {formatCurrency(cat.valor)}
                    </td>
                  </tr>
                ))}

                {/* DEDUÇÕES DAS VENDAS - COLAPSÁVEL */}
                <tr className="border-b bg-muted/30 hover-elevate cursor-pointer" onClick={() => toggleSection('deducoes')}>
                  <td className="p-3 font-semibold flex items-center gap-2" data-testid="label-deducoes-vendas">
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-5 w-5"
                      data-testid="button-toggle-deducoes"
                    >
                      {expandedSections.has('deducoes') ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </Button>
                    DEDUÇÕES DAS VENDAS
                  </td>
                  <td className="p-3 font-semibold text-right text-destructive" data-testid="value-deducoes-vendas">
                    ({formatCurrency(dreData.devolucoes + dreData.descontos)})
                  </td>
                </tr>

                {expandedSections.has('deducoes') && (
                  <>
                    <tr className="border-b">
                      <td className="p-3 pl-12" data-testid="label-devolucoes">(-) Devoluções de venda</td>
                      <td className="p-3 text-right text-destructive" data-testid="value-devolucoes">
                        ({formatCurrency(dreData.devolucoes)})
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-3 pl-12" data-testid="label-descontos">(-) Descontos concedidos</td>
                      <td className="p-3 text-right text-destructive" data-testid="value-descontos">
                        ({formatCurrency(dreData.descontos)})
                      </td>
                    </tr>
                  </>
                )}

                {/* VENDAS LÍQUIDAS */}
                <tr className="border-b bg-muted/30">
                  <td className="p-3 font-semibold" data-testid="label-vendas-liquidas">VENDAS LÍQUIDAS</td>
                  <td className="p-3 font-semibold text-right" data-testid="value-vendas-liquidas">
                    {formatCurrency(dreData.vendasLiquidas)}
                  </td>
                </tr>

                {/* CUSTOS VARIÁVEIS - COLAPSÁVEL */}
                <tr className="border-b bg-muted/30 hover-elevate cursor-pointer" onClick={() => toggleSection('custos')}>
                  <td className="p-3 font-semibold flex items-center gap-2" data-testid="label-custos-variaveis">
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-5 w-5"
                      data-testid="button-toggle-custos"
                    >
                      {expandedSections.has('custos') ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </Button>
                    CUSTOS VARIÁVEIS
                  </td>
                  <td className="p-3 font-semibold text-right text-destructive" data-testid="value-custos-variaveis">
                    ({formatCurrency(dreData.custosVariaveis.total)})
                  </td>
                </tr>

                {expandedSections.has('custos') && (
                  <>
                    <tr className="border-b">
                      <td className="p-3 pl-12" data-testid="label-cmv">CMV</td>
                      <td className="p-3 text-right text-destructive" data-testid="value-cmv">
                        ({formatCurrency(dreData.custosVariaveis.cmv)})
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-3 pl-12" data-testid="label-impostos">Impostos</td>
                      <td className="p-3 text-right text-destructive" data-testid="value-impostos">
                        ({formatCurrency(dreData.custosVariaveis.impostos)})
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-3 pl-12" data-testid="label-comissoes">Comissões</td>
                      <td className="p-3 text-right text-destructive" data-testid="value-comissoes">
                        ({formatCurrency(dreData.custosVariaveis.comissoes)})
                      </td>
                    </tr>
                  </>
                )}

                {/* MARGEM DE CONTRIBUIÇÃO */}
                <tr className="border-b bg-muted/30">
                  <td className="p-3 font-semibold" data-testid="label-margem-contribuicao">MARGEM DE CONTRIBUIÇÃO</td>
                  <td className="p-3 font-semibold text-right text-chart-2" data-testid="value-margem-contribuicao">
                    {formatCurrency(dreData.margemContribuicao)}
                  </td>
                </tr>

                {/* DESPESAS OPERACIONAIS - COLAPSÁVEL */}
                <tr className="border-b bg-muted/30 hover-elevate cursor-pointer" onClick={() => toggleSection('despesas')}>
                  <td className="p-3 font-semibold flex items-center gap-2" data-testid="label-despesas-operacionais">
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-5 w-5"
                      data-testid="button-toggle-despesas"
                    >
                      {expandedSections.has('despesas') ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </Button>
                    DESPESAS OPERACIONAIS (FIXAS)
                  </td>
                  <td className="p-3 font-semibold text-right text-destructive" data-testid="value-despesas-operacionais">
                    ({formatCurrency(dreData.totalDespesasOperacionais)})
                  </td>
                </tr>

                {expandedSections.has('despesas') && dreData.despesasOperacionais.map((desp, idx) => (
                  <tr key={idx} className="border-b">
                    <td className="p-3 pl-12" data-testid={`label-despesa-${idx}`}>{desp.nome}</td>
                    <td className="p-3 text-right text-destructive" data-testid={`value-despesa-${idx}`}>
                      ({formatCurrency(desp.valor)})
                    </td>
                  </tr>
                ))}

                {/* LUCRO OPERACIONAL */}
                <tr className="border-b bg-muted/30">
                  <td className="p-3 font-semibold" data-testid="label-lucro-operacional">LUCRO OPERACIONAL</td>
                  <td className="p-3 font-semibold text-right text-chart-2" data-testid="value-lucro-operacional">
                    {formatCurrency(dreData.lucroOperacional)}
                  </td>
                </tr>

                {/* SALDO NÃO OPERACIONAL - COLAPSÁVEL */}
                <tr className="border-b bg-muted/30 hover-elevate cursor-pointer" onClick={() => toggleSection('nao-op')}>
                  <td className="p-3 font-semibold flex items-center gap-2" data-testid="label-saldo-nao-operacional">
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-5 w-5"
                      data-testid="button-toggle-nao-op"
                    >
                      {expandedSections.has('nao-op') ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </Button>
                    SALDO NÃO OPERACIONAL
                  </td>
                  <td className="p-3 font-semibold text-right" data-testid="value-saldo-nao-operacional">
                    {formatCurrency(dreData.saldoNaoOperacional)}
                  </td>
                </tr>

                {expandedSections.has('nao-op') && (
                  <>
                    {/* RECEITAS NÃO OPERACIONAIS */}
                    <tr className="border-b">
                      <td className="p-3 pl-12" data-testid="label-receitas-nao-op">Receitas não operacionais</td>
                      <td className="p-3 text-right" data-testid="value-receitas-nao-op">
                        {formatCurrency(dreData.receitasNaoOperacionais.total)}
                      </td>
                    </tr>

                    {dreData.receitasNaoOperacionais.detalhes.map((rec, idx) => (
                      <tr key={idx} className="border-b">
                        <td className="p-3 pl-16 text-muted-foreground text-sm" data-testid={`label-rec-nao-op-${idx}`}>
                          {rec.nome}
                        </td>
                        <td className="p-3 text-right text-sm" data-testid={`value-rec-nao-op-${idx}`}>
                          {formatCurrency(rec.valor)}
                        </td>
                      </tr>
                    ))}

                    {/* DESPESAS NÃO OPERACIONAIS */}
                    <tr className="border-b">
                      <td className="p-3 pl-12" data-testid="label-despesas-nao-op">Despesas não operacionais</td>
                      <td className="p-3 text-right text-destructive" data-testid="value-despesas-nao-op">
                        ({formatCurrency(dreData.despesasNaoOperacionais.total)})
                      </td>
                    </tr>

                    {dreData.despesasNaoOperacionais.detalhes.map((desp, idx) => (
                      <tr key={idx} className="border-b">
                        <td className="p-3 pl-16 text-muted-foreground text-sm" data-testid={`label-desp-nao-op-${idx}`}>
                          {desp.nome}
                        </td>
                        <td className="p-3 text-right text-destructive text-sm" data-testid={`value-desp-nao-op-${idx}`}>
                          ({formatCurrency(desp.valor)})
                        </td>
                      </tr>
                    ))}
                  </>
                )}

                {/* RESULTADO LÍQUIDO MENSAL (R$) */}
                <tr className="border-b bg-primary/10">
                  <td className="p-3 font-bold" data-testid="label-resultado-liquido-rs">
                    RESULTADO LÍQUIDO MENSAL (R$)
                  </td>
                  <td className="p-3 font-bold text-right text-lg text-chart-2" data-testid="value-resultado-liquido-rs">
                    {formatCurrency(dreData.resultadoLiquidoMensal)}
                  </td>
                </tr>

                {/* RESULTADO LÍQUIDO MENSAL (%) */}
                <tr className="border-b bg-primary/10">
                  <td className="p-3 font-bold" data-testid="label-resultado-liquido-pct">
                    RESULTADO LÍQUIDO MENSAL (%)
                  </td>
                  <td className="p-3 font-bold text-right text-lg text-chart-2" data-testid="value-resultado-liquido-pct">
                    {formatPercent(dreData.margemLiquida)}
                  </td>
                </tr>

                {/* RESULTADO LÍQ. ACUMULADO NO ANO (R$) */}
                <tr className="border-b bg-muted/30">
                  <td className="p-3 font-bold" data-testid="label-resultado-acumulado">
                    RESULTADO LÍQ. ACUMULADO NO ANO (R$)
                  </td>
                  <td className="p-3 font-bold text-right text-chart-2" data-testid="value-resultado-acumulado">
                    {formatCurrency(dreData.resultadoAcumuladoAno)}
                  </td>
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
