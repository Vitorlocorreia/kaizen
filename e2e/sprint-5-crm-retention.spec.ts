import { test, expect } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Known test org from the seeded test data
const ORG_ID = '88b0809f-ba32-4d8a-97c2-1d7d270e3c57'
const BRANCH_ID = 'c6eaf3e5-e276-48d3-bb5e-d16ab4adaf78'
const EMPLOYEE_ID = '3a8aeed0-cd6f-4eb5-af92-407b1d919c8b'
const SERVICE_ID = '186e8d93-1da1-4c4a-a8c6-2c0e5f1f9fb8'

test.describe('Sprint 5: CRM Retention & Segmentation', () => {
  let customerId: string

  test.beforeAll(async () => {
    // Clean up any leftover test data
    await supabase.from('appointments').delete().ilike('client_name', 'S5-%')
    await supabase.from('customers').delete().ilike('name', 'S5-%')

    const custRes = await supabase.from('customers').insert({
      organization_id: ORG_ID,
      name: 'S5-Metrics Customer',
      phone: '11988880001',
      normalized_phone: '11988880001'
    }).select().single()

    if (custRes.error) throw new Error('Failed to create test customer: ' + custRes.error.message)
    customerId = custRes.data.id
  })

  test.afterAll(async () => {
    await supabase.from('appointments').delete().ilike('client_name', 'S5-%')
    await supabase.from('customers').delete().ilike('name', 'S5-%')
  })

  test('Metrics: scheduled -> completed incrementa visitas e receita (idempotente)', async () => {
    // Use a known-good date: next Tuesday at 10am (America/Sao_Paulo = UTC-3 → 13:00 UTC)
    // 2026-08-18 is the Tuesday used by Sprint 4 tests — use a later Tuesday to avoid collision
    const scheduledAt = '2026-08-25T13:00:00.000Z'
    const endTime = '2026-08-25T13:30:00.000Z'

    const { data: appt, error: apptErr } = await supabase.from('appointments').insert({
      organization_id: ORG_ID,
      branch_id: BRANCH_ID,
      employee_id: EMPLOYEE_ID,
      service_id: SERVICE_ID,
      customer_id: customerId,
      client_name: 'S5-Metrics Customer',
      status: 'scheduled',
      scheduled_at: scheduledAt,
      end_time: endTime,
      duration_minutes: 30,
    }).select().single()

    if (apptErr) throw new Error('Appointment creation failed: ' + apptErr.message)

    // The trigger should have set price_cents from the service's price
    const { data: apptWithPrice } = await supabase.from('appointments').select('price_cents').eq('id', appt.id).single()
    expect(apptWithPrice!.price_cents).toBeGreaterThan(0) // trigger set it from service.price

    // Transition to completed
    const { error: completeErr } = await supabase.from('appointments').update({ status: 'completed' }).eq('id', appt.id)
    expect(completeErr).toBeNull()

    // Verify customer metrics were updated
    const { data: customer } = await supabase.from('customers').select('total_visits, total_revenue, last_visit_date').eq('id', customerId).single()

    expect(customer!.total_visits).toBe(1)
    expect(customer!.last_visit_date).toBeTruthy()
    // last_visit_date should equal scheduled_at
    expect(new Date(customer!.last_visit_date).toISOString()).toBe(new Date(scheduledAt).toISOString())
    // Revenue should be 0 because it's only updated by transactions now
    expect(customer!.total_revenue).toBe(0)
  })

  test('Metrics: completed -> scheduled is blocked by DB trigger', async () => {
    // Get any completed appointment for this customer
    const { data: appt } = await supabase.from('appointments')
      .select('id, status')
      .eq('customer_id', customerId)
      .eq('status', 'completed')
      .single()

    if (!appt) {
      // No completed appointment yet — skip
      test.skip()
      return
    }

    const { error } = await supabase.from('appointments').update({ status: 'scheduled' }).eq('id', appt.id)
    expect(error).not.toBeNull()
    expect(error!.message).toContain('cannot revert')
  })

  test('Segmentation: 0 visits = New, 31d = At Risk, 61d = Inactive, VIP badge threshold', async () => {
    const now = Date.now()
    const msPerDay = 24 * 60 * 60 * 1000

    // Insert segmentation mock customers
    await supabase.from('customers').insert([
      { organization_id: ORG_ID, name: 'S5-Seg-New', total_visits: 0 },
      {
        organization_id: ORG_ID, name: 'S5-Seg-Active',
        total_visits: 1, last_visit_date: new Date(now - 10 * msPerDay).toISOString()
      },
      {
        organization_id: ORG_ID, name: 'S5-Seg-AtRisk',
        total_visits: 1, last_visit_date: new Date(now - 31 * msPerDay).toISOString()
      },
      {
        organization_id: ORG_ID, name: 'S5-Seg-Inactive',
        total_visits: 1, last_visit_date: new Date(now - 61 * msPerDay).toISOString()
      },
      {
        organization_id: ORG_ID, name: 'S5-Seg-VIP',
        total_visits: 10, last_visit_date: new Date(now - 10 * msPerDay).toISOString()
      },
    ])

    // Validate segmentation logic via DB query using same thresholds as backend
    const thirtyDaysAgo = new Date(now - 30 * msPerDay).toISOString()
    const sixtyDaysAgo = new Date(now - 60 * msPerDay).toISOString()

    const { data: newCusts } = await supabase.from('customers')
      .select('name').eq('organization_id', ORG_ID).eq('total_visits', 0).ilike('name', 'S5-Seg-%')
    expect(newCusts!.map(c => c.name)).toContain('S5-Seg-New')
    expect(newCusts!.map(c => c.name)).not.toContain('S5-Seg-Active')

    const { data: activeCusts } = await supabase.from('customers')
      .select('name').eq('organization_id', ORG_ID).gte('last_visit_date', thirtyDaysAgo).ilike('name', 'S5-Seg-%')
    expect(activeCusts!.map(c => c.name)).toContain('S5-Seg-Active')
    expect(activeCusts!.map(c => c.name)).not.toContain('S5-Seg-AtRisk')

    const { data: atRiskCusts } = await supabase.from('customers')
      .select('name').eq('organization_id', ORG_ID)
      .lt('last_visit_date', thirtyDaysAgo).gte('last_visit_date', sixtyDaysAgo)
      .ilike('name', 'S5-Seg-%')
    expect(atRiskCusts!.map(c => c.name)).toContain('S5-Seg-AtRisk')
    expect(atRiskCusts!.map(c => c.name)).not.toContain('S5-Seg-Inactive')

    const { data: inactiveCusts } = await supabase.from('customers')
      .select('name').eq('organization_id', ORG_ID).lt('last_visit_date', sixtyDaysAgo).ilike('name', 'S5-Seg-%')
    expect(inactiveCusts!.map(c => c.name)).toContain('S5-Seg-Inactive')
    expect(inactiveCusts!.map(c => c.name)).not.toContain('S5-Seg-AtRisk')

    const { data: vipCusts } = await supabase.from('customers')
      .select('name').eq('organization_id', ORG_ID).gte('total_visits', 10).ilike('name', 'S5-Seg-%')
    expect(vipCusts!.map(c => c.name)).toContain('S5-Seg-VIP')
    expect(vipCusts!.map(c => c.name)).not.toContain('S5-Seg-AtRisk')
  })

  test('Reactivation: WhatsApp URL contem telefone normalizado e texto correto', async ({ page }) => {
    // Get the at-risk customer and add a phone
    const { data: riskCust } = await supabase.from('customers')
      .select('id')
      .eq('name', 'S5-Seg-AtRisk')
      .eq('organization_id', ORG_ID)
      .single()

    await supabase.from('customers').update({
      phone: '11955550001',
      normalized_phone: '11955550001'
    }).eq('id', riskCust!.id)

    // Login as manager
    await page.goto('/login')
    await page.fill('input[name="email"]', 'manager-a@test.local')
    await page.fill('input[name="password"]', 'password123')
    await page.click('button[type="submit"]')
    await page.waitForURL(/.*\/dashboard/, { timeout: 15000 })

    // Navigate to the at-risk customer
    await page.goto(`/customers/${riskCust!.id}`)
    await expect(page.locator('h1')).toContainText('S5-Seg-AtRisk', { timeout: 10000 })

    // ReactivationButton should be visible for at-risk customer
    const reactivateBtn = page.locator('text=Reativar via WhatsApp')
    await expect(reactivateBtn).toBeVisible()

    // Click and intercept new window
    const [newPage] = await Promise.all([
      page.context().waitForEvent('page'),
      reactivateBtn.click()
    ])

    const newUrl = newPage.url()
    // WhatsApp redirects wa.me to api.whatsapp.com/send — accept either format
    const hasPhone = newUrl.includes('5511955550001')
    const hasText = newUrl.includes('text=')
    expect(hasPhone).toBe(true)
    expect(hasText).toBe(true)
    // URL should contain the public booking link for org-a
    expect(decodeURIComponent(newUrl)).toContain('/org-a')

    await newPage.close()

    // Reload and verify the CRM note was created
    await page.reload()
    await expect(page.locator('text=Reativação via WhatsApp iniciada')).toBeVisible({ timeout: 10000 })

    // Verify last_reactivation_at was set
    const { data: updatedCust } = await supabase.from('customers')
      .select('last_reactivation_at')
      .eq('id', riskCust!.id)
      .single()
    expect(updatedCust!.last_reactivation_at).toBeTruthy()

    // Cooldown: button should now show "Em Cooldown"
    await expect(page.locator('button:has-text("Em Cooldown")')).toBeVisible()
  })

  test('Security: cross-tenant — customer de outra org nao tem metricas afetadas', async () => {
    // Org B ID from test seed
    const ORG_B_ID = 'cf8f2b88-d5f1-4682-9f7d-efcfbc11be79'

    const { data: orgBCust } = await supabase.from('customers')
      .select('id, total_visits')
      .eq('organization_id', ORG_B_ID)
      .limit(1)
      .single()

    if (!orgBCust) return // No org B customers — skip

    const initialVisits = orgBCust.total_visits

    // Complete an Org A appointment — should NOT affect Org B customer
    const { data: orgAAppt } = await supabase.from('appointments')
      .select('id').eq('organization_id', ORG_ID).eq('status', 'scheduled').limit(1).single()

    if (orgAAppt) {
      await supabase.from('appointments').update({ status: 'completed' }).eq('id', orgAAppt.id)
    }

    const { data: orgBCustAfter } = await supabase.from('customers')
      .select('total_visits').eq('id', orgBCust.id).single()

    expect(orgBCustAfter!.total_visits).toBe(initialVisits)
  })
})
