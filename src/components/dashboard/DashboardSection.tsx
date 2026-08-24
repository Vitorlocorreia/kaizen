import * as React from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export interface DashboardSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  description?: string
  action?: React.ReactNode
  children: React.ReactNode
  headerClassName?: string
  contentClassName?: string
}

export function DashboardSection({
  title,
  description,
  action,
  children,
  className,
  headerClassName,
  contentClassName,
  ...props
}: DashboardSectionProps) {
  return (
    <Card
      className={cn(
        'relative overflow-hidden border-[var(--border)] bg-[var(--surface)] shadow-xs transition-colors',
        className
      )}
      {...props}
    >
      <CardHeader
        className={cn(
          'flex flex-row items-start justify-between gap-4 p-5 pb-3 sm:pb-4 border-b border-[var(--border-subtle)]/60',
          headerClassName
        )}
      >
        <div className="space-y-1">
          <CardTitle className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
            {title}
          </CardTitle>
          {description && (
            <CardDescription className="text-xs text-[var(--foreground-muted)] line-clamp-2">
              {description}
            </CardDescription>
          )}
        </div>

        {action && <div className="shrink-0 pt-0.5">{action}</div>}
      </CardHeader>

      <CardContent className={cn('p-5', contentClassName)}>
        {children}
      </CardContent>
    </Card>
  )
}
