// Preuve navigateur de l'artboard : CanvasKit réellement chargé, scène réellement rendue.
//
//   node scripts/smoke/artboard-browser-smoke.mjs
//
// Échoue si le repli SVG est affiché (moteur absent) ou si le canvas ne contient rien.
// C'est la vérification que l'environnement de développement du 2026-12-12 ne pouvait pas
// faire : il n'avait aucun navigateur (libnspr4/libnss3 absents). En CI, ubuntu-latest en a un.
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { launchChromium } from './chromium.mjs'

const root = resolve(import.meta.dirname, '../..')
const failures = []
const observations = { messages: [] }
const server = await createServer({ root, server: { port: 5199, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
await server.listen()
const { port } = server.httpServer.address()
const browser = await launchChromium()

try {
  const page = await browser.newPage({ viewport: { width: 820, height: 1020 } })
  page.on('pageerror', (error) => failures.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    // Tout est conservé : sans logs de CI lisibles, ce tableau est la seule trace.
    observations.messages.push(`${message.type()}: ${message.text()}`)
  })
  page.on('requestfailed', (request) => failures.push(`requête échouée: ${request.url()} (${request.failure()?.errorText ?? '?'})`))
  page.on('response', (response) => {
    if (response.status() >= 400) failures.push(`HTTP ${response.status()} sur ${response.url()}`)
  })

  await page.goto(`http://127.0.0.1:${port}/artboard-check.html`, { waitUntil: 'load' })
  observations.userAgent = await page.evaluate(() => navigator.userAgent)
  await page.waitForSelector('[data-artboard-mode]', { timeout: 30_000 }).catch(() => {
    failures.push('aucun élément [data-artboard-mode] : le composant n’a pas monté')
  })
  observations.initialMode = await page.getAttribute('[data-artboard-mode]', 'data-artboard-mode')

  // Le repli SVG est un échec ici : cette preuve existe pour dire si le moteur marche.
  await page.waitForSelector('[data-artboard-mode="engine"]', { timeout: 120_000 }).catch(() => {
    failures.push(`le moteur n'a pas rendu : mode ${observations.initialMode}`)
  })

  const measured = await page.evaluate(() => {
    const canvas = document.querySelector('canvas')
    const notice = document.querySelector('[data-artboard-notice]')
    const result = { mode: document.querySelector('[data-artboard-mode]')?.getAttribute('data-artboard-mode') ?? 'absent', notice: notice?.textContent ?? null, width: 0, height: 0, ink: 0, colours: 0 }
    if (!canvas) return result
    result.width = canvas.width
    result.height = canvas.height
    const context = canvas.getContext('2d')
    if (!context) return result
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data
    const seen = new Set()
    for (let index = 0; index < data.length; index += 4) {
      const key = `${data[index]},${data[index + 1]},${data[index + 2]}`
      if (key !== '251,252,255') result.ink += 1
      if (seen.size < 4096) seen.add(key)
    }
    result.colours = seen.size
    return result
  })

  Object.assign(observations, measured)
  if (measured.mode !== 'engine') {
    failures.push(`mode final ${measured.mode}, message ${measured.notice ?? 'aucun'}`)
    // Le détail ne compte que si le moteur n'est jamais arrivé.
    for (const message of observations.messages.filter((entry) => entry.startsWith('error:'))) {
      failures.push(`console: ${message}`)
    }
  }
  if (measured.ink < 1000) failures.push(`canvas ${measured.width}×${measured.height} avec seulement ${measured.ink} pixels non-fond`)
  if (measured.colours < 8) failures.push(`seulement ${measured.colours} couleurs : le rendu est probablement vide`)

  await mkdir(resolve(root, 'artifacts'), { recursive: true })
  await page.screenshot({ path: resolve(root, 'artifacts/artboard-engine.png') })
  await writeFile(resolve(root, 'artifacts/artboard-engine.json'), JSON.stringify({ observations, failures }, null, 2))
} finally {
  await browser.close()
  await server.close()
}

// Les commandes `::error::` deviennent des annotations de check : c'est le seul canal lisible
// depuis un environnement où les logs d'Actions et les artefacts sont inaccessibles.
for (const failure of failures) console.log(`::error::${failure.replace(/\n/g, ' ')}`.slice(0, 800))
console.log(`Artboard navigateur : ${JSON.stringify(observations).slice(0, 4000)}`)
if (failures.length > 0) {
  console.error(`ÉCHEC\n- ${failures.join('\n- ')}`)
  process.exitCode = 1
} else {
  console.log('OK — le moteur a rendu la scène dans un navigateur.')
}
