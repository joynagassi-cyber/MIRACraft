import { GLYPH_WIDTHS } from './glyph-metrics.ts'

/** Largeur d'avance d'un texte, en pixels, pour une taille donnée. */
export type TextMeasure = (text: string, fontSize: number) => number

export type MeasureResult = { width: number; missing: string[] }

/** Largeur de repli d'un caractère absent de la police livrée (approximation d'un `.notdef`). */
const FALLBACK_ADVANCE = 636

/**
 * Mesure depuis la table de la police **livrée**. Déterministe et utilisable dans le navigateur,
 * là où `skia-canvas` n'existe pas. Un caractère absent est signalé : CanvasKit ne l'écrirait pas.
 */
export function measureFromTable(text: string, fontSize: number): MeasureResult {
  let advance = 0
  const missing: string[] = []
  for (const character of text) {
    const code = character.codePointAt(0) ?? 0
    const width = GLYPH_WIDTHS[code]
    if (code === 10 || code === 13 || code === 9) continue
    if (width === undefined) {
      advance += FALLBACK_ADVANCE
      if (!missing.includes(character)) missing.push(character)
    } else {
      advance += width
    }
  }
  return { width: (advance / 1000) * fontSize, missing }
}

export const tableMeasure: TextMeasure = (text, fontSize) => measureFromTable(text, fontSize).width

export function missingGlyphs(text: string): string[] {
  return measureFromTable(text, 1).missing
}

export function splitLines(text: string): string[] {
  return text.split('\n')
}

/** Découpe en lignes qui tiennent dans `maxWidth`, sans couper un mot. */
export function wrapText(text: string, fontSize: number, maxWidth: number, measure: TextMeasure = tableMeasure): string[] {
  const lines: string[] = []
  for (const paragraph of splitLines(text)) {
    const words = paragraph.split(/\s+/u).filter(Boolean)
    if (words.length === 0) {
      lines.push('')
      continue
    }
    let current = words[0]
    for (const word of words.slice(1)) {
      const candidate = `${current} ${word}`
      if (measure(candidate, fontSize) <= maxWidth) current = candidate
      else {
        lines.push(current)
        current = word
      }
    }
    lines.push(current)
  }
  return lines
}

export function widestLine(lines: readonly string[], fontSize: number, measure: TextMeasure = tableMeasure): number {
  return lines.reduce((widest, line) => Math.max(widest, measure(line, fontSize)), 0)
}
