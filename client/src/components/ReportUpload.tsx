import { useState, useCallback, useEffect } from "react"
import { useDropzone } from "react-dropzone"
import { Upload, File, X, CheckCircle, AlertCircle, Loader2, Eye, Download } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiRequest } from "@/lib/queryClient"
import { useToast } from "@/hooks/use-toast"

// Componente simples para preview de PDF (substituir por react-pdf quando implementar upload real)
function PDFPreview({ file }: { file: File }) {
  const [previewUrl, setPreviewUrl] = useState<string>("")
  
  useEffect(() => {
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    
    return () => {
      URL.revokeObjectURL(url)
    }
  }, [file])
  
  return (
    <div className="w-full h-96 border rounded-lg overflow-hidden bg-muted">
      <iframe
        src={previewUrl}
        className="w-full h-full"
        title={`Preview de ${file.name}`}
      />
    </div>
  )
}

interface UploadedFile {
  id: string
  file: File
  status: "uploading" | "processing" | "success" | "error"
  progress: number
  error?: string
  document?: {
    id: string
    fileName: string
    fileSize: number
    status: string
    createdAt: string
  }
}

export function ReportUpload() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const { toast } = useToast()
  const queryClient = useQueryClient()
  
  // Query para buscar documentos existentes
  const { data: documentsData, isLoading: documentsLoading } = useQuery({
    queryKey: ['/api/documents'],
    enabled: true
  })
  
  // Mutation para deletar documentos
  const deleteDocumentMutation = useMutation({
    mutationFn: async (documentId: string) => {
      const response = await fetch(`/api/documents/${documentId}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (!response.ok) {
        throw new Error('Erro ao deletar documento')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/documents'] })
      toast({
        title: "Documento removido",
        description: "O documento foi removido com sucesso.",
      })
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Erro ao remover documento",
        description: error?.message || "Erro interno do servidor",
      })
    }
  })

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles = acceptedFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      status: "uploading" as const,
      progress: 0,
    }))
    
    setUploadedFiles(prev => [...prev, ...newFiles])
    
    // Upload real para cada arquivo
    newFiles.forEach(uploadedFile => {
      uploadFileToServer(uploadedFile)
    })
    
    toast({
      title: "Upload iniciado",
      description: `${acceptedFiles.length} arquivo(s) enviado(s) para processamento.`,
    })
  }, [toast])

  // Upload real para o servidor
  const uploadFileToServer = async (uploadedFile: UploadedFile) => {
    try {
      // Progresso de upload
      const progressInterval = setInterval(() => {
        setUploadedFiles(prev => 
          prev.map(f => {
            if (f.id === uploadedFile.id && f.status === "uploading") {
              const newProgress = Math.min(f.progress + 20, 90) // Parar em 90% para aguardar resposta
              return { ...f, progress: newProgress }
            }
            return f
          })
        )
      }, 200)
      
      // Upload real para o backend com FormData
      const formData = new FormData();
      formData.append('file', uploadedFile.file);
      formData.append('reportType', 'DRE'); // TODO: Permitir seleção pelo usuário
      
      const response = await fetch('/api/documents/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData // Enviar arquivo binário real
      })
      
      clearInterval(progressInterval)
      
      if (!response.ok) {
        throw new Error('Erro no upload')
      }
      
      const result = await response.json()
      
      // Upload concluído com sucesso
      setUploadedFiles(prev => 
        prev.map(f => 
          f.id === uploadedFile.id 
            ? { 
                ...f, 
                status: "success", 
                progress: 100,
                document: result.document 
              }
            : f
        )
      )
      
      // Invalidar query de documentos para atualizar lista
      queryClient.invalidateQueries({ queryKey: ['/api/documents'] })
      
      toast({
        title: "Upload concluído",
        description: `${uploadedFile.file.name} foi enviado com sucesso.`,
      })
      
    } catch (error) {
      setUploadedFiles(prev => 
        prev.map(f => 
          f.id === uploadedFile.id 
            ? { ...f, status: "error", error: "Erro no upload", progress: 0 }
            : f
        )
      )
      
      toast({
        variant: "destructive",
        title: "Erro no upload",
        description: `Falha ao enviar ${uploadedFile.file.name}`,
      })
    }
  }

  // Remover arquivos da lista local após upload bem-sucedido
  const clearCompletedUploads = () => {
    setUploadedFiles(prev => 
      prev.filter(f => f.status === "uploading" || f.status === "processing")
    )
  }
  
  // Executar limpeza após 5 segundos do último upload bem-sucedido
  useEffect(() => {
    const completedFiles = uploadedFiles.filter(f => f.status === "success")
    if (completedFiles.length > 0) {
      const timer = setTimeout(clearCompletedUploads, 5000)
      return () => clearTimeout(timer)
    }
  }, [uploadedFiles])

  const removeFile = (fileId: string) => {
    const file = uploadedFiles.find(f => f.id === fileId)
    
    if (file?.document?.id) {
      // Se o arquivo já foi processado e salvo, remover do servidor
      deleteDocumentMutation.mutate(file.document.id)
    }
    
    // Remover da lista local
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId))
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    multiple: true
  })

  const getStatusIcon = (status: UploadedFile["status"]) => {
    switch (status) {
      case "uploading":
      case "processing":
        return <Loader2 className="h-4 w-4 animate-spin" />
      case "success":
        return <CheckCircle className="h-4 w-4 text-chart-2" />
      case "error":
        return <AlertCircle className="h-4 w-4 text-chart-4" />
    }
  }

  const getStatusText = (status: UploadedFile["status"]) => {
    switch (status) {
      case "uploading":
        return "Enviando..."
      case "processing":
        return "Processando IA..."
      case "success":
        return "Processado com sucesso"
      case "error":
        return "Erro no processamento"
    }
  }

  const getStatusColor = (status: UploadedFile["status"]) => {
    switch (status) {
      case "uploading":
      case "processing":
        return "outline"
      case "success":
        return "secondary"
      case "error":
        return "destructive"
    }
  }

  return (
    <div className="space-y-6">
      {/* Área de Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload de Relatórios Financeiros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div
            {...getRootProps()}
            className={`
              border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
              ${isDragActive 
                ? "border-primary bg-primary/5" 
                : "border-muted-foreground/25 hover:border-primary/50 hover:bg-accent/50"
              }
            `}
            data-testid="dropzone-upload"
          >
            <input {...getInputProps()} />
            <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            {isDragActive ? (
              <p className="text-lg font-medium text-primary">Solte os arquivos aqui...</p>
            ) : (
              <div>
                <p className="text-lg font-medium mb-2">
                  Arraste seus relatórios PDF aqui ou clique para selecionar
                </p>
                <p className="text-sm text-muted-foreground">
                  Aceita arquivos PDF (DRE, Balanço Patrimonial, Fluxo de Caixa, etc.)
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Lista de Arquivos Enviados */}
      {uploadedFiles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Arquivos Enviados ({uploadedFiles.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {uploadedFiles.map((uploadedFile) => (
                <div key={uploadedFile.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                  <File className="h-8 w-8 text-primary flex-shrink-0" />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium truncate">
                        {uploadedFile.file.name}
                      </p>
                      <div className="flex items-center gap-2">
                        <Badge variant={getStatusColor(uploadedFile.status)}>
                          {getStatusIcon(uploadedFile.status)}
                          {getStatusText(uploadedFile.status)}
                        </Badge>
                        
                        {/* Botão de Preview */}
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              data-testid={`button-preview-${uploadedFile.id}`}
                              title="Visualizar PDF"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[80vh]">
                            <DialogHeader>
                              <DialogTitle>Preview: {uploadedFile.file.name}</DialogTitle>
                            </DialogHeader>
                            <PDFPreview file={uploadedFile.file} />
                          </DialogContent>
                        </Dialog>
                        
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFile(uploadedFile.id)}
                          className="h-6 w-6"
                          data-testid={`button-remove-${uploadedFile.id}`}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {(uploadedFile.status === "uploading" || uploadedFile.status === "processing") && (
                      <div className="space-y-1">
                        <Progress value={uploadedFile.progress} className="h-2" />
                        <p className="text-xs text-muted-foreground">
                          {uploadedFile.progress}% - {uploadedFile.status === "uploading" ? "Enviando arquivo" : "Processando com IA"}
                        </p>
                      </div>
                    )}
                    
                    {uploadedFile.error && (
                      <p className="text-xs text-destructive mt-1">
                        {uploadedFile.error}
                      </p>
                    )}
                    
                    <p className="text-xs text-muted-foreground">
                      {(uploadedFile.file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}