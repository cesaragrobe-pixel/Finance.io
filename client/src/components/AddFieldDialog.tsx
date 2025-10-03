import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import type { ManualField } from "@shared/schema";

interface AddFieldDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: AddFieldData) => void;
  isPending?: boolean;
  existingFields?: ManualField[];
}

export interface AddFieldData {
  label: string;
  fieldType: string;
  parentFieldId?: string;
}

export function AddFieldDialog({
  isOpen,
  onClose,
  onAdd,
  isPending = false,
  existingFields = []
}: AddFieldDialogProps) {
  const [label, setLabel] = useState("");
  const [fieldType, setFieldType] = useState("MONEY");
  const [isParentField, setIsParentField] = useState(false);
  const [parentFieldId, setParentFieldId] = useState<string | undefined>(undefined);
  
  const handleAdd = () => {
    if (!label.trim()) return;
    
    const data: AddFieldData = {
      label: label.trim(),
      fieldType: isParentField ? "CALCULATED" : fieldType
    };
    
    if (!isParentField && parentFieldId) {
      data.parentFieldId = parentFieldId;
    }
    
    onAdd(data);
    
    // Reset form
    setLabel("");
    setFieldType("MONEY");
    setIsParentField(false);
    setParentFieldId(undefined);
  };
  
  const handleClose = () => {
    onClose();
    // Reset form
    setLabel("");
    setFieldType("MONEY");
    setIsParentField(false);
    setParentFieldId(undefined);
  };
  
  // Filter to only parent fields (fields without a parentFieldId)
  const parentFields = existingFields.filter(f => !f.parentFieldId);
  
  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]" data-testid="dialog-add-field">
        <DialogHeader>
          <DialogTitle>Adicionar Novo Campo</DialogTitle>
          <DialogDescription>
            Configure o novo campo que será adicionado à aba
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {/* Field Label */}
          <div className="space-y-2">
            <Label htmlFor="field-label">Nome do Campo *</Label>
            <Input
              id="field-label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Ex: Caixa Geral, Banco Santander, Total de Vendas"
              data-testid="input-field-label"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && label.trim()) handleAdd();
              }}
            />
          </div>
          
          {/* Is Parent Field Checkbox */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="is-parent"
              checked={isParentField}
              onCheckedChange={(checked) => setIsParentField(checked as boolean)}
              data-testid="checkbox-is-parent-field"
            />
            <Label
              htmlFor="is-parent"
              className="text-sm font-normal cursor-pointer"
            >
              Este é um campo pai com subcampos (calculado automaticamente)
            </Label>
          </div>
          
          {/* Field Type - Only show if NOT parent field */}
          {!isParentField && (
            <div className="space-y-2">
              <Label htmlFor="field-type">Tipo do Campo *</Label>
              <Select value={fieldType} onValueChange={setFieldType}>
                <SelectTrigger id="field-type" data-testid="select-field-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MONEY">
                    <div className="flex flex-col">
                      <span>Monetário (R$)</span>
                      <span className="text-xs text-muted-foreground">
                        Valores em dinheiro com formatação
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="TEXT">
                    <div className="flex flex-col">
                      <span>Texto</span>
                      <span className="text-xs text-muted-foreground">
                        Texto livre
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="PERCENTAGE">
                    <div className="flex flex-col">
                      <span>Percentual (%)</span>
                      <span className="text-xs text-muted-foreground">
                        Valor percentual (0-100%)
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="COMPOSITE">
                    <div className="flex flex-col">
                      <span>Composto</span>
                      <span className="text-xs text-muted-foreground">
                        Múltiplos valores (ex: banco + conta + saldo)
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="TABLE">
                    <div className="flex flex-col">
                      <span>Tabela</span>
                      <span className="text-xs text-muted-foreground">
                        Tabela de valores personalizável
                      </span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          
          {/* Parent Field Selection - Only show if this is a subfield */}
          {!isParentField && parentFields.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="parent-field">Campo Pai (Opcional)</Label>
              <Select value={parentFieldId || "none"} onValueChange={(val) => setParentFieldId(val === "none" ? undefined : val)}>
                <SelectTrigger id="parent-field" data-testid="select-parent-field">
                  <SelectValue placeholder="Nenhum - campo independente" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Nenhum - campo independente</SelectItem>
                  {parentFields.map((field) => (
                    <SelectItem key={field.id} value={field.id}>
                      {field.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Se selecionado, este campo será um subcampo do campo pai
              </p>
            </div>
          )}
          
          {/* Info about parent fields */}
          {isParentField && (
            <div className="p-3 bg-muted rounded-md text-sm">
              <p className="font-medium mb-1">Campos Pai</p>
              <p className="text-muted-foreground">
                Campos pai são calculados automaticamente como a soma de seus subcampos. 
                Após criar este campo, você poderá adicionar subcampos a ele.
              </p>
            </div>
          )}
        </div>
        
        <div className="flex gap-2 justify-end">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isPending}
            data-testid="button-cancel-add-field"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleAdd}
            disabled={!label.trim() || isPending}
            data-testid="button-confirm-add-field"
          >
            {isPending ? "Criando..." : "Adicionar Campo"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
