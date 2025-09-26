import { FinancialChart } from '../FinancialChart'
import { ThemeProvider } from '../ThemeProvider'

// Mock data para demonstração
const revenueData = [
  { name: 'Jan', value: 320000 },
  { name: 'Fev', value: 285000 },
  { name: 'Mar', value: 410000 },
  { name: 'Abr', value: 378000 },
  { name: 'Mai', value: 450000 },
  { name: 'Jun', value: 520000 },
]

const expenseData = [
  { name: 'Pessoal', value: 180000 },
  { name: 'Marketing', value: 45000 },
  { name: 'Operacional', value: 80000 },
  { name: 'Financeiro', value: 25000 },
]

const cashFlowData = [
  { name: 'Sem 1', value: 45000 },
  { name: 'Sem 2', value: 52000 },
  { name: 'Sem 3', value: 38000 },
  { name: 'Sem 4', value: 61000 },
]

export default function FinancialChartExample() {
  return (
    <ThemeProvider>
      <div className="p-4 space-y-6">
        <h2 className="text-2xl font-semibold mb-6">Gráficos Financeiros</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <FinancialChart
            title="Evolução da Receita"
            data={revenueData}
            type="area"
            color="hsl(var(--chart-1))"
          />
          
          <FinancialChart
            title="Despesas por Categoria"
            data={expenseData}
            type="pie"
          />
          
          <FinancialChart
            title="Fluxo de Caixa Semanal"
            data={cashFlowData}
            type="bar"
            color="hsl(var(--chart-2))"
          />
          
          <FinancialChart
            title="Tendência Mensal"
            data={revenueData}
            type="line"
            color="hsl(var(--chart-3))"
          />
        </div>
      </div>
    </ThemeProvider>
  )
}