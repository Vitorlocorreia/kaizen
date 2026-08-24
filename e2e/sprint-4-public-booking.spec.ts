import { test, expect } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

test.describe('Sprint 4 - Public Booking Experience', () => {
  const ORG_SLUG = 'org-a'
  const ORG_ID = '88b0809f-ba32-4d8a-97c2-1d7d270e3c57'
  const BRANCH_ID = 'c6eaf3e5-e276-48d3-bb5e-d16ab4adaf78' // Branch 1 (Org A)
  const SERVICE_ID = '186e8d93-1da1-4c4a-a8c6-2c0e5f1f9fb8' // Haircut - Organization A
  const EMPLOYEE_ID = '3a8aeed0-cd6f-4eb5-af92-407b1d919c8b' // barber-a
  const randomWeeksOffset = Math.floor(Math.random() * 50) * 7;
  const d = new Date('2026-08-18T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + randomWeeksOffset);
  const TEST_DATE = d.toISOString().split('T')[0];

  test.beforeEach(async () => {
    // Clean up
    await supabase.from('appointments').delete().in('client_name', ['Racer 1', 'Racer 2', 'Spammer', 'Sneaky Customer', 'Master Customer'])
    await supabase.from('customers').delete().in('name', ['Racer 1', 'Racer 2', 'Spammer', 'Sneaky Customer', 'Master Customer'])

    // Ensure barber-a has the service mapped
    await supabase.from('employee_services').upsert({
      employee_profile_id: EMPLOYEE_ID,
      service_id: SERVICE_ID
    })

    // Ensure barber-a is in branch 1
    await supabase.from('employee_branches').upsert({
      employee_profile_id: EMPLOYEE_ID,
      branch_id: BRANCH_ID
    })
  })

  test('Public Flow: Full booking, deduplication isolation, and cancelation', async ({ page }) => {
    // 1. First, create a master customer via API to test deduplication
    await supabase.from('customers').insert({
      organization_id: ORG_ID,
      name: 'Master Customer',
      phone: '(11) 98888-8888',
      normalized_phone: '11988888888'
    })

    // 2. Navigate public flow
    await page.goto(`/${ORG_SLUG}`)
    await expect(page.locator('h1')).toHaveText('Escolha uma unidade')
    await page.click('text=Branch 1')

    await expect(page.locator('h1')).toHaveText('Escolha um serviço')
    await page.click('text=Haircut - Organization A')

    await expect(page.locator('h1')).toHaveText('Escolha um profissional', { timeout: 15000 })
    await page.click('text=barber-a')

    // Find and click the test date
    await expect(page.locator('h1')).toHaveText('Escolha o horário', { timeout: 15000 })
    
    // Wait for hydration before clicking
    await page.waitForTimeout(1000) // Give React a moment to attach event listeners
    await page.click('button:has-text("18")')
    
    // Select the first available slot (since the timeline is dynamic)
    const slotButton = page.locator('button.p-3').first()
    await expect(slotButton).toBeVisible({ timeout: 10000 }) // allow time for network request
    await slotButton.click()

    // 3. Checkout
    await expect(page.locator('h1')).toHaveText('Confirmar Agendamento')
    // Provide a DIFFERENT name but SAME phone
    await page.fill('input[name="name"]', 'Sneaky Customer')
    await page.fill('input[name="phone"]', '(11) 98888-8888')
    await page.click('button[type="submit"]')

    // 4. Success Page (Confirmation)
    await expect(page.locator('h1')).toHaveText('Agendamento Confirmado', { timeout: 10000 })
    
    // Check if token is in URL
    const url = page.url()
    expect(url).toContain('/booking/')
    const rawToken = url.split('/booking/')[1]

    // 5. Verify Database specific requirements
    // Does the raw token exist in DB? NO.
    const { data: apptRow } = await supabase.from('appointments').select('*').eq('cancel_token', rawToken).maybeSingle()
    expect(apptRow).toBeNull() // Column dropped, should fail or return null

    // Is it hashed?
    const { data: hashedAppt } = await supabase.from('appointments').select('*, customers(name)').eq('client_phone', '(11) 98888-8888').single()
    expect(hashedAppt).not.toBeNull()
    expect(hashedAppt.manage_token_hash).not.toEqual(rawToken) // Hash vs Raw

    // Did it overwrite master customer name?
    expect(hashedAppt.client_name).toBe('Sneaky Customer')
    expect(hashedAppt.customers.name).toBe('Master Customer') // MASTER INTACT

    // 6. Cancel
    page.on('dialog', dialog => dialog.accept())
    await page.click('button:has-text("Cancelar Agendamento")')
    await expect(page.locator('h1')).toHaveText('Agendamento Cancelado')
  })

  test('Race Condition / Double Booking: 1 success, 1 failure', async ({ browser }) => {
    const context1 = await browser.newContext()
    const context2 = await browser.newContext()
    const page1 = await context1.newPage()
    const page2 = await context2.newPage()

    // We go straight to the checkout page with the same time (14:00Z = 11:00 Local)
    const timeIso = `${TEST_DATE}T14:00:00Z`
    const url = `/${ORG_SLUG}/${BRANCH_ID}/checkout?service_id=${SERVICE_ID}&employee_id=${EMPLOYEE_ID}&time=${timeIso}`

    await page1.goto(url)
    await page2.goto(url)

    await page1.fill('input[name="name"]', 'Racer 1')
    await page1.fill('input[name="phone"]', '(11) 97777-7777')

    await page2.fill('input[name="name"]', 'Racer 2')
    await page2.fill('input[name="phone"]', '(11) 96666-6666')

    // Submit at the exact same time
    const [res1, res2] = await Promise.allSettled([
      page1.click('button[type="submit"]'),
      page2.click('button[type="submit"]')
    ])

    // Wait until BOTH pages have finished loading (either error or success)
    await Promise.all([
      page1.waitForFunction(() => document.querySelector('.bg-red-50') || window.location.pathname.includes('/booking/'), { timeout: 10000 }),
      page2.waitForFunction(() => document.querySelector('.bg-red-50') || window.location.pathname.includes('/booking/'), { timeout: 10000 })
    ])

    const url1 = page1.url()
    const url2 = page2.url()
    
    const page1Success = url1.includes('/booking/')
    const page2Success = url2.includes('/booking/')

    // Exactly one must succeed
    expect(page1Success !== page2Success).toBe(true)

    // The failure must show friendly error
    if (!page1Success) {
      await expect(page1.locator('.bg-red-50')).toContainText('ocupado')
    }
    if (!page2Success) {
      await expect(page2.locator('.bg-red-50')).toContainText('ocupado')
    }

    // DB Verification
    const { count } = await supabase.from('appointments').select('*', { count: 'exact' }).eq('scheduled_at', timeIso).eq('employee_id', EMPLOYEE_ID)
    expect(count).toBe(1)
  })

  test('Rate limiting: Max 3 active appointments per phone', async ({ page }) => {
    const timeIso1 = `${TEST_DATE}T15:00:00Z`
    const timeIso2 = `${TEST_DATE}T16:00:00Z`
    const timeIso3 = `${TEST_DATE}T17:00:00Z`
    const timeIso4 = `${TEST_DATE}T18:00:00Z`

    // First we need a customer
    const { data: cust, error: custErr } = await supabase.from('customers').insert({
      organization_id: ORG_ID,
      name: 'Spammer',
      phone: '(11) 95555-5555',
      normalized_phone: '11955555555'
    }).select('id').single()

    if (custErr) throw custErr

    await supabase.from('appointments').insert([
      { organization_id: ORG_ID, branch_id: BRANCH_ID, employee_id: EMPLOYEE_ID, service_id: SERVICE_ID, customer_id: cust.id, scheduled_at: timeIso1, end_time: `${TEST_DATE}T15:30:00Z`, status: 'scheduled', client_name: 'Spammer', client_phone: '11955555555', duration_minutes: 30, price_cents: 5000, manage_token_hash: 'mock-hash-1' },
      { organization_id: ORG_ID, branch_id: BRANCH_ID, employee_id: EMPLOYEE_ID, service_id: SERVICE_ID, customer_id: cust.id, scheduled_at: timeIso2, end_time: `${TEST_DATE}T16:30:00Z`, status: 'scheduled', client_name: 'Spammer', client_phone: '11955555555', duration_minutes: 30, price_cents: 5000, manage_token_hash: 'mock-hash-2' },
      { organization_id: ORG_ID, branch_id: BRANCH_ID, employee_id: EMPLOYEE_ID, service_id: SERVICE_ID, customer_id: cust.id, scheduled_at: timeIso3, end_time: `${TEST_DATE}T17:30:00Z`, status: 'scheduled', client_name: 'Spammer', client_phone: '11955555555', duration_minutes: 30, price_cents: 5000, manage_token_hash: 'mock-hash-3' }
    ])

    // Attempt 4th via UI
    const url = `/${ORG_SLUG}/${BRANCH_ID}/checkout?service_id=${SERVICE_ID}&employee_id=${EMPLOYEE_ID}&time=${timeIso4}`
    await page.goto(url)
    await page.fill('input[name="name"]', 'Spammer')
    await page.fill('input[name="phone"]', '(11) 95555-5555')
    await page.click('button[type="submit"]')

    await expect(page.locator('.bg-red-50')).toContainText('Limite de agendamentos simultâneos atingido')
  })
})
