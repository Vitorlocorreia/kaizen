import { test, expect } from '@playwright/test';

test.describe('Services E2E', () => {
  test('User can view services catalog', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'owner-a@test.local');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard');

    await page.goto('/services');
    await expect(page.locator('text=General').first()).toBeVisible();
    await expect(page.locator('text=Haircut - Organization A').first()).toBeVisible();
  });
});
