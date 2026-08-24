import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--shadow-elevation-1)] hover:bg-[var(--primary-hover)] active:bg-[var(--primary-active)]",
        outline:
          "border-border bg-background shadow-[var(--shadow-elevation-1)] hover:bg-[var(--surface-subtle)] hover:text-foreground aria-expanded:bg-[var(--surface-subtle)] aria-expanded:text-foreground",
        secondary:
          "bg-[var(--primary-soft)] text-[var(--primary-active)] hover:bg-[var(--primary-soft-hover)] aria-expanded:bg-[var(--primary-soft)]",
        ghost:
          "hover:bg-[var(--surface-subtle)] hover:text-foreground aria-expanded:bg-[var(--surface-subtle)] aria-expanded:text-foreground",
        destructive:
          "bg-[var(--danger-soft)] text-[var(--danger)] hover:bg-[var(--danger-soft)]/80 focus-visible:border-[var(--danger)]/40 focus-visible:ring-[var(--danger)]/20",
        link:
          "text-[var(--interactive)] underline-offset-4 hover:underline hover:text-[var(--interactive-hover)]",
      },
      size: {
        default:
          "h-9 gap-1.5 px-3 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        xs: "h-7 gap-1 rounded-[var(--radius-xs)] px-2 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 rounded-[var(--radius-xs)] px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 gap-2 px-4",
        xl: "h-11 gap-2 px-5 text-base",
        icon: "size-9",
        "icon-xs": "size-7 rounded-[var(--radius-xs)] [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 rounded-[var(--radius-xs)]",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

interface ButtonProps
  extends ButtonPrimitive.Props,
    VariantProps<typeof buttonVariants> {
  loading?: boolean
}

function Button({
  className,
  variant = "default",
  size = "default",
  loading = false,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      disabled={loading || disabled}
      aria-busy={loading}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {loading && (
        <Loader2 className="animate-spin [animation-duration:700ms]" aria-hidden />
      )}
      {children}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
