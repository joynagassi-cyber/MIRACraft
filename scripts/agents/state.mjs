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

// Sur la branche de base, il n'y a plus de PR à tenir à jour : comparer la page au dernier état
// connu rendrait `main` rouge après chaque fusion, jusqu'à ce qu'un correctif atterrisse.
function currentBranch() {
  if (process.env.GITHUB_REF_NAME) return process.env.GITHUB_REF_NAME
  try {
    return execFileSync('git', ['branch', '--show-current'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    return ''
  }
}

const state = readState(root)
const measured = measureCapabilities(root)
const branch = currentBranch()
const onBaseBranch = branch === '' || branch === 'main' || branch === 'master'
const prState = onBaseBranch ? null : pullRequestState(state.fields.pr)

if (mode === 'write') {
  const path = resolve(root, STATE_PATH)
  const text = readFileSync(path, 'utf8')
  const withNumbers = text
    .replace(/^capacites-prouvees: .*$/mu, `capacites-prouvees: ${measured.proven}`)
    .replace(/^capacites-total: .*$/mu, `capacites-total: ${measured.total}`)
    .replace(/^mis-a-jour: .*$/mu, `mis-a-jour: ${new Date().toISOString().slice(0, 10)}`)
  // Sans réponse de `gh`, on ne touche pas à `pr-etat` : l'effacer rendrait le garde-fou muet au
  // prochain passage, alors que la CI, elle, sait lire l'API.
  const updated = prState
    ? withNumbers.replace(/^(pr: (?:\d+))(?:\npr-etat: .*)?$/mu, `$1\npr-etat: ${prState}`)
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
  const prLabel = onBaseBranch
    ? `non comparée (branche ${branch || 'détachée'})`
    : prState ?? 'non vérifiée (gh indisponible)'
  console.log(`PR        ${prLabel}${state.fields['pr-etat'] ? ` · page : ${state.fields['pr-etat']}` : ''}`)
}

if (prState) {
  if (!state.fields['pr-etat']) problems.push(`pr-etat absent alors que GitHub répond ${prState} : lancer state:write`)
  else if (state.fields['pr-etat'] !== prState) problems.push(`la page annonce la PR ${state.fields['pr-etat']}, GitHub dit ${prState}`)
} else if (process.env.CI && !onBaseBranch) {
  problems.push('état de la PR non vérifiable en CI : GH_TOKEN manquant')
}

if (problems.length > 0) {
  for (const problem of problems) console.log(`::error::état courant — ${problem}`)
  process.exit(1)
}
if (mode !== 'write') console.log('état cohérent')
