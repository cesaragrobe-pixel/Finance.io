import { useState } from "react";
import { useMutation, useQuery, useQueries } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Pencil } from "lucide-react";
import { DynamicField } from "./DynamicField";
import { EditFieldDialog } from "./EditFieldDialog";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { ManualField, ManualFieldValue } from "@shared/schema";

interface HierarchicalFieldProps {
  field: ManualField;
  allFields: ManualField[];
  formId: string;
  tabName: string;
  periodId?: string;
  onAddSubfield?: (subfieldLabel: string) => void; // For mock mode: callback when subfield is added
  onDeleteSubfield?: (subfieldId: string) => void; // For mock mode: callback when subfield is deleted
  onDelete?: () => void;
  onEdit?: (newLabel: string) => void;
  onEditSubfield?: (subfieldId: string, newLabel: string) => void; // Para editar subcampos com ID
  isMockMode?: boolean; // For template editing
}

// Currency formatting utilities
const formatCurrencyFromString = (numericStr: string, options?: { showNegativeSign?: boolean }): string => {
  if (!numericStr || numericStr === "0") return "R$ 0,00";
  
  const isNegative = numericStr.startsWith("-");
  const absoluteValue = isNegative ? numericStr.substring(1) : numericStr;
  
  const parts = absoluteValue.split(".");
  const integerPart = parts[0];
  const decimalPart = parts[1] || "00";
  
  const formattedInteger = addThousandsSeparator(integerPart);
  const formattedDecimal = (decimalPart + "00").substring(0, 2);
  
  const formatted = `R$ ${formattedInteger},${formattedDecimal}`;
  
  // Return with negative sign if needed
  return isNegative && options?.showNegativeSign !== false ? `-${formatted}` : formatted;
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

export function HierarchicalField({ 
  field, 
  allFields, 
  formId, 
  tabName,
  periodId,
  onAddSubfield,
  onDeleteSubfield,
  onDelete,
  onEdit,
  onEditSubfield,
  isMockMode = false
}: HierarchicalFieldProps) {
  const [isAddingSubfield, setIsAddingSubfield] = useState(false);
  const [subfieldLabel, setSubfieldLabel] = useState("");
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const { toast } = useToast();
  
  // Get subfields
  const subfields = allFields
    .filter(f => f.parentFieldId === field.id)
    .sort((a, b) => a.displayOrder - b.displayOrder);
  
  // Get ALL descendant MONEY fields (for recursive calculation)
  const getDescendantMoneyFields = (parentId: string): ManualField[] => {
    const children = allFields.filter(f => f.parentFieldId === parentId);
    let moneyFields: ManualField[] = [];
    
    for (const child of children) {
      if (child.fieldType === "MONEY") {
        moneyFields.push(child);
      } else if (child.fieldType === "CALCULATED" || child.fieldType === "COMPOSITE") {
        moneyFields = moneyFields.concat(getDescendantMoneyFields(child.id));
      }
    }
    
    return moneyFields;
  };
  
  const allMoneyFields = getDescendantMoneyFields(field.id);
  
  // Query: fetch values for ALL descendant MONEY fields (for recursive calculation)
  const allMoneyQueries = useQueries({
    queries: isMockMode ? [] : allMoneyFields.map(moneyField => ({
      queryKey: ["/api/manual-field-values", moneyField.id, periodId],
      queryFn: async () => {
        const url = periodId 
          ? `/api/manual-field-values/${moneyField.id}?periodId=${periodId}`
          : `/api/manual-field-values/${moneyField.id}`;
        const response = await apiRequest("GET", url);
        return await response.json() as ManualFieldValue[];
      },
      staleTime: 0,
      refetchOnMount: true,
      enabled: !!periodId
    }))
  });
  
  // Create a map of fieldId -> value (in cents) from all MONEY queries
  const moneyValueMap = new Map<string, number>();
  allMoneyFields.forEach((field, index) => {
    const query = allMoneyQueries[index];
    if (query?.data && query.data.length > 0) {
      const valueInCents = parseFloat(query.data[0].value);
      if (!isNaN(valueInCents)) {
        moneyValueMap.set(field.id, valueInCents);
      }
    }
  });
  
  // Recursive helper: calculate sum for a CALCULATED field
  const calculateRecursiveSum = (fieldId: string): number => {
    const children = allFields.filter(f => f.parentFieldId === fieldId);
    let sum = 0;
    
    for (const child of children) {
      if (child.fieldType === "MONEY") {
        // Look up value in the map
        const value = moneyValueMap.get(child.id);
        if (value !== undefined) {
          sum += value;
        }
      } else if (child.fieldType === "CALCULATED" || child.fieldType === "COMPOSITE") {
        // Recursively calculate sum for CALCULATED/COMPOSITE children
        sum += calculateRecursiveSum(child.id);
      }
    }
    
    return sum;
  };
  
  // Calculate sum of subfields (with support for negative/deductive values)
  const calculateSum = (): string => {
    // In mock mode, can't calculate sum
    if (isMockMode || subfields.length === 0) return "0";
    
    // Check if all MONEY queries have loaded
    const allLoaded = allMoneyQueries.every(q => q.isSuccess);
    if (!allLoaded) return "0";
    
    // Calculate sum recursively from the root field
    const sumInCents = calculateRecursiveSum(field.id);
    
    // Convert from cents to reais for display
    const sumInReais = (sumInCents / 100).toFixed(2);
    return sumInReais;
  };
  
  // Mutation: create subfield
  const createSubfieldMutation = useMutation({
    mutationFn: (data: any) =>
      apiRequest("POST", "/api/manual-fields", data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/manual-fields/form", formId, "tab", tabName]
      });
      setSubfieldLabel("");
      setIsAddingSubfield(false);
    }
  });
  
  // Mutation: update field label
  const updateLabelMutation = useMutation({
    mutationFn: async (newLabel: string) => {
      const response = await apiRequest("PUT", `/api/manual-fields/${field.id}/label`, { label: newLabel });
      return await response.json();
    },
    onSuccess: () => {
      // Invalidate the correct query key that was used to fetch the fields
      queryClient.invalidateQueries({ 
        queryKey: ["/api/manual-fields/form", formId, "tab", tabName] 
      });
      toast({
        title: "Campo atualizado!",
        description: "O nome do campo foi alterado com sucesso."
      });
      setIsEditDialogOpen(false);
      if (onEdit) onEdit(updateLabelMutation.variables!);
    },
    onError: () => {
      toast({
        title: "Erro ao atualizar campo",
        description: "Não foi possível alterar o nome do campo.",
        variant: "destructive"
      });
    }
  });
  
  // Mutation: delete subfield
  const deleteSubfieldMutation = useMutation({
    mutationFn: async (subfieldId: string) => {
      const response = await apiRequest("DELETE", `/api/manual-fields/${subfieldId}`);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/manual-fields/form", formId, "tab", tabName]
      });
      toast({
        title: "Subcampo removido!",
        description: "O subcampo foi removido com sucesso."
      });
    },
    onError: () => {
      toast({
        title: "Erro ao remover subcampo",
        description: "Não foi possível remover o subcampo.",
        variant: "destructive"
      });
    }
  });
  
  const handleAddSubfield = () => {
    if (!subfieldLabel.trim()) return;
    
    if (isMockMode && onAddSubfield) {
      // Mock mode: use callback
      onAddSubfield(subfieldLabel.trim());
      setSubfieldLabel("");
      setIsAddingSubfield(false);
    } else {
      // Real mode: use mutation
      const displayOrder = subfields.length + 1;
      createSubfieldMutation.mutate({
        formId,
        tabName,
        fieldKey: `field_${Date.now()}`,
        label: subfieldLabel.trim(),
        fieldType: "MONEY", // Subfields are always money for sum calculation
        parentFieldId: field.id,
        displayOrder,
        isUserCreated: true,
        isActive: true
      });
    }
  };
  
  const handleDeleteSubfield = (subfieldId: string, subfieldLabel: string) => {
    if (confirm(`Tem certeza que deseja remover o subcampo "${subfieldLabel}"?`)) {
      if (isMockMode && onDeleteSubfield) {
        // Mock mode: use callback
        onDeleteSubfield(subfieldId);
      } else {
        // Real mode: use mutation
        deleteSubfieldMutation.mutate(subfieldId);
      }
    }
  };
  
  return (
    <div className="border rounded-md p-4 bg-card" data-testid={`hierarchical-field-${field.id}`}>
      {/* Parent Field Header with Calculated Sum */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b">
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-lg font-semibold text-foreground">{field.label}</Label>
              <p className="text-sm text-muted-foreground mt-1">Soma dos subcampos</p>
            </div>
            {field.isUserCreated && (
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditDialogOpen(true)}
                  data-testid={`button-edit-field-${field.id}`}
                >
                  <Pencil className="w-3 h-3" />
                </Button>
                {onDelete && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onDelete}
                    data-testid={`button-delete-field-${field.id}`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
        <div 
          className={cn(
            "text-2xl font-bold",
            parseFloat(calculateSum()) < 0 
              ? "text-red-600 dark:text-red-400" 
              : "text-foreground"
          )}
          data-testid={`calculated-sum-${field.id}`}
        >
          {formatCurrencyFromString(calculateSum(), { showNegativeSign: true })}
        </div>
      </div>
      
      {/* Subfields */}
      <div className="space-y-4 ml-6 border-l-2 border-border pl-6">
        {subfields.map((subfield) => {
          // Check if this subfield has children (for 3-level hierarchy support)
          const subfieldHasChildren = allFields.some(f => f.parentFieldId === subfield.id);
          
          if (subfieldHasChildren) {
            // Render as HierarchicalField for recursive hierarchy
            return (
              <HierarchicalField
                key={subfield.id}
                field={subfield}
                allFields={allFields}
                formId={formId}
                tabName={tabName}
                periodId={periodId}
                onEditSubfield={onEditSubfield}
                onDeleteSubfield={onDeleteSubfield}
                onDelete={subfield.isUserCreated ? () => handleDeleteSubfield(subfield.id, subfield.label) : undefined}
                isMockMode={isMockMode}
              />
            );
          }
          
          // Render as DynamicField for leaf nodes
          return (
            <DynamicField
              key={subfield.id}
              field={subfield}
              formId={formId}
              tabName={tabName}
              periodId={periodId}
              onEdit={onEditSubfield ? (newLabel) => onEditSubfield(subfield.id, newLabel) : undefined}
              onDelete={subfield.isUserCreated ? () => handleDeleteSubfield(subfield.id, subfield.label) : undefined}
              isMockMode={isMockMode}
            />
          );
        })}
        
        {subfields.length === 0 && !isAddingSubfield && (
          <p className="text-sm text-muted-foreground italic">
            Nenhum subcampo adicionado ainda
          </p>
        )}
      </div>
      
      {/* Add Subfield Section */}
      <div className="mt-4 ml-6 border-l-2 border-border pl-6">
        {isAddingSubfield ? (
          <div className="flex gap-2">
            <input
              type="text"
              value={subfieldLabel}
              onChange={(e) => setSubfieldLabel(e.target.value)}
              placeholder="Nome do subcampo"
              className="flex-1 p-2 border rounded-md text-sm bg-background text-foreground placeholder:text-muted-foreground"
              data-testid={`input-subfield-label-${field.id}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddSubfield();
                if (e.key === 'Escape') {
                  setIsAddingSubfield(false);
                  setSubfieldLabel("");
                }
              }}
              autoFocus
            />
            <Button
              size="sm"
              onClick={handleAddSubfield}
              disabled={!subfieldLabel.trim() || createSubfieldMutation.isPending}
              data-testid={`button-confirm-subfield-${field.id}`}
            >
              Adicionar
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setIsAddingSubfield(false);
                setSubfieldLabel("");
              }}
              data-testid={`button-cancel-subfield-${field.id}`}
            >
              Cancelar
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAddingSubfield(true)}
            data-testid={`button-add-subfield-${field.id}`}
          >
            <Plus className="w-3 h-3 mr-2" />
            Adicionar Subcampo
          </Button>
        )}
      </div>
      
      <EditFieldDialog
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        onSave={(newLabel) => {
          if (isMockMode && onEdit) {
            // Mock mode: update locally without backend call
            onEdit(newLabel);
            setIsEditDialogOpen(false);
          } else {
            // Real mode: use mutation
            updateLabelMutation.mutate(newLabel);
          }
        }}
        currentLabel={field.label}
        isPending={updateLabelMutation.isPending}
      />
    </div>
  );
}
