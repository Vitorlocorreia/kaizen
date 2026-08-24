'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { useTenant } from '@/lib/tenant'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { 
  ChevronDown, 
  Calendar, 
  Users, 
  LayoutDashboard, 
  LogOut, 
  Building, 
  Store, 
  Briefcase, 
  Scissors, 
  BarChart3,
  Bell,
  CreditCard,
} from 'lucide-react'
import { logout } from '@/app/(auth)/login/actions'
import { cn } from '@/lib/utils'

interface SidebarProps {
  onNavigate?: () => void
  className?: string
}

export function Sidebar({ onNavigate, className }: SidebarProps) {
  const pathname = usePathname()
  const { 
    activeOrganization, 
    organizations, 
    setActiveOrganization,
    activeBranch,
    branches,
    setActiveBranch
  } = useTenant()

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/agenda', label: 'Agenda', icon: Calendar },
    { href: '/customers', label: 'Clientes', icon: Users },
  ]

  const managementItems = [
    { href: '/finance', label: 'Financeiro', icon: CreditCard },
    { href: '/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/team', label: 'Equipe', icon: Briefcase },
    { href: '/services', label: 'Serviços', icon: Scissors },
    { href: '/notifications', label: 'Notificações', icon: Bell },
    { href: '/settings/branches', label: 'Unidades', icon: Store },
    { href: '/settings/organization', label: 'Configurações', icon: Building },
  ]

  return (
    <div
      className={cn(
        "flex h-full flex-col bg-[var(--dark-surface)] text-[var(--dark-foreground)] border-r border-[var(--dark-border)]",
        className
      )}
    >
      {/* Brand Header */}
      <div className="flex h-14 items-center gap-3 border-b border-[var(--dark-border)] px-5">
        <div className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--accent-brand)] text-white font-bold text-sm">
          K
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold tracking-tight text-[var(--dark-foreground)]">Kaizen</span>
          <span className="text-[10px] uppercase tracking-wider text-[var(--dark-muted)]">Gestão & Agenda</span>
        </div>
      </div>

      {/* Tenant Context Selectors */}
      <div className="p-3 border-b border-[var(--dark-border)] flex flex-col gap-2 bg-[var(--dark-surface-elevated)]/20">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex h-9 w-full items-center justify-between rounded-[var(--radius-sm)] border border-[var(--dark-border)] bg-[var(--dark-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--dark-foreground)] transition-colors hover:border-[var(--accent-brand)]/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-brand)] disabled:opacity-50">
            <span className="flex items-center truncate">
              <Building className="mr-2 h-3.5 w-3.5 shrink-0 text-[var(--accent-brand)]" />
              <span className="truncate">{activeOrganization?.name || 'Selecione a Org...'}</span>
            </span>
            <ChevronDown className="h-3.5 w-3.5 opacity-50 shrink-0" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56 bg-[var(--dark-surface-elevated)] border-[var(--dark-border)] text-[var(--dark-foreground)]">
            {organizations.map((org) => (
              <DropdownMenuItem
                key={org.id}
                onClick={() => {
                  setActiveOrganization(org)
                  onNavigate?.()
                }}
                className="hover:bg-[var(--dark-border)] hover:text-white cursor-pointer"
              >
                {org.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger 
            disabled={!activeOrganization || branches.length === 0}
            className="flex h-9 w-full items-center justify-between rounded-[var(--radius-sm)] border border-[var(--dark-border)] bg-[var(--dark-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--dark-foreground)] transition-colors hover:border-[var(--accent-brand)]/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-brand)] disabled:opacity-50"
          >
            <span className="flex items-center truncate">
              <Store className="mr-2 h-3.5 w-3.5 shrink-0 text-[var(--accent-brand)]" />
              <span className="truncate">{activeBranch?.name || 'Todas as Unidades'}</span>
            </span>
            <ChevronDown className="h-3.5 w-3.5 opacity-50 shrink-0" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56 bg-[var(--dark-surface-elevated)] border-[var(--dark-border)] text-[var(--dark-foreground)]">
            <DropdownMenuItem 
              onClick={() => {
                setActiveBranch(null)
                onNavigate?.()
              }}
              className="hover:bg-[var(--dark-border)] hover:text-white cursor-pointer"
            >
              Todas as Unidades
            </DropdownMenuItem>
            {branches.map((branch) => (
              <DropdownMenuItem
                key={branch.id}
                onClick={() => {
                  setActiveBranch(branch)
                  onNavigate?.()
                }}
                className="hover:bg-[var(--dark-border)] hover:text-white cursor-pointer"
              >
                {branch.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Navigation items */}
      <nav className="flex-1 p-3 flex flex-col gap-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "group flex items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2 text-xs font-medium transition-all",
                isActive
                  ? "bg-white/[0.04] text-[var(--dark-foreground)] font-semibold border-l-2 border-[var(--accent-brand)] pl-2.5 shadow-xs"
                  : "text-[var(--dark-muted)] hover:bg-white/[0.02] hover:text-[var(--dark-foreground)] border-l-2 border-transparent pl-2.5"
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0 transition-colors", isActive ? "text-[var(--accent-brand)]" : "text-[var(--dark-muted)] group-hover:text-[var(--dark-foreground)]")} />
              <span>{item.label}</span>
            </Link>
          )
        })}

        <div className="mt-3.5 mb-1 px-3 text-[10px] font-semibold uppercase tracking-wider text-[var(--dark-muted)]/60">
          Gestão
        </div>

        {managementItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "group flex items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2 text-xs font-medium transition-all",
                isActive
                  ? "bg-white/[0.04] text-[var(--dark-foreground)] font-semibold border-l-2 border-[var(--accent-brand)] pl-2.5 shadow-xs"
                  : "text-[var(--dark-muted)] hover:bg-white/[0.02] hover:text-[var(--dark-foreground)] border-l-2 border-transparent pl-2.5"
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0 transition-colors", isActive ? "text-[var(--accent-brand)]" : "text-[var(--dark-muted)] group-hover:text-[var(--dark-foreground)]")} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Footer / Logout */}
      <div className="p-3 border-t border-[var(--dark-border)]">
        <form action={logout}>
          <Button 
            variant="ghost" 
            className="w-full justify-start text-[var(--danger)] hover:bg-[var(--danger-soft)]/20 hover:text-[var(--danger)] text-xs h-9"
          >
            <LogOut className="mr-2 h-4 w-4" /> Sair
          </Button>
        </form>
      </div>
    </div>
  )
}
