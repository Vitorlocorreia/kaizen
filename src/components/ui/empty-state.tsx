import * as React from "react"
import { cn } from "@/lib/utils"

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
}

export function EmptyState({
  className,
  icon,
  title,
  description,
  action,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-[360px] flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed border-border bg-card p-8 text-center",
        className
      )}
      {...props}
    >
      {icon && (
        <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-[var(--radius-full)] bg-[var(--surface-subtle)] text-[var(--foreground-muted)]">
          {icon}
        </div>
      )}
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm text-[var(--foreground-muted)]">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
