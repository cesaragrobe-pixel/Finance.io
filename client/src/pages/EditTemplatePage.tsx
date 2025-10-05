import { useState } from "react";
import { useRoute, useLocation } from "wouter";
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
import { Badge } from "@/components/ui/badge";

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

// Mock template field structure
interface TemplateField {
  id: string;
  label: string;
  fieldType: "SIMPLE" | "COMPOSITE" | "HIERARCHICAL";
  tab: string;
  subfields?: TemplateField[];
}

// Mock Template HiAto
const MOCK_TEMPLATE_HIATO = {
  id: "hiato",
  name: "Template HiAto",
  sector: "SERVICES" as const,
  description: "Configuração da HiAto Consultoria (50 campos em 5 abas)",
  fieldsCount: 50,
  createdAt: "2025-10-05",
  fields: [
    // CAIXA_BANCOS (6 campos)
    { id: "h1", label: "Caixa Cofre", fieldType: "SIMPLE" as const, tab: "CAIXA_BANCOS" },
    { id: "h2", label: "Caixa 1", fieldType: "SIMPLE" as const, tab: "CAIXA_BANCOS" },
    { id: "h3", label: "Caixa 2", fieldType: "SIMPLE" as const, tab: "CAIXA_BANCOS" },
    { id: "h4", label: "Banco 1", fieldType: "SIMPLE" as const, tab: "CAIXA_BANCOS" },
    { id: "h5", label: "Banco 2", fieldType: "SIMPLE" as const, tab: "CAIXA_BANCOS" },
    { id: "h6", label: "Banco 3", fieldType: "SIMPLE" as const, tab: "CAIXA_BANCOS" },
    // CONTAS_PAGAR (8 campos - 2 calculados + 6 subcampos)
    { id: "h7", label: "Contas a Pagar Curto Prazo", fieldType: "HIERARCHICAL" as const, tab: "CONTAS_PAGAR", subfields: [
      { id: "h7-1", label: "CP Cp Fornecedores", fieldType: "SIMPLE" as const, tab: "CONTAS_PAGAR" },
      { id: "h7-2", label: "CP Cp Emprést./Financ.", fieldType: "SIMPLE" as const, tab: "CONTAS_PAGAR" },
      { id: "h7-3", label: "CP Cp Impostos/Folha", fieldType: "SIMPLE" as const, tab: "CONTAS_PAGAR" }
    ]},
    { id: "h8", label: "Contas a Pagar Longo Prazo", fieldType: "HIERARCHICAL" as const, tab: "CONTAS_PAGAR", subfields: [
      { id: "h8-1", label: "CP Lp Fornecedores", fieldType: "SIMPLE" as const, tab: "CONTAS_PAGAR" },
      { id: "h8-2", label: "CP Lp Emprést./Financ.", fieldType: "SIMPLE" as const, tab: "CONTAS_PAGAR" },
      { id: "h8-3", label: "CP Lp Impostos/Folha", fieldType: "SIMPLE" as const, tab: "CONTAS_PAGAR" }
    ]},
    // CONTAS_RECEBER (8 campos - 2 calculados + 6 subcampos)
    { id: "h9", label: "Contas a Receber Curto Prazo", fieldType: "HIERARCHICAL" as const, tab: "CONTAS_RECEBER", subfields: [
      { id: "h9-1", label: "CR Cp Clientes", fieldType: "SIMPLE" as const, tab: "CONTAS_RECEBER" },
      { id: "h9-2", label: "CR Cp Venda Imobilizado", fieldType: "SIMPLE" as const, tab: "CONTAS_RECEBER" },
      { id: "h9-3", label: "CR Cp Empréstimos Concedidos", fieldType: "SIMPLE" as const, tab: "CONTAS_RECEBER" }
    ]},
    { id: "h10", label: "Contas a Receber Longo Prazo", fieldType: "HIERARCHICAL" as const, tab: "CONTAS_RECEBER", subfields: [
      { id: "h10-1", label: "CR Lp Clientes", fieldType: "SIMPLE" as const, tab: "CONTAS_RECEBER" },
      { id: "h10-2", label: "CR Lp Venda Imobilizado", fieldType: "SIMPLE" as const, tab: "CONTAS_RECEBER" },
      { id: "h10-3", label: "CR Lp Empréstimos Concedidos", fieldType: "SIMPLE" as const, tab: "CONTAS_RECEBER" }
    ]},
    // ESTOQUES (16 campos - 4 categorias calculadas + 12 itens)
    { id: "h11", label: "Categoria A", fieldType: "HIERARCHICAL" as const, tab: "ESTOQUES", subfields: [
      { id: "h11-1", label: "Item A1", fieldType: "SIMPLE" as const, tab: "ESTOQUES" },
      { id: "h11-2", label: "Item A2", fieldType: "SIMPLE" as const, tab: "ESTOQUES" },
      { id: "h11-3", label: "Item A3", fieldType: "SIMPLE" as const, tab: "ESTOQUES" }
    ]},
    { id: "h12", label: "Categoria B", fieldType: "HIERARCHICAL" as const, tab: "ESTOQUES", subfields: [
      { id: "h12-1", label: "Item B1", fieldType: "SIMPLE" as const, tab: "ESTOQUES" },
      { id: "h12-2", label: "Item B2", fieldType: "SIMPLE" as const, tab: "ESTOQUES" },
      { id: "h12-3", label: "Item B3", fieldType: "SIMPLE" as const, tab: "ESTOQUES" }
    ]},
    { id: "h13", label: "Categoria C", fieldType: "HIERARCHICAL" as const, tab: "ESTOQUES", subfields: [
      { id: "h13-1", label: "Item C1", fieldType: "SIMPLE" as const, tab: "ESTOQUES" },
      { id: "h13-2", label: "Item C2", fieldType: "SIMPLE" as const, tab: "ESTOQUES" },
      { id: "h13-3", label: "Item C3", fieldType: "SIMPLE" as const, tab: "ESTOQUES" }
    ]},
    { id: "h14", label: "Categoria D", fieldType: "HIERARCHICAL" as const, tab: "ESTOQUES", subfields: [
      { id: "h14-1", label: "Item D1", fieldType: "SIMPLE" as const, tab: "ESTOQUES" },
      { id: "h14-2", label: "Item D2", fieldType: "SIMPLE" as const, tab: "ESTOQUES" },
      { id: "h14-3", label: "Item D3", fieldType: "SIMPLE" as const, tab: "ESTOQUES" }
    ]},
    // IMOBILIZADO (12 campos - 3 grupos calculados + 9 itens)
    { id: "h15", label: "Grupo 1", fieldType: "HIERARCHICAL" as const, tab: "IMOBILIZADO", subfields: [
      { id: "h15-1", label: "Item 1.1", fieldType: "SIMPLE" as const, tab: "IMOBILIZADO" },
      { id: "h15-2", label: "Item 1.2", fieldType: "SIMPLE" as const, tab: "IMOBILIZADO" },
      { id: "h15-3", label: "Item 1.3", fieldType: "SIMPLE" as const, tab: "IMOBILIZADO" }
    ]},
    { id: "h16", label: "Grupo 2", fieldType: "HIERARCHICAL" as const, tab: "IMOBILIZADO", subfields: [
      { id: "h16-1", label: "Item 2.1", fieldType: "SIMPLE" as const, tab: "IMOBILIZADO" },
      { id: "h16-2", label: "Item 2.2", fieldType: "SIMPLE" as const, tab: "IMOBILIZADO" },
      { id: "h16-3", label: "Item 2.3", fieldType: "SIMPLE" as const, tab: "IMOBILIZADO" }
    ]},
    { id: "h17", label: "Grupo 3", fieldType: "HIERARCHICAL" as const, tab: "IMOBILIZADO", subfields: [
      { id: "h17-1", label: "Item 3.1", fieldType: "SIMPLE" as const, tab: "IMOBILIZADO" },
      { id: "h17-2", label: "Item 3.2", fieldType: "SIMPLE" as const, tab: "IMOBILIZADO" },
      { id: "h17-3", label: "Item 3.3", fieldType: "SIMPLE" as const, tab: "IMOBILIZADO" }
    ]}
  ]
};

export default function EditTemplatePage() {
  const [, params] = useRoute("/templates/:id/edit");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  // Template state (mockado - apenas Template HiAto)
  const [templateName, setTemplateName] = useState(MOCK_TEMPLATE_HIATO.name);
  const [templateSector, setTemplateSector] = useState(MOCK_TEMPLATE_HIATO.sector);
  const [templateFields, setTemplateFields] = useState<TemplateField[]>(MOCK_TEMPLATE_HIATO.fields);
  const [activeTab, setActiveTab] = useState(TAB_CONFIGS[0].key);

  const handleBack = () => {
    navigate("/templates");
  };

  const handleSave = () => {
    toast({
      title: "Template salvo! (Mockado)",
      description: `O template "${templateName}" foi atualizado com sucesso.`
    });
    navigate("/templates");
  };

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
                      {templateFields.length} campos configurados em {
                        Array.from(new Set(templateFields.map(f => f.tab))).length
                      } abas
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
                  tabName={tab.key}
                  tabLabel={tab.label}
                  fields={templateFields}
                  onFieldsChange={setTemplateFields}
                />
              </TabsContent>
            ))}
          </Tabs>

          {/* Botão Salvar */}
          <div className="mt-6 flex justify-end">
            <Button 
              onClick={handleSave}
              disabled={!templateName.trim()}
              data-testid="button-save-template"
            >
              <Save className="w-4 h-4 mr-2" />
              Salvar Template
            </Button>
          </div>
        </FadeIn>
      </div>
    </PageTransition>
  );
}

// Tab Content Component (adaptado da ManualEntryPage)
function TemplateTabContent({ 
  tabName, 
  tabLabel,
  fields,
  onFieldsChange
}: { 
  tabName: string; 
  tabLabel: string;
  fields: TemplateField[];
  onFieldsChange: (fields: TemplateField[]) => void;
}) {
  const { toast } = useToast();
  const [isAddFieldOpen, setIsAddFieldOpen] = useState(false);
  
  // Filter fields for this tab
  const tabFields = fields.filter(f => f.tab === tabName && !f.id.includes('-'));
  
  const handleAddField = (fieldData: any) => {
    const newField: TemplateField = {
      id: `field_${Date.now()}`,
      label: fieldData.label,
      fieldType: fieldData.fieldType,
      tab: tabName,
      subfields: fieldData.subfields?.map((sf: any, idx: number) => ({
        id: `field_${Date.now()}_${idx}`,
        label: sf.label,
        fieldType: "SIMPLE" as const,
        tab: tabName
      }))
    };
    
    onFieldsChange([...fields, newField]);
    
    toast({
      title: "Campo adicionado! (Mockado)",
      description: `O campo "${fieldData.label}" foi adicionado com sucesso.`
    });
    setIsAddFieldOpen(false);
  };

  const handleEditField = (fieldId: string, newLabel: string) => {
    const updatedFields = fields.map(f => {
      if (f.id === fieldId) {
        return { ...f, label: newLabel };
      }
      // Se for subcampo, atualizar também
      if (f.subfields) {
        return {
          ...f,
          subfields: f.subfields.map(sf => 
            sf.id === fieldId ? { ...sf, label: newLabel } : sf
          )
        };
      }
      return f;
    });
    
    onFieldsChange(updatedFields);
    
    toast({
      title: "Campo atualizado! (Mockado)",
      description: `O campo foi renomeado para "${newLabel}".`
    });
  };

  const handleDeleteField = (fieldId: string) => {
    if (confirm("Tem certeza que deseja remover este campo?")) {
      const updatedFields = fields.filter(f => f.id !== fieldId && !f.id.startsWith(`${fieldId}-`));
      onFieldsChange(updatedFields);
      
      toast({
        title: "Campo removido! (Mockado)",
        description: "O campo foi removido com sucesso."
      });
    }
  };

  const handleAddSubfield = (parentFieldId: string, subfieldLabel: string) => {
    const updatedFields = fields.map(f => {
      if (f.id === parentFieldId) {
        const newSubfield: TemplateField = {
          id: `${parentFieldId}_${Date.now()}`,
          label: subfieldLabel,
          fieldType: "SIMPLE" as const,
          tab: f.tab
        };
        return {
          ...f,
          subfields: [...(f.subfields || []), newSubfield]
        };
      }
      return f;
    });
    
    onFieldsChange(updatedFields);
    
    toast({
      title: "Subcampo adicionado! (Mockado)",
      description: `O subcampo "${subfieldLabel}" foi adicionado com sucesso.`
    });
  };

  const handleDeleteSubfield = (parentFieldId: string, subfieldId: string) => {
    const updatedFields = fields.map(f => {
      if (f.id === parentFieldId && f.subfields) {
        return {
          ...f,
          subfields: f.subfields.filter(sf => sf.id !== subfieldId)
        };
      }
      return f;
    });
    
    onFieldsChange(updatedFields);
    
    toast({
      title: "Subcampo removido! (Mockado)",
      description: "O subcampo foi removido com sucesso."
    });
  };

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
            data-testid={`button-add-field-${tabName.toLowerCase()}`}
          >
            <Plus className="w-4 h-4 mr-2" />
            Adicionar Campo
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {tabFields.length > 0 ? (
          <div className="space-y-4" data-testid={`fields-container-${tabName.toLowerCase()}`}>
            {tabFields.map((field) => (
              <TemplateFieldRenderer
                key={field.id}
                field={field}
                allFields={fields}
                onEditField={handleEditField}
                onDeleteField={handleDeleteField}
                onAddSubfield={(subfieldLabel) => handleAddSubfield(field.id, subfieldLabel)}
                onDeleteSubfield={(subfieldId) => handleDeleteSubfield(field.id, subfieldId)}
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
        isPending={false}
        existingFields={[]} // Mockado - não valida duplicatas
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
  const subfields = field.subfields || [];
  const hasSubfields = subfields.length > 0 || field.fieldType === "HIERARCHICAL";

  // Converter TemplateField para ManualField para usar com DynamicField/HierarchicalField
  const toManualField = (f: TemplateField, parentId?: string): any => ({
    id: f.id,
    formId: "template-mock",
    tabName: f.tab,
    label: f.label,
    fieldKey: f.id,
    fieldType: f.fieldType === "HIERARCHICAL" ? "CALCULATED" : "MONEY",
    displayOrder: 0,
    isUserCreated: true,
    isActive: true,
    parentFieldId: parentId || null,
    value: null,
    // Adicionar onEdit específico para este campo
    _onEdit: (newLabel: string) => onEditField(f.id, newLabel)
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
        tabName={field.tab}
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
      tabName={field.tab}
      isMockMode={true}
    />
  );
}
