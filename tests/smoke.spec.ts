import { expect, test } from '@playwright/test'

test('public landing page loads and exposes core navigation', async ({ page }) => {
  const pageErrors: string[] = []
  page.on('pageerror', error => pageErrors.push(error.message))
  const response = await page.goto('/')
  expect(response?.ok()).toBeTruthy()
  await expect(page.locator('body')).not.toBeEmpty()
  await expect(page.getByText(/AlertaViva/i).first()).toBeVisible()
  expect(pageErrors).toEqual([])
})

test('map and report routes render usable page content', async ({ page }) => {
  for (const route of ['/mapa', '/reportar']) {
    const response = await page.goto(route)
    expect(response?.ok(), `${route} should resolve`).toBeTruthy()
    await expect(page.locator('body')).not.toBeEmpty()
  }
})

test('phone layout has no document-wide horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }))
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1)
})
