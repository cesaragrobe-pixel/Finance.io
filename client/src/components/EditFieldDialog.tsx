import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface EditFieldDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newLabel: string) => void;
  currentLabel: string;
  isPending?: boolean;
}

export function EditFieldDialog({
  isOpen,
  onClose,
  onSave,
  currentLabel,
  isPending = false
}: EditFieldDialogProps) {
  const [label, setLabel] = useState(currentLabel);
  
  useEffect(() => {
    setLabel(currentLabel);
  }, [currentLabel, isOpen]);
  
  const handleSave = () => {
    if (!label.trim() || label.trim() === currentLabel) {
      onClose();
      return;
    }
    onSave(label.trim());
  };
  
  const handleClose = () => {
    setLabel(currentLabel);
    onClose();
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[400px]" data-testid="dialog-edit-field">
        <DialogHeader>
          <DialogTitle>Editar Nome do Campo</DialogTitle>
          <DialogDescription>
            Altere o nome de exibição do campo
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="field-label">Nome do Campo *</Label>
            <Input
              id="field-label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Digite o novo nome"
              data-testid="input-edit-field-label"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && label.trim()) handleSave();
              }}
            />
          </div>
        </div>
        
        <div className="flex gap-2 justify-end">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isPending}
            data-testid="button-cancel-edit-field"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSave}
            disabled={!label.trim() || isPending}
            data-testid="button-confirm-edit-field"
          >
            {isPending ? "Salvando..." : "Salvar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
