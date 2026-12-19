import { tableMeasure, type TextMeasure } from '../poster/measure.ts'

/**
 * Mise en lignes d'un paragraphe dans une boîte. La mesure inclut l'approche, parce qu'un texte
 * espacé ne tient pas dans la largeur mesurée sans elle — et l'écart ne se voit qu'à l'impression.
 */
export type ParagraphAlign = 'left' | 'center' | 'right'

export type ParagraphInput = {
  text: string
  width: number
  fontSize: number
  lineHeight?: number
  letterSpacing?: number
  align?: ParagraphAlign
  /** Coupe aux césures douces (`U+00AD`) et après les traits d'union, jamais au milieu d'un mot. */
  hyphens?: boolean
  measure?: TextMeasure
}

export type ParagraphLine = { text: string; width: number; x: number }

export type ParagraphLayout = {
  lines: ParagraphLine[]
  lineHeightPx: number
  height: number
  /** Largeur de la ligne la plus large, approche comprise. */
  widest: number
  /** Vrai quand un mot insécable dépasse la boîte : c'est mesuré, pas corrigé en silence. */
  overflow: boolean
}

const SOFT_HYPHEN = '\u00ad'

/** Largeur d'une ligne, approche comprise. */
export function measureLine(text: string, fontSize: number, letterSpacing: number, measure: TextMeasure = tableMeasure): number {
  const glyphs = [...text].length
  const spacing = glyphs > 1 ? letterSpacing * (glyphs - 1) : 0
  return measure(text, fontSize) + spacing
}

function breakWord(word: string, fontSize: number, width: number, letterSpacing: number, measure: TextMeasure): string[] {
  const pieces: string[] = []
  let current = ''
  const flush = () => {
    if (current) pieces.push(current)
    current = ''
  }
  for (const char of word) {
    if (char === SOFT_HYPHEN) {
      flush()
      continue
    }
    const candidate = current + char
    // Le trait d'union fait partie de la ligne : on réserve sa largeur, sinon la coupure dépasse.
    if (current && measureLine(`${candidate}-`, fontSize, letterSpacing, measure) > width) {
      flush()
      current = char
    } else {
      current = candidate
    }
  }
  flush()
  // Le trait d'union rend la coupure lisible : la dernière pièce le porte, sauf si elle tient déjà.
  return pieces.map((piece, index) => (index < pieces.length - 1 ? `${piece}-` : piece))
}

export function layoutParagraph(input: ParagraphInput): ParagraphLayout {
  const measure = input.measure ?? tableMeasure
  const lineHeight = input.lineHeight ?? 1.2
  const letterSpacing = input.letterSpacing ?? 0
  const align = input.align ?? 'left'
  const hyphens = input.hyphens ?? false
  const width = input.width
  const lines: ParagraphLine[] = []
  let overflow = false

  for (const paragraph of input.text.split('\n')) {
    const words = paragraph.split(/\s+/u).filter(Boolean)
    if (words.length === 0) {
      lines.push({ text: '', width: 0, x: 0 })
      continue
    }
    let current = ''
    const push = (text: string) => {
      const lineWidth = measureLine(text, input.fontSize, letterSpacing, measure)
      if (lineWidth > width + 0.5) overflow = true
      lines.push({ text, width: lineWidth, x: 0 })
    }
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word
      if (measureLine(candidate, input.fontSize, letterSpacing, measure) <= width + 0.5) {
        current = candidate
        continue
      }
      if (current) {
        push(current)
        current = ''
      }
      if (measureLine(word, input.fontSize, letterSpacing, measure) <= width + 0.5) {
        current = word
        continue
      }
      if (hyphens) {
        const pieces = breakWord(word, input.fontSize, width, letterSpacing, measure)
        for (const piece of pieces.slice(0, -1)) push(piece)
        current = pieces.at(-1) ?? ''
      } else {
        current = word
      }
    }
    if (current) push(current)
  }

  const widest = lines.reduce((max, line) => Math.max(max, line.width), 0)
  for (const line of lines) {
    line.x = align === 'left' ? 0 : align === 'center' ? (width - line.width) / 2 : width - line.width
  }

  return {
    lines,
    lineHeightPx: input.fontSize * lineHeight,
    height: lines.length * input.fontSize * lineHeight,
    widest,
    overflow,
  }
}
