// Rasteriza el SVG de marca para los tamaños de instalación de la PWA.
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const icons = new URL('../public/icons/', import.meta.url)
const source = await readFile(new URL('alertaviva.svg', icons), 'utf8')
const targets = [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-192-maskable.png', 192, true],
  ['icon-512-maskable.png', 512, true],
  ['apple-touch-icon.png', 180, true],
]
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  for (const [name, size, fullBleed] of targets) {
    await page.setViewportSize({ width: size, height: size })
    await page.setContent('<style>html,body{margin:0}svg{display:block;width:100vw;height:100vh}</style>' + source)
    if (fullBleed) {
      await page.locator('#icon-background').evaluate(rect => rect.setAttribute('rx', '0'))
    }
    await page.screenshot({ path: fileURLToPath(new URL(name, icons)), omitBackground: true })
  }
} finally {
  await browser.close()
}
