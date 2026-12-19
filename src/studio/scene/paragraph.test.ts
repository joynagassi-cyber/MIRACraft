import assert from 'node:assert/strict'
import test from 'node:test'
import { tableMeasure } from '../poster/measure.ts'
import { layoutParagraph, measureLine } from './paragraph.ts'
import { buildScene } from './build-scene.ts'
import { createDemoDocument } from '../../workspace/model.ts'

test('un paragraphe se coupe à la mesure, approche comprise', () => {
  const width = 240
  const spaced = layoutParagraph({ text: 'Atelier de composition typographique mesurée', width, fontSize: 24, letterSpacing: 4 })
  assert.ok(spaced.lines.length > 1)
  for (const line of spaced.lines) assert.ok(line.width <= width + 0.5, `${line.text} : ${line.width}`)
  const loose = layoutParagraph({ text: 'Atelier de composition typographique mesurée', width, fontSize: 24, letterSpacing: 0 })
  assert.ok(loose.lines.length <= spaced.lines.length, 'l’approche ne peut pas réduire le nombre de lignes')
  assert.equal(measureLine('To', 100, 0), tableMeasure('To', 100))
  assert.equal(measureLine('To', 100, 10), tableMeasure('To', 100) + 10)
})

test('l’alignement déplace la ligne dans sa boîte, sans changer sa largeur', () => {
  const base = { text: 'Titre\nSous-titre plus long', width: 400, fontSize: 20 }
  const left = layoutParagraph({ ...base, align: 'left' })
  const center = layoutParagraph({ ...base, align: 'center' })
  const right = layoutParagraph({ ...base, align: 'right' })
  assert.equal(left.lines[0].x, 0)
  assert.ok(Math.abs(center.lines[0].x - (400 - center.lines[0].width) / 2) < 1e-9)
  assert.ok(Math.abs(right.lines[0].x - (400 - right.lines[0].width)) < 1e-9)
  assert.deepEqual(
    left.lines.map((line) => line.width),
    right.lines.map((line) => line.width),
  )
})

test('la césure ne coupe qu’aux césures douces et rend le trait d’union visible', () => {
  const word = 'anti\u00adconsti\u00adtutionnellement'
  const layout = layoutParagraph({ text: word, width: 120, fontSize: 24, hyphens: true })
  assert.ok(layout.lines.length > 1)
  assert.ok(layout.lines.slice(0, -1).every((line) => line.text.endsWith('-')), layout.lines.map((l) => l.text).join('|'))
  assert.ok(layout.lines.every((line) => !line.text.includes('\u00ad')))
  assert.equal(layout.overflow, false)
})

test('une ligne insécable trop large est signalée, pas rognée', () => {
  const layout = layoutParagraph({ text: 'Incompressible', width: 30, fontSize: 24, hyphens: false })
  assert.equal(layout.lines.length, 1)
  assert.equal(layout.lines[0].text, 'Incompressible')
  assert.equal(layout.overflow, true)
})

test('un objet texte qui déclare un alignement reçoit ses décalages dans la scène', () => {
  const document = createDemoDocument()
  const page = document.pages.find((candidate) => candidate.mode === 'graphic') ?? document.pages[0]
  const base = { id: 'para', name: 'Paragraphe', kind: 'text' as const, x: 40, y: 40, width: 300, height: 200, fill: '#000000', stroke: '#000000', strokeWidth: 0, visible: true, locked: false }
  const legacy = buildScene({ ...document, pages: [{ ...page, objects: [{ ...base, text: 'Une ligne\nUne autre', fontSize: 20 }] }] })
  const legacyNode = legacy.page.nodes.find((node) => node.id === 'para')
  assert.equal(legacyNode?.kind, 'text')
  assert.equal(legacyNode.kind === 'text' && legacyNode.lineOffsets, undefined, 'sans champ de paragraphe, le rendu historique est conservé')

  const aligned = buildScene({ ...document, pages: [{ ...page, objects: [{ ...base, text: 'Titre court\nUne ligne bien plus longue que la précédente', fontSize: 20, align: 'center' as const }] }] })
  const node = aligned.page.nodes.find((candidate) => candidate.id === 'para')
  assert.equal(node?.kind, 'text')
  if (node?.kind !== 'text') return
  assert.equal(node.lineOffsets?.length, node.lines.length)
  assert.ok(node.lines.length >= 2, `lignes : ${node.lines.join(' | ')}`)
  assert.equal(node.lineOffsets?.[0], (300 - measureLine(node.lines[0], 20, 0)) / 2)
  assert.ok((node.lineOffsets?.[0] ?? 0) > (node.lineOffsets?.at(-1) ?? 0), 'la ligne courte est plus centrée que la longue')
})
