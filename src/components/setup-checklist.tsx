'use client'

import { useState } from 'react'
import { activateOrganization } from '@/lib/onboarding/actions'
import { CheckCircle2, Circle, ArrowRight, Activity, AlertCircle } from 'lucide-react'
import Link from 'next/link'

export function SetupChecklist({ 
  readiness, 
  orgId 
}: { 
  readiness: any, 
  orgId: string 
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleActivate = async () => {
    try {
      setLoading(true)
      setError(null)
      await activateOrganization(orgId)
      window.location.reload()
    } catch (err: any) {
      setError(err.message)
      setLoading(false)
    }
  }

  const items = [
    { key: 'branch', label: 'Create a Branch', href: '/settings/branches' },
    { key: 'business_hours', label: 'Set Business Hours', href: '/settings/branches' },
    { key: 'service', label: 'Create a Service', href: '/settings/services' },
    { key: 'professional', label: 'Add a Professional', href: '/settings/team' },
    { key: 'professional_schedule', label: 'Set Professional Schedule', href: '/settings/team' }
  ]

  return (
    <div className="bg-white border rounded-lg shadow-sm p-6 mb-8">
      <div className="flex items-start gap-4 mb-6">
        <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
          <Activity className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold">Welcome to Kaizen! Let's get you set up.</h2>
          <p className="text-muted-foreground mt-1">Complete the essential steps below to activate your account and start accepting bookings.</p>
        </div>
      </div>

      <div className="grid gap-3 mb-6">
        {items.map(item => {
          const isDone = readiness[item.key]
          return (
            <div key={item.key} className="flex items-center justify-between p-3 border rounded-md bg-zinc-50">
              <div className="flex items-center gap-3">
                {isDone ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                ) : (
                  <Circle className="w-5 h-5 text-zinc-300" />
                )}
                <span className={`font-medium ${isDone ? 'text-zinc-500' : 'text-zinc-900'}`}>
                  {item.label}
                </span>
              </div>
              {!isDone && (
                <Link href={item.href} className="text-sm text-blue-600 font-medium hover:underline flex items-center gap-1">
                  Configure <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          )
        })}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 flex items-center gap-2 rounded-md">
          <AlertCircle className="w-5 h-5" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      <button
        onClick={handleActivate}
        disabled={!readiness.ready || loading}
        className={`w-full py-2.5 rounded-md font-semibold transition-colors ${
          readiness.ready 
            ? 'bg-zinc-900 hover:bg-zinc-800 text-white' 
            : 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
        }`}
      >
        {loading ? 'Activating...' : 'Activate Organization'}
      </button>
    </div>
  )
}
