import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export interface CardSkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  count?: number
  variant?: "metric" | "default"
}

export function CardSkeleton({
  count = 3,
  variant = "default",
  className,
  ...props
}: CardSkeletonProps) {
  return (
    <div
      className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}
      {...props}
    >
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i} className="overflow-hidden">
          <CardContent className="p-5">
            {variant === "metric" ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-3.5 w-24 rounded-[var(--radius-xs)]" />
                  <Skeleton className="h-8 w-8 rounded-[var(--radius-sm)]" />
                </div>
                <Skeleton className="h-8 w-32 rounded-[var(--radius-xs)]" />
                <Skeleton className="h-3.5 w-20 rounded-[var(--radius-xs)]" />
              </div>
            ) : (
              <div className="space-y-3">
                <Skeleton className="h-4 w-3/4 rounded-[var(--radius-xs)]" />
                <Skeleton className="h-3.5 w-full rounded-[var(--radius-xs)]" />
                <Skeleton className="h-3.5 w-2/3 rounded-[var(--radius-xs)]" />
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
