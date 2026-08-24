import { ReactNode } from "react"
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface MetricCardProps {
  title: string
  value: string | number
  previousValue?: number
  currentValueForDelta?: number
  icon?: ReactNode
  formatAsCurrency?: boolean
  formatAsPercentage?: boolean
  description?: string
  reverseColors?: boolean // e.g. for cancellations, up is bad (red)
}

function formatValue(val: number, currency: boolean, percentage: boolean) {
  if (currency) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val / 100)
  }
  if (percentage) {
    return `${val.toFixed(1)}%`
  }
  return val.toLocaleString('pt-BR')
}

export function MetricCard({ 
  title, 
  value, 
  previousValue, 
  currentValueForDelta,
  icon, 
  formatAsCurrency = false,
  formatAsPercentage = false,
  description,
  reverseColors = false
}: MetricCardProps) {
  
  let deltaNode = null;

  if (previousValue !== undefined && currentValueForDelta !== undefined) {
    if (previousValue === 0) {
      if (currentValueForDelta > 0) {
        deltaNode = (
          <div className={`flex items-center text-sm mt-1 ${reverseColors ? 'text-red-600' : 'text-emerald-600'}`}>
            <ArrowUpIcon className="w-4 h-4 mr-1" />
            <span>+100% (vs período ant.)</span>
          </div>
        )
      } else {
        deltaNode = (
          <div className="flex items-center text-sm text-muted-foreground mt-1">
            <MinusIcon className="w-4 h-4 mr-1" />
            <span>0% (vs período ant.)</span>
          </div>
        )
      }
    } else {
      const diff = currentValueForDelta - previousValue
      const percent = (diff / previousValue) * 100
      
      if (percent > 0) {
        deltaNode = (
          <div className={`flex items-center text-sm mt-1 ${reverseColors ? 'text-red-600' : 'text-emerald-600'}`}>
            <ArrowUpIcon className="w-4 h-4 mr-1" />
            <span>+{percent.toFixed(1)}% (vs período ant.)</span>
          </div>
        )
      } else if (percent < 0) {
        deltaNode = (
          <div className={`flex items-center text-sm mt-1 ${reverseColors ? 'text-emerald-600' : 'text-red-600'}`}>
            <ArrowDownIcon className="w-4 h-4 mr-1" />
            <span>{percent.toFixed(1)}% (vs período ant.)</span>
          </div>
        )
      } else {
        deltaNode = (
          <div className="flex items-center text-sm text-muted-foreground mt-1">
            <MinusIcon className="w-4 h-4 mr-1" />
            <span>0% (vs período ant.)</span>
          </div>
        )
      }
    }
  }

  const displayValue = typeof value === 'number' ? formatValue(value, formatAsCurrency, formatAsPercentage) : value;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        {icon && <div className="text-muted-foreground">{icon}</div>}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{displayValue}</div>
        {deltaNode}
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </CardContent>
    </Card>
  )
}
