import { test, expect } from '@playwright/test';

test.describe('Branches E2E', () => {
  test('User can login and view branches', async ({ page }) => {
    // 1. Login
    await page.goto('/login');
    await page.fill('input[type="email"]', 'owner-a@test.local');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    // 2. Wait for redirect
    await page.waitForURL('**/dashboard');

    // 3. Navigate to settings -> branches
    await page.goto('/settings/branches');

    // 4. Check if branches are listed
    await expect(page.locator('text=Branch 1 - Organization A').first()).toBeVisible();
    await expect(page.locator('text=Branch 2 - Organization A').first()).toBeVisible();
  });
});
