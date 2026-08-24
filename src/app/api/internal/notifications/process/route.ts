import { NextResponse } from 'next/server'
import { processNotificationBatch } from '@/lib/notifications/internal'
import { randomUUID } from 'crypto'

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const token = authHeader.split(' ')[1]
    const secret = process.env.CRON_SECRET

    if (!secret || token !== secret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const workerId = `worker-${randomUUID()}`
    const result = await processNotificationBatch(workerId)

    return NextResponse.json({ success: true, workerId, result })
  } catch (error) {
    console.error('[Notification Worker Endpoint] Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
