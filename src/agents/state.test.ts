import assert from 'node:assert/strict'
import test from 'node:test'
import {
  measureCapabilities,
  parseState,
  readState,
  stateProblems,
} from './state.ts'

const root = process.cwd()
const measured = measureCapabilities(root)
const state = readState(root)

test('l’état courant ne ment pas sur les capacités prouvées', () => {
  assert.deepEqual(stateProblems(state, measured), [])
})

test('un état périmé est refusé', () => {
  const stale = { ...state, fields: { ...state.fields, 'capacites-prouvees': String(measured.proven + 1) } }
  const problems = stateProblems(stale, measured)
  assert.equal(problems.length, 1)
  assert.match(problems[0], /capacités déclarées/u)
})

test('un état sans prochaine unité est refusé', () => {
  const headless = parseState('---\nbranche: x\npr: 1\nmis-a-jour: 2026-12-12\ncapacites-prouvees: 0\ncapacites-total: 0\n---\n## Preuve\nune ligne\n')
  const problems = stateProblems(headless, { proven: 0, total: 0, partial: 0, planned: 0 })
  assert.deepEqual(problems, ['section « Prochaine unité » vide ou absente'])
})
