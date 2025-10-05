import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Eye, Trash2, Building2, Store, Factory, Heart, Copy, Pencil, Save } from "lucide-react";
import { PageTransition, FadeIn } from "@/components/PageTransition";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

// Mock data structure for templates
interface TemplateField {
  id: string;
  label: string;
  fieldType: "SIMPLE" | "COMPOSITE" | "HIERARCHICAL";
  tab?: string; // Tab onde o campo pertence (ex: CAIXA_BANCOS, CONTAS_PAGAR, etc)
  subfields?: TemplateField[];
}

interface Template {
  id: string;
  name: string;
  sector: "SERVICES" | "INDUSTRY" | "COMMERCE" | "NGO";
  description: string;
  fieldsCount: number;
  fields: TemplateField[];
  createdAt: string;
}

// Mock templates data
const MOCK_TEMPLATES: Template[] = [
  {
    id: "1",
    name: "Prestação de Serviços - Padrão",
    sector: "SERVICES",
    description: "Template para empresas de prestação de serviços profissionais",
    fieldsCount: 12,
    createdAt: "2025-01-15",
    fields: [
      { id: "f1", label: "Receita de Serviços", fieldType: "SIMPLE" },
      { id: "f2", label: "Custos com Pessoal", fieldType: "HIERARCHICAL", subfields: [
        { id: "f2-1", label: "Salários", fieldType: "SIMPLE" },
        { id: "f2-2", label: "Encargos", fieldType: "SIMPLE" },
        { id: "f2-3", label: "Benefícios", fieldType: "SIMPLE" }
      ]},
      { id: "f3", label: "Despesas Administrativas", fieldType: "HIERARCHICAL", subfields: [
        { id: "f3-1", label: "Aluguel", fieldType: "SIMPLE" },
        { id: "f3-2", label: "Energia", fieldType: "SIMPLE" },
        { id: "f3-3", label: "Internet/Telefone", fieldType: "SIMPLE" }
      ]},
      { id: "f4", label: "Investimentos em Tecnologia", fieldType: "SIMPLE" },
      { id: "f5", label: "Marketing e Publicidade", fieldType: "SIMPLE" }
    ]
  },
  {
    id: "2",
    name: "Indústria/Manufatura - Completo",
    sector: "INDUSTRY",
    description: "Template para empresas industriais e de manufatura",
    fieldsCount: 15,
    createdAt: "2025-01-10",
    fields: [
      { id: "f1", label: "Receita de Vendas", fieldType: "SIMPLE" },
      { id: "f2", label: "Custo de Produção", fieldType: "HIERARCHICAL", subfields: [
        { id: "f2-1", label: "Matéria-Prima", fieldType: "SIMPLE" },
        { id: "f2-2", label: "Mão de Obra Direta", fieldType: "SIMPLE" },
        { id: "f2-3", label: "Custos Indiretos", fieldType: "SIMPLE" }
      ]},
      { id: "f3", label: "Estoque de Produtos Acabados", fieldType: "SIMPLE" },
      { id: "f4", label: "Estoque de Matéria-Prima", fieldType: "SIMPLE" },
      { id: "f5", label: "Manutenção de Máquinas", fieldType: "SIMPLE" },
      { id: "f6", label: "Depreciação de Equipamentos", fieldType: "SIMPLE" }
    ]
  },
  {
    id: "3",
    name: "Comércio/Varejo - Básico",
    sector: "COMMERCE",
    description: "Template para lojas e empresas de comércio varejista",
    fieldsCount: 10,
    createdAt: "2025-01-20",
    fields: [
      { id: "f1", label: "Receita de Vendas", fieldType: "SIMPLE" },
      { id: "f2", label: "Custo das Mercadorias Vendidas (CMV)", fieldType: "SIMPLE" },
      { id: "f3", label: "Estoque de Mercadorias", fieldType: "SIMPLE" },
      { id: "f4", label: "Despesas com Loja", fieldType: "HIERARCHICAL", subfields: [
        { id: "f4-1", label: "Aluguel do Ponto", fieldType: "SIMPLE" },
        { id: "f4-2", label: "Pessoal de Vendas", fieldType: "SIMPLE" },
        { id: "f4-3", label: "Energia e Água", fieldType: "SIMPLE" }
      ]},
      { id: "f5", label: "Marketing e Promoções", fieldType: "SIMPLE" }
    ]
  },
  {
    id: "4",
    name: "ONGs - Gestão Social",
    sector: "NGO",
    description: "Template para organizações sem fins lucrativos e ONGs",
    fieldsCount: 8,
    createdAt: "2025-01-25",
    fields: [
      { id: "f1", label: "Doações Recebidas", fieldType: "SIMPLE" },
      { id: "f2", label: "Receitas de Projetos", fieldType: "SIMPLE" },
      { id: "f3", label: "Despesas com Programas Sociais", fieldType: "HIERARCHICAL", subfields: [
        { id: "f3-1", label: "Assistência Direta", fieldType: "SIMPLE" },
        { id: "f3-2", label: "Materiais e Insumos", fieldType: "SIMPLE" },
        { id: "f3-3", label: "Equipe de Campo", fieldType: "SIMPLE" }
      ]},
      { id: "f4", label: "Despesas Administrativas", fieldType: "SIMPLE" },
      { id: "f5", label: "Captação de Recursos", fieldType: "SIMPLE" }
    ]
  },
  {
    id: "5",
    name: "Template HiAto",
    sector: "SERVICES",
    description: "Configuração da HiAto Consultoria (50 campos em 5 abas)",
    fieldsCount: 50,
    createdAt: "2025-10-05",
    fields: [
      // CAIXA_BANCOS (6 campos)
      { id: "h1", label: "Caixa Cofre", fieldType: "SIMPLE", tab: "CAIXA_BANCOS" },
      { id: "h2", label: "Caixa 1", fieldType: "SIMPLE", tab: "CAIXA_BANCOS" },
      { id: "h3", label: "Caixa 2", fieldType: "SIMPLE", tab: "CAIXA_BANCOS" },
      { id: "h4", label: "Banco 1", fieldType: "SIMPLE", tab: "CAIXA_BANCOS" },
      { id: "h5", label: "Banco 2", fieldType: "SIMPLE", tab: "CAIXA_BANCOS" },
      { id: "h6", label: "Banco 3", fieldType: "SIMPLE", tab: "CAIXA_BANCOS" },
      // CONTAS_PAGAR (8 campos - 2 calculados + 6 subcampos)
      { id: "h7", label: "Contas a Pagar Curto Prazo", fieldType: "HIERARCHICAL", tab: "CONTAS_PAGAR", subfields: [
        { id: "h7-1", label: "CP Cp Fornecedores", fieldType: "SIMPLE" },
        { id: "h7-2", label: "CP Cp Emprést./Financ.", fieldType: "SIMPLE" },
        { id: "h7-3", label: "CP Cp Impostos/Folha", fieldType: "SIMPLE" }
      ]},
      { id: "h8", label: "Contas a Pagar Longo Prazo", fieldType: "HIERARCHICAL", tab: "CONTAS_PAGAR", subfields: [
        { id: "h8-1", label: "CP Lp Fornecedores", fieldType: "SIMPLE" },
        { id: "h8-2", label: "CP Lp Emprést./Financ.", fieldType: "SIMPLE" },
        { id: "h8-3", label: "CP Lp Impostos/Folha", fieldType: "SIMPLE" }
      ]},
      // CONTAS_RECEBER (8 campos - 2 calculados + 6 subcampos)
      { id: "h9", label: "Contas a Receber Curto Prazo", fieldType: "HIERARCHICAL", tab: "CONTAS_RECEBER", subfields: [
        { id: "h9-1", label: "CR Cp Clientes", fieldType: "SIMPLE" },
        { id: "h9-2", label: "CR Cp Venda Imobilizado", fieldType: "SIMPLE" },
        { id: "h9-3", label: "CR Cp Empréstimos Concedidos", fieldType: "SIMPLE" }
      ]},
      { id: "h10", label: "Contas a Receber Longo Prazo", fieldType: "HIERARCHICAL", tab: "CONTAS_RECEBER", subfields: [
        { id: "h10-1", label: "CR Lp Clientes", fieldType: "SIMPLE" },
        { id: "h10-2", label: "CR Lp Venda Imobilizado", fieldType: "SIMPLE" },
        { id: "h10-3", label: "CR Lp Empréstimos Concedidos", fieldType: "SIMPLE" }
      ]},
      // ESTOQUES (16 campos - 4 categorias calculadas + 12 itens)
      { id: "h11", label: "Categoria A", fieldType: "HIERARCHICAL", tab: "ESTOQUES", subfields: [
        { id: "h11-1", label: "Item A1", fieldType: "SIMPLE" },
        { id: "h11-2", label: "Item A2", fieldType: "SIMPLE" },
        { id: "h11-3", label: "Item A3", fieldType: "SIMPLE" }
      ]},
      { id: "h12", label: "Categoria B", fieldType: "HIERARCHICAL", tab: "ESTOQUES", subfields: [
        { id: "h12-1", label: "Item B1", fieldType: "SIMPLE" },
        { id: "h12-2", label: "Item B2", fieldType: "SIMPLE" },
        { id: "h12-3", label: "Item B3", fieldType: "SIMPLE" }
      ]},
      { id: "h13", label: "Categoria C", fieldType: "HIERARCHICAL", tab: "ESTOQUES", subfields: [
        { id: "h13-1", label: "Item C1", fieldType: "SIMPLE" },
        { id: "h13-2", label: "Item C2", fieldType: "SIMPLE" },
        { id: "h13-3", label: "Item C3", fieldType: "SIMPLE" }
      ]},
      { id: "h14", label: "Categoria D", fieldType: "HIERARCHICAL", tab: "ESTOQUES", subfields: [
        { id: "h14-1", label: "Item D1", fieldType: "SIMPLE" },
        { id: "h14-2", label: "Item D2", fieldType: "SIMPLE" },
        { id: "h14-3", label: "Item D3", fieldType: "SIMPLE" }
      ]},
      // IMOBILIZADO (12 campos - 3 grupos calculados + 9 itens)
      { id: "h15", label: "Grupo 1", fieldType: "HIERARCHICAL", tab: "IMOBILIZADO", subfields: [
        { id: "h15-1", label: "Item 1.1", fieldType: "SIMPLE" },
        { id: "h15-2", label: "Item 1.2", fieldType: "SIMPLE" },
        { id: "h15-3", label: "Item 1.3", fieldType: "SIMPLE" }
      ]},
      { id: "h16", label: "Grupo 2", fieldType: "HIERARCHICAL", tab: "IMOBILIZADO", subfields: [
        { id: "h16-1", label: "Item 2.1", fieldType: "SIMPLE" },
        { id: "h16-2", label: "Item 2.2", fieldType: "SIMPLE" },
        { id: "h16-3", label: "Item 2.3", fieldType: "SIMPLE" }
      ]},
      { id: "h17", label: "Grupo 3", fieldType: "HIERARCHICAL", tab: "IMOBILIZADO", subfields: [
        { id: "h17-1", label: "Item 3.1", fieldType: "SIMPLE" },
        { id: "h17-2", label: "Item 3.2", fieldType: "SIMPLE" },
        { id: "h17-3", label: "Item 3.3", fieldType: "SIMPLE" }
      ]}
    ]
  }
];

const SECTOR_CONFIG = {
  SERVICES: {
    label: "Serviços",
    icon: Building2,
    color: "bg-blue-500/10 text-blue-700 dark:text-blue-400"
  },
  INDUSTRY: {
    label: "Indústria",
    icon: Factory,
    color: "bg-orange-500/10 text-orange-700 dark:text-orange-400"
  },
  COMMERCE: {
    label: "Comércio",
    icon: Store,
    color: "bg-green-500/10 text-green-700 dark:text-green-400"
  },
  NGO: {
    label: "ONGs",
    icon: Heart,
    color: "bg-purple-500/10 text-purple-700 dark:text-purple-400"
  }
};

export default function TemplatesPage() {
  const { toast } = useToast();
  const [templates, setTemplates] = useState<Template[]>(MOCK_TEMPLATES);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<Template | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [templateToView, setTemplateToView] = useState<Template | null>(null);
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);
  const [templateToDuplicate, setTemplateToDuplicate] = useState<Template | null>(null);
  const [duplicateName, setDuplicateName] = useState("");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [templateToEdit, setTemplateToEdit] = useState<Template | null>(null);
  const [editName, setEditName] = useState("");

  const handleDeleteTemplate = (template: Template) => {
    setTemplateToDelete(template);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (templateToDelete) {
      setTemplates(prev => prev.filter(t => t.id !== templateToDelete.id));
      setDeleteDialogOpen(false);
      setTemplateToDelete(null);
      toast({
        title: "Template excluído",
        description: `O template "${templateToDelete.name}" foi removido.`
      });
    }
  };

  const handleViewTemplate = (template: Template) => {
    setTemplateToView(template);
    setViewDialogOpen(true);
  };

  const handleDuplicateTemplate = (template: Template) => {
    setTemplateToDuplicate(template);
    setDuplicateName(`${template.name} (Cópia)`);
    setDuplicateDialogOpen(true);
  };

  const confirmDuplicate = () => {
    if (templateToDuplicate) {
      const newTemplate: Template = {
        ...templateToDuplicate,
        id: `${Date.now()}`,
        name: duplicateName,
        createdAt: new Date().toISOString().split('T')[0]
      };
      setTemplates(prev => [...prev, newTemplate]);
      setDuplicateDialogOpen(false);
      setTemplateToDuplicate(null);
      setDuplicateName("");
      toast({
        title: "Template duplicado! (Mockado)",
        description: `O template "${duplicateName}" foi criado.`
      });
    }
  };

  const handleEditTemplate = (template: Template) => {
    setTemplateToEdit(template);
    setEditName(template.name);
    setEditDialogOpen(true);
  };

  const confirmEdit = () => {
    if (templateToEdit) {
      setTemplates(prev => prev.map(t => 
        t.id === templateToEdit.id ? { ...t, name: editName } : t
      ));
      setEditDialogOpen(false);
      setTemplateToEdit(null);
      setEditName("");
      toast({
        title: "Template atualizado! (Mockado)",
        description: `O template foi renomeado para "${editName}".`
      });
    }
  };

  return (
    <PageTransition>
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <FadeIn delay={0.1}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Templates de Campos</h1>
              <p className="text-muted-foreground mt-1">
                Gerencie templates pré-configurados por setor para acelerar o onboarding de novos clientes
              </p>
            </div>
            <Button data-testid="button-create-template" className="gap-2">
              <Plus className="h-4 w-4" />
              Novo Template
            </Button>
          </div>
        </FadeIn>

        {/* Templates Grid */}
        <FadeIn delay={0.2}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template, index) => {
              const sectorConfig = SECTOR_CONFIG[template.sector];
              const SectorIcon = sectorConfig.icon;

              return (
                <Card key={template.id} className="hover-elevate" data-testid={`card-template-${template.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={sectorConfig.color} data-testid={`badge-sector-${template.sector.toLowerCase()}`}>
                            <SectorIcon className="h-3 w-3 mr-1" />
                            {sectorConfig.label}
                          </Badge>
                        </div>
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                        <CardDescription className="mt-1">
                          {template.description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {/* Stats */}
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span data-testid={`text-fields-count-${template.id}`}>
                          {template.fieldsCount} campos
                        </span>
                        <span>•</span>
                        <span>
                          Criado em {new Date(template.createdAt).toLocaleDateString('pt-BR')}
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => handleViewTemplate(template)}
                          data-testid={`button-view-template-${template.id}`}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Ver
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDuplicateTemplate(template)}
                          data-testid={`button-duplicate-template-${template.id}`}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditTemplate(template)}
                          data-testid={`button-edit-template-${template.id}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteTemplate(template)}
                          data-testid={`button-delete-template-${template.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </FadeIn>

        {/* Empty state */}
        {templates.length === 0 && (
          <FadeIn delay={0.2}>
            <Card className="p-12 text-center">
              <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
                <Building2 className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Nenhum template criado</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Crie seu primeiro template para começar
              </p>
              <Button data-testid="button-create-first-template">
                <Plus className="h-4 w-4 mr-2" />
                Criar Template
              </Button>
            </Card>
          </FadeIn>
        )}

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja excluir o template "{templateToDelete?.name}"? 
                Esta ação não pode ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel data-testid="button-cancel-delete">Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={confirmDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                data-testid="button-confirm-delete"
              >
                Excluir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* View Template Dialog */}
        <AlertDialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <AlertDialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <AlertDialogHeader>
              <AlertDialogTitle>
                {templateToView?.name}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {templateToView?.description}
              </AlertDialogDescription>
            </AlertDialogHeader>
            
            {templateToView && (
              <div className="space-y-4 py-4">
                <div className="flex items-center gap-2">
                  {(() => {
                    const config = SECTOR_CONFIG[templateToView.sector];
                    const Icon = config.icon;
                    return (
                      <Badge className={config.color}>
                        <Icon className="h-3 w-3 mr-1" />
                        {config.label}
                      </Badge>
                    );
                  })()}
                  <span className="text-sm text-muted-foreground">
                    {templateToView.fieldsCount} campos configurados
                  </span>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-sm">Estrutura de Campos:</h4>
                  {(() => {
                    // Agrupar campos por aba se disponível
                    const fieldsByTab = templateToView.fields.reduce((acc, field) => {
                      const tab = field.tab || 'Geral';
                      if (!acc[tab]) acc[tab] = [];
                      acc[tab].push(field);
                      return acc;
                    }, {} as Record<string, typeof templateToView.fields>);

                    const tabs = Object.keys(fieldsByTab);
                    
                    // Se tem mais de 1 aba, mostrar agrupado
                    if (tabs.length > 1) {
                      return tabs.map(tab => (
                        <div key={tab} className="space-y-2">
                          <h5 className="text-sm font-semibold text-muted-foreground">{tab}:</h5>
                          {fieldsByTab[tab].map(field => (
                            <div key={field.id} className="border rounded-lg p-3 space-y-2 ml-2" data-testid={`field-${field.id}`}>
                              <div className="flex items-center justify-between">
                                <span className="font-medium">{field.label}</span>
                                <Badge variant="outline" data-testid={`badge-type-${field.fieldType.toLowerCase()}`}>
                                  {field.fieldType === "HIERARCHICAL" ? "Hierárquico" : 
                                   field.fieldType === "COMPOSITE" ? "Composto" : "Simples"}
                                </Badge>
                              </div>
                              
                              {field.subfields && field.subfields.length > 0 && (
                                <div className="ml-4 space-y-2 mt-2 pt-2 border-t">
                                  <span className="text-sm text-muted-foreground">Subcampos:</span>
                                  {field.subfields.map(subfield => (
                                    <div key={subfield.id} className="text-sm pl-4 border-l-2 py-1" data-testid={`subfield-${subfield.id}`}>
                                      {subfield.label}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ));
                    }
                    
                    // Caso contrário, mostrar sem agrupamento
                    return templateToView.fields.map((field, index) => (
                      <div key={field.id} className="border rounded-lg p-3 space-y-2" data-testid={`field-${field.id}`}>
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{field.label}</span>
                          <Badge variant="outline" data-testid={`badge-type-${field.fieldType.toLowerCase()}`}>
                            {field.fieldType === "HIERARCHICAL" ? "Hierárquico" : 
                             field.fieldType === "COMPOSITE" ? "Composto" : "Simples"}
                          </Badge>
                        </div>
                        
                        {field.subfields && field.subfields.length > 0 && (
                          <div className="ml-4 space-y-2 mt-2 pt-2 border-t">
                            <span className="text-sm text-muted-foreground">Subcampos:</span>
                            {field.subfields.map(subfield => (
                              <div key={subfield.id} className="text-sm pl-4 border-l-2 py-1" data-testid={`subfield-${subfield.id}`}>
                                {subfield.label}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ));
                  })()}
                </div>
              </div>
            )}

            <AlertDialogFooter>
              <AlertDialogAction data-testid="button-close-view">Fechar</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Duplicate Template Dialog */}
        <Dialog open={duplicateDialogOpen} onOpenChange={setDuplicateDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Duplicar Template</DialogTitle>
              <DialogDescription>
                Crie uma cópia do template "{templateToDuplicate?.name}" com um novo nome
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="duplicate-name">Nome do novo template</Label>
                <Input
                  id="duplicate-name"
                  value={duplicateName}
                  onChange={(e) => setDuplicateName(e.target.value)}
                  placeholder="Digite o nome do template"
                  data-testid="input-duplicate-name"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setDuplicateDialogOpen(false)}
                data-testid="button-cancel-duplicate"
              >
                Cancelar
              </Button>
              <Button
                onClick={confirmDuplicate}
                disabled={!duplicateName.trim()}
                data-testid="button-confirm-duplicate"
              >
                <Copy className="h-4 w-4 mr-2" />
                Duplicar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Template Dialog */}
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar Template</DialogTitle>
              <DialogDescription>
                Altere o nome do template "{templateToEdit?.name}"
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Nome do template</Label>
                <Input
                  id="edit-name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Digite o nome do template"
                  data-testid="input-edit-name"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setEditDialogOpen(false)}
                data-testid="button-cancel-edit"
              >
                Cancelar
              </Button>
              <Button
                onClick={confirmEdit}
                disabled={!editName.trim()}
                data-testid="button-confirm-edit"
              >
                <Pencil className="h-4 w-4 mr-2" />
                Salvar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </PageTransition>
  );
}
