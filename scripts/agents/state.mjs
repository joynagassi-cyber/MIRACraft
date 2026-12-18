#!/usr/bin/env node
// Lit, vérifie et rafraîchit docs/miracraft/integration/current-state.md.
// --write recalcule les capacités mesurées ; --check sort 1 si la page ne correspond plus au code.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { checkState, measureCapabilities, parseState, readState, STATE_PATH } from '../../src/agents/state.ts'

const root = process.cwd()
const mode = process.argv.includes('--write') ? 'write' : process.argv.includes('--check') ? 'check' : 'show'

if (mode === 'write') {
  const measured = measureCapabilities(root)
  const path = resolve(root, STATE_PATH)
  const text = readFileSync(path, 'utf8')
  const updated = text
    .replace(/^capacites-prouvees: .*$/mu, `capacites-prouvees: ${measured.proven}`)
    .replace(/^capacites-total: .*$/mu, `capacites-total: ${measured.total}`)
    .replace(/^mis-a-jour: .*$/mu, `mis-a-jour: ${new Date().toISOString().slice(0, 10)}`)
  if (updated !== text) writeFileSync(path, updated)
  console.log(`état écrit : ${measured.proven}/${measured.total} capacités prouvées`)
}

const state = readState(root)
const measured = measureCapabilities(root)
const problems = checkState(root)

if (mode !== 'write') {
  const next = parseState(readFileSync(resolve(root, STATE_PATH), 'utf8')).body
  const start = next.indexOf('## Prochaine unité')
  const unit = start === -1 ? '' : next.slice(start + 18).split('\n## ')[0].trim().split('\n')[0]
  console.log(`branche   ${state.fields.branche ?? '?'} · PR #${state.fields.pr ?? '?'} · ${state.fields['mis-a-jour'] ?? '?'}`)
  console.log(`capacités ${state.fields['capacites-prouvees']}/${state.fields['capacites-total']} déclarées, ${measured.proven}/${measured.total} mesurées`)
  console.log(`prochaine ${unit || '(vide)'}`)
}

if (problems.length > 0) {
  for (const problem of problems) console.log(`::error::état courant — ${problem}`)
  process.exit(1)
}
if (mode !== 'write') console.log('état cohérent')
