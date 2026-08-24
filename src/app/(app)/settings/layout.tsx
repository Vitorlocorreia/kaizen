import Link from 'next/link'
import { Building2, Palette, GitBranch, Briefcase, Users, CreditCard, Bell, Globe } from 'lucide-react'
import { headers } from 'next/headers'

export default async function SettingsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const headersList = await headers()
  const pathname = headersList.get('x-invoke-path') || ''

  const links = [
    { name: 'General', href: '/settings/general', icon: Building2 },
    { name: 'Branding', href: '/settings/branding', icon: Palette },
    { name: 'Branches', href: '/settings/branches', icon: GitBranch },
    { name: 'Services', href: '/settings/services', icon: Briefcase },
    { name: 'Team', href: '/settings/team', icon: Users },
    { name: 'Finance', href: '/settings/finance', icon: CreditCard },
    { name: 'Notifications', href: '/settings/notifications', icon: Bell },
    { name: 'Public Booking', href: '/settings/public-booking', icon: Globe },
  ]

  return (
    <div className="flex flex-col md:flex-row gap-8">
      <aside className="w-full md:w-64 shrink-0">
        <nav className="flex flex-col space-y-1">
          {links.map((link) => {
            const Icon = link.icon
            const isActive = pathname.startsWith(link.href)
            
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive 
                    ? 'bg-zinc-100 text-zinc-900 font-semibold' 
                    : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {link.name}
              </Link>
            )
          })}
        </nav>
      </aside>
      
      <main className="flex-1">
        {children}
      </main>
    </div>
  )
}
