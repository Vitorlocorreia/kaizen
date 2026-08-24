import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { 
  CalendarClock, 
  CheckCircle2, 
  UserCheck, 
  Scissors, 
  CheckCheck, 
  XCircle, 
  UserX, 
  DollarSign, 
  Clock, 
  AlertCircle,
  LucideIcon
} from "lucide-react"

export type UIStatus =
  | "scheduled"
  | "confirmed"
  | "arrived"
  | "checked_in"
  | "in_service"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "no_show"
  | "paid"
  | "pending"
  | "failed"
  | "active"
  | "inactive"
  | string

interface StatusConfig {
  label: string
  variant: "default" | "secondary" | "destructive" | "outline" | "ghost" | "success" | "warning" | "danger" | "info"
  icon?: LucideIcon
}

const statusMap: Record<string, StatusConfig> = {
  scheduled: {
    label: "Agendado",
    variant: "info",
    icon: CalendarClock,
  },
  confirmed: {
    label: "Confirmado",
    variant: "default",
    icon: CheckCircle2,
  },
  arrived: {
    label: "Chegou",
    variant: "warning",
    icon: UserCheck,
  },
  checked_in: {
    label: "Em atendimento",
    variant: "warning",
    icon: Scissors,
  },
  in_service: {
    label: "Em atendimento",
    variant: "warning",
    icon: Scissors,
  },
  in_progress: {
    label: "Em atendimento",
    variant: "warning",
    icon: Scissors,
  },
  completed: {
    label: "Concluído",
    variant: "success",
    icon: CheckCheck,
  },
  cancelled: {
    label: "Cancelado",
    variant: "danger",
    icon: XCircle,
  },
  no_show: {
    label: "Não compareceu",
    variant: "danger",
    icon: UserX,
  },
  paid: {
    label: "Pago",
    variant: "success",
    icon: DollarSign,
  },
  pending: {
    label: "Pendente",
    variant: "warning",
    icon: Clock,
  },
  failed: {
    label: "Falhou",
    variant: "danger",
    icon: AlertCircle,
  },
  active: {
    label: "Ativo",
    variant: "success",
    icon: CheckCircle2,
  },
  at_risk: {
    label: "Em Risco",
    variant: "warning",
    icon: AlertCircle,
  },
  new: {
    label: "Novo",
    variant: "info",
    icon: CalendarClock,
  },
  inactive: {
    label: "Inativo",
    variant: "outline",
    icon: XCircle,
  },
}

export interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: UIStatus
  showIcon?: boolean
  customLabel?: string
}

export function StatusBadge({
  status,
  showIcon = true,
  customLabel,
  className,
  ...props
}: StatusBadgeProps) {
  const config = statusMap[status] || {
    label: customLabel || status,
    variant: "outline",
  }

  const Icon = config.icon
  const displayLabel = customLabel || config.label

  return (
    <Badge
      variant={config.variant}
      className={cn("font-medium select-none", className)}
      {...props}
    >
      {showIcon && Icon && <Icon className="mr-1 h-3 w-3" />}
      {displayLabel}
    </Badge>
  )
}
