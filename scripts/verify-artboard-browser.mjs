/**
 * Vérification navigateur de l'artboard — exécution réelle, pas simulation.
 *
 * Prérequis (non persistés dans le dépôt) :
 *   npm install --no-save @sparticuz/chromium
 * Usage :
 *   node scripts/verify-artboard-browser.mjs [url] [sortie.png]
 *
 * Sort 0 si le moteur a rendu des pixels, 1 sinon — avec la raison.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import chromium from '@sparticuz/chromium'
import { chromium as playwrightChromium } from 'playwright-core'

const url = process.argv[2] ?? 'http://127.0.0.1:5173/artboard-check.html'
const output = process.argv[3] ?? 'artifacts/artboard-engine.png'

const executablePath = await chromium.executablePath()
const browser = await playwrightChromium.launch({
  executablePath,
  args: [...chromium.args, '--disable-dev-shm-usage', '--no-sandbox'],
  headless: true,
})

try {
  const page = await browser.newPage({ viewport: { width: 820, height: 1020 } })
  const consoleErrors = []
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })
  page.on('pageerror', (error) => consoleErrors.push(String(error)))

  await page.goto(url, { waitUntil: 'load', timeout: 60_000 })
  await page.waitForSelector('[data-artboard-mode]', { timeout: 60_000 })
  const mode = await page.getAttribute('[data-artboard-mode]', 'data-artboard-mode')

  // On attend le rendu moteur : le repli SVG est un échec pour cette vérification.
  await page.waitForSelector('[data-artboard-mode="engine"]', { timeout: 120_000 }).catch(() => null)

  const result = await page.evaluate(() => {
    const root = document.querySelector('[data-artboard-mode]')
    const canvas = document.querySelector('canvas')
    const notice = document.querySelector('[data-artboard-notice]')
    const info = {
      mode: root?.getAttribute('data-artboard-mode') ?? 'absent',
      notice: notice?.textContent ?? null,
      width: canvas?.width ?? 0,
      height: canvas?.height ?? 0,
      ink: 0,
      colours: 0,
    }
    if (canvas) {
      const context = canvas.getContext('2d')
      if (context) {
        const data = context.getImageData(0, 0, canvas.width, canvas.height).data
        const seen = new Set()
        for (let index = 0; index < data.length; index += 4) {
          const key = `${data[index]},${data[index + 1]},${data[index + 2]}`
          if (key !== '251,252,255') info.ink += 1
          if (seen.size < 4096) seen.add(key)
        }
        info.colours = seen.size
      }
    }
    return info
  })

  await mkdir(dirname(output), { recursive: true })
  await page.screenshot({ path: output, fullPage: false })

  const report = { url, initialMode: mode, ...result, consoleErrors, screenshot: output }
  await writeFile(output.replace(/\.png$/, '.json'), JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))

  if (result.mode !== 'engine') {
    console.error(`ÉCHEC : le moteur n'a pas rendu (mode ${result.mode}, message ${result.notice ?? 'aucun'}).`)
    process.exitCode = 1
  } else if (result.ink < 1000) {
    console.error(`ÉCHEC : canvas de ${result.width}×${result.height} mais seulement ${result.ink} pixels non-fond.`)
    process.exitCode = 1
  }
} finally {
  await browser.close()
}
