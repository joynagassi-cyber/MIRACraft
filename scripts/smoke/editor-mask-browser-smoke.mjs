import { resolve } from 'node:path'
import { createServer } from 'vite'
import { createDemoDocument } from '../../src/workspace/model.ts'
import { parseGraphicDocument } from '../../src/studio/graphic-document.ts'
import { decodePngToRgba } from '../../src/studio/parity/decode-png.server.ts'
import { launchChromium } from './chromium.mjs'

/**
 * Preuve navigateur de la surface **éditeur** : le `StudioWorkspace` dessine objet par objet, avec
 * son propre SVG. La scène et la parité ne le couvrent pas — c'est là que la forme d'écrêtage était
 * peinte et la cible non découpée. On y vérifie l'intention au pixel, pas seulement l'accord entre
 * moteurs.
 *
 * Aucun outil de masque n'existe dans l'interface : le document de sonde est donc semé avant le
 * chargement (`addInitScript`), construit à partir du document de démonstration pour rester valide.
 */

const root = resolve(import.meta.dirname, '../..')
const TARGET = { x: 100, y: 100, width: 600, height: 600 }
const MASK = { x: 200, y: 200, width: 200, height: 200 }
const EXPECTED_CLIP = 'M 200 200 L 400 200 L 400 400 L 200 400 Z'

const failures = []
const check = (condition, message) => {
  if (!condition) failures.push(message)
}

function seededDocument(maskInHiddenGroup) {
  const demo = createDemoDocument()
  const page = demo.pages.find((candidate) => candidate.mode === 'graphic')
  const template = page.objects.find((object) => object.kind === 'ellipse')
  const clean = { ...template, brandRef: undefined, gradient: undefined }
  const target = { ...clean, id: 'probe-target', name: 'probe-target', kind: 'rect', ...TARGET, fill: '#2255aa', mask: { objectId: 'probe-masker' } }
  const masker = { ...clean, id: 'probe-masker', name: 'probe-masker', kind: 'rect', ...MASK, fill: '#000000' }
  const document = {
    ...demo,
    id: 'interaction-check',
    pages: [
      {
        ...page,
        objects: [target, masker],
        ...(maskInHiddenGroup
          ? { layers: [{ kind: 'group', id: 'probe-group', name: 'probe-group', visible: false, locked: false, children: [{ kind: 'object', id: 'probe-masker' }] }] }
          : {}),
      },
    ],
  }
  if (!parseGraphicDocument(document, 'interaction-check')) throw new Error('document de sonde refusé par le parseur')
  return document
}

const server = await createServer({ root, server: { port: 5205, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
await server.listen()
const browser = await launchChromium()

async function open(document) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  await context.addInitScript(
    (payload) => window.localStorage.setItem('miracraft.workspace.documents.v1', payload),
    JSON.stringify([document]),
  )
  const page = await context.newPage()
  page.on('pageerror', (error) => failures.push(`pageerror : ${String(error).slice(0, 200)}`))
  await page.goto('http://127.0.0.1:5205/interaction-check.html', { waitUntil: 'networkidle' })
  await page.locator('[data-object-id="probe-target"]').waitFor({ timeout: 20000 })
  return { context, page }
}

async function observe(page) {
  const dom = await page.evaluate(() => {
    const targetNode = document.querySelector('[data-object-id="probe-target"]')
    const wrapper = targetNode?.parentElement
    const clipPath = wrapper?.getAttribute('clip-path') ?? ''
    const id = clipPath.match(/url\(#(.+)\)/)?.[1] ?? ''
    const svg = document.querySelector('.mc-artboard-wrap svg.mc-artboard-svg') ?? document.querySelector('svg.mc-artboard-svg')
    const ctm = svg.getScreenCTM()
    const map = (x, y) => ({ x: ctm.a * x + ctm.c * y + ctm.e, y: ctm.b * x + ctm.d * y + ctm.f })
    return {
      maskerPainted: Boolean(document.querySelector('[data-object-id="probe-masker"]')),
      clipPath,
      clipData: id ? document.querySelector(`clipPath[id="${id}"] path`)?.getAttribute('d') ?? null : null,
      points: { insideMask: map(300, 300), outsideMask: map(660, 660) },
    }
  })
  const shot = decodePngToRgba(await page.screenshot())
  const colour = (point) => {
    const index = (Math.round(point.y) * shot.width + Math.round(point.x)) * 4
    return [shot.data[index], shot.data[index + 1], shot.data[index + 2]]
  }
  return { ...dom, pixels: { insideMask: colour(dom.points.insideMask), outsideMask: colour(dom.points.outsideMask) } }
}

try {
  const visible = await open(seededDocument(false))
  const masked = await observe(visible.page)
  console.log(`masque visible      ${JSON.stringify(masked)}`)
  check(!masked.maskerPainted, 'la forme d’écrêtage est encore peinte dans l’éditeur')
  check(masked.clipPath === 'url(#mc-clip-probe-target)', `la cible n’est pas découpée : clip-path = ${masked.clipPath || 'absent'}`)
  check(masked.clipData === EXPECTED_CLIP, `contour d’écrêtage inattendu : ${masked.clipData}`)
  check(masked.pixels.insideMask.some((channel) => channel > 40), `dans le masque, l’éditeur affiche du noir : ${masked.pixels.insideMask.join(',')}`)
  const background = masked.pixels.outsideMask
  check(background.every((channel) => channel > 240), `hors du masque mais dans la cible, la cible n’est pas découpée : ${background.join(',')}`)
  await visible.context.close()

  const grouped = await open(seededDocument(true))
  const hidden = await observe(grouped.page)
  console.log(`masque en groupe caché ${JSON.stringify(hidden)}`)
  check(!hidden.maskerPainted, 'le masque caché par son groupe est peint')
  check(hidden.clipPath === '', `un masque caché par son groupe découpe encore : ${hidden.clipPath}`)
  check(
    hidden.pixels.insideMask.join(',') === hidden.pixels.outsideMask.join(','),
    `un masque caché par son groupe découpe encore : ${hidden.pixels.insideMask.join(',')} contre ${hidden.pixels.outsideMask.join(',')}`,
  )
  await grouped.context.close()
} catch (error) {
  failures.push(String(error).slice(0, 300))
} finally {
  await browser.close()
  await server.close()
}

if (failures.length > 0) {
  console.error(`Échec de la preuve éditeur (${failures.length}) :\n- ${failures.join('\n- ')}`)
  process.exit(1)
}
console.log('Éditeur : la forme d’écrêtage n’est pas peinte, la cible est découpée, un masque caché ne découpe pas.')
