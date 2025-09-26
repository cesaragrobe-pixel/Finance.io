import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react"

interface MetricCardProps {
  title: string
  value: string
  change?: number
  changeLabel?: string
  icon: LucideIcon
  description?: string
  color?: "primary" | "success" | "warning" | "destructive"
}

export function MetricCard({ 
  title, 
  value, 
  change, 
  changeLabel, 
  icon: Icon, 
  description,
  color = "primary" 
}: MetricCardProps) {
  const getChangeIcon = () => {
    if (change === undefined) return null
    return change >= 0 ? TrendingUp : TrendingDown
  }

  const getChangeColor = () => {
    if (change === undefined) return ""
    return change >= 0 ? "text-chart-2" : "text-chart-4"
  }

  const getIconColor = () => {
    switch (color) {
      case "success":
        return "text-chart-2"
      case "warning":
        return "text-chart-3"
      case "destructive":
        return "text-chart-4"
      default:
        return "text-primary"
    }
  }

  const ChangeIcon = getChangeIcon()

  return (
    <Card className="hover-elevate" data-testid={`metric-card-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Icon className={`h-5 w-5 ${getIconColor()}`} />
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
          </div>
          {change !== undefined && (
            <Badge variant="outline" className={getChangeColor()}>
              {ChangeIcon && <ChangeIcon className="w-3 h-3 mr-1" />}
              {change > 0 ? "+" : ""}{change.toFixed(1)}%
            </Badge>
          )}
        </div>
        <div className="mt-3">
          <h3 className="text-2xl font-bold text-foreground" data-testid={`metric-value-${title.toLowerCase().replace(/\s+/g, '-')}`}>
            {value}
          </h3>
          {(description || changeLabel) && (
            <div className="mt-1 flex flex-col gap-1">
              {description && (
                <p className="text-xs text-muted-foreground">{description}</p>
              )}
              {changeLabel && (
                <p className="text-xs text-muted-foreground">{changeLabel}</p>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}