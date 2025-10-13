import { useState, useEffect, useRef, useCallback } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Plus, Trash2, Pencil } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { ManualField, ManualFieldValue } from "@shared/schema";
import { EditFieldDialog } from "./EditFieldDialog";
import { useToast } from "@/hooks/use-toast";

// Currency formatting utilities
const parseCurrency = (value: string): string | undefined => {
  if (!value || value.trim() === "") return undefined;
  
  // Check if value is negative
  const isNegative = value.includes("-");
  
  let cleaned = value.replace(/[R$\s-]/g, "");
  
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
  
  return isNegative ? `-${cleaned}` : cleaned;
};

const formatCurrencyFromString = (numericStr: string, options?: { showNegativeSign?: boolean }): string => {
  if (!numericStr || numericStr === "0") return "";
  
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

interface DynamicFieldProps {
  field: ManualField;
  onDelete?: () => void;
  onEdit?: (newLabel: string) => void;
  formId?: string;
  tabName?: string;
  isMockMode?: boolean; // For template editing - allows onEdit to be called even on mutation error
}

export function DynamicField({ field, onDelete, onEdit, formId, tabName, isMockMode = false }: DynamicFieldProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const { toast } = useToast();
  
  // Query: fetch field values (disabled in mock mode)
  const { data: fieldValues } = useQuery<ManualFieldValue[]>({
    queryKey: ["/api/manual-field-values", field.id],
    enabled: !isMockMode && !!field.id
  });
  
  // Mutation: save field value com OPTIMISTIC UPDATE
  const saveValueMutation = useMutation({
    mutationFn: (data: { fieldId: string; value: string; valueType: string; componentKey?: string }) =>
      apiRequest("POST", "/api/manual-field-values", data),
    onMutate: async (newData) => {
      // Cancela refetches em andamento
      await queryClient.cancelQueries({ queryKey: ["/api/manual-field-values", field.id] });
      
      // Snapshot do valor anterior
      const previousValue = queryClient.getQueryData(["/api/manual-field-values", field.id]);
      
      // Atualiza cache IMEDIATAMENTE com optimistic value
      queryClient.setQueryData(["/api/manual-field-values", field.id], (old: ManualFieldValue[] | undefined) => {
        if (!old || old.length === 0) {
          return [{
            id: "temp-" + Date.now(),
            fieldId: newData.fieldId,
            value: newData.value,
            componentKey: newData.componentKey,
            createdAt: new Date().toISOString()
          }];
        }
        
        const existing = newData.componentKey 
          ? old.find(v => v.componentKey === newData.componentKey)
          : old[0];
        
        if (existing) {
          return old.map(v => 
            v.id === existing.id 
              ? { ...v, value: newData.value }
              : v
          );
        }
        
        return [...old, {
          id: "temp-" + Date.now(),
          fieldId: newData.fieldId,
          value: newData.value,
          componentKey: newData.componentKey,
          createdAt: new Date().toISOString()
        }];
      });
      
      return { previousValue };
    },
    onError: (_err, _newData, context) => {
      // Reverte em caso de erro
      if (context?.previousValue) {
        queryClient.setQueryData(["/api/manual-field-values", field.id], context.previousValue);
      }
    },
    onSuccess: () => {
      // Invalida para garantir sincronização com servidor
      queryClient.invalidateQueries({ queryKey: ["/api/manual-field-values"] });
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
      if (formId && tabName) {
        queryClient.invalidateQueries({ 
          queryKey: ["/api/manual-fields/form", formId, "tab", tabName] 
        });
      } else {
        // Fallback to invalidating all manual-fields queries
        queryClient.invalidateQueries({ queryKey: ["/api/manual-fields"] });
      }
      toast({
        title: "Campo atualizado!",
        description: "O nome do campo foi alterado com sucesso."
      });
      setIsEditDialogOpen(false);
      if (onEdit) onEdit(updateLabelMutation.variables!);
    },
    onError: () => {
      // In mock mode, call onEdit even on error (template editing)
      if (isMockMode && onEdit && updateLabelMutation.variables) {
        onEdit(updateLabelMutation.variables);
        setIsEditDialogOpen(false);
      } else {
        toast({
          title: "Erro ao atualizar campo",
          description: "Não foi possível alterar o nome do campo.",
          variant: "destructive"
        });
      }
    }
  });
  
  // Get current value - ESTÁVEL com useCallback para evitar re-render do useEffect
  const getCurrentValue = useCallback((componentKey?: string): string => {
    if (!fieldValues || fieldValues.length === 0) return "";
    const fieldValue = componentKey 
      ? fieldValues.find(v => v.componentKey === componentKey)
      : fieldValues[0];
    return fieldValue?.value || "";
  }, [fieldValues]);
  
  // Save value with debounce (disabled in mock mode)
  const handleSaveValue = (value: string, valueType: string = "MONEY", componentKey?: string) => {
    if (isMockMode) return; // No value saving in mock mode (template editing)
    if (value === getCurrentValue(componentKey)) return; // No change
    
    saveValueMutation.mutate({
      fieldId: field.id,
      value,
      valueType,
      componentKey
    });
  };
  
  const handleEditClick = () => {
    setIsEditDialogOpen(true);
  };
  
  const handleSaveLabel = (newLabel: string) => {
    if (isMockMode && onEdit) {
      // Mock mode: update locally without backend call
      onEdit(newLabel);
      setIsEditDialogOpen(false);
    } else {
      // Real mode: use mutation
      updateLabelMutation.mutate(newLabel);
    }
  };
  
  return (
    <>
      {field.fieldType === "MONEY" && <MoneyField field={field} getCurrentValue={getCurrentValue} onSave={handleSaveValue} onDelete={onDelete} onEdit={handleEditClick} />}
      {field.fieldType === "TEXT" && <TextField field={field} getCurrentValue={getCurrentValue} onSave={handleSaveValue} onDelete={onDelete} onEdit={handleEditClick} />}
      {field.fieldType === "PERCENTAGE" && <PercentageField field={field} getCurrentValue={getCurrentValue} onSave={handleSaveValue} onDelete={onDelete} onEdit={handleEditClick} />}
      {field.fieldType === "COMPOSITE" && <CompositeField field={field} getCurrentValue={getCurrentValue} onSave={handleSaveValue} onDelete={onDelete} onEdit={handleEditClick} />}
      {field.fieldType === "CALCULATED" && <CalculatedField field={field} onEdit={handleEditClick} />}
      {field.fieldType === "TABLE" && <TableField field={field} onDelete={onDelete} onEdit={handleEditClick} />}
      {!["MONEY", "TEXT", "PERCENTAGE", "COMPOSITE", "CALCULATED", "TABLE"].includes(field.fieldType) && <TextField field={field} getCurrentValue={getCurrentValue} onSave={handleSaveValue} onDelete={onDelete} onEdit={handleEditClick} />}
      
      <EditFieldDialog
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        onSave={handleSaveLabel}
        currentLabel={field.label}
        isPending={updateLabelMutation.isPending}
      />
    </>
  );
}

// Money Field Component
function MoneyField({ 
  field, 
  getCurrentValue, 
  onSave,
  onDelete,
  onEdit 
}: { 
  field: ManualField; 
  getCurrentValue: (key?: string) => string; 
  onSave: (value: string, type: string, key?: string) => void;
  onDelete?: () => void;
  onEdit?: () => void;
}) {
  const [displayValue, setDisplayValue] = useState("");
  const isEditingRef = useRef(false);
  const isDeductive = field.isDeductive || false;
  
  useEffect(() => {
    // Só atualiza se não estiver editando
    if (isEditingRef.current) {
      return;
    }
    
    const value = getCurrentValue();
    
    if (value) {
      // Convert from cents (stored as string) to reais for display
      let valueInCents = parseFloat(value);
      if (!isNaN(valueInCents)) {
        // Se campo dedutivo: garantir que valor seja sempre negativo na exibição
        if (isDeductive && valueInCents > 0) {
          valueInCents = -valueInCents;
        }
        
        const valueInReais = (valueInCents / 100).toFixed(2);
        const formatted = formatCurrencyFromString(valueInReais, { showNegativeSign: true });
        setDisplayValue(formatted);
      }
    }
  }, [getCurrentValue, isDeductive]);
  
  const handleFocus = () => {
    isEditingRef.current = true;
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDisplayValue(e.target.value);
  };
  
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const parsed = parseCurrency(e.target.value);
    if (parsed) {
      let valueInReais = parseFloat(parsed);
      
      // Se campo dedutivo: garantir que valor seja sempre negativo
      if (isDeductive && valueInReais > 0) {
        valueInReais = -valueInReais;
      }
      
      const valueInCents = Math.round(valueInReais * 100).toString();
      const formatted = formatCurrencyFromString(valueInReais.toFixed(2), { showNegativeSign: true });
      
      onSave(valueInCents, "MONEY");
      setDisplayValue(formatted);
      
      // Desativa edição imediatamente
      isEditingRef.current = false;
    } else if (!e.target.value.trim()) {
      onSave("0", "MONEY");
      setDisplayValue("");
      
      isEditingRef.current = false;
    }
  };
  
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label>{field.label}</Label>
        {field.isUserCreated && (
          <div className="flex gap-1">
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onEdit}
                data-testid={`button-edit-field-${field.id}`}
              >
                <Pencil className="w-3 h-3" />
              </Button>
            )}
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
      <Input
        value={displayValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder="R$ 0,00"
        data-testid={`input-money-${field.id}`}
        className={
          displayValue.startsWith("-") || isDeductive
            ? "!text-red-600 dark:!text-red-400 font-semibold"
            : ""
        }
      />
    </div>
  );
}

// Text Field Component
function TextField({ 
  field, 
  getCurrentValue, 
  onSave,
  onDelete,
  onEdit
}: { 
  field: ManualField; 
  getCurrentValue: (key?: string) => string; 
  onSave: (value: string, type: string, key?: string) => void;
  onDelete?: () => void;
  onEdit?: () => void;
}) {
  const [value, setValue] = useState(getCurrentValue());
  
  useEffect(() => {
    setValue(getCurrentValue());
  }, [getCurrentValue]);
  
  const handleBlur = () => {
    onSave(value, "TEXT");
  };
  
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label>{field.label}</Label>
        {field.isUserCreated && (
          <div className="flex gap-1">
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onEdit}
                data-testid={`button-edit-field-${field.id}`}
              >
                <Pencil className="w-3 h-3" />
              </Button>
            )}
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
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={handleBlur}
        placeholder={`Digite ${field.label.toLowerCase()}`}
        data-testid={`input-text-${field.id}`}
      />
    </div>
  );
}

// Percentage Field Component
function PercentageField({ 
  field, 
  getCurrentValue, 
  onSave,
  onDelete,
  onEdit
}: { 
  field: ManualField; 
  getCurrentValue: (key?: string) => string; 
  onSave: (value: string, type: string, key?: string) => void;
  onDelete?: () => void;
  onEdit?: () => void;
}) {
  const [value, setValue] = useState(getCurrentValue());
  
  useEffect(() => {
    setValue(getCurrentValue());
  }, [getCurrentValue]);
  
  const handleBlur = () => {
    // Validate percentage (0-100)
    const num = parseFloat(value);
    if (!isNaN(num) && num >= 0 && num <= 100) {
      onSave(value, "PERCENTAGE");
    } else {
      setValue(getCurrentValue());
    }
  };
  
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label>{field.label}</Label>
        {field.isUserCreated && (
          <div className="flex gap-1">
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onEdit}
                data-testid={`button-edit-field-${field.id}`}
              >
                <Pencil className="w-3 h-3" />
              </Button>
            )}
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
      <div className="relative">
        <Input
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={handleBlur}
          placeholder="0"
          min="0"
          max="100"
          step="0.01"
          data-testid={`input-percentage-${field.id}`}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">%</span>
      </div>
    </div>
  );
}

// Composite Field Component (e.g., Bank + Account + Balance)
function CompositeField({ 
  field, 
  getCurrentValue, 
  onSave,
  onDelete,
  onEdit
}: { 
  field: ManualField; 
  getCurrentValue: (key?: string) => string; 
  onSave: (value: string, type: string, key?: string) => void;
  onDelete?: () => void;
  onEdit?: () => void;
}) {
  const [bankName, setBankName] = useState(getCurrentValue("bank_name"));
  const [accountNumber, setAccountNumber] = useState(getCurrentValue("account_number"));
  const [balance, setBalance] = useState("");
  
  useEffect(() => {
    setBankName(getCurrentValue("bank_name"));
    setAccountNumber(getCurrentValue("account_number"));
    const balanceValue = getCurrentValue("balance");
    if (balanceValue) {
      setBalance(formatCurrencyFromString(balanceValue));
    }
  }, [getCurrentValue]);
  
  const handleBalanceBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const parsed = parseCurrency(e.target.value);
    if (parsed) {
      onSave(parsed, "MONEY", "balance");
      setBalance(formatCurrencyFromString(parsed));
    } else if (!e.target.value.trim()) {
      onSave("0", "MONEY", "balance");
      setBalance("");
    }
  };
  
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-base font-medium">{field.label}</Label>
        {field.isUserCreated && (
          <div className="flex gap-1">
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onEdit}
                data-testid={`button-edit-field-${field.id}`}
              >
                <Pencil className="w-3 h-3" />
              </Button>
            )}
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
      
      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label className="text-sm">Banco</Label>
          <Input
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            onBlur={() => onSave(bankName, "TEXT", "bank_name")}
            placeholder="Nome do banco"
            data-testid={`input-composite-bank-${field.id}`}
          />
        </div>
        
        <div>
          <Label className="text-sm">Conta</Label>
          <Input
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            onBlur={() => onSave(accountNumber, "TEXT", "account_number")}
            placeholder="Número da conta"
            data-testid={`input-composite-account-${field.id}`}
          />
        </div>
        
        <div>
          <Label className="text-sm">Saldo</Label>
          <Input
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
            onBlur={handleBalanceBlur}
            placeholder="R$ 0,00"
            data-testid={`input-composite-balance-${field.id}`}
          />
        </div>
      </div>
    </div>
  );
}

// Calculated Field Component (Read-only sum of subfields)
function CalculatedField({ field, onEdit }: { field: ManualField; onEdit?: () => void }) {
  // This will be enhanced to calculate sum of subfields
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label>{field.label}</Label>
        {field.isUserCreated && (
          <div className="flex gap-1">
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onEdit}
                data-testid={`button-edit-field-${field.id}`}
              >
                <Pencil className="w-3 h-3" />
              </Button>
            )}
          </div>
        )}
      </div>
      <div className="p-3 border rounded-md bg-muted text-muted-foreground">
        R$ 0,00 (calculado automaticamente)
      </div>
    </div>
  );
}

// Table Field Component (for structured data like top 15 expenses)
function TableField({ field, onDelete, onEdit }: { field: ManualField; onDelete?: () => void; onEdit?: () => void }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-base font-medium">{field.label}</Label>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            data-testid={`button-add-table-row-${field.id}`}
          >
            <Plus className="w-3 h-3 mr-1" />
            Adicionar Linha
          </Button>
          {field.isUserCreated && (
            <div className="flex gap-1">
              {onEdit && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onEdit}
                  data-testid={`button-edit-field-${field.id}`}
                >
                  <Pencil className="w-3 h-3" />
                </Button>
              )}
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
      
      <div className="border rounded-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted">
            <tr>
              <th className="p-2 text-left text-sm font-medium">Descrição</th>
              <th className="p-2 text-left text-sm font-medium">Valor</th>
              <th className="p-2 w-12"></th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={3} className="p-8 text-center text-sm text-muted-foreground">
                Nenhuma linha adicionada ainda
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
