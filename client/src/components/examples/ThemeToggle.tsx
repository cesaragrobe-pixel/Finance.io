import { ThemeToggle } from '../ThemeToggle'
import { ThemeProvider } from '../ThemeProvider'

export default function ThemeToggleExample() {
  return (
    <ThemeProvider>
      <div className="p-4 space-y-4">
        <h2 className="text-xl font-semibold">Theme Toggle</h2>
        <p>Botão para alternar entre temas claro, escuro e sistema</p>
        <div className="flex items-center gap-4">
          <span>Clique para alternar o tema:</span>
          <ThemeToggle />
        </div>
      </div>
    </ThemeProvider>
  )
}