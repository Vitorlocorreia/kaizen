import { test, expect } from '@playwright/test'

test.describe('Sprint 10.8 — Public Booking & Customer Experience Final Certification', () => {
  const orgSlug = 'barbearia-teste'

  test('1. Home Pública — Desktop & Mobile Surface Architecture', async ({ page }) => {
    await page.goto(`/${orgSlug}`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(800)

    // Verificar se o Header está visível
    await expect(page.locator('header')).toBeVisible()

    // Verificar pills táteis de categorias
    await expect(page.getByRole('button', { name: 'Corte' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Barba' })).toBeVisible()

    // Verificar destaques: 15% OFF e Sequência Kaizen
    await expect(page.getByText('15% OFF').first()).toBeVisible()
    await expect(page.getByText('Sequência Kaizen').first()).toBeVisible()

    // Verificar se a seção de Unidades é renderizada
    await expect(page.getByText('Unidades perto de você')).toBeVisible()
  })

  test('2. Catálogo de Rituais & Seleção de Unidade', async ({ page }) => {
    await page.goto(`/${orgSlug}`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(800)

    const branchLink = page.locator(`a[href*="/${orgSlug}/"]`).first()
    if (await branchLink.isVisible()) {
      await branchLink.click()
      await page.waitForURL(new RegExp(`/${orgSlug}/`))
    }
  })

  test('3. Área do Cliente & Autenticação Segura', async ({ page }) => {
    await page.goto(`/${orgSlug}/customer`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(800)

    const hasAuth = await page.getByPlaceholder('Seu WhatsApp').isVisible()
    const hasPanel = await page.getByText('Próxima Experiência', { exact: false }).isVisible() ||
                     await page.getByText('Clube Kaizen', { exact: false }).isVisible()

    expect(hasAuth || hasPanel).toBeTruthy()
  })

  test('4. Clube Kaizen & Fidelidade', async ({ page }) => {
    await page.goto(`/${orgSlug}/customer?tab=loyalty`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(800)

    const hasLoyalty = await page.getByText('Clube Kaizen', { exact: false }).isVisible() ||
                       await page.getByPlaceholder('Seu WhatsApp').isVisible()

    expect(hasLoyalty).toBeTruthy()
  })

  test('5. Zero Overflow Horizontal em Mobile 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto(`/${orgSlug}`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(800)

    const isOverflowing = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth
    })

    expect(isOverflowing).toBeFalsy()
  })
})
