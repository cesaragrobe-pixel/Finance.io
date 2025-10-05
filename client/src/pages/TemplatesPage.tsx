import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Eye, Trash2, Building2, Store, Factory, Heart } from "lucide-react";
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

// Mock data structure for templates
interface TemplateField {
  id: string;
  label: string;
  fieldType: "SIMPLE" | "COMPOSITE" | "HIERARCHICAL";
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
  const [templates, setTemplates] = useState<Template[]>(MOCK_TEMPLATES);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<Template | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [templateToView, setTemplateToView] = useState<Template | null>(null);

  const handleDeleteTemplate = (template: Template) => {
    setTemplateToDelete(template);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (templateToDelete) {
      setTemplates(prev => prev.filter(t => t.id !== templateToDelete.id));
      setDeleteDialogOpen(false);
      setTemplateToDelete(null);
    }
  };

  const handleViewTemplate = (template: Template) => {
    setTemplateToView(template);
    setViewDialogOpen(true);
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
                          Visualizar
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
                  {templateToView.fields.map((field, index) => (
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
                  ))}
                </div>
              </div>
            )}

            <AlertDialogFooter>
              <AlertDialogAction data-testid="button-close-view">Fechar</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </PageTransition>
  );
}
