import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Upload, FileText, X, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { ManualFieldFile } from "@shared/schema";

interface FileUploadProps {
  fieldId: string;
  allowMultiple?: boolean;
}

export function FileUpload({ fieldId, allowMultiple = true }: FileUploadProps) {
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  
  // Query: fetch files for this field
  const { data: files, isLoading } = useQuery<ManualFieldFile[]>({
    queryKey: ["/api/manual-field-files", fieldId],
    queryFn: () => apiRequest(`/api/manual-field-files/${fieldId}`),
    enabled: !!fieldId
  });
  
  // Mutation: delete file
  const deleteFileMutation = useMutation({
    mutationFn: (fileId: string) =>
      apiRequest(`/api/manual-field-files/${fileId}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/manual-field-files", fieldId]
      });
      toast({
        title: "Arquivo removido!",
        description: "O arquivo foi removido com sucesso."
      });
    }
  });
  
  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (!acceptedFiles || acceptedFiles.length === 0) return;
    
    setIsUploading(true);
    
    try {
      for (const file of acceptedFiles) {
        // Validate file type
        if (file.type !== 'application/pdf') {
          toast({
            title: "Tipo de arquivo inválido",
            description: `${file.name} não é um PDF. Apenas arquivos PDF são aceitos.`,
            variant: "destructive"
          });
          continue;
        }
        
        // Validate file size (10MB max)
        if (file.size > 10 * 1024 * 1024) {
          toast({
            title: "Arquivo muito grande",
            description: `${file.name} excede o tamanho máximo de 10MB.`,
            variant: "destructive"
          });
          continue;
        }
        
        // Create FormData
        const formData = new FormData();
        formData.append('file', file);
        formData.append('fieldId', fieldId);
        
        // Upload file
        const response = await fetch('/api/manual-field-files/upload', {
          method: 'POST',
          body: formData,
          credentials: 'include'
        });
        
        if (!response.ok) {
          throw new Error('Erro no upload');
        }
        
        toast({
          title: "Upload concluído!",
          description: `${file.name} foi enviado com sucesso.`
        });
      }
      
      // Invalidate query to refresh file list
      queryClient.invalidateQueries({
        queryKey: ["/api/manual-field-files", fieldId]
      });
      
    } catch (error) {
      toast({
        title: "Erro no upload",
        description: "Não foi possível enviar o arquivo. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  }, [fieldId, toast]);
  
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    multiple: allowMultiple,
    disabled: isUploading
  });
  
  const handleDownload = async (file: ManualFieldFile) => {
    try {
      const response = await fetch(`/api/manual-field-files/${file.id}/download`, {
        credentials: 'include'
      });
      
      if (!response.ok) throw new Error('Download failed');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
    } catch (error) {
      toast({
        title: "Erro no download",
        description: "Não foi possível baixar o arquivo.",
        variant: "destructive"
      });
    }
  };
  
  return (
    <div className="space-y-4">
      {/* Upload Zone */}
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-md p-8 text-center cursor-pointer
          transition-colors hover-elevate
          ${isDragActive ? 'border-primary bg-primary/5' : 'border-border'}
          ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        data-testid={`file-upload-zone-${fieldId}`}
      >
        <input {...getInputProps()} />
        <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
        {isDragActive ? (
          <p className="text-sm text-foreground">Solte os arquivos aqui...</p>
        ) : (
          <>
            <p className="text-sm text-foreground mb-2">
              Arraste e solte arquivos PDF aqui
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              ou clique para selecionar
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isUploading}
              data-testid={`button-select-files-${fieldId}`}
            >
              {isUploading ? "Enviando..." : "Selecionar Arquivos"}
            </Button>
          </>
        )}
      </div>
      
      {/* File List */}
      {files && files.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">
            Arquivos Anexados ({files.length})
          </p>
          <div className="space-y-2">
            {files.map((file) => (
              <Card
                key={file.id}
                className="p-3"
                data-testid={`file-item-${file.id}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <FileText className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {file.fileName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {(file.fileSize / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDownload(file)}
                      data-testid={`button-download-file-${file.id}`}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteFileMutation.mutate(file.id)}
                      disabled={deleteFileMutation.isPending}
                      data-testid={`button-delete-file-${file.id}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
      
      {isLoading && (
        <p className="text-sm text-muted-foreground">Carregando arquivos...</p>
      )}
    </div>
  );
}
