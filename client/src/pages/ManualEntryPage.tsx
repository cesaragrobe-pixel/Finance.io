import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useRoute, useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, ChevronLeft, Building2, Calendar, LayoutTemplate, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { PageTransition, FadeIn } from "@/components/PageTransition";
import { DynamicField } from "@/components/DynamicField";
import { HierarchicalField } from "@/components/HierarchicalField";
import { AddFieldDialog, type AddFieldData } from "@/components/AddFieldDialog";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { Branch, ManualEntryPeriod, ManualForm, ManualField } from "@shared/schema";

// Currency formatting utilities (preserve existing approach)
const parseCurrency = (value: string): string | undefined => {
  if (!value || value.trim() === "") return undefined;
  
  let cleaned = value.replace(/[R$\s]/g, "");
  
  if (cleaned.includes(",")) {
    const parts = cleaned.split(",");
    if (parts.length === 2) {
      const integerPart = parts[0].replace(/\./g, "");
      const decimalPart = parts[1];
      cleaned = `${integerPart}.${decimalPart}`;
    }
  } else {
    cleaned = cleaned.replace(/\./g, "");
  }
  
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return undefined;
  
  return cleaned;
};

const formatCurrencyFromString = (numericStr: string): string => {
  if (!numericStr || numericStr === "0") return "";
  
  const parts = numericStr.split(".");
  const integerPart = parts[0];
  const decimalPart = parts[1] || "00";
  
  const formattedInteger = addThousandsSeparator(integerPart);
  const formattedDecimal = (decimalPart + "00").substring(0, 2);
  
  return `R$ ${formattedInteger},${formattedDecimal}`;
};

const addThousandsSeparator = (numStr: string): string => {
  if (!numStr || numStr === "0") return "0";
  
  const cleaned = numStr.replace(/^0+/, "") || "0";
  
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

// Tab configuration with keys matching backend enum
const TAB_CONFIGS = [
  { key: "CAIXA_BANCOS", label: "Caixa e Bancos" },
  { key: "CONTAS_RECEBER", label: "Contas a Receber" },
  { key: "CONTAS_PAGAR", label: "Contas a Pagar" },
  { key: "RECEBIMENTOS", label: "Recebimentos" },
  { key: "PAGAMENTOS", label: "Pagamentos" },
  { key: "ESTOQUES", label: "Estoques" },
  { key: "IMOBILIZADO", label: "Imobilizado" },
  { key: "DESPESAS", label: "Despesas" },
  { key: "RECEITAS", label: "Receitas" },
  { key: "CUSTOS_VARIAVEIS", label: "Custos Variáveis" }
];

const MONTHS = [
  { value: 1, label: "Janeiro" },
  { value: 2, label: "Fevereiro" },
  { value: 3, label: "Março" },
  { value: 4, label: "Abril" },
  { value: 5, label: "Maio" },
  { value: 6, label: "Junho" },
  { value: 7, label: "Julho" },
  { value: 8, label: "Agosto" },
  { value: 9, label: "Setembro" },
  { value: 10, label: "Outubro" },
  { value: 11, label: "Novembro" },
  { value: 12, label: "Dezembro" }
];

const CURRENCIES = [
  { value: "BRL", label: "Real (R$)" },
  { value: "USD", label: "Dólar (US$)" },
  { value: "EUR", label: "Euro (€)" }
];

// Helper functions for year/month extraction
const getAvailableYears = (periods: ManualEntryPeriod[] | undefined): number[] => {
  if (!periods || periods.length === 0) return [];
  const years = new Set(periods.map(p => p.year));
  return Array.from(years).sort((a, b) => b - a); // Most recent first
};

const getAvailableMonths = (periods: ManualEntryPeriod[] | undefined, year: number | null): number[] => {
  if (!periods || periods.length === 0 || !year) return [];
  const months = periods
    .filter(p => p.year === year)
    .map(p => p.month);
  return Array.from(new Set(months)).sort((a, b) => a - b);
};

export default function ManualEntryPage() {
  // Read URL parameters - try both routes
  const [matchFull, paramsFull] = useRoute("/entrada-manual/:branchId/:periodId");
  const [matchPartial, paramsPartial] = useRoute("/entrada-manual/:branchId");
  const params = matchFull ? paramsFull : (matchPartial ? paramsPartial : null);
  const [, setLocation] = useLocation();
  
  // Prevent rendering until we know if we're loading from URL
  const [initializing, setInitializing] = useState(true);
  const [step, setStep] = useState<"select" | "edit">("select");
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<ManualEntryPeriod | null>(null);
  const [currentForm, setCurrentForm] = useState<ManualForm | null>(null);
  const [activeTab, setActiveTab] = useState(TAB_CONFIGS[0].key);
  const [isLoadingFromUrl, setIsLoadingFromUrl] = useState(false);
  
  // Year and Month selection for period picker
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  
  // New branch/period creation
  const [newBranchName, setNewBranchName] = useState("");
  const [newPeriodMonth, setNewPeriodMonth] = useState<number>(new Date().getMonth() + 1);
  const [newPeriodYear, setNewPeriodYear] = useState<number>(new Date().getFullYear());
  const [newPeriodCurrency, setNewPeriodCurrency] = useState<string>("BRL");
  
  // Apply Template Dialog
  const [isApplyTemplateOpen, setIsApplyTemplateOpen] = useState(false);
  
  // Save as Template Dialog
  const [isSaveTemplateOpen, setIsSaveTemplateOpen] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [templateSector, setTemplateSector] = useState<string>("SERVICES");
  
  const { toast } = useToast();
  
  // Mutation: Save as Template
  const saveTemplateMutation = useMutation({
    mutationFn: async (data: { name: string; sector: string; description: string; fields: any[] }) => {
      const response = await apiRequest("POST", "/api/templates", data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
      toast({
        title: "Template criado!",
        description: `O template "${templateName}" foi salvo com sucesso.`
      });
      setIsSaveTemplateOpen(false);
      setTemplateName("");
      setTemplateSector("SERVICES");
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível criar o template. Tente novamente.",
        variant: "destructive"
      });
    }
  });
  
  // Query: fetch branches (always enabled for URL-based loading)
  const { data: branches, isLoading: branchesLoading } = useQuery<Branch[]>({
    queryKey: ["/api/branches"]
  });
  
  // Query: fetch periods for selected branch
  const { data: periods, isLoading: periodsLoading } = useQuery<ManualEntryPeriod[]>({
    queryKey: ["/api/manual-periods", selectedBranch?.id],
    enabled: !!selectedBranch
  });
  
  // Query: fetch all fields for current form (for template saving)
  const { data: allFormFields } = useQuery<ManualField[]>({
    queryKey: ["/api/manual-fields/form", currentForm?.id],
    enabled: !!currentForm?.id
  });
  
  // Mutation: create branch
  const createBranchMutation = useMutation({
    mutationFn: async (data: { name: string }) => {
      const response = await apiRequest("POST", "/api/branches", data);
      return await response.json();
    },
    onSuccess: (newBranch: Branch) => {
      queryClient.invalidateQueries({ queryKey: ["/api/branches"] });
      setSelectedBranch(newBranch);
      setNewBranchName("");
      toast({ 
        title: "Filial criada!", 
        description: `Filial "${newBranch.name}" criada com sucesso.` 
      });
    },
    onError: (error: any) => {
      toast({ 
        title: "Erro ao criar filial", 
        description: error.message || "Tente novamente.",
        variant: "destructive"
      });
    }
  });
  
  // Mutation: create period
  const createPeriodMutation = useMutation({
    mutationFn: async (data: { branchId: string; month: number; year: number; currency: string }) => {
      const response = await apiRequest("POST", "/api/manual-periods", data);
      return await response.json();
    },
    onSuccess: (newPeriod: ManualEntryPeriod) => {
      queryClient.invalidateQueries({ queryKey: ["/api/manual-periods", selectedBranch?.id] });
      setSelectedPeriod(newPeriod);
      toast({ 
        title: "Período criado!", 
        description: `Período ${MONTHS[newPeriod.month - 1].label}/${newPeriod.year} criado.` 
      });
    },
    onError: (error: any) => {
      toast({ 
        title: "Erro ao criar período", 
        description: error.message || "Tente novamente.",
        variant: "destructive"
      });
    }
  });
  
  // Mutation: create or get form
  const createFormMutation = useMutation({
    mutationFn: async (periodId: string) => {
      const response = await apiRequest("POST", "/api/manual-forms", { periodId, status: "DRAFT" });
      return await response.json();
    },
    onSuccess: (newForm: ManualForm) => {
      setCurrentForm(newForm);
      setStep("edit");
      // Update URL only after form is created
      if (selectedBranch && selectedPeriod) {
        setLocation(`/entrada-manual/${selectedBranch.id}/${selectedPeriod.id}`);
      }
      toast({ 
        title: "Formulário iniciado!", 
        description: "Agora você pode adicionar campos nas abas." 
      });
    },
    onError: (error: any) => {
      toast({ 
        title: "Erro ao criar formulário", 
        description: error.message || "Tente novamente.",
        variant: "destructive"
      });
    }
  });
  
  // Initialize: check if we need to wait for URL loading
  useEffect(() => {
    if (!params || !params.branchId) {
      // No URL params, go straight to selection screen
      setInitializing(false);
    }
  }, [params]);
  
  // Load data from URL parameters on mount (using React Query data)
  useEffect(() => {
    if (params && params.branchId && branches && !selectedBranch && !isLoadingFromUrl) {
      const hasPeriodId = 'periodId' in params && params.periodId;
      if (hasPeriodId) {
        setIsLoadingFromUrl(true);
      }
      
      const branch = branches.find(b => b.id === params.branchId);
      if (branch) {
        setSelectedBranch(branch);
        // periods query will be enabled automatically when selectedBranch is set
      } else {
        toast({
          title: "Filial não encontrada",
          description: "A filial especificada na URL não existe",
          variant: "destructive"
        });
        setInitializing(false);
        if (hasPeriodId) {
          setIsLoadingFromUrl(false);
        }
      }
    }
  }, [params, branches, selectedBranch, isLoadingFromUrl, toast]);
  
  // Continue loading from URL: set period once periods are loaded
  useEffect(() => {
    if (params && 'periodId' in params && params.periodId && periods && selectedBranch && !selectedPeriod && isLoadingFromUrl) {
      const period = periods.find(p => p.id === params.periodId);
      if (period) {
        setSelectedPeriod(period);
        // form will be auto-fetched by the next useEffect
      } else {
        toast({
          title: "Período não encontrado",
          description: "O período especificado na URL não existe",
          variant: "destructive"
        });
        setIsLoadingFromUrl(false);
      }
    }
  }, [params, periods, selectedBranch, selectedPeriod, isLoadingFromUrl, toast]);
  
  // Final step: load form and go to edit mode
  useEffect(() => {
    if (selectedPeriod && isLoadingFromUrl && !currentForm) {
      apiRequest("GET", `/api/manual-forms/period/${selectedPeriod.id}`)
        .then(async (response) => {
          if (response.ok) {
            const form: ManualForm = await response.json();
            setCurrentForm(form);
            setStep("edit");
          } else {
            toast({
              title: "Formulário não encontrado",
              description: "Ainda não existe formulário para este período",
              variant: "destructive"
            });
          }
        })
        .catch((error) => {
          console.error("Error loading form from URL:", error);
          toast({
            title: "Erro ao carregar formulário",
            description: "Não foi possível carregar o formulário",
            variant: "destructive"
          });
        })
        .finally(() => {
          setIsLoadingFromUrl(false);
          setInitializing(false);
        });
    }
  }, [selectedPeriod, isLoadingFromUrl, currentForm, toast]);
  
  // Auto-fetch form when period is selected
  useEffect(() => {
    if (selectedPeriod && step === "select" && !params) {
      apiRequest("GET", `/api/manual-forms/period/${selectedPeriod.id}`)
        .then(async (response) => {
          if (response.ok) {
            const form: ManualForm = await response.json();
            setCurrentForm(form);
          } else {
            // Form doesn't exist yet, clear any previous form
            setCurrentForm(null);
          }
        })
        .catch(() => {
          // Error fetching, clear form
          setCurrentForm(null);
        });
    }
  }, [selectedPeriod, step, params]);
  
  // Safety check: if in edit mode but missing data, go back to select
  useEffect(() => {
    if (step === "edit" && (!selectedBranch || !selectedPeriod || !currentForm) && !isLoadingFromUrl) {
      setStep("select");
    }
  }, [step, selectedBranch, selectedPeriod, currentForm, isLoadingFromUrl]);
  
  // Sync selectedPeriod -> selectedYear/selectedMonth (when period is selected or loaded from URL)
  useEffect(() => {
    if (selectedPeriod) {
      setSelectedYear(selectedPeriod.year);
      setSelectedMonth(selectedPeriod.month);
    }
  }, [selectedPeriod]);
  
  // Sync selectedYear/selectedMonth -> selectedPeriod (when user picks year/month from dropdowns)
  useEffect(() => {
    if (selectedYear !== null && selectedMonth !== null && periods && periods.length > 0) {
      const matchingPeriod = periods.find(p => p.year === selectedYear && p.month === selectedMonth);
      if (matchingPeriod && matchingPeriod.id !== selectedPeriod?.id) {
        setSelectedPeriod(matchingPeriod);
      }
    } else if (selectedYear !== null && selectedMonth === null) {
      // Year selected but no month yet - clear period if it doesn't match the year
      if (selectedPeriod && selectedPeriod.year !== selectedYear) {
        setSelectedPeriod(null);
      }
    }
  }, [selectedYear, selectedMonth, periods, selectedPeriod]);
  
  const handleCreateBranch = () => {
    if (!newBranchName.trim()) {
      toast({ 
        title: "Nome da filial obrigatório", 
        variant: "destructive" 
      });
      return;
    }
    createBranchMutation.mutate({ name: newBranchName.trim() });
  };
  
  const handleCreatePeriod = () => {
    if (!selectedBranch) {
      toast({ 
        title: "Selecione uma filial primeiro", 
        variant: "destructive" 
      });
      return;
    }
    createPeriodMutation.mutate({
      branchId: selectedBranch.id,
      month: newPeriodMonth,
      year: newPeriodYear,
      currency: newPeriodCurrency
    });
  };
  
  const handleContinue = () => {
    if (!selectedBranch || !selectedPeriod) {
      toast({ 
        title: "Selecione filial e período", 
        variant: "destructive" 
      });
      return;
    }
    
    if (currentForm) {
      // Form already exists - update URL and go to edit mode
      setLocation(`/entrada-manual/${selectedBranch.id}/${selectedPeriod.id}`);
      setStep("edit");
    } else {
      // Form doesn't exist - create it (URL will be updated in onSuccess)
      createFormMutation.mutate(selectedPeriod.id);
    }
  };
  
  const handleBack = () => {
    // Return to selection screen and clear URL parameters
    setLocation("/entrada-manual");
    setStep("select");
    setActiveTab(TAB_CONFIGS[0].key);
  };
  
  // Show loading screen during initialization
  if (initializing) {
    return (
      <PageTransition>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Carregando...</p>
          </div>
        </div>
      </PageTransition>
    );
  }
  
  // STEP 1: Branch and Period Selection
  if (step === "select") {
    return (
      <PageTransition>
        <div className="p-6 max-w-4xl mx-auto">
          <FadeIn>
            <div className="mb-8">
              <h1 className="text-3xl font-semibold text-foreground mb-2">
                Entrada Manual de Dados
              </h1>
              <p className="text-muted-foreground">
                Selecione ou crie uma filial e período para iniciar
              </p>
            </div>
            
            <div className="grid gap-6">
              {/* Branch Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="w-5 h-5" />
                    Filial
                  </CardTitle>
                  <CardDescription>
                    Selecione uma filial existente ou crie uma nova
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {branchesLoading ? (
                    <p className="text-sm text-muted-foreground">Carregando filiais...</p>
                  ) : (
                    <>
                      {branches && branches.length > 0 && (
                        <div>
                          <Label>Filiais Existentes</Label>
                          <div className="grid gap-2 mt-2">
                            {branches.map((branch) => (
                              <button
                                key={branch.id}
                                onClick={() => setSelectedBranch(branch)}
                                data-testid={`button-select-branch-${branch.id}`}
                                className={`
                                  p-4 border rounded-md text-left transition-colors hover-elevate
                                  ${selectedBranch?.id === branch.id 
                                    ? 'border-primary bg-primary/5' 
                                    : 'border-border'
                                  }
                                `}
                              >
                                <p className="font-medium text-foreground">{branch.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  Criada em {new Date(branch.createdAt).toLocaleDateString('pt-BR')}
                                </p>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div>
                        <Label>Criar Nova Filial</Label>
                        <div className="flex gap-2 mt-2">
                          <Input
                            value={newBranchName}
                            onChange={(e) => setNewBranchName(e.target.value)}
                            placeholder="Nome da filial (ex: Matriz, Filial Centro)"
                            data-testid="input-new-branch-name"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleCreateBranch();
                            }}
                          />
                          <Button
                            onClick={handleCreateBranch}
                            disabled={!newBranchName.trim() || createBranchMutation.isPending}
                            data-testid="button-create-branch"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Criar
                          </Button>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
              
              {/* Period Selection */}
              {selectedBranch && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="w-5 h-5" />
                      Período
                    </CardTitle>
                    <CardDescription>
                      Selecione um período existente ou crie um novo
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {periodsLoading ? (
                      <p className="text-sm text-muted-foreground">Carregando períodos...</p>
                    ) : (
                      <>
                        {periods && periods.length > 0 && (
                          <div>
                            <Label>Selecionar Período Existente</Label>
                            <div className="flex flex-wrap items-end gap-3 mt-2">
                              <div className="flex-1">
                                <Label className="text-xs text-muted-foreground">Ano</Label>
                                <Select 
                                  value={selectedYear?.toString() || ""} 
                                  onValueChange={(v) => {
                                    setSelectedYear(parseInt(v));
                                    setSelectedMonth(null); // Reset month when year changes
                                  }}
                                >
                                  <SelectTrigger data-testid="select-existing-year">
                                    <SelectValue placeholder="Selecione o ano" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {getAvailableYears(periods).map((year) => (
                                      <SelectItem key={year} value={year.toString()}>
                                        {year}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              
                              <div className="flex-1">
                                <Label className="text-xs text-muted-foreground">Mês</Label>
                                <Select 
                                  value={selectedMonth?.toString() || ""} 
                                  onValueChange={(v) => setSelectedMonth(parseInt(v))}
                                  disabled={!selectedYear}
                                >
                                  <SelectTrigger data-testid="select-existing-month">
                                    <SelectValue placeholder="Selecione o mês" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {getAvailableMonths(periods, selectedYear).map((month) => (
                                      <SelectItem key={month} value={month.toString()}>
                                        {MONTHS[month - 1].label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              
                              {selectedPeriod && (
                                <Button
                                  onClick={handleContinue}
                                  disabled={createFormMutation.isPending}
                                  data-testid="button-continue-to-form"
                                >
                                  Continuar para Formulário
                                </Button>
                              )}
                            </div>
                            
                            {selectedPeriod && (
                              <div className="mt-3 p-3 bg-primary/5 border border-primary/20 rounded-md">
                                <p className="text-sm font-medium text-foreground">
                                  Período selecionado: {MONTHS[selectedPeriod.month - 1].label}/{selectedPeriod.year}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Moeda: {selectedPeriod.currency}
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                        
                        <div>
                          <Label>Criar Novo Período</Label>
                          <div className="flex items-end gap-2 mt-2">
                            <Select 
                              value={newPeriodMonth.toString()} 
                              onValueChange={(v) => setNewPeriodMonth(parseInt(v))}
                            >
                              <SelectTrigger data-testid="select-new-period-month">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {MONTHS.map((month) => (
                                  <SelectItem key={month.value} value={month.value.toString()}>
                                    {month.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            
                            <Input
                              type="number"
                              value={newPeriodYear}
                              onChange={(e) => setNewPeriodYear(parseInt(e.target.value) || new Date().getFullYear())}
                              placeholder="Ano"
                              data-testid="input-new-period-year"
                            />
                            
                            <Select 
                              value={newPeriodCurrency} 
                              onValueChange={setNewPeriodCurrency}
                            >
                              <SelectTrigger data-testid="select-new-period-currency">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {CURRENCIES.map((currency) => (
                                  <SelectItem key={currency.value} value={currency.value}>
                                    {currency.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            
                            <Button
                              onClick={handleCreatePeriod}
                              disabled={!selectedBranch || createPeriodMutation.isPending}
                              data-testid="button-create-period"
                            >
                              <Plus className="w-4 h-4 mr-2" />
                              Criar
                            </Button>
                          </div>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </FadeIn>
        </div>
      </PageTransition>
    );
  }
  
  // STEP 2: 10 Dynamic Tabs
  // If we don't have the required data yet, show loading or nothing
  if (!selectedBranch || !selectedPeriod || !currentForm) {
    return null;
  }
  
  // Check if this is the first period for the branch
  // "Aplicar Template" should only appear for the first period
  const isFirstPeriod = !periods || periods.length <= 1;
  
  return (
    <PageTransition>
      <div className="p-6">
        <FadeIn>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleBack}
                  data-testid="button-back-to-selection"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Voltar
                </Button>
              </div>
              <h1 className="text-3xl font-semibold text-foreground">
                {selectedBranch.name} - {MONTHS[(selectedPeriod.month || 1) - 1].label}/{selectedPeriod.year}
              </h1>
              <p className="text-muted-foreground">
                Preencha os campos financeiros nas abas abaixo
              </p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline"
                onClick={() => setIsSaveTemplateOpen(true)}
                data-testid="button-save-template"
              >
                <Save className="w-4 h-4 mr-2" />
                Salvar como Template
              </Button>
              {isFirstPeriod && (
                <Button 
                  variant="outline"
                  onClick={() => setIsApplyTemplateOpen(true)}
                  data-testid="button-apply-template"
                >
                  <LayoutTemplate className="w-4 h-4 mr-2" />
                  Aplicar Template
                </Button>
              )}
            </div>
          </div>
          
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid grid-cols-4 lg:grid-cols-8 gap-2 h-auto p-1" data-testid="tabs-manual-entry">
              {TAB_CONFIGS.map((tab) => (
                <TabsTrigger 
                  key={tab.key} 
                  value={tab.key}
                  className="text-xs lg:text-sm"
                  data-testid={`tab-trigger-${tab.key.toLowerCase()}`}
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
            
            {TAB_CONFIGS.map((tab) => (
              <TabsContent key={tab.key} value={tab.key} className="mt-6">
                <TabContent
                  formId={currentForm.id}
                  tabName={tab.key}
                  tabLabel={tab.label}
                  periodId={selectedPeriod?.id || ""}
                />
              </TabsContent>
            ))}
          </Tabs>
        </FadeIn>

        {/* Apply Template Dialog (Mockado) */}
        <Dialog open={isApplyTemplateOpen} onOpenChange={setIsApplyTemplateOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Aplicar Template de Campos</DialogTitle>
              <DialogDescription>
                Selecione um template pré-configurado para adicionar campos automaticamente
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-3 my-4">
              {[
                { id: "1", name: "Prestação de Serviços - Padrão", sector: "SERVICES", fields: 12 },
                { id: "2", name: "Indústria/Manufatura - Completo", sector: "INDUSTRY", fields: 15 },
                { id: "3", name: "Comércio/Varejo - Básico", sector: "COMMERCE", fields: 10 },
                { id: "4", name: "ONGs - Gestão Social", sector: "NGO", fields: 8 },
                { id: "5", name: "Template HiAto", sector: "SERVICES", fields: 50 },
              ].map((template) => (
                <Card 
                  key={template.id} 
                  className="p-4 cursor-pointer hover-elevate active-elevate-2" 
                  onClick={() => {
                    toast({
                      title: "Template aplicado! (Mockado)",
                      description: `O template "${template.name}" seria aplicado aqui. Esta é uma demonstração.`
                    });
                    setIsApplyTemplateOpen(false);
                  }}
                  data-testid={`template-option-${template.id}`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold">{template.name}</h4>
                      <p className="text-sm text-muted-foreground">{template.fields} campos</p>
                    </div>
                    <Badge variant="outline">
                      {template.sector === "SERVICES" ? "Serviços" :
                       template.sector === "INDUSTRY" ? "Indústria" :
                       template.sector === "COMMERCE" ? "Comércio" : "ONGs"}
                    </Badge>
                  </div>
                </Card>
              ))}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsApplyTemplateOpen(false)} data-testid="button-cancel-template">
                Cancelar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Save as Template Dialog */}
        <Dialog open={isSaveTemplateOpen} onOpenChange={setIsSaveTemplateOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Salvar como Template</DialogTitle>
              <DialogDescription>
                Transforme a configuração de campos atual em um template reutilizável
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="template-name">Nome do Template</Label>
                <Input
                  id="template-name"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="Ex: Template Minha Empresa"
                  data-testid="input-template-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="template-sector">Setor</Label>
                <Select value={templateSector} onValueChange={setTemplateSector}>
                  <SelectTrigger id="template-sector" data-testid="select-template-sector">
                    <SelectValue placeholder="Selecione o setor" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SERVICES">Serviços</SelectItem>
                    <SelectItem value="INDUSTRY">Indústria</SelectItem>
                    <SelectItem value="COMMERCE">Comércio</SelectItem>
                    <SelectItem value="NGOS">ONGs</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="p-3 bg-muted rounded-md text-sm">
                <p className="text-muted-foreground">
                  Este template capturará todos os campos customizados criados em todas as abas da configuração atual de <strong>{selectedBranch?.name}</strong>.
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsSaveTemplateOpen(false);
                  setTemplateName("");
                  setTemplateSector("SERVICES");
                }} 
                data-testid="button-cancel-save-template"
              >
                Cancelar
              </Button>
              <Button 
                onClick={() => {
                  if (!currentForm || !allFormFields || allFormFields.length === 0) {
                    toast({
                      title: "Erro",
                      description: "Não há campos para salvar neste formulário.",
                      variant: "destructive"
                    });
                    return;
                  }
                  
                  saveTemplateMutation.mutate({
                    name: templateName,
                    sector: templateSector,
                    description: `Template baseado em ${selectedBranch?.name}`,
                    fields: allFormFields.map((field: ManualField, index: number) => ({
                      id: field.id,
                      label: field.label,
                      fieldType: field.fieldType,
                      tab: field.tabName,
                      parentFieldId: field.parentFieldId,
                      displayOrder: index
                    }))
                  });
                }}
                disabled={!templateName.trim() || saveTemplateMutation.isPending}
                data-testid="button-confirm-save-template"
              >
                <Save className="h-4 w-4 mr-2" />
                {saveTemplateMutation.isPending ? "Salvando..." : "Salvar Template"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </PageTransition>
  );
}

// Tab Content Component
function TabContent({ 
  formId, 
  tabName, 
  tabLabel,
  periodId
}: { 
  formId: string; 
  tabName: string; 
  tabLabel: string;
  periodId: string;
}) {
  const { toast } = useToast();
  const [isAddFieldOpen, setIsAddFieldOpen] = useState(false);
  
  // Query: fetch fields for this tab
  const { data: fields, isLoading } = useQuery<ManualField[]>({
    queryKey: ["/api/manual-fields/form", formId, "tab", tabName],
    enabled: !!formId
  });
  
  // Mutation: create field
  const createFieldMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/manual-fields", data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/manual-fields/form", formId, "tab", tabName] 
      });
      toast({ 
        title: "Campo criado!", 
        description: "O novo campo foi adicionado com sucesso." 
      });
      setIsAddFieldOpen(false);
    },
    onError: (error: any) => {
      toast({ 
        title: "Erro ao criar campo", 
        description: error.message || "Tente novamente.",
        variant: "destructive"
      });
    }
  });
  
  const handleAddField = (fieldData: any) => {
    const displayOrder = (fields?.length || 0) + 1;
    createFieldMutation.mutate({
      formId,
      tabName,
      fieldKey: `field_${Date.now()}`,
      displayOrder,
      isUserCreated: true,
      isActive: true,
      ...fieldData
    });
  };
  
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{tabLabel}</CardTitle>
            <CardDescription>
              Adicione e preencha os campos financeiros desta seção
            </CardDescription>
          </div>
          <Button
            onClick={() => setIsAddFieldOpen(true)}
            data-testid={`button-add-field-${tabName.toLowerCase()}`}
          >
            <Plus className="w-4 h-4 mr-2" />
            Adicionar Campo
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Carregando campos...</p>
        ) : fields && fields.length > 0 ? (
          <div className="space-y-4" data-testid={`fields-container-${tabName.toLowerCase()}`}>
            {fields
              .filter(f => !f.parentFieldId)
              .sort((a, b) => a.displayOrder - b.displayOrder)
              .map((field) => (
                <FieldRenderer
                  key={field.id}
                  field={field}
                  allFields={fields}
                  formId={formId}
                  tabName={tabName}
                  periodId={periodId}
                />
              ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              Nenhum campo adicionado ainda
            </p>
            <Button
              onClick={() => setIsAddFieldOpen(true)}
              variant="outline"
              data-testid={`button-add-first-field-${tabName.toLowerCase()}`}
            >
              <Plus className="w-4 h-4 mr-2" />
              Adicionar Primeiro Campo
            </Button>
          </div>
        )}
      </CardContent>
      
      {/* Add Field Dialog */}
      <AddFieldDialog
        isOpen={isAddFieldOpen}
        onClose={() => setIsAddFieldOpen(false)}
        onAdd={handleAddField}
        isPending={createFieldMutation.isPending}
        existingFields={fields || []}
      />
    </Card>
  );
}

// Field Renderer - Uses DynamicField or HierarchicalField based on field type
function FieldRenderer({ 
  field, 
  allFields,
  formId,
  tabName,
  periodId
}: { 
  field: ManualField; 
  allFields: ManualField[];
  formId: string;
  tabName: string;
  periodId: string;
}) {
  const { toast } = useToast();
  const subfields = allFields.filter(f => f.parentFieldId === field.id);
  const hasSubfields = subfields.length > 0 || field.fieldType === "CALCULATED" || field.fieldType === "COMPOSITE";
  
  // Mutation: delete field
  const deleteFieldMutation = useMutation({
    mutationFn: async (fieldId: string) => {
      const response = await apiRequest("DELETE", `/api/manual-fields/${fieldId}`);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/manual-fields/form", formId, "tab", tabName]
      });
      toast({
        title: "Campo removido!",
        description: "O campo foi removido com sucesso."
      });
    }
  });
  
  const handleDelete = () => {
    if (confirm(`Tem certeza que deseja remover o campo "${field.label}"?`)) {
      deleteFieldMutation.mutate(field.id);
    }
  };
  
  // If field has subfields or is calculated, use HierarchicalField
  if (hasSubfields) {
    return (
      <HierarchicalField
        field={field}
        allFields={allFields}
        formId={formId}
        tabName={tabName}
        periodId={periodId}
        onDelete={field.isUserCreated ? handleDelete : undefined}
      />
    );
  }
  
  // Otherwise use DynamicField
  return (
    <DynamicField
      field={field}
      onDelete={field.isUserCreated ? handleDelete : undefined}
      formId={formId}
      tabName={tabName}
      periodId={periodId}
    />
  );
}

