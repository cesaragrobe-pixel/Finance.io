import { MetricCard } from '../MetricCard'
import { DollarSign, TrendingUp, Users, BarChart3 } from 'lucide-react'
import { ThemeProvider } from '../ThemeProvider'

export default function MetricCardExample() {
  return (
    <ThemeProvider>
      <div className="p-4 space-y-4">
        <h2 className="text-xl font-semibold mb-4">Cards de Métricas Financeiras</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <MetricCard
            title="Receita Total"
            value="R$ 450.000"
            change={12.5}
            changeLabel="vs mês anterior"
            icon={DollarSign}
            color="success"
            description="Acumulado no trimestre"
          />
          <MetricCard
            title="Margem Líquida"
            value="23,4%"
            change={-2.1}
            changeLabel="vs mês anterior"
            icon={TrendingUp}
            color="warning"
          />
          <MetricCard
            title="Despesas Operacionais"
            value="R$ 180.000"
            change={5.8}
            changeLabel="vs mês anterior"
            icon={BarChart3}
            color="destructive"
          />
          <MetricCard
            title="Clientes Ativos"
            value="1.247"
            icon={Users}
            description="Base de clientes atual"
          />
        </div>
      </div>
    </ThemeProvider>
  )
}