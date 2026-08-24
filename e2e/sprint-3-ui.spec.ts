import { test, expect } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Test-run-scoped unique prefix to avoid inter-run pollution
const RUN_ID = `qg-${Date.now()}`;
const CUSTOMER_NAME = `${RUN_ID} Customer`;
const DUPLICATE_NAME = `${RUN_ID} Duplicate`;

// Test UI elements regarding customer notes, creation and employee limitations
test.describe('Sprint 3 - UI Quality Gate', () => {
  test.beforeAll(async () => {
    // Clean up any leftover customers from previous runs starting with "qg-"
    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
    await admin.from('customers').update({ deleted_at: new Date().toISOString() }).like('name', 'qg-%');
  });

  test('Customer UI - Creation, Deduplication and Notes', async ({ page }) => {
    // Receptionist Login
    await page.goto('/login');
    await page.fill('input[name="email"]', 'receptionist-a@test.local');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/dashboard/, { timeout: 15000 });

    // Navigate to customers list
    await page.goto('/customers');
    await expect(page.locator('h1')).toContainText('Clientes');

    // Quick create through agenda
    await page.goto('/agenda');
    await page.click('text=Novo Agendamento');
    
    // Fill client
    await page.fill('input[placeholder*="Buscar cliente"]', CUSTOMER_NAME);
    await page.waitForTimeout(1000);
    
    await page.click('button:has-text("Cadastrar")');
    await page.waitForSelector('text=Novo Cliente');

    const randomPhone = `119${Math.floor(10000000 + Math.random() * 90000000)}`;
    await page.fill('input[placeholder="Nome do cliente"]', CUSTOMER_NAME);
    await page.fill('input[placeholder="(11) 99999-9999"]', randomPhone);
    await page.waitForTimeout(500); 
    
    await page.click('button:has-text("Salvar Cliente")');

    try {
      await expect(page.locator(`text=${CUSTOMER_NAME}`)).toBeVisible({ timeout: 15000 });
    } catch (e) {
      console.log('Customer creation failed');
      throw e;
    }

    // Close the new appointment dialog so we can click Novo Agendamento again
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);

    // Attempt deduplication test by creating same phone
    await page.click('text=Novo Agendamento');
    await page.fill('input[placeholder*="Buscar cliente"]', DUPLICATE_NAME);
    await page.waitForTimeout(1000);
    await page.click('button:has-text("Cadastrar")');
    await page.fill('input[placeholder="Nome do cliente"]', DUPLICATE_NAME);
    await page.fill('input[placeholder="(11) 99999-9999"]', randomPhone);
    await page.waitForTimeout(500);
    await page.click('button:has-text("Salvar Cliente")');
    
    // Expect error toast or red text mentioning the original customer
    await expect(page.locator(`text=Telefone já cadastrado para o cliente: ${CUSTOMER_NAME}`)).toBeVisible({ timeout: 15000 });
    
    // Cancel dialog
    await page.click('[role="dialog"] button:has-text("Cancelar")');
    // Exit main dialog
    await page.locator('[role="dialog"] button:has-text("Sair")').click();

    // Notes Validation
    await page.goto('/customers');
    await page.fill('input[name="q"]', CUSTOMER_NAME);
    await page.click('button:has-text("Buscar")');

    await page.click(`text=${CUSTOMER_NAME}`);
    
    await page.fill('textarea[placeholder*="Adicionar uma anotação"]', 'Nota confidencial da clínica');
    await page.click('button:has-text("Adicionar")');

    await expect(page.locator('text=Nota confidencial da clínica').first()).toBeVisible();

    // Verify employee cannot see it (by logging out and logging as employee)
    await page.goto('/dashboard');
    await page.click('button:has-text("Sair")'); // Logout

    await page.goto('/login');
    await page.fill('input[name="email"]', 'barber-a@test.local');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Wait for login
    await expect(page).toHaveURL(/.*\/dashboard/, { timeout: 15000 });
    
    // Employee tries to go to customers list directly
    await page.goto('/customers');
    const hasError = await page.locator('text=Você não tem permissão').isVisible();
    if (hasError) {
      expect(hasError).toBeTruthy();
    } else {
      // If the list loads, ensure the specific customer created by receptionist is NOT visible to barber
      // (barber has no appointment with this customer since it was just created)
      await expect(page.locator(`text=${CUSTOMER_NAME}`).first()).toBeHidden({ timeout: 5000 });
    }
  });
});
