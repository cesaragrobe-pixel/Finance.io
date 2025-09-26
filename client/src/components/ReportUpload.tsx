import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Upload, File, X, CheckCircle, AlertCircle, Loader2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

interface UploadedFile {
  id: string
  file: File
  status: "uploading" | "processing" | "success" | "error"
  progress: number
  error?: string
}

export function ReportUpload() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles = acceptedFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      status: "uploading" as const,
      progress: 0,
    }))
    
    setUploadedFiles(prev => [...prev, ...newFiles])
    
    // Simular upload e processamento
    newFiles.forEach(uploadedFile => {
      simulateUpload(uploadedFile.id)
    })
    
    console.log("Arquivos enviados:", acceptedFiles.map(f => f.name))
  }, [])

  const simulateUpload = (fileId: string) => {
    // Simular progresso de upload
    const interval = setInterval(() => {
      setUploadedFiles(prev => 
        prev.map(f => {
          if (f.id === fileId && f.status === "uploading") {
            const newProgress = Math.min(f.progress + 10, 100)
            if (newProgress === 100) {
              clearInterval(interval)
              // Simular processamento IA
              setTimeout(() => {
                setUploadedFiles(prevFiles => 
                  prevFiles.map(file => 
                    file.id === fileId 
                      ? { ...file, status: "processing", progress: 0 }
                      : file
                  )
                )
                simulateProcessing(fileId)
              }, 500)
              return { ...f, status: "processing" as const, progress: 0 }
            }
            return { ...f, progress: newProgress }
          }
          return f
        })
      )
    }, 200)
  }

  const simulateProcessing = (fileId: string) => {
    // Simular processamento da IA
    const interval = setInterval(() => {
      setUploadedFiles(prev => 
        prev.map(f => {
          if (f.id === fileId && f.status === "processing") {
            const newProgress = Math.min(f.progress + 15, 100)
            if (newProgress === 100) {
              clearInterval(interval)
              // Simular resultado (90% sucesso, 10% erro para demonstração)
              const isSuccess = Math.random() > 0.1
              return { 
                ...f, 
                status: isSuccess ? "success" as const : "error" as const,
                progress: 100,
                error: isSuccess ? undefined : "Não foi possível extrair dados do PDF"
              }
            }
            return { ...f, progress: newProgress }
          }
          return f
        })
      )
    }, 300)
  }

  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId))
    console.log("Arquivo removido:", fileId)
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