import { test, expect } from '@playwright/test';

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

test.describe('Sprint 3 - Customers', () => {
  test.beforeAll(async () => {
    await supabase.from('customers').delete().ilike('name', 'Cliente Teste E2E%');
  });

  test('should navigate to customers, create one and add a note', async ({ page }) => {
    // Manual login since we don't have global setup
    await page.goto('/login');
    await page.fill('input[name="email"]', 'receptionist-a@test.local');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/dashboard/, { timeout: 15000 });
    // Navigate to customers list
    await page.goto('/customers');
    await expect(page.locator('h1')).toContainText('Clientes');

    // Create a new customer by navigating to agenda and using quick create
    // Wait, let's test the search in the agenda dialog
    await page.goto('/agenda');
    await expect(page.locator('text=Novo Agendamento')).toBeVisible({ timeout: 15000 });
    await page.click('h1:has-text("Agenda")'); // Dismiss tooltip if any
    await page.click('text=Novo Agendamento');
    
    await page.fill('input[placeholder*="Buscar cliente"]', 'Cliente Teste E2E');
    // Wait for search debounce
    await page.waitForTimeout(1000);
    
    // Wait for the Cadastrar button to appear
    await page.waitForSelector('button:has-text("Cadastrar")');
    await page.click('button:has-text("Cadastrar")');
    await page.waitForSelector('text=Novo Cliente');

    const randomPhone = `119${Math.floor(10000000 + Math.random() * 90000000)}`;
    await page.fill('input[placeholder="Nome do cliente"]', 'Cliente Teste E2E'); // explicitly ensure name is filled
    await page.fill('input[placeholder="(11) 99999-9999"]', randomPhone);
    await page.waitForTimeout(1000); // ensure input registers and listCustomers finishes
    const saveBtn = page.locator('button:has-text("Salvar Cliente")');
    try {
      await expect(saveBtn).toBeEnabled({ timeout: 15000 });
    } catch (e) {
      const btnHtml = await saveBtn.evaluate(b => b.outerHTML);
      const nameVal = await page.locator('input[placeholder="Nome do cliente"]').inputValue();
      console.log('Button HTML on timeout:', btnHtml);
      console.log('Name input value:', nameVal);
      throw e;
    }
    await saveBtn.click();

    try {
      await expect(page.locator('text=Cliente Teste E2E')).toBeVisible({ timeout: 20000 });
    } catch (e) {
      const errorText = await page.locator('.text-red-500').allInnerTexts();
      console.log('Customer creation error UI:', errorText);
      throw e;
    }

    // Now go back to customers list
    await page.goto('/customers');
    await page.fill('input[name="q"]', 'Cliente Teste E2E');
    await page.click('button:has-text("Buscar")');

    // Click on the customer link
    await page.click('a:has-text("Cliente Teste E2E")');
    await expect(page.locator('h1')).toContainText('Cliente Teste E2E', { timeout: 15000 });

    // Add a note
    await page.fill('textarea[placeholder*="Adicionar uma anotação"]', 'Nota de teste E2E');
    await page.click('button:has-text("Adicionar")');

    // Note should be visible
    await expect(page.locator('text=Nota de teste E2E')).toBeVisible();
  });
});
