import assert from 'node:assert/strict'
import test from 'node:test'
import { computeGrid, type GridSpec } from './grid-math.ts'

// Valeurs de référence : exécution de grid_functions.py upstream (smart-grids, BSD-3)
// sur les mêmes paramètres. Voir VERIFICATION.md.

const close = (actual: number, expected: number) => {
  assert.ok(Math.abs(actual - expected) <= 0.001, `${actual} ≠ ${expected}`)
}

const a4Defauts: GridSpec = { pageHeight: 841.89, topMargin: 56.693, bottomMargin: 170.079, leading: 11.5, linesInGutter: 1, rows: 6, topAlignment: 6.426, bottomAlignment: 0 }

test('A4 par défaut : 53 lignes possibles, divisions entières et marge basse corrigée', () => {
  const r = computeGrid(a4Defauts)
  close(r.textAreaHeight, 615.118)
  close(r.possibleLines, 53.93)
  assert.deepEqual(r.possibleDivisions, [2, 3, 6, 9, 18, 27])
  close(r.correctedBottomMargin, 180.771)
  assert.equal(r.linesInCell, 8)
  close(r.gutter, 16.574)
  close(r.gridStartPosition, 51.619)
  assert.equal(r.rowsValid, true)
})

test('alignement sur la descente : la marge corrigée et la gouttière se décalent de 2,2', () => {
  const r = computeGrid({ ...a4Defauts, bottomAlignment: 2.2 })
  close(r.correctedBottomMargin, 178.571)
  close(r.gutter, 14.374)
  close(r.gridStartPosition, 53.819)
  assert.deepEqual(r.possibleDivisions, [2, 3, 6, 9, 18, 27])
})

test('A5, interlignage 14 : divisions [2, 17] et lignes par cellule invalides pour 4 rangées', () => {
  const r = computeGrid({ pageHeight: 595.276, topMargin: 42.52, bottomMargin: 85.04, leading: 14, linesInGutter: 1, rows: 4, topAlignment: 7.8, bottomAlignment: 0 })
  close(r.possibleLines, 33.851)
  assert.deepEqual(r.possibleDivisions, [2, 17])
  close(r.correctedBottomMargin, 96.956)
  assert.equal(r.linesInCell, 0)
  close(r.gutter, 20.2)
  close(r.gridStartPosition, 36.32)
  assert.equal(r.rowsValid, false)
})

test('carré 1080 (612 pt), interlignage 24 : divisions [2, 11]', () => {
  const r = computeGrid({ pageHeight: 612, topMargin: 48, bottomMargin: 48, leading: 24, linesInGutter: 1, rows: 8, topAlignment: 14, bottomAlignment: 0 })
  close(r.possibleLines, 21.917)
  assert.deepEqual(r.possibleDivisions, [2, 11])
  close(r.correctedBottomMargin, 70)
  close(r.gutter, 34)
  close(r.gridStartPosition, 38)
  assert.equal(r.rowsValid, false)
})
