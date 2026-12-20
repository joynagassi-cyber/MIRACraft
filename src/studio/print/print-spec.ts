import type { ArtboardPage, PrintSpec } from '../../workspace/model.ts'

/**
 * Spécification d'impression d'une page. Le fond perdu et la marge de sécurité sont des
 * **distances de page** (px), pas des pourcentages : un repère de coupe à 3 mm reste à 3 mm
 * quel que soit le format.
 */
export type { PrintSpec } from '../../workspace/model.ts'

export type PrintBox = { x: number; y: number; width: number; height: number }
export type PrintBoxes = { trim: PrintBox; bleed: PrintBox; safe: PrintBox }
export type MarkSegment = { x1: number; y1: number; x2: number; y2: number }

export const MAX_BLEED = 120
export const MAX_SAFE_MARGIN = 600

export const NO_PRINT: PrintSpec = { bleed: 0, margin: 0, marks: false }

type PrintablePage = Pick<ArtboardPage, 'width' | 'height'> & { print?: PrintSpec }

export function printSpecOf(page: PrintablePage): PrintSpec {
  const spec = page.print
  if (!spec) return { ...NO_PRINT }
  return {
    bleed: Math.min(MAX_BLEED, Math.max(0, spec.bleed)),
    margin: Math.min(MAX_SAFE_MARGIN, Math.max(0, spec.margin)),
    marks: spec.marks === true,
  }
}

export function hasPrintWork(page: PrintablePage): boolean {
  const spec = printSpecOf(page)
  return spec.bleed > 0 || spec.margin > 0
}

/**
 * Trois boîtes : le format de coupe, le format avec fond perdu, la zone sûre. Le fond perdu est
 * borné au quart du plus petit côté — au-delà, ce n'est plus un fond perdu mais une page.
 */
export function printBoxes(page: PrintablePage): PrintBoxes {
  const { bleed, margin } = printSpecOf(page)
  const b = Math.min(bleed, Math.min(page.width, page.height) / 4)
  const m = Math.min(margin, Math.min(page.width, page.height) / 4)
  return {
    trim: { x: 0, y: 0, width: page.width, height: page.height },
    bleed: { x: -b, y: -b, width: page.width + 2 * b, height: page.height + 2 * b },
    safe: { x: m, y: m, width: page.width - 2 * m, height: page.height - 2 * m },
  }
}

/**
 * Huit segments de repère de coupe, deux par coin : un trait horizontal et un vertical qui partent
 * du bord du fond perdu et s'arrêtent avant le format de coupe. L'écart évite que les repères
 * touchent le visuel ; sans fond perdu, il n'y a pas de place pour eux et rien n'est dessiné.
 */
export function markSegments(width: number, height: number, bleed: number): MarkSegment[] {
  const b = Math.max(0, bleed)
  if (b <= 0) return []
  const offset = Math.max(1, b * 0.2)
  const segments: MarkSegment[] = []
  for (const [cx, sx] of [[0, -1], [width, 1]] as const) {
    for (const [cy, sy] of [[0, -1], [height, 1]] as const) {
      segments.push({ x1: cx + sx * b, y1: cy, x2: cx + sx * offset, y2: cy })
      segments.push({ x1: cx, y1: cy + sy * b, x2: cx, y2: cy + sy * offset })
    }
  }
  return segments
}

export function cropMarkSegments(page: PrintablePage): MarkSegment[] {
  if (!printSpecOf(page).marks) return []
  const { bleed } = printBoxes(page)
  return markSegments(page.width, page.height, -bleed.x)
}
