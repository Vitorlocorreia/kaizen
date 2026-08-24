import { test, expect } from '@playwright/test';

test.describe('Team E2E', () => {
  test('User can view team', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'owner-a@test.local');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard');

    await page.goto('/team');
    // Ensure the employee is visible
    await expect(page.locator('text=manager-a').first()).toBeVisible();
  });
});
