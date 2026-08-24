import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import path from 'path';
import { runEnvSafeguard } from './tests/utils/env-safeguard';

// Read from default ".env.test"
dotenv.config({ path: path.resolve(__dirname, '.env.test') });

// Safeguard against running E2E tests against production DB
runEnvSafeguard();

export default defineConfig({
  testDir: './e2e',
  timeout: 60000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3002',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npm run dev -- -p 3002',
    url: 'http://localhost:3002',
    reuseExistingServer: false,
    env: {
      APP_ENV: process.env.APP_ENV!,
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL!,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY!,
      DATABASE_URL: process.env.DATABASE_URL!,
      SUPABASE_PROJECT_REF: process.env.SUPABASE_PROJECT_REF!,
      // Prevent Next.js from loading .env.local during Playwright tests
      // by shadowing its values with the test-specific ones above.
      // Next.js reads env files in priority order; process.env set here wins.
    },
    stdout: 'pipe',
    stderr: 'pipe',
  },
});
