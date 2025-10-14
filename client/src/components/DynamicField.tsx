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
  periodId?: string;
  isMockMode?: boolean; // For template editing - allows onEdit to be called even on mutation error
}

export function DynamicField({ field, onDelete, onEdit, formId, tabName, periodId, isMockMode = false }: DynamicFieldProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const { toast } = useToast();
  
  // Query: fetch field values (disabled in mock mode)
  const { data: fieldValues } = useQuery<ManualFieldValue[]>({
    queryKey: ["/api/manual-field-values", field.id, periodId],
    queryFn: async () => {
      const url = periodId 
        ? `/api/manual-field-values/${field.id}?periodId=${periodId}`
        : `/api/manual-field-values/${field.id}`;
      const response = await apiRequest("GET", url);
      return await response.json() as ManualFieldValue[];
    },
    enabled: !isMockMode && !!field.id && !!periodId
  });
  
  // Mutation: save field value (SEM optimistic update)
  const saveValueMutation = useMutation({
    mutationFn: (data: { fieldId: string; value: string; valueType: string; componentKey?: string }) =>
      apiRequest("POST", "/api/manual-field-values", data),
    onSuccess: () => {
      // Invalida field-values para refetch (com periodId)
      queryClient.invalidateQueries({ queryKey: ["/api/manual-field-values", field.id, periodId] });
      
      // Invalida manual-fields para atualizar cálculos COMPOSITE/CALCULATED
      if (formId && tabName) {
        queryClient.invalidateQueries({ 
          queryKey: ["/api/manual-fields/form", formId, "tab", tabName] 
        });
      }

      // Se este campo tem parent, invalida o cálculo do parent (CALCULATED) com periodId
      if (field.parentFieldId) {
        queryClient.invalidateQueries({ 
          queryKey: ["/api/manual-field-calculated-sum", field.parentFieldId, periodId] 
        });
      }
    },
    onError: (error) => {
      console.error("Erro ao salvar valor:", error);
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar o valor. Tente novamente.",
        variant: "destructive"
      });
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
      {field.fieldType === "CALCULATED" && <CalculatedField field={field} periodId={periodId} onEdit={handleEditClick} />}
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
  const isDeductive = field.isDeductive || false;
  const [isEditing, setIsEditing] = useState(false);
  const [localValue, setLocalValue] = useState("");
  const isSavingRef = useRef(false);
  
  const formatValue = (value: string) => {
    if (!value) return "";
    
    let valueInCents = parseFloat(value);
    if (isNaN(valueInCents)) return "";
    
    if (isDeductive && valueInCents > 0) {
      valueInCents = -valueInCents;
    }
    
    const valueInReais = (valueInCents / 100).toFixed(2);
    return formatCurrencyFromString(valueInReais, { showNegativeSign: true });
  };
  
  // Valor atual do servidor (formatado)
  const serverValue = formatValue(getCurrentValue());
  
  // Força saída do modo de edição quando valor do servidor mudar
  useEffect(() => {
    if (!isEditing) {
      setLocalValue("");
    }
  }, [serverValue, isEditing]);
  
  // Mostra localValue se editando, senão mostra serverValue
  const displayValue = isEditing ? localValue : serverValue;
  
  const handleFocus = () => {
    setIsEditing(true);
    setLocalValue(serverValue);
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Permite apenas números, vírgulas e pontos durante digitação
    const input = e.target.value;
    const cleaned = input.replace(/[^\d,.-]/g, "");
    setLocalValue(cleaned);
  };
  
  const saveValue = (value: string) => {
    // Prevenir double submission (Enter + blur simultâneos)
    if (isSavingRef.current) {
      console.log(`[MoneyField ${field.label}] Bloqueado double submission`);
      return;
    }
    
    isSavingRef.current = true;
    
    const parsed = parseCurrency(value);
    if (parsed) {
      let valueInReais = parseFloat(parsed);
      
      // Se campo dedutivo: garantir que valor seja sempre negativo
      if (isDeductive && valueInReais > 0) {
        valueInReais = -valueInReais;
      }
      
      const valueInCents = Math.round(valueInReais * 100).toString();
      
      console.log(`[MoneyField ${field.label}] Você digitou "${value}" → Salvando como R$ ${(parseFloat(valueInCents) / 100).toFixed(2).replace('.', ',')}`);
      
      onSave(valueInCents, "MONEY");
    } else if (!value.trim()) {
      console.log(`[MoneyField ${field.label}] SAVING empty value`);
      onSave("0", "MONEY");
    }
    
    // Reset flag após 500ms para permitir próximo save
    setTimeout(() => {
      isSavingRef.current = false;
    }, 500);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      setIsEditing(false);
      saveValue(localValue);
      e.currentTarget.blur();
    }
  };
  
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsEditing(false);
    saveValue(e.target.value);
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
        onKeyDown={handleKeyDown}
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
function CalculatedField({ field, periodId, onEdit }: { field: ManualField; periodId?: string; onEdit?: () => void }) {
  // Busca todos os campos filhos para calcular a soma
  const { data: allFields = [] } = useQuery<ManualField[]>({
    queryKey: ["/api/manual-fields/form", field.formId, "tab", field.tabName],
    enabled: !!field.formId && !!field.tabName,
  });

  // Filtra apenas os filhos diretos deste campo
  const childFields = allFields.filter(f => f.parentFieldId === field.id);

  // Busca os valores de todos os campos filhos APENAS DO PERÍODO ATUAL
  const childrenQueries = useQuery({
    queryKey: ["/api/manual-field-calculated-sum", field.id, periodId],
    queryFn: async () => {
      if (!periodId) {
        return [];
      }
      
      const values = await Promise.all(
        childFields.map(async (child) => {
          const url = `/api/manual-field-values/${child.id}?periodId=${periodId}`;
          const response = await fetch(url);
          const data = await response.json();
          return data.length > 0 ? data[0].value : "0";
        })
      );
      return values;
    },
    enabled: childFields.length > 0 && !!periodId,
    staleTime: 0,
    refetchOnMount: true,
  });

  // Calcula a soma usando BigInt para precisão
  const calculateSum = (): string => {
    if (!childrenQueries.data) return "0";
    
    const sum = childrenQueries.data.reduce((acc, val) => {
      return acc + BigInt(val || "0");
    }, BigInt(0));
    
    return sum.toString();
  };

  const totalInCents = calculateSum();
  const totalInReais = (parseFloat(totalInCents) / 100).toString();
  const displayValue = formatCurrencyFromString(totalInReais, { showNegativeSign: true });
  const isNegative = totalInCents.startsWith("-");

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
      <div 
        className={cn(
          "p-3 border rounded-md bg-muted font-medium",
          isNegative ? "text-red-600 dark:text-red-400" : "text-muted-foreground"
        )}
        data-testid={`calculated-value-${field.id}`}
      >
        {displayValue || "R$ 0,00"}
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
