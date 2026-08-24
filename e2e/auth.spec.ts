import { test, expect } from '@playwright/test';

test.describe('Auth and Multi-tenant isolation', () => {

  test('visitor cannot access dashboard and is redirected to login', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/.*\/login/);
  });

  // NOTE: The onboarding-flow tests from Sprint 1 used `user_a@test.com` / `user_b@test.com`
  // which are ephemeral users that no longer exist in staging.
  // The staging seed created named fixture accounts with specific roles.
  // These tests are rewritten to use actual seed users and verify isolation.

  test('owner-a can login and access their organization dashboard', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[name="email"]', 'owner-a@test.local');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/dashboard/, { timeout: 15000 });
    // The sidebar should show the org name. In staging the seed creates 'Organization A'
    // Wait for page to settle before checking text
    await page.waitForTimeout(2000);
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).toContain('Organization A');
  });

  test('owner-b cannot see Organization A data — cross-tenant isolation', async ({ browser }) => {
    // User B logs in
    const contextB = await browser.newContext();
    const pageB = await contextB.newPage();
    await pageB.goto('/login');
    await pageB.fill('input[name="email"]', 'owner-b@test.local');
    await pageB.fill('input[name="password"]', 'password123');
    await pageB.click('button[type="submit"]');
    await expect(pageB).toHaveURL(/.*\/dashboard/, { timeout: 15000 });

    // Check that Org A is NOT visible to user B
    await expect(pageB.getByText('Organization A').first()).not.toBeVisible();
    // Org B should be visible
    await expect(pageB.getByText('Organization B').first()).toBeVisible();

    await contextB.close();
  });

});
