import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CalendarIcon, Download, ChevronDown, ChevronRight } from "lucide-react"

// Mock data para DRE (Dez/2024 - conforme parametros-hiato.md)
const mockDREData = {
  periodo: "Dezembro/2024",
  
  // VENDAS BRUTAS
  vendasBrutas: 897000,
  devolucoes: 17940,
  vendasLiquidas: 879060,
  
  // CATEGORIAS (todas dinâmicas do banco)
  categorias: [
    { nome: "Pães e salgados", valor: 210974 },
    { nome: "Bolos e tortas", valor: 193393 },
    { nome: "Confeitaria fina", valor: 167021 },
    { nome: "Bebidas", valor: 158231 },
    { nome: "Outros produtos", valor: 149440 }
  ],
  
  // CUSTOS VARIÁVEIS
  custosVariaveis: {
    cmv: 296010,
    impostos: 134550,
    comissoes: 44850,
    total: 475410
  },
  
  // MARGEM DE CONTRIBUIÇÃO
  margemContribuicao: 403650,
  
  // DESPESAS OPERACIONAIS
  despesasOperacionais: [
    { nome: "Salários", valor: 87906 },
    { nome: "Prolabore (sócios)", valor: 25116 },
    { nome: "Honorários", valor: 17581 },
    { nome: "Aluguel", valor: 22604 },
    { nome: "Energia elétrica", valor: 12558 },
    { nome: "Rescisões", valor: 5023 },
    { nome: "INSS", valor: 10046 },
    { nome: "FGTS", valor: 7535 },
    { nome: "Fretes", valor: 5023 },
    { nome: "Combustíveis", valor: 7535 },
    { nome: "Seguros", valor: 5023 },
    { nome: "Férias", valor: 7535 },
    { nome: "Manutenção veículos", valor: 5023 },
    { nome: "Softwares", valor: 3767 },
    { nome: "Manutenção de equipamentos", valor: 5023 },
    { nome: "Informática e manutenção", valor: 3767 },
    { nome: "IPTU", valor: 2512 },
    { nome: "Taxas e tarifas bancárias", valor: 3767 },
    { nome: "Segurança e vigilância", valor: 3767 },
    { nome: "Telefone", valor: 2512 },
    { nome: "Copa e limpeza", valor: 2512 },
    { nome: "IPVA", valor: 1256 },
    { nome: "Internet", valor: 1256 },
    { nome: "Material de escritório", valor: 1256 },
    { nome: "Água e esgoto", valor: 1256 },
    { nome: "Marketing", valor: 3767 }
  ],
  totalDespesasOperacionais: 251160,
  
  // LUCRO OPERACIONAL
  lucroOperacional: 152490,
  
  // NÃO OPERACIONAIS
  receitasNaoOperacionais: {
    total: 70325,
    detalhes: [
      { nome: "Juros recebidos", valor: 35163 },
      { nome: "Multas recebidas", valor: 14065 },
      { nome: "Outras receitas não operacionais", valor: 21097 }
    ]
  },
  despesasNaoOperacionais: {
    total: 44850,
    detalhes: [
      { nome: "Juros pagos", valor: 26910 },
      { nome: "Multas pagas", valor: 6728 },
      { nome: "Outras despesas não operacionais", valor: 11213 }
    ]
  },
  saldoNaoOperacional: 25475,
  
  // RESULTADO LÍQUIDO
  resultadoLiquidoMensal: 177965,
  margemLiquida: 20.2,
  resultadoAcumuladoAno: 177965 * 12
}

export default function DREPage() {
  const [selectedPeriod, setSelectedPeriod] = useState("dez-2024")
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set())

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
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-48" data-testid="select-period">
              <CalendarIcon className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="dez-2024">Dezembro/2024</SelectItem>
              <SelectItem value="nov-2024">Novembro/2024</SelectItem>
              <SelectItem value="out-2024">Outubro/2024</SelectItem>
              <SelectItem value="jan-2020">Janeiro/2020</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" data-testid="button-generate-dre">
            Gerar DRE
          </Button>
          <Button variant="outline" data-testid="button-export-dre">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* DRE Table */}
      <Card>
        <CardHeader className="bg-primary">
          <CardTitle className="text-lg text-primary-foreground" data-testid="card-title-dre">
            DRE - Demonstração do Resultado do Exercício - {mockDREData.periodo}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <tbody>
                {/* VENDAS BRUTAS */}
                <tr className="border-b bg-muted/30">
                  <td className="p-3 font-semibold w-2/3" data-testid="label-vendas-brutas">VENDAS BRUTAS</td>
                  <td className="p-3 font-semibold text-right w-1/3" data-testid="value-vendas-brutas">
                    {formatCurrency(mockDREData.vendasBrutas)}
                  </td>
                </tr>

                {/* DEVOLUÇÕES */}
                <tr className="border-b">
                  <td className="p-3 pl-8 text-muted-foreground" data-testid="label-devolucoes">Devoluções de venda</td>
                  <td className="p-3 text-right text-destructive" data-testid="value-devolucoes">
                    ({formatCurrency(mockDREData.devolucoes)})
                  </td>
                </tr>

                {/* VENDAS LÍQUIDAS */}
                <tr className="border-b bg-muted/30">
                  <td className="p-3 font-semibold" data-testid="label-vendas-liquidas">VENDAS LÍQUIDAS</td>
                  <td className="p-3 font-semibold text-right" data-testid="value-vendas-liquidas">
                    {formatCurrency(mockDREData.vendasLiquidas)}
                  </td>
                </tr>

                {/* CATEGORIAS */}
                {mockDREData.categorias.map((cat, idx) => (
                  <tr key={idx} className="border-b">
                    <td className="p-3 pl-8" data-testid={`label-categoria-${idx + 1}`}>{cat.nome}</td>
                    <td className="p-3 text-right" data-testid={`value-categoria-${idx + 1}`}>
                      {formatCurrency(cat.valor)}
                    </td>
                  </tr>
                ))}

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
                    ({formatCurrency(mockDREData.custosVariaveis.total)})
                  </td>
                </tr>

                {expandedSections.has('custos') && (
                  <>
                    <tr className="border-b">
                      <td className="p-3 pl-12" data-testid="label-cmv">CMV</td>
                      <td className="p-3 text-right text-destructive" data-testid="value-cmv">
                        ({formatCurrency(mockDREData.custosVariaveis.cmv)})
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-3 pl-12" data-testid="label-impostos">Impostos</td>
                      <td className="p-3 text-right text-destructive" data-testid="value-impostos">
                        ({formatCurrency(mockDREData.custosVariaveis.impostos)})
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-3 pl-12" data-testid="label-comissoes">Comissões</td>
                      <td className="p-3 text-right text-destructive" data-testid="value-comissoes">
                        ({formatCurrency(mockDREData.custosVariaveis.comissoes)})
                      </td>
                    </tr>
                  </>
                )}

                {/* MARGEM DE CONTRIBUIÇÃO */}
                <tr className="border-b bg-muted/30">
                  <td className="p-3 font-semibold" data-testid="label-margem-contribuicao">MARGEM DE CONTRIBUIÇÃO</td>
                  <td className="p-3 font-semibold text-right text-chart-2" data-testid="value-margem-contribuicao">
                    {formatCurrency(mockDREData.margemContribuicao)}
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
                    ({formatCurrency(mockDREData.totalDespesasOperacionais)})
                  </td>
                </tr>

                {expandedSections.has('despesas') && mockDREData.despesasOperacionais.map((desp, idx) => (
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
                    {formatCurrency(mockDREData.lucroOperacional)}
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
                    {formatCurrency(mockDREData.saldoNaoOperacional)}
                  </td>
                </tr>

                {expandedSections.has('nao-op') && (
                  <>
                    {/* RECEITAS NÃO OPERACIONAIS */}
                    <tr className="border-b">
                      <td className="p-3 pl-12" data-testid="label-receitas-nao-op">Receitas não operacionais</td>
                      <td className="p-3 text-right" data-testid="value-receitas-nao-op">
                        {formatCurrency(mockDREData.receitasNaoOperacionais.total)}
                      </td>
                    </tr>

                    {mockDREData.receitasNaoOperacionais.detalhes.map((rec, idx) => (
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
                        ({formatCurrency(mockDREData.despesasNaoOperacionais.total)})
                      </td>
                    </tr>

                    {mockDREData.despesasNaoOperacionais.detalhes.map((desp, idx) => (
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
                    {formatCurrency(mockDREData.resultadoLiquidoMensal)}
                  </td>
                </tr>

                {/* RESULTADO LÍQUIDO MENSAL (%) */}
                <tr className="border-b bg-primary/10">
                  <td className="p-3 font-bold" data-testid="label-resultado-liquido-pct">
                    RESULTADO LÍQUIDO MENSAL (%)
                  </td>
                  <td className="p-3 font-bold text-right text-lg text-chart-2" data-testid="value-resultado-liquido-pct">
                    {formatPercent(mockDREData.margemLiquida)}
                  </td>
                </tr>

                {/* RESULTADO LÍQ. ACUMULADO NO ANO (R$) */}
                <tr className="border-b bg-muted/30">
                  <td className="p-3 font-bold" data-testid="label-resultado-acumulado">
                    RESULTADO LÍQ. ACUMULADO NO ANO (R$)
                  </td>
                  <td className="p-3 font-bold text-right text-chart-2" data-testid="value-resultado-acumulado">
                    {formatCurrency(mockDREData.resultadoAcumuladoAno)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
