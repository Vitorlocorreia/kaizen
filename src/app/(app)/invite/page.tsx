'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { redeemInvite } from '@/lib/invites/actions'
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import Link from 'next/link'

function InviteProcessor() {
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (!token) {
      setStatus('error')
      setErrorMsg('No token provided in URL.')
      return
    }

    redeemInvite(token)
      .then(() => {
        setStatus('success')
      })
      .catch((err: any) => {
        setStatus('error')
        setErrorMsg(err.message || 'Invalid or expired invite token.')
      })
  }, [token])

  if (status === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white border rounded-lg shadow-sm">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-4" />
        <h2 className="text-xl font-bold">Verifying invite...</h2>
        <p className="text-muted-foreground mt-2">Please wait while we set up your account.</p>
      </div>
    )
  }

  if (status === 'success') {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white border rounded-lg shadow-sm">
        <CheckCircle2 className="w-12 h-12 text-green-500 mb-4" />
        <h2 className="text-xl font-bold">Invite Accepted!</h2>
        <p className="text-muted-foreground mt-2">You have successfully joined the organization.</p>
        <Link href="/dashboard" className="mt-6 px-4 py-2 bg-zinc-900 text-white rounded-md font-medium hover:bg-zinc-800 transition-colors">
          Go to Dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center p-12 bg-white border rounded-lg shadow-sm">
      <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
      <h2 className="text-xl font-bold text-red-700">Invite Failed</h2>
      <p className="text-red-600 mt-2 text-center max-w-sm">{errorMsg}</p>
      <Link href="/dashboard" className="mt-6 px-4 py-2 border border-zinc-200 text-zinc-900 rounded-md font-medium hover:bg-zinc-50 transition-colors">
        Return to Dashboard
      </Link>
    </div>
  )
}

export default function InvitePage() {
  return (
    <div className="max-w-md mx-auto mt-12">
      <Suspense fallback={<div>Loading...</div>}>
        <InviteProcessor />
      </Suspense>
    </div>
  )
}
