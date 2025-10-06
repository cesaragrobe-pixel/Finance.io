import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, ChevronLeft, Save, Building2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { PageTransition, FadeIn } from "@/components/PageTransition";
import { AddFieldDialog } from "@/components/AddFieldDialog";
import { DynamicField } from "@/components/DynamicField";
import { HierarchicalField } from "@/components/HierarchicalField";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Template, TemplateField } from "@shared/schema";

const TAB_CONFIGS = [
  { key: "CAIXA_BANCOS", label: "Caixa e Bancos" },
  { key: "CONTAS_RECEBER", label: "Contas a Receber" },
  { key: "CONTAS_PAGAR", label: "Contas a Pagar" },
  { key: "ESTOQUES", label: "Estoques" },
  { key: "IMOBILIZADO", label: "Imobilizado" },
  { key: "DESPESAS", label: "Despesas" },
  { key: "VENDAS", label: "Vendas" },
  { key: "CUSTOS_VARIAVEIS", label: "Custos Variáveis" }
];

const SECTOR_OPTIONS = [
  { value: "SERVICES", label: "Serviços", icon: "🏢" },
  { value: "INDUSTRY", label: "Indústria", icon: "🏭" },
  { value: "COMMERCE", label: "Comércio", icon: "🛒" },
  { value: "NGO", label: "ONGs", icon: "❤️" }
];

export default function EditTemplatePage() {
  const [, params] = useRoute("/templates/:id/edit");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const templateId = params?.id || "";
  
  // Template state
  const [templateName, setTemplateName] = useState("");
  const [templateSector, setTemplateSector] = useState<"SERVICES" | "INDUSTRY" | "COMMERCE" | "NGO">("SERVICES");
  const [templateDescription, setTemplateDescription] = useState("");
  const [activeTab, setActiveTab] = useState(TAB_CONFIGS[0].key);

  // Buscar template do backend
  const { data: template, isLoading: isLoadingTemplate } = useQuery<Template>({
    queryKey: ["/api/templates", templateId],
    enabled: !!templateId
  });

  // Buscar campos do template
  const { data: fields = [], isLoading: isLoadingFields } = useQuery<TemplateField[]>({
    queryKey: ["/api/templates", templateId, "fields"],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/templates/${templateId}/fields`);
      return response.json();
    },
    enabled: !!templateId
  });

  // Atualizar states quando dados chegarem
  useEffect(() => {
    if (template) {
      setTemplateName(template.name);
      setTemplateSector(template.sector as any);
      setTemplateDescription(template.description || "");
    }
  }, [template]);

  // Mutation para atualizar template
  const updateTemplateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("PUT", `/api/templates/${templateId}`, {
        name: templateName,
        sector: templateSector,
        description: templateDescription || null
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
      queryClient.invalidateQueries({ queryKey: ["/api/templates", templateId] });
      toast({
        title: "Template atualizado!",
        description: `O template "${templateName}" foi salvo com sucesso.`
      });
      navigate("/templates");
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível salvar o template.",
        variant: "destructive"
      });
    }
  });

  const handleBack = () => {
    navigate("/templates");
  };

  const handleSave = () => {
    updateTemplateMutation.mutate();
  };

  if (isLoadingTemplate || isLoadingFields) {
    return (
      <PageTransition>
        <div className="p-6 flex items-center justify-center">
          <p className="text-muted-foreground">Carregando template...</p>
        </div>
      </PageTransition>
    );
  }

  // Contar apenas campos pai para exibição
  const parentFieldsCount = fields.filter(f => !f.parentFieldId).length;
  const tabsWithFieldsCount = Array.from(new Set(fields.map(f => f.tab))).length;

  return (
    <PageTransition>
      <div className="p-6">
        <FadeIn>
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBack}
                data-testid="button-back-to-templates"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Voltar
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <h1 className="text-3xl font-semibold text-foreground mb-2">
                  Editar Template
                </h1>
                <p className="text-muted-foreground">
                  Configure o nome, setor e estrutura de campos do template
                </p>
              </div>

              {/* Template Info Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Informações do Template</CardTitle>
                  <CardDescription>
                    Defina o nome e setor deste template
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                      <Select value={templateSector} onValueChange={(val: any) => setTemplateSector(val)}>
                        <SelectTrigger id="template-sector" data-testid="select-template-sector">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {SECTOR_OPTIONS.map((sector) => (
                            <SelectItem key={sector.value} value={sector.value} data-testid={`sector-option-${sector.value.toLowerCase()}`}>
                              <span className="flex items-center gap-2">
                                <span>{sector.icon}</span>
                                <span>{sector.label}</span>
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <Building2 className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      {parentFieldsCount} campos configurados em {tabsWithFieldsCount} abas
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Tabs com campos */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid grid-cols-4 lg:grid-cols-8 gap-2 h-auto p-1" data-testid="tabs-edit-template">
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
                <TemplateTabContent
                  templateId={templateId}
                  tabName={tab.key}
                  tabLabel={tab.label}
                  fields={fields}
                />
              </TabsContent>
            ))}
          </Tabs>

          {/* Botão Salvar */}
          <div className="mt-6 flex justify-end">
            <Button 
              onClick={handleSave}
              disabled={!templateName.trim() || updateTemplateMutation.isPending}
              data-testid="button-save-template"
            >
              <Save className="w-4 h-4 mr-2" />
              {updateTemplateMutation.isPending ? "Salvando..." : "Salvar Template"}
            </Button>
          </div>
        </FadeIn>
      </div>
    </PageTransition>
  );
}

// Tab Content Component
function TemplateTabContent({ 
  templateId,
  tabName, 
  tabLabel,
  fields
}: { 
  templateId: string;
  tabName: string; 
  tabLabel: string;
  fields: TemplateField[];
}) {
  const { toast } = useToast();
  const [isAddFieldOpen, setIsAddFieldOpen] = useState(false);
  
  // Filtrar campos desta aba (apenas campos pai - sem parentFieldId)
  const tabParentFields = fields
    .filter(f => f.tab === tabName && !f.parentFieldId)
    .sort((a, b) => a.displayOrder - b.displayOrder);
  
  // Mutation para adicionar campo
  const addFieldMutation = useMutation({
    mutationFn: async (fieldData: { label: string; fieldType: string; parentFieldId?: string }) => {
      const response = await apiRequest("POST", `/api/templates/${templateId}/fields`, {
        label: fieldData.label,
        fieldType: fieldData.fieldType,
        tab: tabName,
        parentFieldId: fieldData.parentFieldId || null,
        displayOrder: tabParentFields.length
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates", templateId, "fields"] });
      toast({
        title: "Campo adicionado!",
        description: "O campo foi adicionado com sucesso."
      });
      setIsAddFieldOpen(false);
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível adicionar o campo.",
        variant: "destructive"
      });
    }
  });
  
  // Mutation para atualizar campo
  const updateFieldMutation = useMutation({
    mutationFn: async ({ fieldId, label }: { fieldId: string; label: string }) => {
      const response = await apiRequest("PUT", `/api/templates/${templateId}/fields/${fieldId}`, {
        label
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates", templateId, "fields"] });
      toast({
        title: "Campo atualizado!",
        description: "O campo foi renomeado com sucesso."
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o campo.",
        variant: "destructive"
      });
    }
  });
  
  // Mutation para deletar campo
  const deleteFieldMutation = useMutation({
    mutationFn: async (fieldId: string) => {
      const response = await apiRequest("DELETE", `/api/templates/${templateId}/fields/${fieldId}`);
      return response.ok;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates", templateId, "fields"] });
      toast({
        title: "Campo removido!",
        description: "O campo foi removido com sucesso."
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível remover o campo.",
        variant: "destructive"
      });
    }
  });

  const handleAddField = (fieldData: any) => {
    addFieldMutation.mutate(fieldData);
  };

  const handleEditField = (fieldId: string, newLabel: string) => {
    updateFieldMutation.mutate({ fieldId, label: newLabel });
  };

  const handleDeleteField = (fieldId: string) => {
    if (confirm("Tem certeza que deseja remover este campo?")) {
      deleteFieldMutation.mutate(fieldId);
    }
  };

  const handleAddSubfield = (parentFieldId: string, subfieldLabel: string) => {
    addFieldMutation.mutate({
      label: subfieldLabel,
      fieldType: "SIMPLE",
      parentFieldId
    });
  };

  const handleDeleteSubfield = (subfieldId: string) => {
    if (confirm("Tem certeza que deseja remover este subcampo?")) {
      deleteFieldMutation.mutate(subfieldId);
    }
  };

  // Converter TemplateField para o formato esperado pelos componentes existentes
  const existingFieldsForDialog = tabParentFields.map(f => ({
    id: f.id,
    formId: templateId,
    tabName: f.tab || tabName,
    label: f.label,
    fieldKey: f.id,
    fieldType: f.fieldType === "HIERARCHICAL" ? "CALCULATED" : "MONEY",
    displayOrder: f.displayOrder,
    isUserCreated: true,
    isActive: true,
    parentFieldId: f.parentFieldId,
    value: null
  })) as any[];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{tabLabel}</CardTitle>
            <CardDescription>
              Adicione e configure os campos desta seção do template
            </CardDescription>
          </div>
          <Button
            onClick={() => setIsAddFieldOpen(true)}
            disabled={addFieldMutation.isPending}
            data-testid={`button-add-field-${tabName.toLowerCase()}`}
          >
            <Plus className="w-4 h-4 mr-2" />
            Adicionar Campo
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {tabParentFields.length > 0 ? (
          <div className="space-y-4" data-testid={`fields-container-${tabName.toLowerCase()}`}>
            {tabParentFields.map((field) => (
              <TemplateFieldRenderer
                key={field.id}
                field={field}
                allFields={fields}
                onEditField={handleEditField}
                onDeleteField={handleDeleteField}
                onAddSubfield={(subfieldLabel) => handleAddSubfield(field.id, subfieldLabel)}
                onDeleteSubfield={handleDeleteSubfield}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Nenhum campo configurado nesta aba. Clique em "Adicionar Campo" para começar.
          </p>
        )}
      </CardContent>

      {/* Add Field Dialog */}
      <AddFieldDialog
        isOpen={isAddFieldOpen}
        onClose={() => setIsAddFieldOpen(false)}
        onAdd={handleAddField}
        isPending={addFieldMutation.isPending}
        existingFields={existingFieldsForDialog}
      />
    </Card>
  );
}

// Field Renderer for Templates - Usa componentes reais DynamicField e HierarchicalField
function TemplateFieldRenderer({
  field,
  allFields,
  onEditField,
  onDeleteField,
  onAddSubfield,
  onDeleteSubfield
}: {
  field: TemplateField;
  allFields: TemplateField[];
  onEditField: (fieldId: string, newLabel: string) => void;
  onDeleteField: (fieldId: string) => void;
  onAddSubfield: (subfieldLabel: string) => void;
  onDeleteSubfield: (subfieldId: string) => void;
}) {
  // Buscar subcampos deste campo
  const subfields = allFields.filter(f => f.parentFieldId === field.id);
  const hasSubfields = subfields.length > 0 || field.fieldType === "HIERARCHICAL";

  // Converter TemplateField para ManualField para usar com DynamicField/HierarchicalField
  const toManualField = (f: TemplateField, parentId?: string): any => ({
    id: f.id,
    formId: "template-mock",
    tabName: f.tab,
    label: f.label,
    fieldKey: f.id,
    fieldType: f.fieldType === "HIERARCHICAL" ? "CALCULATED" : "MONEY",
    displayOrder: f.displayOrder,
    isUserCreated: true,
    isActive: true,
    parentFieldId: parentId || f.parentFieldId,
    value: null
  });

  const manualField = toManualField(field);
  const manualSubfields = subfields.map(sf => toManualField(sf, field.id));
  const allManualFields = [manualField, ...manualSubfields];

  if (hasSubfields) {
    return (
      <HierarchicalField
        field={manualField}
        allFields={allManualFields}
        formId="template-mock"
        tabName={field.tab || ""}
        onEdit={(newLabel) => onEditField(field.id, newLabel)}
        onEditSubfield={(subfieldId, newLabel) => onEditField(subfieldId, newLabel)}
        onDelete={() => onDeleteField(field.id)}
        onAddSubfield={onAddSubfield}
        onDeleteSubfield={onDeleteSubfield}
        isMockMode={true}
      />
    );
  }

  return (
    <DynamicField
      field={manualField}
      onEdit={(newLabel) => onEditField(field.id, newLabel)}
      onDelete={() => onDeleteField(field.id)}
      formId="template-mock"
      tabName={field.tab || ""}
      isMockMode={true}
    />
  );
}
