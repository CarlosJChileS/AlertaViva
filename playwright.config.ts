import { defineConfig, devices } from '@playwright/test'

const localPreviewPort = 4273
const localPreviewURL = `http://127.0.0.1:${localPreviewPort}`

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || localPreviewURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'] } },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : {
    command: `npm run build && npm run preview -- --host 127.0.0.1 --port ${localPreviewPort} --strictPort`,
    url: localPreviewURL,
    reuseExistingServer: false,
    timeout: 60_000,
  },
})
