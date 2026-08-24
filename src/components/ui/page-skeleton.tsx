import { Skeleton } from "@/components/ui/skeleton"

export function PageSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-in fade-in-50">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-32 rounded-xl" />
        <Skeleton className="h-32 rounded-xl" />
        <Skeleton className="h-32 rounded-xl hidden md:block" />
        <Skeleton className="h-32 rounded-xl hidden lg:block" />
      </div>
      <div className="flex-1">
        <Skeleton className="h-[400px] w-full rounded-xl" />
      </div>
    </div>
  )
}
