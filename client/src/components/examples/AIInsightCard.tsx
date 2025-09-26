import { AIInsightCard } from '../AIInsightCard'
import { ThemeProvider } from '../ThemeProvider'

// Mock data para demonstração  
const mockInsights = [
  {
    id: "1",
    type: "positive" as const,
    title: "Crescimento consistente da receita",
    description: "Sua receita cresceu 12% nos últimos 3 meses, mantendo uma tendência positiva estável. O crescimento é sustentável e está alinhado com as melhores práticas do setor.",
    confidence: 0.92,
    category: "Receita",
    action: "Continue investindo nas estratégias atuais de crescimento"
  },
  {
    id: "2", 
    type: "warning" as const,
    title: "Despesas operacionais em alta",
    description: "As despesas operacionais aumentaram 8% no último mês, principalmente devido aos custos com pessoal e infraestrutura. Esse crescimento pode impactar a margem se não for controlado.",
    confidence: 0.85,
    category: "Despesas",
    action: "Revise os contratos de fornecedores e otimize processos operacionais"
  },
  {
    id: "3",
    type: "info" as const,
    title: "Fluxo de caixa sazonal identificado",
    description: "Detectei um padrão sazonal no seu fluxo de caixa, com picos nos meses de março e setembro. Essa informação pode ser útil para planejamento financeiro.",
    confidence: 0.78,
    category: "Fluxo de Caixa"
  },
  {
    id: "4",
    type: "negative" as const,
    title: "Margem de lucro abaixo do benchmark",
    description: "Sua margem líquida de 18% está 5 pontos percentuais abaixo da média do setor de serviços. Isso indica oportunidades de otimização de custos ou aumento de preços.",
    confidence: 0.89,
    category: "Lucratividade", 
    action: "Analise a estrutura de custos e considere reajustes de preços"
  }
]

export default function AIInsightCardExample() {
  return (
    <ThemeProvider>
      <div className="p-4 max-w-4xl mx-auto space-y-6">
        <h2 className="text-2xl font-semibold mb-6">Insights da IA</h2>
        
        <AIInsightCard 
          insights={mockInsights}
          title="Análises Inteligentes dos seus Dados"
        />
        
        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <h3 className="font-medium mb-2">Como funciona a IA:</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Analisa automaticamente seus dados financeiros</li>
            <li>• Identifica padrões e tendências importantes</li>
            <li>• Compara com benchmarks do mercado</li>
            <li>• Sugere ações específicas para melhorar performance</li>
            <li>• Nível de confiança baseado na qualidade dos dados</li>
          </ul>
        </div>
      </div>
    </ThemeProvider>
  )
}