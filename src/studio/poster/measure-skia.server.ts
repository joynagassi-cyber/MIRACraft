import { Canvas, FontLibrary } from 'skia-canvas'
import { resolve } from 'node:path'
import type { TextMeasure } from './measure.ts'

/**
 * Mesure par le Skia de référence (`skia-canvas`, même moteur que le rendu serveur de la scène).
 * Sert d'étalon aux tests : la table livrée doit s'en approcher, sinon elle ne prédit rien.
 */

const FONT_PATH = resolve(import.meta.dirname, '../../../engines/mira-engine-figcraft-wasm/fonts/DejaVuSans-subset.ttf')

// `FontLibrary.use` déclenche la règle react-hooks : on passe par une référence, ce n'est pas un hook.
const registerFont = FontLibrary.use.bind(FontLibrary)
let registered = false

export function skiaMeasure(): TextMeasure {
  if (!registered) {
    registerFont('MiraPoster', FONT_PATH)
    registered = true
  }
  const context = new Canvas(8, 8).getContext('2d')
  const cache = new Map<string, number>()
  return (text, fontSize) => {
    const key = `${fontSize}\u0000${text}`
    const cached = cache.get(key)
    if (cached !== undefined) return cached
    context.font = `${fontSize}px MiraPoster`
    const width = context.measureText(text).width
    cache.set(key, width)
    return width
  }
}
