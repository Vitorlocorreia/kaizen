import { test, expect } from '@playwright/test';

test.describe('Sprint 7: Analytics & BI', () => {
  
  test.beforeEach(async ({ page }) => {
    page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
    
    // 1. Authenticate as Owner
    await page.goto('/login');
    await page.fill('input[type="email"]', 'owner-a@test.local');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard');
    
    // 2. Select Branch
    // Assume Matriz São Paulo is selected or can be selected if needed.
    // For now we just go to analytics page since tenant uses first branch by default.
  });

  test('Deve exibir a Visão Geral do Dashboard Executivo', async ({ page }) => {
    // Navigate to Analytics
    await page.goto('/analytics');

    // Check heading
    await expect(page.getByRole('heading', { name: 'Business Intelligence' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Visão Geral' })).toBeVisible();

    // Check tabs
    await expect(page.getByRole('main').getByRole('link', { name: 'Visão Geral' })).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: 'Financeiro' })).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: 'CRM' })).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: 'Agenda' })).toBeVisible();

    // Check metrics loading/visible
    // (Wait for metrics to load instead of pulsing skeleton)
    await expect(page.locator('text=Receita Líquida')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Ticket Médio')).toBeVisible();
    await expect(page.locator('text=Atendimentos Realizados')).toBeVisible();
    await expect(page.locator('text=Taxa de Ocupação')).toBeVisible();
    await expect(page.locator('text=Novos Clientes')).toBeVisible();
  });

  test('Deve exibir o Dashboard Financeiro com gráficos', async ({ page }) => {
    await page.goto('/analytics/finance');
    
    // Wait for data
    await expect(page.locator('text=Gross Payments')).toBeVisible({ timeout: 10000 });
    
    // Check charts presence
    await expect(page.locator('text=Receita por Serviço')).toBeVisible();
    await expect(page.locator('text=Receita por Profissional')).toBeVisible();
  });

  test('Deve exibir o Dashboard CRM com funil de clientes', async ({ page }) => {
    await page.goto('/analytics/crm');
    
    // Wait for data
    await expect(page.locator('text=Clientes Ativos (30d)')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Em Risco (31-60d)')).toBeVisible();
    await expect(page.locator('text=Inativos (>60d)')).toBeVisible();
    await expect(page.locator('text=Clientes VIP')).toBeVisible();
  });

  test('Deve exibir o Dashboard da Agenda com ocupação e cancelamentos', async ({ page }) => {
    await page.goto('/analytics/scheduling');
    
    // Wait for data
    await expect(page.locator('text=Taxa de Cancelamento')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Taxa de No-Show')).toBeVisible();
    await expect(page.locator('text=Top 10 Horários de Pico (Hot Hours)')).toBeVisible();
  });
  
});
