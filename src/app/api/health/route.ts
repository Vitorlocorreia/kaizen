import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { logger } from '@/lib/logger'

export async function GET() {
  const supabase = await createClient()

  // Simple query to verify DB is alive
  const { error } = await supabase.from('organizations').select('id').limit(1)

  if (error) {
    logger.error({
      operation: 'health_check',
      result: 'error',
      error
    });
    return NextResponse.json({ status: 'error' }, { status: 503 })
  }

  logger.info({
    operation: 'health_check',
    result: 'success'
  });

  return NextResponse.json({ status: 'ok', timestamp: new Date().toISOString() })
}
