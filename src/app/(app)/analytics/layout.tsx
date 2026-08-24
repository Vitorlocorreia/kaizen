"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

const analyticsTabs = [
  { name: "Visão Geral", href: "/analytics" },
  { name: "Financeiro", href: "/analytics/finance" },
  { name: "CRM", href: "/analytics/crm" },
  { name: "Agenda", href: "/analytics/scheduling" },
]

export default function AnalyticsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Business Intelligence</h2>
        <p className="text-muted-foreground">
          Métricas e indicadores de desempenho da sua unidade.
        </p>
      </div>

      <nav className="flex space-x-2 border-b pb-4 overflow-x-auto">
        {analyticsTabs.map((tab) => (
          <Link
            key={tab.name}
            href={tab.href}
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted",
              pathname === tab.href ? "bg-muted font-semibold text-primary" : "text-muted-foreground"
            )}
          >
            {tab.name}
          </Link>
        ))}
      </nav>

      <div>{children}</div>
    </div>
  )
}
