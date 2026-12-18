// Preuve navigateur de l'artboard : CanvasKit réellement chargé, scène réellement rendue.
//
//   node scripts/smoke/artboard-browser-smoke.mjs
//
// Échoue si le repli SVG est affiché (moteur absent) ou si le canvas ne contient rien.
// C'est la vérification que l'environnement de développement du 2026-12-12 ne pouvait pas
// faire : il n'avait aucun navigateur (libnspr4/libnss3 absents). En CI, ubuntu-latest en a un.
import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { build, createServer, preview } from 'vite'
import { launchChromium } from './chromium.mjs'

const root = resolve(import.meta.dirname, '../..')
const failures = []
const observations = { messages: [] }

// `--prod` exerce le **build de production** au lieu du serveur de développement : c'est là que
// passent le `?url` du WASM, l'interop CommonJS de canvaskit et l'émission de la police.
const prod = process.argv.includes('--prod')
const configFile = resolve(root, 'scripts/smoke/artboard-prod.vite.config.mjs')
let server
let pageUrl

if (prod) {
  await build({ configFile, logLevel: 'error' })
  const outDir = resolve(root, 'artifacts/artboard-prod')
  const assets = await readdir(resolve(outDir, 'assets'))
  observations.assets = assets
  if (!assets.some((name) => name.endsWith('.wasm'))) failures.push('aucun WASM émis dans le build de production')
  if (!assets.some((name) => name.endsWith('.ttf'))) failures.push('aucune police émise dans le build de production')
  server = await preview({ configFile, preview: { port: 5198, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
  pageUrl = 'http://127.0.0.1:5198/artboard-check.html'
} else {
  server = await createServer({ root, server: { port: 5199, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
  await server.listen()
  const { port } = server.httpServer.address()
  pageUrl = `http://127.0.0.1:${port}/artboard-check.html`
}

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

  await page.goto(pageUrl, { waitUntil: 'load' })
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
    const probe = window.__artboardCheck
    const result = {
      mode: document.querySelector('[data-artboard-mode]')?.getAttribute('data-artboard-mode') ?? 'absent',
      notice: notice?.textContent ?? null,
      width: 0,
      height: 0,
      ink: 0,
      colours: 0,
      textZones: [],
      gradientZone: null,
    }
    if (!canvas) return result
    result.width = canvas.width
    result.height = canvas.height
    const context = canvas.getContext('2d')
    if (!context) return result
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data
    const background = probe?.background ?? '#FBFCFF'
    const reference = [
      Number.parseInt(background.slice(1, 3), 16),
      Number.parseInt(background.slice(3, 5), 16),
      Number.parseInt(background.slice(5, 7), 16),
    ]
    const seen = new Set()
    for (let index = 0; index < data.length; index += 4) {
      const key = `${data[index]},${data[index + 1]},${data[index + 2]}`
      const distance =
        Math.abs(data[index] - reference[0]) + Math.abs(data[index + 1] - reference[1]) + Math.abs(data[index + 2] - reference[2])
      if (distance > 60) result.ink += 1
      if (seen.size < 4096) seen.add(key)
    }
    result.colours = seen.size

    // Chaque zone est contrôlée pour elle-même : un titre absent pèse 0,2 % d'une affiche.
    for (const zone of probe?.textZones ?? []) {
      let ink = 0
      for (let y = Math.floor(zone.y); y < Math.min(canvas.height, Math.ceil(zone.y + zone.height)); y += 1) {
        for (let x = Math.floor(zone.x); x < Math.min(canvas.width, Math.ceil(zone.x + zone.width)); x += 1) {
          const index = (y * canvas.width + x) * 4
          const distance =
            Math.abs(data[index] - reference[0]) + Math.abs(data[index + 1] - reference[1]) + Math.abs(data[index + 2] - reference[2])
          if (distance > 60) ink += 1
        }
      }
      result.textZones.push({ id: zone.id, ink })
    }

    if (probe?.gradientZone) {
      const zone = probe.gradientZone
      const zoneColours = new Set()
      const pixel = (x, y) => {
        const index = (Math.round(y) * canvas.width + Math.round(x)) * 4
        return `${data[index]},${data[index + 1]},${data[index + 2]}`
      }
      for (let y = Math.floor(zone.y); y < Math.min(canvas.height, Math.ceil(zone.y + zone.height)); y += 1) {
        for (let x = Math.floor(zone.x); x < Math.min(canvas.width, Math.ceil(zone.x + zone.width)); x += 1) {
          zoneColours.add(pixel(x, y))
        }
      }
      const centreX = zone.x + zone.width / 2
      result.gradientZone = {
        id: zone.id,
        colours: zoneColours.size,
        top: pixel(centreX, zone.y + zone.height * 0.15),
        bottom: pixel(centreX, zone.y + zone.height * 0.85),
      }
    }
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

  // Contrôle par zone : le ratio global est aveugle aux petits éléments (ADR-039, 2e amendement).
  // Mesuré avant correctif : le canvas « passait » sans le moindre glyphe, titre compris.
  const TEXT_MIN_INK = { 'graphic-title': 2000, 'graphic-caption': 500 }
  if (measured.textZones.length === 0) failures.push('aucune zone de texte déclarée par la page de contrôle')
  for (const zone of measured.textZones) {
    const minimum = TEXT_MIN_INK[zone.id] ?? 200
    if (zone.ink < minimum) {
      failures.push(`zone de texte ${zone.id} : ${zone.ink} px d’encre, minimum ${minimum} (texte sauté, typeface absente ?)`)
    }
  }
  if (measured.gradientZone) {
    const { id, colours, top, bottom } = measured.gradientZone
    if (colours < 32) failures.push(`dégradé ${id} : ${colours} couleurs distinctes, minimum 32 (rempli en aplat ?)`)
    if (top === bottom) failures.push(`dégradé ${id} : même couleur en haut et en bas (${top})`)
  }

  const suffix = prod ? '-prod' : ''
  await mkdir(resolve(root, 'artifacts'), { recursive: true })
  await page.screenshot({ path: resolve(root, `artifacts/artboard-engine${suffix}.png`) })
  await writeFile(resolve(root, `artifacts/artboard-engine${suffix}.json`), JSON.stringify({ mode: prod ? 'production' : 'dev', observations, failures }, null, 2))
} finally {
  await browser.close()
  await server.close()
}

// Les commandes `::error::` deviennent des annotations de check : c'est le seul canal lisible
// depuis un environnement où les logs d'Actions et les artefacts sont inaccessibles.
for (const failure of failures) console.log(`::error::${failure.replace(/\n/g, ' ')}`.slice(0, 800))
console.log(`Artboard navigateur (${prod ? 'build de production' : 'serveur de dev'}) : ${JSON.stringify(observations).slice(0, 4000)}`)
if (failures.length > 0) {
  console.error(`ÉCHEC\n- ${failures.join('\n- ')}`)
  process.exitCode = 1
} else {
  console.log('OK — le moteur a rendu la scène dans un navigateur.')
}
