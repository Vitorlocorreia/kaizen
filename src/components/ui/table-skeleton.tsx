import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export interface TableSkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  rows?: number
  columns?: number
}

export function TableSkeleton({
  rows = 5,
  columns = 4,
  className,
  ...props
}: TableSkeletonProps) {
  return (
    <div
      className={cn(
        "w-full rounded-[var(--radius-md)] border border-border bg-card p-4",
        className
      )}
      {...props}
    >
      {/* Header row */}
      <div className="mb-4 flex items-center gap-4 border-b border-border pb-3">
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton
            key={`header-${i}`}
            className="h-4 flex-1 rounded-[var(--radius-xs)]"
          />
        ))}
      </div>

      {/* Data rows */}
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={`row-${r}`} className="flex items-center gap-4 py-1.5">
            {Array.from({ length: columns }).map((_, c) => (
              <Skeleton
                key={`cell-${r}-${c}`}
                className={cn(
                  "h-4 rounded-[var(--radius-xs)]",
                  c === 0 ? "w-1/3 flex-none" : "flex-1"
                )}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
