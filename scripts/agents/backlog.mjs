#!/usr/bin/env node
// Ce qui reste : capacités non prouvées, par priorité et par couche, calculées depuis le code.
// Écrit artifacts/backlog.json ; ne sort jamais 1 : c'est un inventaire, pas une porte.
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  GRAPHIC_CAPABILITIES,
  assessCapabilities,
  summarizeCapabilities,
} from '../../src/studio/graphic-capability.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const titles = []
const walk = (directory) => {
  for (const entry of readdirSync(directory)) {
    const full = join(directory, entry)
    if (statSync(full).isDirectory()) {
      walk(full)
      continue
    }
    if (!entry.endsWith('.test.ts')) continue
    for (const match of readFileSync(full, 'utf8').matchAll(/^test\(\s*'([^']+)'/gmu)) titles.push(match[1])
  }
}
walk(join(root, 'src'))

const assessed = assessCapabilities(GRAPHIC_CAPABILITIES, titles)
const summary = summarizeCapabilities(assessed)
const open = assessed
  .filter((capability) => capability.status !== 'proven')
  .sort((left, right) => left.priority.localeCompare(right.priority) || left.id.localeCompare(right.id))

const rows = open.map((capability) => ({
  id: capability.id,
  layer: capability.layer,
  priority: capability.priority,
  status: capability.status,
  requires: capability.requires,
  missingEvidence: capability.missingEvidence,
}))

mkdirSync(resolve(root, 'artifacts'), { recursive: true })
writeFileSync(
  resolve(root, 'artifacts/backlog.json'),
  `${JSON.stringify({ at: new Date().toISOString(), summary, rows }, null, 2)}\n`,
)

console.log(`${summary.proven}/${summary.total} prouvées · ${rows.length} ouvertes · P0 ${Math.round(summary.p0Coverage * 100)} %`)
for (const row of rows) {
  console.log(`${row.priority} ${row.id.padEnd(20)} ${row.status.padEnd(8)} ${row.requires.slice(0, 72)}`)
}
