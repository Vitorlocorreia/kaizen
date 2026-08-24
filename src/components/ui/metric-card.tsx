import * as React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"

export interface MetricCardProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string
  value: string | number
  description?: string
  trend?: "up" | "down" | "neutral"
  delta?: string | number
  deltaLabel?: string
  icon?: React.ReactNode
}

export function MetricCard({
  label,
  value,
  description,
  trend,
  delta,
  deltaLabel,
  icon,
  className,
  ...props
}: MetricCardProps) {
  return (
    <Card
      className={cn(
        "relative overflow-hidden transition-all hover:border-[var(--border-strong)]",
        className
      )}
      {...props}
    >
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground-muted)]">
            {label}
          </span>
          {icon && (
            <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--surface-subtle)] text-[var(--foreground-muted)]">
              {icon}
            </div>
          )}
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {value}
          </span>
        </div>

        {(delta !== undefined || description) && (
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-[var(--foreground-muted)]">
            {delta !== undefined && (
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 font-medium",
                  trend === "up" && "text-[var(--success)]",
                  trend === "down" && "text-[var(--danger)]",
                  trend === "neutral" && "text-[var(--foreground-subtle)]"
                )}
              >
                {trend === "up" && <TrendingUp className="h-3.5 w-3.5" />}
                {trend === "down" && <TrendingDown className="h-3.5 w-3.5" />}
                {trend === "neutral" && <Minus className="h-3.5 w-3.5" />}
                {delta}
              </span>
            )}
            {deltaLabel && <span>{deltaLabel}</span>}
            {description && !deltaLabel && <span>{description}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
