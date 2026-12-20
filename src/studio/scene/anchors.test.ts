import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { ArtboardPage, CanvasObject } from '../../workspace/model.ts'
import { createDemoDocument, formatPresets } from '../../workspace/model.ts'
import { auditPoster } from '../poster/audit.ts'
import { composePoster, type PosterBrief } from '../poster/compose.ts'
import { measureLine } from './paragraph.ts'
import { declinePage, hasAnchors, relayoutPage } from './anchors.ts'

const PALETTE = { background: '#FBFCFF', ink: '#17181C', muted: '#5F616A', accent: '#ED6848' }

function brief(overrides: Partial<PosterBrief> = {}): PosterBrief {
  return {
    title: "Conférence sur l'entrepreneuriat des jeunes",
    kicker: 'Rencontre annuelle',
    audience: 'Étudiants et jeunes entrepreneurs',
    details: ['Jeudi 12 mars 2026 · 18 h 30', 'Halle aux grains, Saint-Étienne', 'Entrée libre sur réservation'],
    signature: 'MIRACraft',
    width: 1080,
    height: 1350,
    pageName: 'Post',
    palette: PALETTE,
    ...overrides,
  }
}

let counter = 0
const idFactory = (prefix: string) => `${prefix}-${(counter += 1)}`

function pageOf(objects: CanvasObject[], width = 1000, height = 500): ArtboardPage {
  return { id: 'page', name: 'Page', mode: 'graphic', width, height, unit: 'px', dpi: 300, background: '#FFFFFF', objects }
}

function rect(id: string, box: Partial<CanvasObject> = {}): CanvasObject {
  return { id, name: id, kind: 'rect', x: 0, y: 0, width: 100, height: 100, fill: '#000000', stroke: 'none', strokeWidth: 0, visible: true, locked: false, ...box }
}

test('un objet ancré au bord droit garde sa distance au bord, quelle que soit la largeur', () => {
  const page = pageOf([rect('badge', { x: 850, y: 50, anchor: { horizontal: 'end', vertical: 'start', right: 0.05, top: 0.1, scale: 'none' } })])
  const { page: wide, report } = relayoutPage(page, { width: 2000, height: 500 })
  const badge = wide.objects[0]
  assert.equal(badge.x, 2000 * 0.95 - 100)
  assert.equal(badge.y, 50)
  assert.equal(badge.width, 100)
  assert.equal(report.moved, 1)
  assert.equal(report.scaled, 0)
  assert.deepEqual(report.problems, [])

  const { page: narrow } = relayoutPage(page, { width: 400, height: 500 })
  assert.equal(narrow.objects[0].x, 400 * 0.95 - 100)
})

test('un objet étiré occupe la largeur entre ses deux marges', () => {
  const page = pageOf([rect('band', { x: 100, width: 800, anchor: { horizontal: 'stretch', vertical: 'start', left: 0.1, right: 0.1, top: 0.2, scale: 'none' } })])
  const { page: declined } = relayoutPage(page, { width: 1000, height: 500 })
  assert.equal(declined.objects[0].x, 100)
  assert.equal(declined.objects[0].width, 800)
  assert.equal(declined.objects[0].y, 100)
})

test('un objet centré reste centré quand la page change de format', () => {
  const page = pageOf([rect('centre', { x: 400, y: 200, width: 200, height: 100, anchor: { horizontal: 'center', vertical: 'center', scale: 'none' } })])
  const { page: declined } = relayoutPage(page, { width: 1200, height: 800 })
  assert.equal(declined.objects[0].x, (1200 - 200) / 2)
  assert.equal(declined.objects[0].y, (800 - 100) / 2)
})

test('un texte ancré est remis en lignes à sa nouvelle largeur, jamais étiré', () => {
  const text: CanvasObject = {
    ...rect('texte', { kind: 'text', x: 40, y: 40, width: 320, height: 40, text: 'Un titre assez long pour devoir se replier', fontSize: 20 }),
    anchor: { horizontal: 'stretch', vertical: 'start', left: 0.1, right: 0.1, top: 0.1, scale: 'none' },
  }
  const { page: declined, report } = relayoutPage(pageOf([text], 400, 200), { width: 200, height: 200 })
  const next = declined.objects[0]
  assert.equal(next.x, 20)
  assert.equal(next.width, 160)
  const lines = (next.text ?? '').split('\n')
  assert.ok(lines.length > 1, 'le texte tient en une ligne : rien à replier')
  for (const line of lines) assert.ok(measureLine(line, next.fontSize ?? 20, 0) <= 160 + 0.5)
  assert.equal(next.height, lines.length * (next.fontSize ?? 20) * 1.15)
  assert.equal(report.reflowed, 1)
  assert.deepEqual(report.problems, [])
})

test('un mot insécable trop large est signalé, pas rétréci en silence', () => {
  const text: CanvasObject = {
    ...rect('mot', { kind: 'text', x: 10, y: 10, width: 80, height: 30, text: 'Anticonstitutionnellement', fontSize: 20 }),
    anchor: { horizontal: 'start', vertical: 'start', scale: 'none' },
  }
  const { report } = relayoutPage(pageOf([text], 100, 100), { width: 100, height: 100 })
  assert.equal(report.problems.some((problem) => problem.code === 'FONT_FLOOR'), true)
})

test('une page sans ancrage ressort identique, et dit ce qui tombe hors cadre', () => {
  const page = pageOf([
    rect('libre', { x: 800, y: 100, width: 100, height: 100 }),
    rect('texte-fixe', { kind: 'text', x: 10, y: 10, width: 60, height: 20, text: 'Un texte trop large pour sa boîte déclarée', fontSize: 24 }),
  ])
  assert.equal(hasAnchors(page), false)
  const { page: same, report } = relayoutPage(page, { width: 1000, height: 500 })
  assert.deepEqual(same.objects, page.objects)
  assert.equal(report.moved, 0)

  const { report: shrunk } = relayoutPage(page, { width: 500, height: 500 })
  const problem = shrunk.problems.find((item) => item.objectId === 'libre')
  assert.equal(problem?.code, 'OUT_OF_PAGE')
  assert.match(problem?.detail ?? '', /aucun ancrage/)
})

test('décliner une affiche composée vers les cinq formats ne produit aucun défaut', () => {
  const composed = composePoster(brief(), { idFactory })
  assert.equal(hasAnchors(composed), true)
  const declined = declinePage(composed, formatPresets)
  assert.equal(declined.length, 5)
  for (const { size, page, report } of declined) {
    assert.equal(page.width, size.width)
    assert.equal(page.height, size.height)
    assert.deepEqual(report.problems, [], `${size.width}×${size.height} : ${JSON.stringify(report.problems)}`)
    assert.deepEqual(auditPoster(page), [], `${size.width}×${size.height} : ${JSON.stringify(auditPoster(page))}`)
    for (const object of page.objects) {
      assert.ok(object.x >= -0.5 && object.y >= -0.5, `${object.name} hors page (${object.x},${object.y})`)
      assert.ok(object.x + object.width <= size.width + 0.5, `${object.name} dépasse à droite`)
      assert.ok(object.y + object.height <= size.height + 0.5, `${object.name} dépasse en bas`)
    }
  }
})

test('le contenu et le style traversent les formats : mêmes objets, mêmes textes, mêmes couleurs', () => {
  const composed = composePoster(brief(), { idFactory })
  const signature = (page: ArtboardPage) => page.objects
    .map((object) => `${object.id}|${object.name}|${object.kind}|${object.fill}|${(object.text ?? '').replace(/\s+/gu, ' ').trim()}`)
    .sort()
  const reference = signature(composed)
  for (const { page } of declinePage(composed, formatPresets)) {
    assert.deepEqual(signature(page), reference)
  }
})

test('décliner à la taille d’origine redonne la même page, à l’arrondi près', () => {
  const composed = composePoster(brief(), { idFactory })
  const { page: same, report } = relayoutPage(composed, { width: composed.width, height: composed.height })
  assert.deepEqual(report.problems, [])
  composed.objects.forEach((object, index) => {
    const next = same.objects[index]
    assert.ok(Math.abs(next.x - object.x) <= 1, `${object.name} : x ${object.x} → ${next.x}`)
    assert.ok(Math.abs(next.y - object.y) <= 1, `${object.name} : y ${object.y} → ${next.y}`)
    assert.ok(Math.abs(next.width - object.width) <= 1)
    assert.ok(Math.abs(next.height - object.height) <= 1)
    assert.equal(next.text, object.text)
  })
})

test('la déclinaison est déterministe : deux appels donnent le même document', () => {
  const composed = composePoster(brief(), { idFactory })
  const first = declinePage(composed, formatPresets)
  const second = declinePage(composed, formatPresets)
  assert.deepEqual(first.map((item) => item.page), second.map((item) => item.page))
})

test('la page de démonstration se décline dans les cinq formats sans défaut', () => {
  const demo = createDemoDocument().pages.find((page) => page.mode === 'graphic')!
  assert.equal(hasAnchors(demo), true)
  for (const { size, page, report } of declinePage(demo, formatPresets)) {
    assert.deepEqual(report.problems, [], `${size.width}×${size.height} : ${JSON.stringify(report.problems)}`)
    assert.deepEqual(auditPoster(page), [], `${size.width}×${size.height} : ${JSON.stringify(auditPoster(page))}`)
  }
})
