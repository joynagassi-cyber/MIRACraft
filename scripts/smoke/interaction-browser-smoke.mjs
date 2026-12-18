import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { launchChromium } from './chromium.mjs'

/**
 * Preuve d'interaction de l'artboard : sélectionner, déplacer, redimensionner,
 * tourner, annuler — dans un vrai Chromium, sur le vrai `StudioWorkspace`.
 *
 * Ce que ce smoke refuse : un succès obtenu sans toucher au document. Chaque geste
 * est vérifié sur la géométrie **relue dans le DOM** (rayons de l'ellipse, angle du
 * transform), puis l'annulation est vérifiée en exigeant le retour exact.
 */

const root = resolve(import.meta.dirname, '../..')
const failures = []
const observations = { steps: [] }

const server = await createServer({ root, server: { port: 5202, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
await server.listen()
const browser = await launchChromium()

const GEOMETRY = () => {
  const group = document.querySelector('[data-object-id] ellipse')?.closest('[data-object-id]')
  const ellipse = group?.querySelector('ellipse')
  const transform = group?.getAttribute('transform') ?? ''
  const rotation = transform.match(/rotate\(([-\d.]+)/)
  return {
    cx: Number(ellipse?.getAttribute('cx')),
    cy: Number(ellipse?.getAttribute('cy')),
    rx: Number(ellipse?.getAttribute('rx')),
    ry: Number(ellipse?.getAttribute('ry')),
    rotation: rotation ? Number(rotation[1]) : 0,
  }
}

const round = (value) => Math.round(value * 100) / 100
const same = (left, right, tolerance = 0.01) => Math.abs(left - right) <= tolerance

async function drag(page, from, to) {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  // Plusieurs pas : un seul saut ne prouve pas que le mouvement suit le pointeur.
  for (let step = 1; step <= 6; step += 1) {
    await page.mouse.move(from.x + ((to.x - from.x) * step) / 6, from.y + ((to.y - from.y) * step) / 6)
    await page.waitForTimeout(16)
  }
  await page.mouse.up()
  await page.waitForTimeout(120)
}

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  page.on('pageerror', (error) => failures.push(`pageerror : ${String(error).slice(0, 300)}`))
  page.on('console', (message) => {
    if (message.type() === 'error') failures.push(`console : ${message.text().slice(0, 300)}`)
  })
  await page.goto('http://127.0.0.1:5202/interaction-check.html', { waitUntil: 'networkidle' })
  await page.locator('[data-object-id] ellipse').first().waitFor({ timeout: 20000 })

  const initial = await page.evaluate(GEOMETRY)
  observations.initial = initial

  // 1. Sélectionner.
  const ellipse = page.locator('[data-object-id] ellipse').first()
  const box = await ellipse.boundingBox()
  if (!box) throw new Error('ellipse sans boîte englobante : l’artboard n’est pas affiché')
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await page.waitForTimeout(120)
  const handles = page.locator('.mc-selection-handles [data-handle]')
  const handleCount = await handles.count()
  observations.handles = handleCount
  if (handleCount !== 9) failures.push(`sélection : ${handleCount} poignées affichées au lieu de 9`)

  // Sélectionner réajuste l'artboard (le panneau s'ouvre) : toute coordonnée prise
  // avant le clic est périmée. On la relit, sinon on « clique » à côté.
  const selectedBox = await ellipse.boundingBox()
  if (!selectedBox) throw new Error('ellipse sans boîte englobante après sélection')

  // 2. Déplacer (corps de l'objet).
  await drag(page, { x: selectedBox.x + selectedBox.width / 2, y: selectedBox.y + selectedBox.height / 2 }, { x: selectedBox.x + selectedBox.width / 2 + 40, y: selectedBox.y + selectedBox.height / 2 + 25 })
  const moved = await page.evaluate(GEOMETRY)
  observations.moved = moved
  if (!(moved.cx > initial.cx + 10)) failures.push(`déplacement : cx ${initial.cx} → ${moved.cx}`)

  // 3. Redimensionner par la poignée sud-est.
  const se = page.locator('.mc-selection-handles [data-handle="se"]')
  const seBox = await se.boundingBox()
  if (!seBox) failures.push('poignée se introuvable')
  else {
    await drag(page, { x: seBox.x + seBox.width / 2, y: seBox.y + seBox.height / 2 }, { x: seBox.x + seBox.width / 2 + 60, y: seBox.y + seBox.height / 2 + 60 })
    const resized = await page.evaluate(GEOMETRY)
    observations.resized = resized
    if (!(resized.rx > moved.rx + 10)) failures.push(`redimensionnement : rx ${moved.rx} → ${resized.rx}`)
    // Le coin nord-ouest ne bouge pas : cx recule de la moitié de la croissance.
    if (!same(resized.cx - resized.rx, moved.cx - moved.rx, 0.6)) {
      failures.push(`redimensionnement : coin nord-ouest déplacé (${round(moved.cx - moved.rx)} → ${round(resized.cx - resized.rx)})`)
    }
  }

  // 4. Tourner par la poignée dédiée : on vise à droite du centre.
  const rotate = page.locator('.mc-selection-handles [data-handle="rotate"]')
  const rotateBox = await rotate.boundingBox()
  const center = await page.evaluate(() => {
    const group = document.querySelector('[data-object-id] ellipse')?.closest('[data-object-id]')
    const rect = group?.getBoundingClientRect()
    return rect ? { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 } : null
  })
  if (!rotateBox || !center) failures.push('poignée de rotation introuvable')
  else {
    await drag(page, { x: rotateBox.x + rotateBox.width / 2, y: rotateBox.y + rotateBox.height / 2 }, { x: center.x + 120, y: center.y })
    const rotated = await page.evaluate(GEOMETRY)
    observations.rotated = rotated
    if (!same(rotated.rotation, 90, 4)) failures.push(`rotation : ${rotated.rotation}° au lieu de 90° ± 4`)
  }

  // 5. Annuler deux fois : géométrie d'origine, document intact.
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(150)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(150)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  const restored = await page.evaluate(GEOMETRY)
  observations.restored = restored
  for (const key of ['cx', 'cy', 'rx', 'ry', 'rotation']) {
    if (!same(restored[key], initial[key], 0.01)) failures.push(`annulation : ${key} ${initial[key]} → ${restored[key]}`)
  }
  const textCount = await page.locator('[data-object-id] text').count()
  observations.textObjects = textCount
  if (textCount !== 2) failures.push(`document : ${textCount} objets texte au lieu de 2`)

  await mkdir(resolve(root, 'artifacts'), { recursive: true })
  await page.screenshot({ path: resolve(root, 'artifacts/interaction-after.png') })
  await writeFile(resolve(root, 'artifacts/interaction.json'), JSON.stringify({ observations, failures }, null, 2))
} finally {
  await browser.close()
  await server.close()
}

for (const failure of failures) console.log(`::error::${failure.replace(/\n/g, ' ')}`.slice(0, 800))
console.log(`Interaction artboard : ${JSON.stringify(observations).slice(0, 4000)}`)
if (failures.length > 0) {
  console.error(`ÉCHEC\n- ${failures.join('\n- ')}`)
  process.exitCode = 1
} else {
  console.log('OK — sélection, déplacement, redimensionnement, rotation et annulation dans un vrai navigateur.')
}
