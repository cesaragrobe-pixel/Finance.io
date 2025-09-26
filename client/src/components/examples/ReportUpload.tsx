import { ReportUpload } from '../ReportUpload'
import { ThemeProvider } from '../ThemeProvider'

export default function ReportUploadExample() {
  return (
    <ThemeProvider>
      <div className="p-4 max-w-4xl mx-auto">
        <h2 className="text-2xl font-semibold mb-6">Upload de Relatórios</h2>
        <ReportUpload />
        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <h3 className="font-medium mb-2">Como funciona:</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Arraste arquivos PDF para a área de upload</li>
            <li>• A IA processa automaticamente os documentos</li>
            <li>• Dados são extraídos e validados em tempo real</li>
            <li>• Relatórios são gerados automaticamente</li>
          </ul>
        </div>
      </div>
    </ThemeProvider>
  )
}