import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        // Base layout — h-9 desktop (36px rendered but with py it's ~40px effective)
        // Touch-safe: on mobile this becomes min-h-[44px] via responsive variant below
        "h-9 w-full min-w-0 rounded-[var(--radius-sm)] border border-input bg-transparent px-3 py-2",
        "text-sm transition-colors outline-none",
        "placeholder:text-[var(--foreground-subtle)]",
        // Focus
        "focus-visible:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--primary)]/20",
        // Error
        "aria-invalid:border-[var(--danger)] aria-invalid:ring-2 aria-invalid:ring-[var(--danger)]/20",
        // Disabled
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-[var(--surface-subtle)] disabled:opacity-60",
        // File input
        "file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        // Mobile touch target — at least 44px on small screens
        "sm:h-9 max-sm:h-11",
        className
      )}
      {...props}
    />
  )
}

export { Input }
