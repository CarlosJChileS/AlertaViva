import { devices, expect, test, type Browser, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

type Account = { email: string; password: string }

function testAccount(name: 'AUTHOR' | 'WITNESS' | 'MODERATOR'): Account {
  const values: Record<string, string> = {}
  try {
    for (const line of readFileSync('.env.test.local', 'utf8').split(/\r?\n/)) {
      const match = line.match(/^([A-Z0-9_]+)=(.*)$/)
      if (match) values[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2')
    }
  } catch {
    // CI can supply the same variables directly without a local secrets file.
  }
  const email = process.env[`ALERTAVIVA_TEST_${name}_EMAIL`] || values[`ALERTAVIVA_TEST_${name}_EMAIL`]
  const password = process.env[`ALERTAVIVA_TEST_${name}_PASSWORD`] || values[`ALERTAVIVA_TEST_${name}_PASSWORD`]
  if (!email || !password) throw new Error(`Missing ALERTAVIVA_TEST_${name} credentials`)
  return { email, password }
}

async function signIn(page: Page, account: Account) {
  await page.goto('/perfil')
  await page.getByLabel('Correo electrónico').fill(account.email)
  await page.getByLabel('Contraseña').fill(account.password)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByText(account.email, { exact: true })).toBeVisible({ timeout: 15_000 })
}

async function signedInPage(browser: Browser, account: Account, mobile = false) {
  const context = await browser.newContext(mobile ? devices['Pixel 7'] : {})
  const page = await context.newPage()
  await signIn(page, account)
  return { context, page }
}

test('separate demo users create, observe, confirm, and moderate a report', async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Use one backend-writing browser project only.')

  const marker = `PRUEBA DE DEMOSTRACIÓN ${Date.now()}`
  const description = `${marker}: reporte automatizado de inundación para validación funcional.`
  const author = await signedInPage(browser, testAccount('AUTHOR'), true)
  const witness = await signedInPage(browser, testAccount('WITNESS'))
  const moderator = await signedInPage(browser, testAccount('MODERATOR'))

  try {
    // Load the second signed-in session and its realtime subscription before publishing.
    let realtimeReady = false
    witness.page.on('websocket', socket => {
      socket.on('framereceived', frame => {
        try {
          const raw = typeof frame.payload === 'string' ? frame.payload : Buffer.from(frame.payload).toString()
          const message = JSON.parse(raw)
          if (Array.isArray(message)) {
            if (message[3] === 'phx_reply' && message[4]?.status === 'ok') realtimeReady = true
          } else if (message.event === 'phx_reply' && message.payload?.status === 'ok') {
            realtimeReady = true
          }
        } catch {
          // Ignore heartbeat and non-JSON frames.
        }
      })
    })
    await witness.page.goto('/mapa')
    await expect(witness.page.getByRole('heading', { name: 'Lista de reportes' })).toBeVisible()
    await expect(witness.page.getByText('Preparando mapa')).toBeHidden()
    await expect.poll(() => realtimeReady, { timeout: 20_000 }).toBe(true)

    await author.page.goto('/reportar')
    await author.page.getByLabel('Descripción').fill(description)
    await author.page.getByLabel('Ciudad o parroquia').fill('Quito - demo')
    await author.page.getByLabel('Provincia / región').selectOption({ label: 'Pichincha' })
    await author.page.getByLabel('Latitud').fill('-0.18')
    await author.page.getByLabel('Longitud').fill('-78.47')
    await author.page.getByRole('button', { name: 'Publicar reporte' }).click()
    await expect(author.page.getByText('Reporte publicado correctamente.', { exact: false })).toBeVisible({ timeout: 20_000 })

    await author.page.goto('/mapa')
    const authorReport = author.page.locator('article.report-card').filter({ hasText: marker })
    await expect(authorReport).toBeVisible({ timeout: 20_000 })
    await author.page.reload()
    await expect(author.page.locator('article.report-card').filter({ hasText: marker })).toBeVisible({ timeout: 20_000 })

    const witnessReport = witness.page.locator('article.report-card').filter({ hasText: marker })
    await expect(witnessReport).toBeVisible({ timeout: 30_000 })
    await expect(witnessReport.getByRole('button', { name: 'Confirmar alerta' })).toBeEnabled()
    await witnessReport.getByRole('button', { name: 'Confirmar alerta' }).click()
    await expect(witnessReport.getByRole('button', { name: 'Ya confirmaste' })).toBeVisible()
    await expect(witnessReport.getByLabel(/1 confirmaciones/)).toBeVisible()

    await moderator.page.goto('/gestion')
    const managedReport = moderator.page.locator('article.report-card').filter({ hasText: marker })
    await expect(moderator.page.getByRole('heading', { name: 'Gestión de reportes' })).toBeVisible()
    await expect(managedReport).toBeVisible({ timeout: 20_000 })
    await managedReport.getByRole('button', { name: 'Verificado' }).click()
    await expect(managedReport.locator('.report-card__meta').getByText('Verificado', { exact: true })).toBeVisible()
    await expect(witnessReport.locator('.report-card__meta').getByText('Verificado', { exact: true })).toBeVisible({ timeout: 20_000 })
    await expect(moderator.page.getByText('Moderación aplicada')).toBeVisible()
  } finally {
    // Close contexts in order so their Playwright trace files do not race on Windows.
    await author.context.close()
    await witness.context.close()
    await moderator.context.close()
  }
})
