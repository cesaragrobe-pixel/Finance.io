import { useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { FileText, Calculator, TrendingUp, DollarSign, ChevronLeft, ChevronRight } from "lucide-react";
import { PageTransition, FadeIn, StaggerContainer, StaggerItem } from "@/components/PageTransition";
import { useToast } from "@/hooks/use-toast";

// Funções utilitárias para formatação de moeda (preservando precisão total com strings)
const formatCurrency = (value: string | undefined): string => {
  if (!value || value === "0") return "";
  return formatCurrencyFromString(value);
};

// Função para formatar string numérica como moeda brasileira
const formatCurrencyFromString = (numericStr: string): string => {
  if (!numericStr || numericStr === "0") return "";
  
  const parts = numericStr.split(".");
  const integerPart = parts[0];
  const decimalPart = parts[1] || "00";
  
  // Formatar parte inteira com separadores de milhares
  const formattedInteger = addThousandsSeparator(integerPart);
  
  // Garantir 2 casas decimais
  const formattedDecimal = (decimalPart + "00").substring(0, 2);
  
  return `R$ ${formattedInteger},${formattedDecimal}`;
};

const parseCurrency = (value: string): string | undefined => {
  if (!value || value.trim() === "") return undefined;
  
  let cleaned = value.replace(/[R$\s]/g, "");
  
  // Se tem vírgula, assumir que é decimal
  if (cleaned.includes(",")) {
    const parts = cleaned.split(",");
    if (parts.length === 2) {
      // Remove pontos da parte inteira (separadores de milhares)
      const integerPart = parts[0].replace(/\./g, "");
      const decimalPart = parts[1];
      cleaned = `${integerPart}.${decimalPart}`;
    }
  } else {
    // Se não tem vírgula, tratar pontos como separadores de milhares
    cleaned = cleaned.replace(/\./g, "");
  }
  
  // Validar se é um número válido usando regex (sem conversão para Number)
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return undefined;
  
  return cleaned;
};

const formatCurrencyInput = (value: string): string => {
  if (!value || value.trim() === "") return "";
  
  // Extrair apenas dígitos e vírgula
  let digitsOnly = value.replace(/[^0-9,]/g, "");
  
  // Se está vazio após limpeza, retornar vazio
  if (!digitsOnly) return "";
  
  // Se tem vírgula, separar parte inteira e decimal
  let integerPart = "";
  let decimalPart = "";
  
  if (digitsOnly.includes(",")) {
    const parts = digitsOnly.split(",");
    integerPart = parts[0];
    decimalPart = parts[1] ? parts[1].substring(0, 2) : ""; // Máximo 2 casas decimais
  } else {
    integerPart = digitsOnly;
  }
  
  // Se não tem dígitos, retornar vazio
  if (!integerPart && !decimalPart) return "";
  
  // Formatar parte inteira com separadores de milhares (SEM conversão para Number)
  const formattedInteger = addThousandsSeparator(integerPart || "0");
  
  // Construir valor final
  let result = `R$ ${formattedInteger}`;
  if (decimalPart || digitsOnly.includes(",")) {
    result += `,${decimalPart.padEnd(2, "0")}`;
  } else {
    result += ",00";
  }
  
  return result;
};

// Função auxiliar para adicionar separadores de milhares sem converter para Number
const addThousandsSeparator = (numStr: string): string => {
  if (!numStr || numStr === "0") return "0";
  
  // Remove zeros à esquerda, mas mantém pelo menos um dígito
  const cleaned = numStr.replace(/^0+/, "") || "0";
  
  // Adicionar pontos como separadores de milhares de trás para frente
  let result = "";
  for (let i = cleaned.length - 1; i >= 0; i--) {
    const position = cleaned.length - 1 - i;
    if (position > 0 && position % 3 === 0) {
      result = "." + result;
    }
    result = cleaned[i] + result;
  }
  
  return result;
};

// Schema para o wizard de entrada manual
const ManualEntrySchema = z.object({
  reportType: z.enum(["dre", "balance_sheet", "cash_flow"]),
  company: z.object({
    name: z.string().min(1, "Nome da empresa é obrigatório"),
    period: z.string().min(1, "Período é obrigatório"),
    currency: z.enum(["BRL", "USD", "EUR"]).default("BRL"),
  }),
  // Dados DRE
  dreData: z.object({
    receitaBruta: z.number().min(0, "Valor deve ser positivo").optional(),
    impostosSobreVendas: z.number().min(0, "Valor deve ser positivo").optional(),
    custoProdutosVendidos: z.number().min(0, "Valor deve ser positivo").optional(),
    despesasVendas: z.number().min(0, "Valor deve ser positivo").optional(),
    despesasAdministrativas: z.number().min(0, "Valor deve ser positivo").optional(),
    despesasFinanceiras: z.number().min(0, "Valor deve ser positivo").optional(),
    receitasFinanceiras: z.number().min(0, "Valor deve ser positivo").optional(),
    impostoRenda: z.number().min(0, "Valor deve ser positivo").optional(),
  }).optional(),
  // Dados Balanço Patrimonial
  balanceData: z.object({
    // ATIVO CIRCULANTE
    caixaEquivalentes: z.number().min(0, "Valor deve ser positivo").optional(),
    contasReceber: z.number().min(0, "Valor deve ser positivo").optional(),
    estoques: z.number().min(0, "Valor deve ser positivo").optional(),
    outrosAtivosCirculantes: z.number().min(0, "Valor deve ser positivo").optional(),
    // ATIVO NÃO CIRCULANTE
    imobilizado: z.number().min(0, "Valor deve ser positivo").optional(),
    intangivel: z.number().min(0, "Valor deve ser positivo").optional(),
    outrosAtivosNaoCirculantes: z.number().min(0, "Valor deve ser positivo").optional(),
    // PASSIVO CIRCULANTE
    contasPagar: z.number().min(0, "Valor deve ser positivo").optional(),
    emprestimosFinanciamentos: z.number().min(0, "Valor deve ser positivo").optional(),
    obrigacoesTrabalhistas: z.number().min(0, "Valor deve ser positivo").optional(),
    obrigacoesTributarias: z.number().min(0, "Valor deve ser positivo").optional(),
    // PASSIVO NÃO CIRCULANTE
    emprestimosLongoPrazo: z.number().min(0, "Valor deve ser positivo").optional(),
    outrosPassivosNaoCirculantes: z.number().min(0, "Valor deve ser positivo").optional(),
    // PATRIMÔNIO LÍQUIDO
    capitalSocial: z.number().min(0, "Valor deve ser positivo").optional(),
    reservas: z.number().min(0, "Valor deve ser positivo").optional(),
    lucrosAcumulados: z.number().optional(),
  }).optional(),
  // Dados Fluxo de Caixa
  cashFlowData: z.object({
    // ATIVIDADES OPERACIONAIS
    recebimentoClientes: z.number().min(0, "Valor deve ser positivo").optional(),
    pagamentoFornecedores: z.number().min(0, "Valor deve ser positivo").optional(),
    pagamentoSalarios: z.number().min(0, "Valor deve ser positivo").optional(),
    pagamentoImpostos: z.number().min(0, "Valor deve ser positivo").optional(),
    outrasReceitasOperacionais: z.number().min(0, "Valor deve ser positivo").optional(),
    outrasDespesasOperacionais: z.number().min(0, "Valor deve ser positivo").optional(),
    // ATIVIDADES DE INVESTIMENTO
    aquisicaoAtivos: z.number().min(0, "Valor deve ser positivo").optional(),
    vendaAtivos: z.number().min(0, "Valor deve ser positivo").optional(),
    investimentosFinanceiros: z.number().min(0, "Valor deve ser positivo").optional(),
    // ATIVIDADES DE FINANCIAMENTO
    captacaoEmprestimos: z.number().min(0, "Valor deve ser positivo").optional(),
    pagamentoEmprestimos: z.number().min(0, "Valor deve ser positivo").optional(),
    aporteCapital: z.number().min(0, "Valor deve ser positivo").optional(),
    distribuicaoLucros: z.number().min(0, "Valor deve ser positivo").optional(),
    // SALDOS
    saldoInicialCaixa: z.number().optional(),
  }).optional(),
});

type ManualEntryFormData = z.infer<typeof ManualEntrySchema>;

const REPORT_TYPES = [
  {
    id: "dre" as const,
    title: "DRE",
    description: "Demonstração do Resultado do Exercício",
    icon: FileText,
    color: "bg-blue-500",
  },
  {
    id: "balance_sheet" as const,
    title: "Balanço Patrimonial",
    description: "Ativos, Passivos e Patrimônio Líquido",
    icon: Calculator,
    color: "bg-green-500",
  },
  {
    id: "cash_flow" as const,
    title: "Fluxo de Caixa",
    description: "Entradas e Saídas de Recursos",
    icon: TrendingUp,
    color: "bg-purple-500",
  },
];

const STEPS = [
  { id: 1, title: "Informações da Empresa", description: "Dados básicos e período" },
  { id: 2, title: "Tipo de Relatório", description: "Escolha o tipo de análise" },
  { id: 3, title: "Entrada de Dados", description: "Valores financeiros" },
  { id: 4, title: "Revisão", description: "Confirmar informações" },
];

export default function ManualEntryPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedReportType, setSelectedReportType] = useState<typeof REPORT_TYPES[0] | null>(null);
  const { toast } = useToast();

  const form = useForm<ManualEntryFormData>({
    resolver: zodResolver(ManualEntrySchema),
    defaultValues: {
      reportType: "dre",
      company: {
        name: "",
        period: "",
        currency: "BRL",
      },
      dreData: {
        receitaBruta: undefined,
        impostosSobreVendas: undefined,
        custoProdutosVendidos: undefined,
        despesasVendas: undefined,
        despesasAdministrativas: undefined,
        despesasFinanceiras: undefined,
        receitasFinanceiras: undefined,
        impostoRenda: undefined,
      },
      balanceData: {
        caixaEquivalentes: undefined,
        contasReceber: undefined,
        estoques: undefined,
        outrosAtivosCirculantes: undefined,
        imobilizado: undefined,
        intangivel: undefined,
        outrosAtivosNaoCirculantes: undefined,
        contasPagar: undefined,
        emprestimosFinanciamentos: undefined,
        obrigacoesTrabalhistas: undefined,
        obrigacoesTributarias: undefined,
        emprestimosLongoPrazo: undefined,
        outrosPassivosNaoCirculantes: undefined,
        capitalSocial: undefined,
        reservas: undefined,
        lucrosAcumulados: undefined,
      },
      cashFlowData: {
        recebimentoClientes: undefined,
        pagamentoFornecedores: undefined,
        pagamentoSalarios: undefined,
        pagamentoImpostos: undefined,
        outrasReceitasOperacionais: undefined,
        outrasDespesasOperacionais: undefined,
        aquisicaoAtivos: undefined,
        vendaAtivos: undefined,
        investimentosFinanceiros: undefined,
        captacaoEmprestimos: undefined,
        pagamentoEmprestimos: undefined,
        aporteCapital: undefined,
        distribuicaoLucros: undefined,
        saldoInicialCaixa: undefined,
      },
    },
  });

  const progress = (currentStep / STEPS.length) * 100;

  const handleNext = async () => {
    // Validação específica por step
    let isValid = true;
    
    if (currentStep === 1) {
      // Step 1: Validar informações da empresa
      const companyData = form.getValues("company");
      isValid = !!companyData.name && !!companyData.period;
      
      if (!isValid) {
        // Trigger validation para mostrar erros
        await form.trigger(["company.name", "company.period"]);
        return;
      }
    } else if (currentStep === 2) {
      // Step 2: Verificar se tipo de relatório foi selecionado
      isValid = !!selectedReportType;
    } else if (currentStep === 3) {
      // Step 3: Validar dados financeiros (pelo menos um campo preenchido)
      const reportType = form.getValues("reportType");
      
      // Função auxiliar para verificar se string é um valor válido (não vazio ou "0")
      const isValidValue = (value: any): boolean => {
        return value && value !== "0" && value.toString().trim() !== "";
      };
      
      if (reportType === "dre") {
        const dreData = form.getValues("dreData");
        isValid = Object.values(dreData || {}).some(isValidValue);
      } else if (reportType === "balance_sheet") {
        const balanceData = form.getValues("balanceData");
        isValid = Object.values(balanceData || {}).some(isValidValue);
      } else if (reportType === "cash_flow") {
        const cashFlowData = form.getValues("cashFlowData");
        isValid = Object.values(cashFlowData || {}).some(isValidValue);
      }
      
      if (!isValid) {
        toast({
          title: "Campos obrigatórios",
          description: "Pelo menos um campo financeiro deve ser preenchido para continuar.",
          variant: "destructive",
        });
        return;
      }
    }
    
    if (isValid && currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleReportTypeSelect = (reportType: typeof REPORT_TYPES[0]) => {
    setSelectedReportType(reportType);
    form.setValue("reportType", reportType.id);
    // Avançar para o próximo step (dados) após seleção
    setCurrentStep(3);
  };

  const onSubmit = (data: ManualEntryFormData) => {
    console.log("Form submitted:", data);
    
    // Simular salvamento dos dados
    toast({
      title: "Sucesso!",
      description: `Relatório ${selectedReportType?.title} criado com sucesso para ${data.company.name}.`,
      variant: "default",
    });
    
    // TODO: Implementar envio real para API
    // Voltar para seleção de relatórios para criar novo relatório
    form.reset({
      company: data.company, // Manter dados da empresa
    });
    setCurrentStep(2); // Voltar para seleção de tipo de relatório
    setSelectedReportType(null);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <FadeIn>
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-3">
                  Informações da Empresa
                </h2>
                <p className="text-muted-foreground">
                  Dados básicos para contextualizar a análise financeira
                </p>
              </div>

              <div className="max-w-md mx-auto space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Nome da Empresa
                  </label>
                  <input
                    type="text"
                    className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
                    placeholder="Ex: Empresa ABC Ltda"
                    data-testid="input-company-name"
                    {...form.register("company.name")}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Período de Referência
                  </label>
                  <input
                    type="text"
                    className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
                    placeholder="Ex: Janeiro 2024"
                    data-testid="input-period"
                    {...form.register("company.period")}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Moeda
                  </label>
                  <select
                    className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-foreground"
                    data-testid="select-currency"
                    {...form.register("company.currency")}
                  >
                    <option value="BRL">Real Brasileiro (BRL)</option>
                    <option value="USD">Dólar Americano (USD)</option>
                    <option value="EUR">Euro (EUR)</option>
                  </select>
                </div>
              </div>
            </div>
          </FadeIn>
        );

      case 2:
        return (
          <StaggerContainer>
            <div className="space-y-6">
              <FadeIn>
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-semibold text-foreground mb-3">
                    Selecione o Tipo de Relatório
                  </h2>
                  <p className="text-muted-foreground">
                    Escolha o tipo de análise financeira que deseja criar manualmente
                  </p>
                </div>
              </FadeIn>

              <div className="grid gap-6 md:grid-cols-3">
                {REPORT_TYPES.map((type) => (
                  <StaggerItem key={type.id}>
                    <Card 
                      className="cursor-pointer transition-all duration-200 hover-elevate border-2 hover:border-primary/20"
                      onClick={() => handleReportTypeSelect(type)}
                      data-testid={`card-report-type-${type.id}`}
                    >
                      <CardContent className="p-6 text-center">
                        <div className={`inline-flex items-center justify-center w-16 h-16 rounded-lg ${type.color} mb-4`}>
                          <type.icon className="w-8 h-8 text-white" />
                        </div>
                        <h3 className="text-lg font-semibold text-foreground mb-2">
                          {type.title}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {type.description}
                        </p>
                      </CardContent>
                    </Card>
                  </StaggerItem>
                ))}
              </div>
            </div>
          </StaggerContainer>
        );

      case 3:
        return (
          <FadeIn>
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-3">
                  Entrada de Dados Financeiros
                </h2>
                <p className="text-muted-foreground">
                  Insira os valores para {selectedReportType?.title}
                </p>
              </div>

              {/* Formulário DRE */}
              {selectedReportType?.id === "dre" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Demonstração do Resultado do Exercício (DRE)</CardTitle>
                    <CardDescription>
                      Insira os valores das contas de resultado
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">
                          Receita Bruta (R$)
                        </label>
                        <input
                          type="text"
                          placeholder="R$ 0,00"
                          className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
                          data-testid="input-receita-bruta"
                          {...form.register("dreData.receitaBruta", {
                            setValueAs: (value: string) => parseCurrency(value),
                            onChange: (e) => {
                              const inputValue = e.target.value;
                              // Só formatar se não estiver vazio
                              if (inputValue.trim() !== "") {
                                const formatted = formatCurrencyInput(inputValue);
                                e.target.value = formatted;
                              }
                            }
                          })}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">
                          Impostos sobre Vendas (R$)
                        </label>
                        <input
                          type="text"
                          placeholder="R$ 0,00"
                          className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"

                          data-testid="input-impostos-vendas"
                          {...form.register("dreData.impostosSobreVendas", {
                            setValueAs: (value: string) => parseCurrency(value),
                            onChange: (e) => {
                              const inputValue = e.target.value;
                              // Só formatar se não estiver vazio
                              if (inputValue.trim() !== "") {
                                const formatted = formatCurrencyInput(inputValue);
                                e.target.value = formatted;
                              }
                            }
                          })}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">
                          Custo dos Produtos Vendidos (R$)
                        </label>
                        <input
                          type="text"
                          placeholder="R$ 0,00"
                          className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"

                          data-testid="input-custo-produtos"
                          {...form.register("dreData.custoProdutosVendidos", {
                            setValueAs: (value: string) => parseCurrency(value),
                            onChange: (e) => {
                              const inputValue = e.target.value;
                              // Só formatar se não estiver vazio
                              if (inputValue.trim() !== "") {
                                const formatted = formatCurrencyInput(inputValue);
                                e.target.value = formatted;
                              }
                            }
                          })}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">
                          Despesas de Vendas (R$)
                        </label>
                        <input
                          type="text"
                          placeholder="R$ 0,00"
                          className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"

                          data-testid="input-despesas-vendas"
                          {...form.register("dreData.despesasVendas", {
                            setValueAs: (value: string) => parseCurrency(value),
                            onChange: (e) => {
                              const inputValue = e.target.value;
                              // Só formatar se não estiver vazio
                              if (inputValue.trim() !== "") {
                                const formatted = formatCurrencyInput(inputValue);
                                e.target.value = formatted;
                              }
                            }
                          })}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">
                          Despesas Administrativas (R$)
                        </label>
                        <input
                          type="text"
                          placeholder="R$ 0,00"
                          className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"

                          data-testid="input-despesas-administrativas"
                          {...form.register("dreData.despesasAdministrativas", {
                            setValueAs: (value: string) => parseCurrency(value),
                            onChange: (e) => {
                              const inputValue = e.target.value;
                              // Só formatar se não estiver vazio
                              if (inputValue.trim() !== "") {
                                const formatted = formatCurrencyInput(inputValue);
                                e.target.value = formatted;
                              }
                            }
                          })}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">
                          Despesas Financeiras (R$)
                        </label>
                        <input
                          type="text"
                          placeholder="R$ 0,00"
                          className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"

                          data-testid="input-despesas-financeiras"
                          {...form.register("dreData.despesasFinanceiras", {
                            setValueAs: (value: string) => parseCurrency(value),
                            onChange: (e) => {
                              const inputValue = e.target.value;
                              // Só formatar se não estiver vazio
                              if (inputValue.trim() !== "") {
                                const formatted = formatCurrencyInput(inputValue);
                                e.target.value = formatted;
                              }
                            }
                          })}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">
                          Receitas Financeiras (R$)
                        </label>
                        <input
                          type="text"
                          placeholder="R$ 0,00"
                          className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"

                          data-testid="input-receitas-financeiras"
                          {...form.register("dreData.receitasFinanceiras", {
                            setValueAs: (value: string) => parseCurrency(value),
                            onChange: (e) => {
                              const inputValue = e.target.value;
                              // Só formatar se não estiver vazio
                              if (inputValue.trim() !== "") {
                                const formatted = formatCurrencyInput(inputValue);
                                e.target.value = formatted;
                              }
                            }
                          })}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">
                          Imposto de Renda (R$)
                        </label>
                        <input
                          type="text"
                          placeholder="R$ 0,00"
                          className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"

                          data-testid="input-imposto-renda"
                          {...form.register("dreData.impostoRenda", {
                            setValueAs: (value: string) => parseCurrency(value),
                            onChange: (e) => {
                              const inputValue = e.target.value;
                              // Só formatar se não estiver vazio
                              if (inputValue.trim() !== "") {
                                const formatted = formatCurrencyInput(inputValue);
                                e.target.value = formatted;
                              }
                            }
                          })}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Formulário Balanço Patrimonial */}
              {selectedReportType?.id === "balance_sheet" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Balanço Patrimonial</CardTitle>
                    <CardDescription>
                      Insira os valores dos ativos, passivos e patrimônio líquido
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h3 className="text-lg font-medium text-foreground mb-4">Ativo</h3>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Caixa e Equivalentes (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-caixa-equivalentes"
                            {...form.register("balanceData.caixaEquivalentes", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Contas a Receber (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-contas-receber"
                            {...form.register("balanceData.contasReceber", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Estoques (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-estoques"
                            {...form.register("balanceData.estoques", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Outros Ativos Circulantes (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-outros-ativos-circulantes"
                            {...form.register("balanceData.outrosAtivosCirculantes", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Imobilizado (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-imobilizado"
                            {...form.register("balanceData.imobilizado", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Intangível (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-intangivel"
                            {...form.register("balanceData.intangivel", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Outros Ativos Não Circulantes (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-outros-ativos-nao-circulantes"
                            {...form.register("balanceData.outrosAtivosNaoCirculantes", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div>
                      <h3 className="text-lg font-medium text-foreground mb-4">Passivo</h3>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Contas a Pagar (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-contas-pagar"
                            {...form.register("balanceData.contasPagar", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Empréstimos e Financiamentos (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-emprestimos-financiamentos"
                            {...form.register("balanceData.emprestimosFinanciamentos", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Obrigações Trabalhistas (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-obrigacoes-trabalhistas"
                            {...form.register("balanceData.obrigacoesTrabalhistas", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Obrigações Tributárias (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-obrigacoes-tributarias"
                            {...form.register("balanceData.obrigacoesTributarias", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Empréstimos de Longo Prazo (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-emprestimos-longo-prazo"
                            {...form.register("balanceData.emprestimosLongoPrazo", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Outros Passivos Não Circulantes (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-outros-passivos-nao-circulantes"
                            {...form.register("balanceData.outrosPassivosNaoCirculantes", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Capital Social (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-capital-social"
                            {...form.register("balanceData.capitalSocial", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Reservas (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-reservas"
                            {...form.register("balanceData.reservas", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Lucros Acumulados (R$)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-lucros-acumulados"
                            {...form.register("balanceData.lucrosAcumulados", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Formulário Fluxo de Caixa */}
              {selectedReportType?.id === "cash_flow" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Fluxo de Caixa</CardTitle>
                    <CardDescription>
                      Insira os valores das atividades operacionais, de investimento e financiamento
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h3 className="text-lg font-medium text-foreground mb-4">Atividades Operacionais</h3>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Recebimento de Clientes (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-recebimento-clientes"
                            {...form.register("cashFlowData.recebimentoClientes", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Pagamento a Fornecedores (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-pagamento-fornecedores"
                            {...form.register("cashFlowData.pagamentoFornecedores", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Pagamento de Salários (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-pagamento-salarios"
                            {...form.register("cashFlowData.pagamentoSalarios", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Pagamento de Impostos (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-pagamento-impostos"
                            {...form.register("cashFlowData.pagamentoImpostos", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Outras Receitas Operacionais (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-outras-receitas-operacionais"
                            {...form.register("cashFlowData.outrasReceitasOperacionais", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Outras Despesas Operacionais (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-outras-despesas-operacionais"
                            {...form.register("cashFlowData.outrasDespesasOperacionais", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div>
                      <h3 className="text-lg font-medium text-foreground mb-4">Atividades de Investimento</h3>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Aquisição de Ativos (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-aquisicao-ativos"
                            {...form.register("cashFlowData.aquisicaoAtivos", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Venda de Ativos (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-venda-ativos"
                            {...form.register("cashFlowData.vendaAtivos", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Investimentos Financeiros (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-investimentos-financeiros"
                            {...form.register("cashFlowData.investimentosFinanceiros", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div>
                      <h3 className="text-lg font-medium text-foreground mb-4">Atividades de Financiamento</h3>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Captação de Empréstimos (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-captacao-emprestimos"
                            {...form.register("cashFlowData.captacaoEmprestimos", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Pagamento de Empréstimos (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-pagamento-emprestimos"
                            {...form.register("cashFlowData.pagamentoEmprestimos", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Aporte de Capital (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-aporte-capital"
                            {...form.register("cashFlowData.aporteCapital", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Distribuição de Lucros (R$)
                          </label>
                          <input
                            type="text"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-distribuicao-lucros"
                            {...form.register("cashFlowData.distribuicaoLucros", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div>
                      <h3 className="text-lg font-medium text-foreground mb-4">Saldos de Caixa</h3>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Saldo Inicial de Caixa (R$)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 text-primary placeholder:text-primary"
  
                            data-testid="input-saldo-inicial"
                            {...form.register("cashFlowData.saldoInicialCaixa", {
                              setValueAs: (value: string) => parseCurrency(value),
                              onChange: (e) => {
                                const formatted = formatCurrencyInput(e.target.value);
                                e.target.value = formatted;
                              }
                            })}
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </FadeIn>
        );

      case 4:
        const formatCurrency = (value: number | undefined) => {
          return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: form.watch("company.currency") || 'BRL'
          }).format(value || 0);
        };

        const reportType = form.watch("reportType");
        const companyData = form.watch("company");
        const dreData = form.watch("dreData");
        const balanceData = form.watch("balanceData");
        const cashFlowData = form.watch("cashFlowData");

        return (
          <FadeIn>
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-3">
                  Revisão e Confirmação
                </h2>
                <p className="text-muted-foreground">
                  Confira as informações antes de finalizar
                </p>
              </div>

              {/* Informações Gerais */}
              <Card>
                <CardHeader>
                  <CardTitle>Informações Gerais</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <h3 className="font-medium text-foreground mb-2">Tipo de Relatório</h3>
                      <p className="text-muted-foreground">{selectedReportType?.title}</p>
                    </div>
                    <div>
                      <h3 className="font-medium text-foreground mb-2">Moeda</h3>
                      <p className="text-muted-foreground">{companyData?.currency}</p>
                    </div>
                    <div>
                      <h3 className="font-medium text-foreground mb-2">Empresa</h3>
                      <p className="text-muted-foreground">{companyData?.name || "Não informado"}</p>
                    </div>
                    <div>
                      <h3 className="font-medium text-foreground mb-2">Período</h3>
                      <p className="text-muted-foreground">{companyData?.period || "Não informado"}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Dados Financeiros - DRE */}
              {reportType === "dre" && dreData && Object.values(dreData).some(value => (value || 0) > 0) && (
                <Card>
                  <CardHeader>
                    <CardTitle>Dados da DRE</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-2">
                      {dreData.receitaBruta !== undefined && dreData.receitaBruta > 0 && (
                        <div>
                          <h3 className="font-medium text-foreground mb-1">Receita Bruta</h3>
                          <p className="text-xl font-semibold text-green-600">{formatCurrency(dreData.receitaBruta)}</p>
                        </div>
                      )}
                      {dreData.impostosSobreVendas !== undefined && dreData.impostosSobreVendas > 0 && (
                        <div>
                          <h3 className="font-medium text-foreground mb-1">Impostos sobre Vendas</h3>
                          <p className="text-xl font-semibold text-red-600">{formatCurrency(dreData.impostosSobreVendas)}</p>
                        </div>
                      )}
                      {dreData.custoProdutosVendidos !== undefined && dreData.custoProdutosVendidos > 0 && (
                        <div>
                          <h3 className="font-medium text-foreground mb-1">Custo dos Produtos Vendidos</h3>
                          <p className="text-xl font-semibold text-red-600">{formatCurrency(dreData.custoProdutosVendidos)}</p>
                        </div>
                      )}
                      {dreData.despesasVendas !== undefined && dreData.despesasVendas > 0 && (
                        <div>
                          <h3 className="font-medium text-foreground mb-1">Despesas de Vendas</h3>
                          <p className="text-xl font-semibold text-red-600">{formatCurrency(dreData.despesasVendas)}</p>
                        </div>
                      )}
                      {dreData.despesasAdministrativas !== undefined && dreData.despesasAdministrativas > 0 && (
                        <div>
                          <h3 className="font-medium text-foreground mb-1">Despesas Administrativas</h3>
                          <p className="text-xl font-semibold text-red-600">{formatCurrency(dreData.despesasAdministrativas)}</p>
                        </div>
                      )}
                      {dreData.despesasFinanceiras !== undefined && dreData.despesasFinanceiras > 0 && (
                        <div>
                          <h3 className="font-medium text-foreground mb-1">Despesas Financeiras</h3>
                          <p className="text-xl font-semibold text-red-600">{formatCurrency(dreData.despesasFinanceiras)}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Dados Financeiros - Balanço */}
              {reportType === "balance_sheet" && balanceData && Object.values(balanceData).some(value => (value || 0) > 0) && (
                <Card>
                  <CardHeader>
                    <CardTitle>Dados do Balanço Patrimonial</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {/* Ativo */}
                      <div>
                        <h3 className="text-lg font-medium text-foreground mb-4">Ativo</h3>
                        <div className="grid gap-4 md:grid-cols-2">
                          {balanceData.caixaEquivalentes !== undefined && balanceData.caixaEquivalentes > 0 && (
                            <div>
                              <h4 className="font-medium text-foreground mb-1">Caixa e Equivalentes</h4>
                              <p className="text-xl font-semibold text-blue-600">{formatCurrency(balanceData.caixaEquivalentes)}</p>
                            </div>
                          )}
                          {balanceData.contasReceber !== undefined && balanceData.contasReceber > 0 && (
                            <div>
                              <h4 className="font-medium text-foreground mb-1">Contas a Receber</h4>
                              <p className="text-xl font-semibold text-blue-600">{formatCurrency(balanceData.contasReceber)}</p>
                            </div>
                          )}
                          {balanceData.estoques !== undefined && balanceData.estoques > 0 && (
                            <div>
                              <h4 className="font-medium text-foreground mb-1">Estoques</h4>
                              <p className="text-xl font-semibold text-blue-600">{formatCurrency(balanceData.estoques)}</p>
                            </div>
                          )}
                          {balanceData.imobilizado !== undefined && balanceData.imobilizado > 0 && (
                            <div>
                              <h4 className="font-medium text-foreground mb-1">Imobilizado</h4>
                              <p className="text-xl font-semibold text-blue-600">{formatCurrency(balanceData.imobilizado)}</p>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Passivo */}
                      <div>
                        <h3 className="text-lg font-medium text-foreground mb-4">Passivo e Patrimônio Líquido</h3>
                        <div className="grid gap-4 md:grid-cols-2">
                          {balanceData.contasPagar !== undefined && balanceData.contasPagar > 0 && (
                            <div>
                              <h4 className="font-medium text-foreground mb-1">Contas a Pagar</h4>
                              <p className="text-xl font-semibold text-red-600">{formatCurrency(balanceData.contasPagar)}</p>
                            </div>
                          )}
                          {balanceData.emprestimosFinanciamentos !== undefined && balanceData.emprestimosFinanciamentos > 0 && (
                            <div>
                              <h4 className="font-medium text-foreground mb-1">Empréstimos e Financiamentos</h4>
                              <p className="text-xl font-semibold text-red-600">{formatCurrency(balanceData.emprestimosFinanciamentos)}</p>
                            </div>
                          )}
                          {balanceData.capitalSocial !== undefined && balanceData.capitalSocial > 0 && (
                            <div>
                              <h4 className="font-medium text-foreground mb-1">Capital Social</h4>
                              <p className="text-xl font-semibold text-green-600">{formatCurrency(balanceData.capitalSocial)}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Dados Financeiros - Fluxo de Caixa */}
              {reportType === "cash_flow" && cashFlowData && Object.values(cashFlowData).some(value => (value || 0) !== 0) && (
                <Card>
                  <CardHeader>
                    <CardTitle>Dados do Fluxo de Caixa</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {/* Operacionais */}
                      <div>
                        <h3 className="text-lg font-medium text-foreground mb-4">Atividades Operacionais</h3>
                        <div className="grid gap-4 md:grid-cols-2">
                          {cashFlowData.recebimentoClientes !== undefined && cashFlowData.recebimentoClientes > 0 && (
                            <div>
                              <h4 className="font-medium text-foreground mb-1">Recebimento de Clientes</h4>
                              <p className="text-xl font-semibold text-green-600">{formatCurrency(cashFlowData.recebimentoClientes)}</p>
                            </div>
                          )}
                          {cashFlowData.pagamentoFornecedores !== undefined && cashFlowData.pagamentoFornecedores > 0 && (
                            <div>
                              <h4 className="font-medium text-foreground mb-1">Pagamento a Fornecedores</h4>
                              <p className="text-xl font-semibold text-red-600">{formatCurrency(cashFlowData.pagamentoFornecedores)}</p>
                            </div>
                          )}
                          {cashFlowData.pagamentoSalarios !== undefined && cashFlowData.pagamentoSalarios > 0 && (
                            <div>
                              <h4 className="font-medium text-foreground mb-1">Pagamento de Salários</h4>
                              <p className="text-xl font-semibold text-red-600">{formatCurrency(cashFlowData.pagamentoSalarios)}</p>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Investimento e Financiamento */}
                      <div>
                        <h3 className="text-lg font-medium text-foreground mb-4">Investimento e Financiamento</h3>
                        <div className="grid gap-4 md:grid-cols-2">
                          {cashFlowData.aquisicaoAtivos !== undefined && cashFlowData.aquisicaoAtivos > 0 && (
                            <div>
                              <h4 className="font-medium text-foreground mb-1">Aquisição de Ativos</h4>
                              <p className="text-xl font-semibold text-red-600">{formatCurrency(cashFlowData.aquisicaoAtivos)}</p>
                            </div>
                          )}
                          {cashFlowData.captacaoEmprestimos !== undefined && cashFlowData.captacaoEmprestimos > 0 && (
                            <div>
                              <h4 className="font-medium text-foreground mb-1">Captação de Empréstimos</h4>
                              <p className="text-xl font-semibold text-green-600">{formatCurrency(cashFlowData.captacaoEmprestimos)}</p>
                            </div>
                          )}
                          {cashFlowData.saldoInicialCaixa !== undefined && (
                            <div>
                              <h4 className="font-medium text-foreground mb-1">Saldo Inicial de Caixa</h4>
                              <p className="text-xl font-semibold text-blue-600">{formatCurrency(cashFlowData.saldoInicialCaixa)}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </FadeIn>
        );

      default:
        return null;
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <FadeIn>
            <div className="max-w-4xl mx-auto">
              {/* Header */}
              <div className="text-center mb-8">
                <h1 className="text-3xl font-semibold text-foreground mb-3">
                  Entrada Manual de Dados
                </h1>
                <p className="text-muted-foreground">
                  Crie relatórios financeiros inserindo dados manualmente
                </p>
              </div>

              {/* Progress */}
              <Card className="mb-8">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium text-foreground">
                      Progresso
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {currentStep} de {STEPS.length}
                    </span>
                  </div>
                  <Progress value={progress} className="mb-4" data-testid="progress-wizard" />
                  
                  <div className="flex justify-between">
                    {STEPS.map((step) => (
                      <div
                        key={step.id}
                        className={`text-center ${
                          step.id <= currentStep ? "text-primary" : "text-muted-foreground"
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full border-2 mx-auto mb-2 flex items-center justify-center text-sm font-medium ${
                            step.id <= currentStep
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-muted-foreground"
                          }`}
                        >
                          {step.id}
                        </div>
                        <div className="text-xs hidden md:block">{step.title}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Content */}
              <FormProvider {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                  <Card className="mb-8">
                    <CardContent className="p-8">
                      {renderStepContent()}
                    </CardContent>
                  </Card>

                  {/* Navigation */}
                  <div className="flex justify-between">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handlePrevious}
                      disabled={currentStep === 1}
                      data-testid="button-previous"
                    >
                      <ChevronLeft className="w-4 h-4 mr-2" />
                      Anterior
                    </Button>

                    {currentStep < STEPS.length ? (
                      <Button
                        type="button"
                        onClick={handleNext}
                        disabled={currentStep === 2 && !selectedReportType}
                        data-testid="button-next"
                      >
                        Próximo
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    ) : (
                      <Button
                        type="submit"
                        data-testid="button-submit"
                      >
                        Finalizar
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    )}
                  </div>
                </form>
              </FormProvider>
            </div>
          </FadeIn>
        </div>
      </div>
    </PageTransition>
  );
}