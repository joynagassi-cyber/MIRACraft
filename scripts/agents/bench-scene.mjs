#!/usr/bin/env node
// Coût du build de scène et du plan de peinture selon le nombre d'objets.
// Écrit artifacts/bench-scene.json ; ne sort jamais 1 : c'est une mesure, pas une porte.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildScene } from '../../src/studio/scene/build-scene.ts'
import { MAX_PAGE_OBJECTS } from '../../src/studio/graphic-document.ts'
import { paintPlan } from '../../src/studio/scene/paint-plan.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
// Le schéma refuse plus de MAX_PAGE_OBJECTS : mesurer au-delà décrit un document que le produit
// n'acceptera jamais. `--beyond` ajoute ces tailles pour la pente seule, marquées hors schéma.
const sizes = process.argv.includes('--beyond')
  ? [500, 1000, 2000, 4000, 8000]
  : [250, 500, 1000, MAX_PAGE_OBJECTS]

function object(index, maskId) {
  return {
    id: `o${index}`,
    name: `o${index}`,
    kind: 'rect',
    x: index % 500,
    y: (index * 7) % 500,
    width: 40,
    height: 40,
    fill: '#2255aa',
    stroke: 'none',
    strokeWidth: 0,
    visible: true,
    locked: false,
    rotation: 0,
    opacity: 1,
    ...(maskId ? { mask: { objectId: maskId } } : {}),
  }
}

function page(count) {
  const objects = []
  for (let index = 0; index < count; index += 1) {
    objects.push(object(index, index % 3 === 0 && index > 2 ? `o${index - 1}` : undefined))
  }
  return {
    id: 'p',
    name: 'Page',
    mode: 'graphic',
    width: 500,
    height: 500,
    dpi: 96,
    unit: 'px',
    background: '#ffffff',
    layers: [
      {
        kind: 'group',
        id: 'g',
        name: 'G',
        visible: true,
        locked: false,
        children: objects.map((item) => ({ kind: 'object', id: item.id })),
      },
    ],
    objects,
  }
}

const elapsed = (run) => {
  const started = performance.now()
  run()
  return Number((performance.now() - started).toFixed(1))
}
const fastest = (run) => Math.min(elapsed(run), elapsed(run), elapsed(run))

const rows = sizes.map((count) => {
  const document = { version: 2, pages: [page(count)], activePageId: 'p' }
  return {
    objects: count,
    withinSchema: count <= MAX_PAGE_OBJECTS,
    buildScene: fastest(() => buildScene(document, 'p')),
    paintPlan: fastest(() => paintPlan(document.pages[0])),
  }
})

mkdirSync(resolve(root, 'artifacts'), { recursive: true })
writeFileSync(
  resolve(root, 'artifacts/bench-scene.json'),
  `${JSON.stringify({ at: new Date().toISOString(), node: process.version, rows }, null, 2)}\n`,
)
for (const row of rows) {
  // Au-delà du plafond, la page ne serait pas relisible : la pente reste utile, mais la ligne décrit
  // un document que le produit refuse.
  const beyond = row.objects > MAX_PAGE_OBJECTS ? `  (au-delà du plafond de ${MAX_PAGE_OBJECTS} objets par page)` : ''
  console.log(`${String(row.objects).padStart(5)} objets  buildScene ${String(row.buildScene).padStart(7)} ms  paintPlan ${String(row.paintPlan).padStart(6)} ms${beyond}`)
}
