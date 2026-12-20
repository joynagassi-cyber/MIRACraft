import { tableMeasure, widestLine, wrapText, type TextMeasure } from './measure.ts'

/**
 * Réduire jusqu'à tenir, ou refuser en le disant. Jamais déborder en silence : un titre qui dépasse
 * sa boîte est un défaut qu'on ne voit qu'à l'impression, et seulement si on regarde.
 */
export type FitPolicy = 'shrink' | 'refuse'

export type FitInput = {
  text: string
  width: number
  fontSize: number
  /** Plancher de réduction. En dessous, on refuse plutôt que de rendre illisible. */
  minFontSize?: number
  maxLines?: number
  policy?: FitPolicy
  measure?: TextMeasure
}

export type FitFailure = 'OVERFLOW' | 'TOO_MANY_LINES'

export type FitOutcome = {
  lines: string[]
  fontSize: number
  fits: boolean
  /** Débordement mesuré à la taille retenue, en pixels. Zéro quand tout tient. */
  overflowPx: number
  reason?: FitFailure
}

/** Tolérance de mesure : arrondis de table, pas une marge de confort. */
const EPSILON = 0.5

type Attempt = { lines: string[]; widest: number; fits: boolean; reason?: FitFailure }

function attempt(text: string, fontSize: number, width: number, maxLines: number, measure: TextMeasure): Attempt {
  const lines = wrapText(text, fontSize, width, measure)
  const widest = widestLine(lines, fontSize, measure)
  if (lines.length > maxLines) return { lines, widest, fits: false, reason: 'TOO_MANY_LINES' }
  if (widest > width + EPSILON) return { lines, widest, fits: false, reason: 'OVERFLOW' }
  return { lines, widest, fits: true }
}

export function fitText(input: FitInput): FitOutcome {
  const measure = input.measure ?? tableMeasure
  const policy = input.policy ?? 'shrink'
  const maxLines = input.maxLines ?? Number.POSITIVE_INFINITY
  const minFontSize = input.minFontSize ?? Math.max(1, Math.round(input.fontSize * 0.4))

  const first = attempt(input.text, input.fontSize, input.width, maxLines, measure)
  if (first.fits) {
    return { lines: first.lines, fontSize: input.fontSize, fits: true, overflowPx: 0 }
  }
  if (policy === 'refuse') {
    return {
      lines: first.lines,
      fontSize: input.fontSize,
      fits: false,
      overflowPx: Math.max(0, first.widest - input.width),
      reason: first.reason,
    }
  }

  let size = input.fontSize
  while (size > minFontSize) {
    size = Math.max(minFontSize, size - Math.max(1, Math.round(size * 0.05)))
    const next = attempt(input.text, size, input.width, maxLines, measure)
    if (next.fits) return { lines: next.lines, fontSize: size, fits: true, overflowPx: 0 }
  }

  const floor = attempt(input.text, minFontSize, input.width, maxLines, measure)
  return {
    lines: floor.lines,
    fontSize: minFontSize,
    fits: false,
    overflowPx: Math.max(0, floor.widest - input.width),
    reason: floor.reason ?? 'OVERFLOW',
  }
}
