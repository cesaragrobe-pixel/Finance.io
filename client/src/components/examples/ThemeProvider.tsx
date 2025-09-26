import { ThemeProvider } from '../ThemeProvider'

export default function ThemeProviderExample() {
  return (
    <ThemeProvider>
      <div className="p-4 space-y-4">
        <h2 className="text-xl font-semibold">Theme Provider</h2>
        <p>Este componente gerencia o tema da aplicação (claro/escuro/sistema)</p>
        <div className="p-4 bg-background border rounded-lg">
          <p className="text-foreground">Texto que adapta ao tema</p>
          <div className="mt-2 p-2 bg-card border rounded">
            <p className="text-card-foreground">Conteúdo do card</p>
          </div>
        </div>
      </div>
    </ThemeProvider>
  )
}