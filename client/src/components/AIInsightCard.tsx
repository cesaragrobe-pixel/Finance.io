import { Brain, TrendingUp, AlertTriangle, CheckCircle, Info } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface AIInsight {
  id: string
  type: "positive" | "negative" | "warning" | "info"
  title: string
  description: string
  confidence: number
  category: string
  action?: string
}

interface AIInsightCardProps {
  insights: AIInsight[]
  title?: string
}

export function AIInsightCard({ insights, title = "Insights da IA" }: AIInsightCardProps) {
  const getInsightIcon = (type: AIInsight["type"]) => {
    switch (type) {
      case "positive":
        return <CheckCircle className="h-4 w-4 text-chart-2" />
      case "negative":
        return <TrendingUp className="h-4 w-4 text-chart-4 rotate-180" />
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-chart-3" />
      case "info":
        return <Info className="h-4 w-4 text-chart-1" />
    }
  }

  const getInsightColor = (type: AIInsight["type"]) => {
    switch (type) {
      case "positive":
        return "bg-chart-2/10 border-chart-2/20"
      case "negative":
        return "bg-chart-4/10 border-chart-4/20"
      case "warning":
        return "bg-chart-3/10 border-chart-3/20"
      case "info":
        return "bg-chart-1/10 border-chart-1/20"
    }
  }

  const getBadgeVariant = (confidence: number) => {
    if (confidence >= 0.8) return "default"
    if (confidence >= 0.6) return "secondary"
    return "outline"
  }

  const getConfidenceText = (confidence: number) => {
    return `${Math.round(confidence * 100)}% confiança`
  }

  return (
    <Card data-testid="ai-insights-card">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Brain className="h-5 w-5 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {insights.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Brain className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>Processando dados para gerar insights...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {insights.map((insight) => (
              <div
                key={insight.id}
                className={`p-4 rounded-lg border ${getInsightColor(insight.type)}`}
                data-testid={`insight-${insight.id}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1">
                    {getInsightIcon(insight.type)}
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm">{insight.title}</h4>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {insight.category}
                          </Badge>
                          <Badge variant={getBadgeVariant(insight.confidence)} className="text-xs">
                            {getConfidenceText(insight.confidence)}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {insight.description}
                      </p>
                      {insight.action && (
                        <div className="pt-2">
                          <p className="text-xs font-medium text-foreground">
                            💡 Ação recomendada: <span className="font-normal">{insight.action}</span>
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}