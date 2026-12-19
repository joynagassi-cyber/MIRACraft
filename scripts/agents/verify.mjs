#!/usr/bin/env node
// Une commande, une preuve : typecheck, lint, tests, puis les smokes navigateur si un Chromium
// utilisable est présent. Sort 1 au premier échec et écrit un résumé relisible dans
// artifacts/agent-verify/summary.json.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const browserEnabled = process.env.VERIFY_BROWSER === '1'

const steps = [
  { name: 'state', command: 'node', args: ['scripts/agents/state.mjs', '--check'], show: true },
  { name: 'types', command: 'node_modules/.bin/tsc', args: ['-b'], needs: 'node_modules/.bin/tsc' },
  { name: 'lint', command: 'node_modules/.bin/eslint', args: ['.'], needs: 'node_modules/.bin/eslint' },
  { name: 'tests', command: 'node', args: ['--test'], counts: true },
  { name: 'artboard', command: 'node', args: ['scripts/smoke/artboard-browser-smoke.mjs'], browser: true },
  { name: 'interaction', command: 'node', args: ['scripts/smoke/interaction-browser-smoke.mjs'], browser: true },
  { name: 'editor-mask', command: 'node', args: ['scripts/smoke/editor-mask-browser-smoke.mjs'], browser: true },
  { name: 'workspace-readonly', command: 'node', args: ['scripts/smoke/workspace-readonly-browser-smoke.mjs'], browser: true },
  { name: 'design', command: 'node', args: ['scripts/agents/design-audit.mjs'], browser: true },
]

const results = []
for (const step of steps) {
  if (step.browser && !browserEnabled) {
    results.push({ name: step.name, status: 'skip', seconds: 0, detail: 'VERIFY_BROWSER≠1' })
    continue
  }
  if (step.needs && !existsSync(resolve(root, step.needs))) {
    results.push({ name: step.name, status: 'fail', seconds: 0, detail: `absent : ${step.needs} (lancer npm ci)` })
    break
  }
  const startedAt = Date.now()
  const run = spawnSync(step.command, step.args, { cwd: root, encoding: 'utf8', timeout: 900_000 })
  const seconds = Number(((Date.now() - startedAt) / 1000).toFixed(1))
  const output = `${run.stdout ?? ''}${run.stderr ?? ''}`
  const detail = step.counts ? countTests(output) : ''
  if (step.show) console.log(output.trimEnd())
  results.push({
    name: step.name,
    status: run.status === 0 ? 'ok' : 'fail',
    seconds,
    detail,
    ...(run.status === 0 ? {} : { tail: output.split('\n').slice(-25).join('\n') }),
  })
  if (run.status !== 0) break
}

function countTests(output) {
  const match = output.match(/^# (tests|pass|fail) (\d+)$/gm) ?? output.match(/^ℹ (tests|pass|fail) (\d+)$/gm)
  if (!match) return ''
  const value = (label) => match.find((line) => line.includes(` ${label} `))?.split(' ').pop() ?? '?'
  return `${value('tests')} tests, ${value('pass')} pass, ${value('fail')} fail`
}

const failed = results.filter((result) => result.status === 'fail')
const summary = {
  at: new Date().toISOString(),
  browser: browserEnabled,
  ok: failed.length === 0,
  steps: results,
}
mkdirSync(resolve(root, 'artifacts/agent-verify'), { recursive: true })
writeFileSync(resolve(root, 'artifacts/agent-verify/summary.json'), `${JSON.stringify(summary, null, 2)}\n`)

for (const result of results) {
  const detail = result.detail ? `  ${result.detail}` : ''
  console.log(`${result.name.padEnd(12)} ${result.status.padEnd(5)} ${String(result.seconds).padStart(6)} s${detail}`)
}
console.log(summary.ok ? 'preuve complète' : 'preuve incomplète, voir le détail ci-dessous')
for (const result of failed) console.log(`\n${result.name}\n${result.tail ?? ''}`)
process.exit(summary.ok ? 0 : 1)
