import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CalendarIcon, Download } from "lucide-react"

// Mock data para DRE (Dez/2024 - conforme parametros-hiato.md)
// Receita base: R$ 150.000 × 4.6x crescimento = R$ 690.000
const mockDREData = {
  periodo: "Dezembro/2024",
  
  // VENDAS BRUTAS (base após crescimento + sazonalidade Dez +30%)
  vendasBrutas: 897000, // R$ 690k × 1.3 (sazonalidade dezembro)
  devolucoes: 17940, // 2% da receita bruta
  vendasLiquidas: 879060, // Vendas Brutas - Devoluções
  
  // CATEGORIAS (Vendas Líquidas detalhadas) - SEM receitas não operacionais aqui
  categorias: [
    { nome: "Categoria 1", valor: 210974 }, // 24% da líquida
    { nome: "Categoria 2", valor: 193393 }, // 22%
    { nome: "Categoria 3", valor: 167021 }, // 19%
    { nome: "Categoria 4", valor: 158231 }, // 18%
    { nome: "Categoria 5", valor: 149440 }, // 17%
    { nome: "Categoria 6", valor: 0 }        // Placeholder
  ],
  
  // CUSTOS VARIÁVEIS
  custosVariaveis: {
    cmv: 296010, // 33% da bruta
    impostos: 134550, // 15% da bruta
    comissoes: 44850, // 5% da bruta
    total: 475410 // CMV + Impostos + Comissões
  },
  
  // MARGEM DE CONTRIBUIÇÃO
  margemContribuicao: 403650, // Vendas Líquidas 879.060 - Custos Variáveis 475.410
  
  // DESPESAS OPERACIONAIS (FIXAS) - 28% da receita bruta = 251.160
  despesasOperacionais: [
    { nome: "Salários", valor: 87906 },
    { nome: "PROLABORE (SÓCIOS)", valor: 25116 },
    { nome: "HONORÁRIOS", valor: 17581 },
    { nome: "Aluguel", valor: 22604 },
    { nome: "Energia elétrica", valor: 12558 },
    { nome: "Rescisões", valor: 5023 },
    { nome: "INSS", valor: 10046 },
    { nome: "FGTS", valor: 7535 },
    { nome: "FRETES", valor: 5023 },
    { nome: "COMBUSTÍVEIS", valor: 7535 },
    { nome: "SEGUROS", valor: 5023 },
    { nome: "FÉRIAS", valor: 7535 },
    { nome: "MANUTENÇÃO VEÍCULOS", valor: 5023 },
    { nome: "SOFTWARES", valor: 3767 },
    { nome: "MANUTENÇÃO DE EQUIPAMENTOS", valor: 5023 },
    { nome: "INFORMÁTICA E MANUTENÇÃO", valor: 3767 },
    { nome: "IPTU", valor: 2512 },
    { nome: "TAXAS E TARIFAS BANCÁRIAS", valor: 3767 },
    { nome: "SEGURANÇA E VIGILÂNCIA", valor: 3767 },
    { nome: "Telefone", valor: 2512 },
    { nome: "COPA E LIMPEZA", valor: 2512 },
    { nome: "IPVA", valor: 1256 },
    { nome: "INTERNET", valor: 1256 },
    { nome: "MATERIAL DE ESCRITÓRIO", valor: 1256 },
    { nome: "ÁGUA E ESGOTO", valor: 1256 },
    { nome: "MARKETING", valor: 3767 }
  ],
  totalDespesasOperacionais: 251160, // 28% da bruta
  
  // LUCRO OPERACIONAL
  lucroOperacional: 152490, // Margem Contribuição 403.650 - Despesas Op. 251.160
  
  // SALDO NÃO OPERACIONAL
  receitasNaoOperacionais: 70325, // 8% da receita líquida
  despesasNaoOperacionais: 44850, // 5% da bruta
  saldoNaoOperacional: 25475, // Receitas Não Op. - Despesas Não Op.
  
  // RESULTADO LÍQUIDO
  resultadoLiquidoMensal: 177965, // Lucro Op. + Saldo Não Op.
  margemLiquida: 20.2, // % sobre vendas líquidas (177.965 / 879.060)
  resultadoAcumuladoAno: 177965 * 12 // Mock: 12 meses iguais
}

export default function DREPage() {
  const [selectedPeriod, setSelectedPeriod] = useState("dez-2024")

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
            DRE - Demonstração do Resultado do Exercício
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <tbody>
                {/* VENDAS BRUTAS */}
                <tr className="border-b bg-muted/30">
                  <td className="p-3 font-semibold" data-testid="label-vendas-brutas">Vendas Brutas</td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-vendas-brutas">
                    Resultado da soma devoluções com Vendas líquidas
                  </td>
                  <td className="p-3 font-semibold text-right" data-testid="value-vendas-brutas">
                    {formatCurrency(mockDREData.vendasBrutas)}
                  </td>
                </tr>

                {/* DEVOLUÇÕES */}
                <tr className="border-b">
                  <td className="p-3 pl-8 text-muted-foreground" data-testid="label-devolucoes">Devoluções de venda</td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-devolucoes">
                    Devoluções só informe se na aba "Vendas" estiver mostrando as devoluções
                  </td>
                  <td className="p-3 text-right text-destructive" data-testid="value-devolucoes">
                    ({formatCurrency(mockDREData.devolucoes)})
                  </td>
                </tr>

                {/* VENDAS LÍQUIDAS */}
                <tr className="border-b bg-muted/30">
                  <td className="p-3 font-semibold" data-testid="label-vendas-liquidas">Vendas Líquidas</td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-vendas-liquidas">
                    Soma das categorias
                  </td>
                  <td className="p-3 font-semibold text-right" data-testid="value-vendas-liquidas">
                    {formatCurrency(mockDREData.vendasLiquidas)}
                  </td>
                </tr>

                {/* CATEGORIAS */}
                {mockDREData.categorias.map((cat, idx) => (
                  <tr key={idx} className="border-b">
                    <td className="p-3 pl-8" data-testid={`label-categoria-${idx + 1}`}>{cat.nome}</td>
                    <td className="p-3 text-sm text-muted-foreground" data-testid={`desc-categoria-${idx + 1}`}>
                      As categorias você deve buscar na Aba "Vendas" nos campos pai de cada categorias. Pode colocar um tool tip para mostrar os produtos dentro da categorias se achar melhor
                    </td>
                    <td className="p-3 text-right" data-testid={`value-categoria-${idx + 1}`}>
                      {formatCurrency(cat.valor)}
                    </td>
                  </tr>
                ))}

                {/* CUSTOS VARIÁVEIS */}
                <tr className="border-b bg-muted/30">
                  <td className="p-3 font-semibold" data-testid="label-custos-variaveis">Custos Variáveis</td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-custos-variaveis">
                    Soma de CMV, Impostos e Comissões
                  </td>
                  <td className="p-3 font-semibold text-right text-destructive" data-testid="value-custos-variaveis">
                    ({formatCurrency(mockDREData.custosVariaveis.total)})
                  </td>
                </tr>

                {/* CMV */}
                <tr className="border-b">
                  <td className="p-3 pl-8" data-testid="label-cmv">CMV</td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-cmv">
                    Busque na aba "Custos Variáveis", no campo CMV, Se o Campo CMV tiver Filhos apresente o CMV dos campos filhos em um tool tip.
                  </td>
                  <td className="p-3 text-right text-destructive" data-testid="value-cmv">
                    ({formatCurrency(mockDREData.custosVariaveis.cmv)})
                  </td>
                </tr>

                {/* IMPOSTOS */}
                <tr className="border-b">
                  <td className="p-3 pl-8" data-testid="label-impostos">Impostos</td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-impostos">
                    Busque na aba "Custos Variáveis", no campo pai "Impostos sobre Vendas", Se este campo tiver Filhos apresente o valor da descrição dos campos filhos em um tool tip.
                  </td>
                  <td className="p-3 text-right text-destructive" data-testid="value-impostos">
                    ({formatCurrency(mockDREData.custosVariaveis.impostos)})
                  </td>
                </tr>

                {/* COMISSÕES */}
                <tr className="border-b">
                  <td className="p-3 pl-8" data-testid="label-comissoes">Comissões</td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-comissoes">
                    Busque na aba "Custos Variáveis", no campo pai "Comissões sobre Vendas", Se este campo tiver Filhos apresente o valor e a descrição dos campos filhos em um tool tip.
                  </td>
                  <td className="p-3 text-right text-destructive" data-testid="value-comissoes">
                    ({formatCurrency(mockDREData.custosVariaveis.comissoes)})
                  </td>
                </tr>

                {/* MARGEM DE CONTRIBUIÇÃO */}
                <tr className="border-b bg-muted/30">
                  <td className="p-3 font-semibold" data-testid="label-margem-contribuicao">Margem de Contribuição</td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-margem-contribuicao">
                    Resultado das Vendas Líquidas menos os Custos Variáveis
                  </td>
                  <td className="p-3 font-semibold text-right text-chart-2" data-testid="value-margem-contribuicao">
                    {formatCurrency(mockDREData.margemContribuicao)}
                  </td>
                </tr>

                {/* DESPESAS OPERACIONAIS (FIXAS) */}
                <tr className="border-b bg-muted/30">
                  <td className="p-3 font-semibold" data-testid="label-despesas-operacionais">Despesas Operacionais (Fixas)</td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-despesas-operacionais">
                    Resultado da Soma de todas as despesas operacionais (fixas)
                  </td>
                  <td className="p-3 font-semibold text-right text-destructive" data-testid="value-despesas-operacionais">
                    ({formatCurrency(mockDREData.totalDespesasOperacionais)})
                  </td>
                </tr>

                {/* LISTA DE DESPESAS OPERACIONAIS */}
                {mockDREData.despesasOperacionais.map((desp, idx) => (
                  <tr key={idx} className="border-b">
                    <td className="p-3 pl-8" data-testid={`label-despesa-${idx}`}>{desp.nome}</td>
                    <td className="p-3 text-sm text-muted-foreground" data-testid={`desc-despesa-${idx}`}>
                      {idx === 0 
                        ? 'Esta sessão das despesas está aqui apenas como exemplo e não coincidirão com as que você tem no template.'
                        : 'Você deve buscar as despesas na aba "Despesas Operacionais" e trazer pra cá tanto as descrições como os valores, pois estas despesas descritas aqui são apenas exemplos e as reais estão contigo.'
                      }
                    </td>
                    <td className="p-3 text-right text-destructive" data-testid={`value-despesa-${idx}`}>
                      ({formatCurrency(desp.valor)})
                    </td>
                  </tr>
                ))}

                {/* LUCRO OPERACIONAL */}
                <tr className="border-b bg-muted/30">
                  <td className="p-3 font-semibold" data-testid="label-lucro-operacional">Lucro Operacional</td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-lucro-operacional">
                    "Margem de Contribuição" menos as "Despesas Operacionais (Fixas)"
                  </td>
                  <td className="p-3 font-semibold text-right text-chart-2" data-testid="value-lucro-operacional">
                    {formatCurrency(mockDREData.lucroOperacional)}
                  </td>
                </tr>

                {/* SALDO NÃO OPERACIONAL */}
                <tr className="border-b bg-muted/30">
                  <td className="p-3 font-semibold" data-testid="label-saldo-nao-operacional">Saldo Não Operacional</td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-saldo-nao-operacional">
                    Resultado das "Receitas Não Operacionais" menos as "Despesas Não Operacionais"
                  </td>
                  <td className="p-3 font-semibold text-right" data-testid="value-saldo-nao-operacional">
                    {formatCurrency(mockDREData.saldoNaoOperacional)}
                  </td>
                </tr>

                {/* RECEITAS NÃO OPERACIONAIS */}
                <tr className="border-b">
                  <td className="p-3 pl-8" data-testid="label-receitas-nao-op">Receitas Não Operacionais</td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-receitas-nao-op">
                    Soma das contas filhas
                  </td>
                  <td className="p-3 text-right" data-testid="value-receitas-nao-op">
                    {formatCurrency(mockDREData.receitasNaoOperacionais)}
                  </td>
                </tr>

                <tr className="border-b">
                  <td className="p-3 pl-12 text-muted-foreground" data-testid="label-juros-recebidos">Juros Recebidos</td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-juros-recebidos">
                    Busque esta receita na aba "Receitas" no grupo "Receitas não operacionais".
                  </td>
                  <td className="p-3 text-right" data-testid="value-juros-recebidos">
                    {formatCurrency(mockDREData.receitasNaoOperacionais * 0.5)}
                  </td>
                </tr>

                <tr className="border-b">
                  <td className="p-3 pl-12 text-muted-foreground" data-testid="label-multas-recebidas">Multas Recebidas</td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-multas-recebidas">
                    Busque esta receita na aba "Receitas" no grupo "Receitas não operacionais".
                  </td>
                  <td className="p-3 text-right" data-testid="value-multas-recebidas">
                    {formatCurrency(mockDREData.receitasNaoOperacionais * 0.2)}
                  </td>
                </tr>

                <tr className="border-b">
                  <td className="p-3 pl-12 text-muted-foreground" data-testid="label-outras-receitas-nao-op">
                    Outras receitas não operacionais
                  </td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-outras-receitas-nao-op">
                    Busque esta receita na aba "Receitas" no grupo "Receitas não operacionais".
                  </td>
                  <td className="p-3 text-right" data-testid="value-outras-receitas-nao-op">
                    {formatCurrency(mockDREData.receitasNaoOperacionais * 0.3)}
                  </td>
                </tr>

                {/* DESPESAS NÃO OPERACIONAIS */}
                <tr className="border-b">
                  <td className="p-3 pl-8" data-testid="label-despesas-nao-op">Despesas Não Operacionais</td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-despesas-nao-op">
                    Soma das contas filhas
                  </td>
                  <td className="p-3 text-right text-destructive" data-testid="value-despesas-nao-op">
                    ({formatCurrency(mockDREData.despesasNaoOperacionais)})
                  </td>
                </tr>

                <tr className="border-b">
                  <td className="p-3 pl-12 text-muted-foreground" data-testid="label-juros-pagos">Juros Pagos</td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-juros-pagos">
                    Busque esta despesa na aba "Despesas" no grupo "Despesas não operacionais".
                  </td>
                  <td className="p-3 text-right text-destructive" data-testid="value-juros-pagos">
                    ({formatCurrency(mockDREData.despesasNaoOperacionais * 0.6)})
                  </td>
                </tr>

                <tr className="border-b">
                  <td className="p-3 pl-12 text-muted-foreground" data-testid="label-multas-pagas">Multas Pagas</td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-multas-pagas">
                    Busque esta despesa na aba "Despesas" no grupo "Despesas não operacionais".
                  </td>
                  <td className="p-3 text-right text-destructive" data-testid="value-multas-pagas">
                    ({formatCurrency(mockDREData.despesasNaoOperacionais * 0.15)})
                  </td>
                </tr>

                <tr className="border-b">
                  <td className="p-3 pl-12 text-muted-foreground" data-testid="label-outras-despesas-nao-op">
                    Outras despesas não operacionais
                  </td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-outras-despesas-nao-op">
                    Busque esta despesa na aba "Despesas" no grupo "Despesas não operacionais".
                  </td>
                  <td className="p-3 text-right text-destructive" data-testid="value-outras-despesas-nao-op">
                    ({formatCurrency(mockDREData.despesasNaoOperacionais * 0.25)})
                  </td>
                </tr>

                {/* RESULTADO LÍQUIDO MENSAL (R$) */}
                <tr className="border-b bg-primary/10">
                  <td className="p-3 font-bold" data-testid="label-resultado-liquido-rs">
                    Resultado Líquido Mensal (R$)
                  </td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-resultado-liquido-rs">
                    Resultado do lucro operacional mais o "Saldo não operacional"
                  </td>
                  <td className="p-3 font-bold text-right text-lg text-chart-2" data-testid="value-resultado-liquido-rs">
                    {formatCurrency(mockDREData.resultadoLiquidoMensal)}
                  </td>
                </tr>

                {/* RESULTADO LÍQUIDO MENSAL (%) */}
                <tr className="border-b bg-primary/10">
                  <td className="p-3 font-bold" data-testid="label-resultado-liquido-pct">
                    Resultado Líquido Mensal (%)
                  </td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-resultado-liquido-pct">
                    Resultado em % do resultado líquido mensal dividido pela "Vendas líquidas"
                  </td>
                  <td className="p-3 font-bold text-right text-lg text-chart-2" data-testid="value-resultado-liquido-pct">
                    {formatPercent(mockDREData.margemLiquida)}
                  </td>
                </tr>

                {/* RESULTADO LÍQ. ACUMULADO NO ANO (R$) */}
                <tr className="border-b bg-muted/30">
                  <td className="p-3 font-bold" data-testid="label-resultado-acumulado">
                    Resultado Líq. Acumulado no Ano (R$)
                  </td>
                  <td className="p-3 text-sm text-muted-foreground" data-testid="desc-resultado-acumulado">
                    Resultado da soma do resultado do mês com o anterior acumulativo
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
