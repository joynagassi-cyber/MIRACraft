#!/usr/bin/env node
// Génère la table de métriques du texte depuis la police **livrée**, pas depuis une police système :
// c'est le seul moyen de savoir ce que CanvasKit écrira réellement. Le recouvrement vient du `cmap`
// du TTF (une police peut mesurer un caractère absent en le remplaçant silencieusement — skia-canvas
// le fait, CanvasKit non).
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { Canvas, FontLibrary } from 'skia-canvas'

const root = resolve(import.meta.dirname, '../..')
const fontPath = resolve(root, 'engines/mira-engine-figcraft-wasm/fonts/DejaVuSans-subset.ttf')
const out = resolve(root, 'src/studio/poster/glyph-metrics.ts')

function coveredCodePoints(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const numTables = view.getUint16(4)
  let cmapOffset = -1
  for (let index = 0; index < numTables; index += 1) {
    const record = 12 + index * 16
    const tag = String.fromCharCode(bytes[record], bytes[record + 1], bytes[record + 2], bytes[record + 3])
    if (tag === 'cmap') cmapOffset = view.getUint32(record + 8)
  }
  if (cmapOffset < 0) throw new Error('cmap introuvable dans la police')
  const count = view.getUint16(cmapOffset + 2)
  const subtable = (want) => {
    for (let index = 0; index < count; index += 1) {
      const record = cmapOffset + 4 + index * 8
      const format = view.getUint16(cmapOffset + view.getUint32(record + 4))
      if (format === want) return cmapOffset + view.getUint32(record + 4)
    }
    return -1
  }
  const points = new Set()
  const four = subtable(4)
  if (four >= 0) {
    const segments = view.getUint16(four + 6) / 2
    const endAt = four + 14
    const startAt = endAt + segments * 2 + 2
    const deltaAt = startAt + segments * 2
    const rangeAt = deltaAt + segments * 2
    for (let segment = 0; segment < segments; segment += 1) {
      const end = view.getUint16(endAt + segment * 2)
      const start = view.getUint16(startAt + segment * 2)
      const delta = view.getInt16(deltaAt + segment * 2)
      const rangeOffset = view.getUint16(rangeAt + segment * 2)
      for (let code = start; code <= end && code !== 0xffff; code += 1) {
        if (rangeOffset === 0) {
          if (code + delta >= 0) points.add(code)
          continue
        }
        const glyphAt = rangeAt + segment * 2 + rangeOffset + (code - start) * 2
        if (glyphAt + 1 < bytes.length && view.getUint16(glyphAt) !== 0) points.add(code)
      }
    }
  }
  return points
}

const bytes = readFileSync(fontPath)
const covered = coveredCodePoints(bytes)
FontLibrary.use('MiraSans', [fontPath])
const context = new Canvas(10, 10).getContext('2d')
context.font = '1000px MiraSans'
const widths = {}
for (const code of [...covered].sort((a, b) => a - b)) {
  const character = String.fromCodePoint(code)
  widths[code] = Math.round(context.measureText(character).width * 10) / 10
}
const entries = Object.entries(widths).map(([code, width]) => `  ${code}: ${width},`).join('\n')
writeFileSync(out, `// Généré par \`node scripts/agents/poster-metrics.mjs\` depuis
// \`engines/mira-engine-figcraft-wasm/fonts/DejaVuSans-subset.ttf\` (${covered.size} points de code).
// Largeur d'avance en millièmes d'em, mesurée à 1000 px par le Skia de référence. Ne pas éditer.

export const GLYPH_WIDTHS: Readonly<Record<number, number>> = {
${entries}
}
`)
console.log(`écrit ${out} — ${covered.size} points de code couverts`)
