import { test, expect } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

test.describe('Sprint 9 - Onboarding & SaaS Administration', () => {

  test('Organization starts in setup status and cannot be activated without readiness', async () => {
    const uniqueEmail = `test_onboarding_${Date.now()}@example.com`

    // Create user
    const { data: user } = await supabase.auth.admin.createUser({
      email: uniqueEmail,
      password: 'password123',
      email_confirm: true
    })

    // Create org
    const { data: org, error: orgErr } = await supabase.from('organizations').insert({ 
      name: 'Test Setup Org', 
      slug: `test-setup-${Date.now()}` 
    }).select('id').single()

    if (orgErr) throw new Error(`Org insert failed: ${orgErr.message}`)

    // Add membership
    await supabase.from('organization_members').insert({
      organization_id: org.id,
      user_id: user?.user?.id as string,
      role: 'owner'
    })

    // Try to activate it prematurely as the user
    const userClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
    await userClient.auth.signInWithPassword({ email: uniqueEmail, password: 'password123' })
    
    const activateResp = await userClient.rpc('activate_organization', { p_org_id: org.id })
    expect(activateResp.error?.message).toContain('minimum readiness')

    // Clean up
    await supabase.auth.admin.deleteUser(user?.user?.id as string)
  })

  test('Public Booking blocks suspended organizations', async ({ page }) => {
    const slug = `test-susp-${Date.now()}`
    
    const { data: org, error: orgErr } = await supabase.from('organizations').insert({ 
      name: 'Test Susp Org', 
      slug: slug,
      status: 'suspended'
    }).select('id').single()

    if (orgErr) throw new Error(`Org insert failed: ${orgErr.message}`)

    // Try to visit public page
    const response = await page.goto(`/${slug}`)
    
    // We expect the error boundary or not found to catch this
    await expect(page.locator('body')).toContainText(/Oops! Algo deu errado|disabled for this organization|404/i, { timeout: 10000 })

    // Clean up
    await supabase.from('organizations').delete().eq('id', org.id)
  })

  test('Branding strictly validates HEX colors', async () => {
    const slug = `test-brand-${Date.now()}`
    
    const { data: org, error: orgErr } = await supabase.from('organizations').insert({ 
      name: 'Test Brand Org', 
      slug: slug
    }).select('id').single()

    if (orgErr) throw new Error(`Org insert failed: ${orgErr.message}`)

    // Test invalid hex directly on DB
    const { error } = await supabase.from('tenant_branding').update({ primary_color: 'invalid' }).eq('organization_id', org.id)
    expect(error?.message).toContain('primary_color_hex_check')

    // Test valid hex
    const { error: validError } = await supabase.from('tenant_branding').update({ primary_color: '#FF5500' }).eq('organization_id', org.id)
    expect(validError).toBeNull()

    // Clean up
    await supabase.from('organizations').delete().eq('id', org.id)
  })

  test('Invite hash logic prevents brute force', async () => {
    const { error } = await supabase.rpc('redeem_invite', { p_token_hash: 'invalidhash' })
    expect(error?.message).toContain('Invalid token')
  })

})
