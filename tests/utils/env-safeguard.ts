import * as dotenv from 'dotenv'
import path from 'path'

// Load .env.test specifically
dotenv.config({ path: path.resolve(process.cwd(), '.env.test') })

export function runEnvSafeguard() {
  const env = process.env.APP_ENV
  const projectRef = process.env.SUPABASE_PROJECT_REF

  if (env !== 'test') {
    throw new Error(`[SAFEGUARD] DANGER: APP_ENV is '${env}', expected 'test'. Aborting tests.`)
  }

  // Abort if pointing to production
  if (projectRef === 'utkqixizvrxexjqxnknc' || (process.env.NEXT_PUBLIC_SUPABASE_URL || '').includes('utkqixizvrxexjqxnknc')) {
    throw new Error(`[SAFEGUARD] DANGER: SUPABASE_PROJECT_REF or URL points to production ('utkqixizvrxexjqxnknc'). Aborting tests to prevent destructive operations.`)
  }

  if (!projectRef) {
     throw new Error(`[SAFEGUARD] SUPABASE_PROJECT_REF is missing in .env.test.`)
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
     throw new Error(`[SAFEGUARD] SUPABASE_SERVICE_ROLE_KEY is missing in .env.test.`)
  }

  console.log('[SAFEGUARD] Environment checks passed. Running in test environment:', projectRef)
}
