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

const PATH_STATE = () => {
  const groups = [...document.querySelectorAll('[data-object-id]')]
  const group = groups.find((candidate) => candidate.querySelector('path'))
  return {
    d: group?.querySelector('path')?.getAttribute('d') ?? null,
    anchors: document.querySelectorAll('[data-path-anchor]').length,
    polygons: group ? group.querySelectorAll('polygon').length : 0,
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
  const handles = page.locator('.mc-selection-handles [data-handle]')
  // Coordonnées relues dans la page juste avant le clic : `boundingBox()` se périme dès qu'un
  // panneau bouge. Et les poignées n'arrivent pas dans le même tick que la sélection : l'artefact du
  // run `50486057678` montre `handles: 0` alors que le glissement et la rotation ont réussi, donc
  // l'objet était bien sélectionné — c'était l'assertion qui regardait trop tôt, pas le clic qui
  // manquait sa cible.
  const centreOfEllipse = () => page.evaluate(() => {
    const rect = document.querySelector('[data-object-id] ellipse')?.closest('[data-object-id]')?.getBoundingClientRect()
    return rect ? { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 } : null
  })
  let handleCount = 0
  for (let attempt = 0; attempt < 3 && handleCount !== 9; attempt += 1) {
    const centre = await centreOfEllipse()
    if (!centre) throw new Error('ellipse sans boîte englobante : l’artboard n’est pas affiché')
    await page.mouse.click(centre.x, centre.y)
    await handles.first().waitFor({ timeout: 3000 }).catch(() => {})
    handleCount = await handles.count()
    observations.selectionAttempts = attempt + 1
  }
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

  // 6. Les presets de format, atteints par l'interface elle-même (`selectPreset`).
  //    Le registre des 26 formats n'existe pas encore dans le code ; les 5 presets, si.
  observations.formats = []
  // La liste des presets vit dans le popover « format de page » : il faut l'ouvrir par son
  // déclencheur, comme un utilisateur, sinon on mesure zéro bouton et on croit l'interface cassée.
  await page.locator('.mc-dimensions-pill').first().click()
  await page.locator('.mc-preset').first().waitFor({ timeout: 10_000 })
  const presetCount = await page.locator('.mc-preset').count()
  if (presetCount < 5) failures.push(`presets : ${presetCount} boutons trouvés, 5 attendus`)
  for (let index = 0; index < presetCount; index += 1) {
    // Ouvrir de façon déterministe : on lit `aria-expanded` du déclencheur (source de vérité de
    // l'interface) plutôt que de deviner à partir du nombre de boutons présents.
    const pill = page.locator('.mc-dimensions-pill').first()
    if ((await pill.getAttribute('aria-expanded')) !== 'true') {
      await pill.click()
      await page.locator('.mc-dimension-popover').waitFor({ state: 'visible', timeout: 10_000 })
    }
    const visiblePresets = page.locator('.mc-preset')
    const visibleCount = await visiblePresets.count()
    if (index >= visibleCount) {
      failures.push(`preset ${index} : ${visibleCount} presets visibles seulement`)
      observations.formats.push({ index, skipped: true, visibleCount })
      continue
    }
    const preset = visiblePresets.nth(index)
    // Tout le corps est protégé : une exception ne doit pas sortir de la boucle (mesuré : un
    // `innerText` laissé hors du bloc a masqué six cycles de CI).
    let label = ''
    // `result` doit exister avant le `try` : le bloc `catch` le complète, et une exception survenue
    // tôt (clic du bouton « appliquer ») le référençait avant sa déclaration — ReferenceError.
    const result = { index, label: '', viewBox: '', width: 0, height: 0 }
    try {
    // `textContent` ne dépend pas de la visibilité : un libellé ne doit pas faire échouer un test
    // de géométrie (mesuré : innerText attendait 30 s une liste pourtant présente).
    label = (await preset.textContent())?.replace(/\s+/g, ' ').trim() ?? ''
    // Un preset ne fait que remplir le brouillon : c'est le bouton « appliquer » du popover qui
    // engage le redimensionnement. Sans lui, l'artboard garde ses dimensions et le popover
    // reste ouvert au-dessus du canevas — deux échecs qui n'en font qu'un.
    await page.locator('.mc-preset').nth(index).click()
    await page.locator('.mc-dimension-popover .mc-button--action').click()
    await page.waitForTimeout(400)
    const viewBox = await page.evaluate(() => document.querySelector('.mc-artboard-svg')?.getAttribute('viewBox') ?? '')
    const [, , width, height] = viewBox.split(/\s+/).map(Number)
    // Les dimensions attendues se lisent dans le libellé déjà capturé : relire le bouton après
    // « appliquer » est impossible, le popover est fermé à ce moment-là (mesuré : presets 0,
    // popover false dans l'état consigné).
    const expected = label.match(/(\d+)\s*×\s*(\d+)/)
    Object.assign(result, { label, viewBox, width, height })
    if (!expected) {
      failures.push(`preset ${index} : dimensions illisibles dans « ${label} »`)
    } else {
      result.expected = [Number(expected[1]), Number(expected[2])]
      if (width !== Number(expected[1]) || height !== Number(expected[2])) {
        failures.push(`preset ${index} (${label}) : artboard ${width}×${height} au lieu de ${expected[1]}×${expected[2]}`)
      }
    }

    // Un geste réel sur ce format, puis annulation.
    const before = await page.evaluate(GEOMETRY)
    const target = page.locator('[data-object-id] ellipse').first()
    const targetBox = await target.boundingBox()
    if (targetBox) {
      await drag(
        page,
        { x: targetBox.x + targetBox.width / 2, y: targetBox.y + targetBox.height / 2 },
        { x: targetBox.x + targetBox.width / 2 + 30, y: targetBox.y + targetBox.height / 2 + 18 },
      )
      const after = await page.evaluate(GEOMETRY)
      result.moved = after.cx !== before.cx
      if (!(after.cx > before.cx + 5)) failures.push(`preset ${index} (${label}) : le déplacement ne suit pas (${before.cx} → ${after.cx})`)
      await page.keyboard.press('Control+z')
      await page.waitForTimeout(150)
      const back = await page.evaluate(GEOMETRY)
      result.restored = same(back.cx, before.cx, 0.01) && same(back.cy, before.cy, 0.01)
      if (!result.restored) failures.push(`preset ${index} (${label}) : annulation inexacte (${before.cx},${before.cy} → ${back.cx},${back.cy})`)
    } else {
      failures.push(`preset ${index} (${label}) : aucun objet sélectionnable`)
    }
    } catch (error) {
      result.error = String(error).slice(0, 300)
      const state = await page.evaluate(() => ({
        presets: document.querySelectorAll('.mc-preset').length,
        popover: Boolean(document.querySelector('.mc-dimension-popover')),
        pill: document.querySelector('.mc-dimensions-pill')?.getAttribute('aria-expanded') ?? null,
        viewBox: document.querySelector('.mc-artboard-svg')?.getAttribute('viewBox') ?? null,
      })).catch(() => null)
      failures.push(`preset ${index} (${label}) : ${result.error} · état ${JSON.stringify(state)}`)
    }
    observations.formats.push(result)
  }

  // 7. Déclinaison ancrée : la page de démonstration porte des ancrages, donc « nouvelle
  //    déclinaison » doit produire une page dont chaque objet reste dans le cadre. Un simple
  //    agrandissement des coordonnées ferait sortir le titre et la légende en story.
  observations.anchoredVariant = null
  try {
    const pill = page.locator('.mc-dimensions-pill').first()
    if ((await pill.getAttribute('aria-expanded')) !== 'true') {
      await pill.click()
      await page.locator('.mc-dimension-popover').waitFor({ state: 'visible', timeout: 10_000 })
    }
    await page.locator('.mc-preset').nth(2).click()
    await page.locator('input[name="resize-effect"]').nth(2).check()
    await page.locator('.mc-dimension-popover .mc-button--action').click()
    await page.getByRole('button', { name: 'Accepter' }).last().click()
    await page.waitForTimeout(600)
    const framed = await page.evaluate(() => {
      const svg = document.querySelector('.mc-artboard-svg')
      const [, , width, height] = (svg?.getAttribute('viewBox') ?? '').split(/\s+/).map(Number)
      // `getScreenCTM` est la seule conversion juste : elle absorbe le letterboxing du viewBox,
      // le zoom et les transformations CSS. Une règle de trois sur le rect du SVG se trompe.
      const inverse = svg.getScreenCTM().inverse()
      const toUser = (x, y) => new DOMPoint(x, y).matrixTransform(inverse)
      const boxes = [...document.querySelectorAll('[data-object-id]')].map((group) => {
        const box = group.getBoundingClientRect()
        const topLeft = toUser(box.left, box.top)
        const bottomRight = toUser(box.right, box.bottom)
        return { x: topLeft.x, y: topLeft.y, width: bottomRight.x - topLeft.x, height: bottomRight.y - topLeft.y }
      })
      return { width, height, boxes }
    })
    observations.anchoredVariant = framed
    if (framed.width !== 1080 || framed.height !== 1920) {
      failures.push(`déclinaison : artboard ${framed.width}×${framed.height} au lieu de 1080×1920`)
    }
    if (framed.boxes.length < 3) failures.push(`déclinaison : ${framed.boxes.length} objets au lieu de 3`)
    for (const box of framed.boxes) {
      if (box.x < -2 || box.y < -2 || box.x + box.width > framed.width + 2 || box.y + box.height > framed.height + 2) {
        failures.push(`déclinaison : objet hors cadre (${round(box.x)},${round(box.y)} → ${round(box.x + box.width)},${round(box.y + box.height)})`)
      }
    }
  } catch (error) {
    failures.push(`déclinaison : ${String(error).slice(0, 300)}`)
  }

  // 8. Tactile : vrais événements de toucher via CDP, sur le contexte tactile.
  const touchContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, hasTouch: true })
  try {
    const touchPage = await touchContext.newPage()
    touchPage.on('pageerror', (error) => failures.push(`tactile pageerror : ${String(error).slice(0, 300)}`))
    await touchPage.goto('http://127.0.0.1:5202/interaction-check.html', { waitUntil: 'networkidle' })
    await touchPage.locator('[data-object-id] ellipse').first().waitFor({ timeout: 20000 })
    const before = await touchPage.evaluate(GEOMETRY)
    const box = await touchPage.locator('[data-object-id] ellipse').first().boundingBox()
    if (box) {
      const cdp = await touchContext.newCDPSession(touchPage)
      const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: start.x, y: start.y }] })
      for (let step = 1; step <= 6; step += 1) {
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x: start.x + (48 * step) / 6, y: start.y + (24 * step) / 6 }],
        })
        await touchPage.waitForTimeout(24)
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await touchPage.waitForTimeout(200)
      const after = await touchPage.evaluate(GEOMETRY)
      observations.touch = { before: before.cx, after: after.cx }
      if (!(after.cx > before.cx + 8)) failures.push(`tactile : glissement sans effet (cx ${before.cx} → ${after.cx})`)
      await touchPage.keyboard.press('Control+z')
      await touchPage.waitForTimeout(150)
      const back = await touchPage.evaluate(GEOMETRY)
      if (!same(back.cx, before.cx, 0.01)) failures.push(`tactile : annulation inexacte (${before.cx} → ${back.cx})`)
    } else {
      failures.push('tactile : objet introuvable')
    }
  } finally {
    await touchContext.close()
  }

  // 9. Chemin réel : la plume crée un chemin, ses points se déplacent, rien ne se perd.
  await page.locator('.mc-tool-rail [aria-label="Tracé"]').click()
  const artboard = await page.locator('svg').filter({ has: page.locator('[data-object-id]') }).first().boundingBox()
  if (!artboard) failures.push('artboard introuvable pour la plume')
  else {
    await page.mouse.click(artboard.x + artboard.width * 0.72, artboard.y + artboard.height * 0.78)
    await page.waitForTimeout(200)
    const created = await page.evaluate(PATH_STATE)
    observations.pathCreated = created
    if (created.d === null) failures.push('plume : aucun chemin créé')
    if (created.anchors !== 3) failures.push(`plume : ${created.anchors} points affichés au lieu de 3`)
    if (created.polygons !== 0) failures.push(`plume : ${created.polygons} <polygon> exportés au lieu de <path>`)

    const anchor = page.locator('[data-path-anchor="0"]').first()
    const anchorBox = await anchor.boundingBox()
    if (!anchorBox) failures.push('plume : point 0 introuvable')
    else {
      await drag(page, { x: anchorBox.x + anchorBox.width / 2, y: anchorBox.y + anchorBox.height / 2 }, { x: anchorBox.x + anchorBox.width / 2 + 36, y: anchorBox.y + anchorBox.height / 2 + 24 })
      const edited = await page.evaluate(PATH_STATE)
      observations.pathEdited = edited
      if (edited.d === created.d) failures.push('plume : le point a glissé sans modifier le chemin')
      if (edited.anchors !== 3) failures.push(`plume : ${edited.anchors} points après édition au lieu de 3`)
      if (edited.polygons !== 0) failures.push(`plume : le chemin est redevenu un polygone`)
    }
  }
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(150)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  const afterUndo = await page.evaluate(PATH_STATE)
  observations.pathRestored = afterUndo
  if (afterUndo.d !== null) failures.push('plume : l’annulation ne retire pas le chemin créé')

  await mkdir(resolve(root, 'artifacts'), { recursive: true })
  await page.screenshot({ path: resolve(root, 'artifacts/interaction-after.png') })
  await writeFile(resolve(root, 'artifacts/interaction.json'), JSON.stringify({ observations, failures }, null, 2))
  } catch (error) {
    // Une exception (timeout de locator, sélecteur absent) sortait sans rien dire : elle devient
    // une annotation, sinon la CI n'affiche qu'« exit code 1 ».
    failures.push(`exception : ${String(error).slice(0, 400)}`)
  }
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
  console.log('OK — sélection, déplacement, redimensionnement, rotation, annulation et déclinaison ancrée dans un vrai navigateur.')
}
