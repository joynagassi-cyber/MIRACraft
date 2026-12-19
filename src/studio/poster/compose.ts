import type { ArtboardPage, CanvasObject } from '../../workspace/model.ts'
import { tableMeasure, widestLine, wrapText, type TextMeasure } from './measure.ts'
import { ensureContrast } from './color.ts'

export type PosterPalette = { background: string; ink: string; muted: string; accent: string }

export type PosterBrief = {
  title: string
  kicker?: string
  audience?: string
  details?: string[]
  signature?: string
  width: number
  height: number
  pageName: string
  palette: PosterPalette
  fontTokens?: { display?: string; body?: string }
  accentToken?: string
  releaseId?: string
  brandRef?: ArtboardPage['brandRef']
}

export type ComposeOptions = {
  measure?: TextMeasure
  idFactory?: (prefix: string) => string
}

export type PosterComposeCode = 'TITLE_TOO_LONG' | 'CONTENT_TOO_TALL'

export class PosterComposeError extends Error {
  readonly code: PosterComposeCode
  constructor(code: PosterComposeCode, message: string) {
    super(message)
    this.name = 'PosterComposeError'
    this.code = code
  }
}

export const LINE_HEIGHT = 1.15
const TITLE_MAX_LINES = 4

let fallbackCounter = 0
function defaultId(prefix: string): string {
  fallbackCounter += 1
  return `${prefix}-poster-${fallbackCounter}`
}

type Block = { name: string; text: string; fontSize: number; fill: string; fontToken?: string; width: number }

function place(block: Block, x: number, y: number, id: string): CanvasObject {
  const lines = block.text.split('\n').length
  return {
    id,
    name: block.name,
    kind: 'text',
    x: Math.round(x),
    y: Math.round(y),
    width: Math.round(block.width),
    height: Math.round(lines * block.fontSize * LINE_HEIGHT),
    fill: block.fill,
    stroke: 'none',
    strokeWidth: 0,
    text: block.text,
    fontSize: block.fontSize,
    visible: true,
    locked: false,
    ...(block.fontToken ? { fontToken: block.fontToken } : {}),
  }
}

/**
 * Composition déterministe d'une affiche : la mise en page est **calculée** à partir du texte mesuré,
 * pas écrite en fractions de hauteur. Deux conséquences, toutes deux mesurables : un titre long
 * rétrécit au lieu de chevaucher le bloc suivant, et un texte qui ne peut pas tenir échoue
 * explicitement (`TITLE_TOO_LONG`) au lieu d'être rendu par-dessus le reste.
 */
export function composePoster(brief: PosterBrief, options: ComposeOptions = {}): ArtboardPage {
  const measure = options.measure ?? tableMeasure
  const nextId = options.idFactory ?? defaultId
  const { width, height } = brief
  const palette = {
    ...brief.palette,
    ink: ensureContrast(brief.palette.ink, brief.palette.background),
    muted: ensureContrast(brief.palette.muted, brief.palette.background),
  }
  const margin = Math.round(Math.min(width, height) * 0.08)
  const content = width - 2 * margin
  const accentSize = Math.round(width * 0.16)
  const accentX = width - margin - accentSize
  const titleWidth = Math.round(content * 0.72)
  const gap = Math.round(height * 0.03)

  const displayToken = brief.fontTokens?.display
  const bodyToken = brief.fontTokens?.body

  let titleSize = Math.round(height * 0.06)
  const titleMin = Math.round(height * 0.025)
  let titleLines: string[] = []
  for (; titleSize >= titleMin; titleSize -= Math.max(1, Math.round(titleSize * 0.05))) {
    const lines = wrapText(brief.title, titleSize, titleWidth, measure)
    if (lines.length <= TITLE_MAX_LINES && widestLine(lines, titleSize, measure) <= titleWidth) {
      titleLines = lines
      break
    }
  }
  if (titleLines.length === 0) {
    throw new PosterComposeError('TITLE_TOO_LONG', `Titre impossible à composer : « ${brief.title.slice(0, 60)}… » ne tient pas en ${TITLE_MAX_LINES} lignes à ${titleMin} px pour ${titleWidth} px de large.`)
  }

  const kickerSize = Math.round(height * 0.016)
  const bodySize = Math.round(height * 0.022)
  const signatureSize = kickerSize

  const head: Block[] = []
  if (brief.kicker) head.push({ name: 'Surtitre', text: brief.kicker.toLocaleUpperCase('fr'), fontSize: kickerSize, fill: palette.muted, fontToken: bodyToken, width: content })
  head.push({ name: 'Titre', text: titleLines.join('\n'), fontSize: titleSize, fill: palette.ink, fontToken: displayToken, width: titleWidth })

  // Pied de page ancré : une affiche dont tout le contenu s'entasse en haut laisse un vide de la
  // moitié de la page (mesuré : contenu arrêté à 37 % de la hauteur).
  const foot: Block[] = []
  if (brief.audience) foot.push({ name: 'Public', text: brief.audience, fontSize: bodySize, fill: palette.muted, fontToken: bodyToken, width: content })
  if (brief.details && brief.details.length > 0) {
    foot.push({ name: 'Informations pratiques', text: wrapText(brief.details.join('\n'), bodySize, content, measure).join('\n'), fontSize: bodySize, fill: palette.muted, fontToken: bodyToken, width: content })
  }
  if (brief.signature) foot.push({ name: 'Signature', text: brief.signature, fontSize: signatureSize, fill: palette.muted, fontToken: bodyToken, width: content })

  const objects: CanvasObject[] = []
  let cursor = margin
  for (const block of head) {
    const object = place(block, margin, cursor, nextId('text'))
    objects.push(object)
    cursor = object.y + object.height + gap
  }
  const footHeight = foot.reduce((total, block) => total + Math.round(block.text.split('\n').length * block.fontSize * LINE_HEIGHT), 0) + Math.max(0, foot.length - 1) * gap
  let footCursor = height - margin - footHeight
  if (cursor > footCursor) {
    throw new PosterComposeError('CONTENT_TOO_TALL', `Contenu trop haut : la tête atteint ${Math.round(cursor)} px alors que le pied commence à ${Math.round(footCursor)} px.`)
  }
  for (const block of foot) {
    const object = place(block, margin, footCursor, nextId('text'))
    objects.push(object)
    footCursor = object.y + object.height + gap
  }

  const accent: CanvasObject = {
    id: nextId('shape'),
    name: 'Accent de marque',
    kind: 'ellipse',
    x: accentX,
    y: margin,
    width: accentSize,
    height: accentSize,
    fill: palette.accent,
    stroke: 'none',
    strokeWidth: 0,
    visible: true,
    locked: false,
    ...(brief.accentToken ? { fillToken: brief.accentToken } : {}),
  }
  objects.splice(2, 0, accent)

  return {
    id: nextId('page'),
    name: brief.pageName,
    mode: 'graphic',
    width,
    height,
    unit: 'px',
    dpi: 300,
    background: palette.background,
    releaseId: brief.releaseId,
    brandRef: brief.brandRef,
    objects,
  }
}
