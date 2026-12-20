import assert from 'node:assert/strict'
import test from 'node:test'
import { measureFromTable } from './measure.ts'
import { GLYPH_WIDTHS } from './glyph-metrics.ts'
import { fitText } from './text-fit.ts'

test('la largeur d’un texte est mesurée glyphe par glyphe, pas estimée', () => {
  const t = GLYPH_WIDTHS['T'.codePointAt(0)!] / 1000
  const o = GLYPH_WIDTHS['o'.codePointAt(0)!] / 1000
  assert.equal(measureFromTable('To', 100).width, (t + o) * 100)
  assert.ok(measureFromTable('mmmm', 100).width > measureFromTable('iiii', 100).width)
  assert.deepEqual(measureFromTable('To', 100).missing, [])
})

test('un texte trop large rétrécit jusqu’à tenir dans sa boîte', () => {
  const outcome = fitText({ text: 'Atelier de typographie contemporaine', width: 260, fontSize: 64, minFontSize: 18, maxLines: 2 })
  assert.equal(outcome.fits, true)
  assert.ok(outcome.fontSize < 64, `taille retenue ${outcome.fontSize}`)
  assert.ok(outcome.fontSize >= 18)
  assert.ok(outcome.lines.length <= 2)
  assert.equal(outcome.overflowPx, 0)
})

test('sous la taille plancher, le refus est explicite et donne le débordement', () => {
  const outcome = fitText({ text: 'Atelier de typographie contemporaine et de composition mesurée', width: 60, fontSize: 64, minFontSize: 40, maxLines: 1 })
  assert.equal(outcome.fits, false)
  assert.equal(outcome.fontSize, 40)
  assert.ok(outcome.overflowPx > 0, `débordement ${outcome.overflowPx} px`)
  assert.equal(outcome.reason, 'TOO_MANY_LINES')
})

test('une boîte assez large n’altère ni la taille ni les lignes', () => {
  const outcome = fitText({ text: 'Titre', width: 2000, fontSize: 48, maxLines: 3 })
  assert.equal(outcome.fits, true)
  assert.equal(outcome.fontSize, 48)
  assert.deepEqual(outcome.lines, ['Titre'])
})
