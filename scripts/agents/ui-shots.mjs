#!/usr/bin/env node
// Capture l'application réelle, pas une maquette : vrai Chromium, vrai Vite, vrai `StudioWorkspace`.
// L'agent n'a pas d'écran ; ce script lui donne des yeux — des PNG horodatés d'états choisis, plus
// un JSON d'observations mesurées dans le DOM. À lancer quand on veut voir ce que l'utilisateur voit.
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { launchChromium } from '../smoke/chromium.mjs'

const root = resolve(import.meta.dirname, '../..')
// `SHOTS_URL` sert un build déjà démarré (`npm run build && PORT=3000 npm start`) au lieu du serveur
// de développement : ce que l'utilisateur reçoit en production, pas seulement en HMR.
const external = process.env.SHOTS_URL
const outDir = resolve(root, external ? 'artifacts/ui-prod' : 'artifacts/ui')
await mkdir(outDir, { recursive: true })

const REQUEST = "Crée une affiche professionnelle pour annoncer une conférence sur l'entrepreneuriat des jeunes. Style moderne et chaleureux, public cible : étudiants et jeunes entrepreneurs."

const observations = { shots: [], consoleErrors: [], pageErrors: [], failedRequests: [] }
const server = external ? null : await createServer({ root, server: { port: 5203, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
if (server) await server.listen()
const base = external ?? 'http://127.0.0.1:5203'
const browser = await launchChromium()

async function shot(page, name, note) {
  const file = resolve(outDir, `${name}.png`)
  await page.screenshot({ path: file, fullPage: false })
  observations.shots.push({ name, note, file: file.replace(`${root}/`, '') })
  console.log(`  ${name}.png — ${note}`)
}

const ARTBOARD_STATE = () => {
  const texts = [...document.querySelectorAll('.mc-artboard-svg [data-object-id] text')]
  return {
    pageTitle: document.querySelector('.mc-artboard-title')?.textContent?.trim() ?? null,
    textObjects: texts.length,
    textInk: texts.reduce((total, node) => total + (node.textContent?.trim().length ?? 0), 0),
    firstText: texts[0]?.textContent?.trim().slice(0, 40) ?? null,
    engineMode: document.querySelector('.mc-engine-artboard')?.getAttribute('data-artboard-mode') ?? null,
    engineNotice: document.querySelector('[data-artboard-notice]')?.textContent?.trim() ?? null,
    engineCanvas: (() => { const canvas = document.querySelector('.mc-engine-artboard canvas'); return canvas ? { width: canvas.width, height: canvas.height } : null })(),
    proposalCard: Boolean(document.querySelector('.mc-proposal-card')),
  }
}

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  page.on('pageerror', (error) => observations.pageErrors.push(String(error).slice(0, 300)))
  page.on('response', (response) => {
    if (response.status() >= 400) observations.failedRequests.push(`${response.status()} ${response.request().resourceType()} ${response.url()}`)
  })
  page.on('console', (message) => {
    if (message.type() === 'error') observations.consoleErrors.push(message.text().slice(0, 300))
  })

  console.log('étapes :')
  await page.goto(`${base}/#/studios`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(600)
  await shot(page, '01-studios', 'menu des studios')

  await page.goto(`${base}/#/studio/graphic?project=shot-graphic`, { waitUntil: 'networkidle' })
  await page.locator('.studio-workspace').waitFor({ timeout: 20000 })
  await page.locator('#mc-agent-input').focus()
  await page.waitForTimeout(400)
  observations.composer = await page.evaluate(() => {
    const composer = document.querySelector('.mc-agent-composer')
    const field = document.querySelector('#mc-agent-input')
    const send = document.querySelector('.mc-composer-footer .mc-send-button')
    const ring = getComputedStyle(composer, '::before')
    const box = composer.getBoundingClientRect()
    const sendBox = send.getBoundingClientRect()
    return {
      radius: getComputedStyle(composer).borderRadius,
      sendRadius: getComputedStyle(send).borderRadius,
      fontSize: getComputedStyle(field).fontSize,
      height: Math.round(box.height),
      ringVisible: Number(ring.opacity) === 1,
      ringMask: ring.maskComposite,
      ringAnimatesAngle: getComputedStyle(composer).getPropertyValue('--mc-angle').trim(),
      sendInside: sendBox.right <= box.right + 0.5 && sendBox.bottom <= box.bottom + 0.5,
      clipped: composer.scrollHeight > composer.clientHeight + 1,
    }
  })
  await shot(page, '08-composer-focus', 'champ de l’agent au focus : anneau dégradé, bouton circulaire')
  await page.locator('#mc-agent-input').blur()

  await page.locator('.mc-artboard-svg').waitFor({ timeout: 20000 })
  await page.waitForTimeout(1200)
  await shot(page, '02-graphic-vide', 'studio Graphic à l’ouverture')
  observations.empty = await page.evaluate(ARTBOARD_STATE)

  const composer = page.locator('#mc-agent-input')
  await composer.fill(REQUEST)
  await composer.press('Enter')
  await page.locator('.mc-proposal-card').waitFor({ timeout: 20000 })
  await page.waitForTimeout(300)
  await shot(page, '03-proposition', 'proposition de l’agent, avant acceptation')
  observations.proposal = await page.evaluate(ARTBOARD_STATE)

  const accept = page.locator('.mc-proposal-card button').filter({ hasText: /Accepter|Accept/u }).first()
  await accept.click()
  await page.waitForTimeout(1500)
  await shot(page, '04-affiche-acceptee', 'affiche composée, acceptée')
  observations.accepted = await page.evaluate(ARTBOARD_STATE)

  // Sélection d'un texte : ce que l'utilisateur fait juste après avoir vu l'affiche.
  const title = page.locator('.mc-artboard-svg [data-object-id] text').first()
  const box = await title.boundingBox()
  if (box) {
    await page.mouse.click(box.x + box.width / 2, box.y + Math.min(box.height / 2, 12))
    await page.waitForTimeout(600)
    await shot(page, '05-selection', 'titre sélectionné, poignées affichées')
    observations.selection = await page.evaluate(() => ({
      handles: document.querySelectorAll('.mc-selection-handles [data-handle]').length,
      inspector: Boolean(document.querySelector('.mc-inspector, .mc-property-section')),
    }))
  }

  // Le moteur CanvasKit est un basculement explicite : le prouver à l'écran, pas seulement en test.
  const engine = page.locator('button', { hasText: /^Moteur$/u }).first()
  if (await engine.count()) {
    await engine.click()
    await page.waitForTimeout(2500)
    await shot(page, '06-moteur', 'rendu CanvasKit du moteur (bascule « Moteur »)')
    observations.engineStacking = await page.evaluate(() => {
      const svg = document.querySelector('.mc-artboard-svg')
      const layer = document.querySelector('.mc-engine-layer')
      const read = (node) => { const style = node ? getComputedStyle(node) : null; return style ? { position: style.position, zIndex: style.zIndex, opacity: style.opacity } : null }
      return { svg: read(svg), layer: read(layer) }
    })
    const canvasPng = await page.evaluate(() => {
      const canvas = document.querySelector('.mc-engine-artboard canvas')
      return canvas ? canvas.toDataURL('image/png') : null
    })
    if (canvasPng) {
      await writeFile(resolve(outDir, 'engine-canvas.png'), Buffer.from(canvasPng.split(',')[1], 'base64'))
      observations.canvases = await page.evaluate(() => document.querySelectorAll('canvas').length)
    }
    observations.svgCount = await page.evaluate(() => document.querySelectorAll('.mc-artboard-svg').length)
    observations.wrap = await page.evaluate(() => {
      const wrap = document.querySelector('.mc-artboard-wrap')
      if (!wrap) return null
      const describe = (node) => ({
        tag: node.tagName.toLowerCase(),
        cls: node.className?.toString().slice(0, 60) ?? '',
        mode: node.getAttribute?.('data-artboard-mode') ?? null,
        box: node.getBoundingClientRect ? { x: Math.round(node.getBoundingClientRect().x), y: Math.round(node.getBoundingClientRect().y), w: Math.round(node.getBoundingClientRect().width), h: Math.round(node.getBoundingClientRect().height) } : null,
      })
      return { children: [...wrap.querySelectorAll('*')].filter((node) => ['CANVAS', 'IMG', 'DIV'].includes(node.tagName)).map(describe).slice(0, 12) }
    })
    await page.evaluate(() => { document.querySelectorAll('.mc-artboard-svg').forEach((node) => node.remove()) })
    await page.waitForTimeout(300)
    await shot(page, '06b-moteur-svg-cache', 'même état, couche SVG masquée : ce que le moteur dessine seul')
    observations.engine = await page.evaluate(() => {
      const canvas = document.querySelector('.mc-engine-artboard canvas')
      return {
        mode: document.querySelector('.mc-engine-artboard')?.getAttribute('data-artboard-mode') ?? null,
        notice: document.querySelector('[data-artboard-notice]')?.textContent?.trim() ?? null,
        canvas: canvas ? { width: canvas.width, height: canvas.height } : null,
        svgTextStillVisible: document.querySelectorAll('.mc-artboard-svg [data-object-id] text').length,
        canvasBox: canvas ? canvas.getBoundingClientRect().toJSON() : null,
        svgBox: document.querySelector('.mc-artboard-svg')?.getBoundingClientRect().toJSON() ?? null,
        centrePixel: (() => {
          if (!canvas) return null
          const context = canvas.getContext('2d')
          const data = context?.getImageData(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1).data
          return data ? [...data] : null
        })(),
      }
    })
  }

  await page.reload({ waitUntil: 'networkidle' })
  await page.locator('.mc-artboard-svg').waitFor({ timeout: 20000 })
  await page.waitForTimeout(800)
  await page.setViewportSize({ width: 420, height: 900 })
  await page.waitForTimeout(800)
  await shot(page, '07-mobile', 'même affiche en 420 px de large')
} finally {
  await browser.close()
  if (server) await server.close()
}

await writeFile(resolve(outDir, 'observations.json'), JSON.stringify(observations, null, 2))
console.log(`\n${observations.shots.length} captures dans artifacts/ui/`)
for (const [key, value] of Object.entries(observations)) {
  if (key === 'shots') continue
  console.log(`${key} : ${JSON.stringify(value)}`)
}
