#!/usr/bin/env node
// Lit, vérifie et rafraîchit docs/miracraft/integration/current-state.md.
// --write recalcule les capacités mesurées ; --check sort 1 si la page ne correspond plus au code.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { checkState, measureCapabilities, parseState, readState, STATE_PATH } from '../../src/agents/state.ts'

const root = process.cwd()
const mode = process.argv.includes('--write') ? 'write' : process.argv.includes('--check') ? 'check' : 'show'

// L'état de la PR n'est pas déductible du dépôt : sans cette lecture, la page peut dire « ouverte »
// après une fusion et personne ne le remarque.
function pullRequestState(number) {
  if (!number) return null
  try {
    return execFileSync('gh', ['pr', 'view', String(number), '--json', 'state', '--jq', '.state'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 15_000,
    }).trim()
  } catch {
    return null
  }
}

const state = readState(root)
const measured = measureCapabilities(root)
const prState = pullRequestState(state.fields.pr)

if (mode === 'write') {
  const path = resolve(root, STATE_PATH)
  const text = readFileSync(path, 'utf8')
  const withoutStalePrState = text.replace(/^pr-etat: .*$\n?/mu, '')
  const withNumbers = withoutStalePrState
    .replace(/^capacites-prouvees: .*$/mu, `capacites-prouvees: ${measured.proven}`)
    .replace(/^capacites-total: .*$/mu, `capacites-total: ${measured.total}`)
    .replace(/^mis-a-jour: .*$/mu, `mis-a-jour: ${new Date().toISOString().slice(0, 10)}`)
  const updated = prState
    ? withNumbers.replace(/^pr: (\d+)$/mu, `pr: $1\npr-etat: ${prState}`)
    : withNumbers
  if (updated !== text) writeFileSync(path, updated)
  console.log(`état écrit : ${measured.proven}/${measured.total} capacités${prState ? `, PR ${prState}` : ''}`)
}

const problems = checkState(root)

if (mode !== 'write') {
  const body = parseState(readFileSync(resolve(root, STATE_PATH), 'utf8')).body
  const start = body.indexOf('## Prochaine unité')
  const unit = start === -1 ? '' : body.slice(start + 18).split('\n## ')[0].trim().split('\n')[0]
  console.log(`branche   ${state.fields.branche ?? '?'} · PR #${state.fields.pr ?? '?'} · ${state.fields['mis-a-jour'] ?? '?'}`)
  console.log(`capacités ${state.fields['capacites-prouvees']}/${state.fields['capacites-total']} déclarées, ${measured.proven}/${measured.total} mesurées`)
  console.log(`prochaine ${unit || '(vide)'}`)
  console.log(`PR        ${prState ?? 'non vérifiée (gh indisponible)'}${state.fields['pr-etat'] ? ` · page : ${state.fields['pr-etat']}` : ''}`)
}

if (prState && state.fields['pr-etat'] && state.fields['pr-etat'] !== prState) {
  problems.push(`la page annonce la PR ${state.fields['pr-etat']}, GitHub dit ${prState}`)
}

if (problems.length > 0) {
  for (const problem of problems) console.log(`::error::état courant — ${problem}`)
  process.exit(1)
}
if (mode !== 'write') console.log('état cohérent')
