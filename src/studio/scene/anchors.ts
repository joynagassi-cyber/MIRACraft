import type { ArtboardPage, CanvasObject, ObjectAnchor } from '../../workspace/model.ts'
import { tableMeasure, type TextMeasure } from '../poster/measure.ts'
import { fitText } from '../poster/text-fit.ts'

/**
 * Déclinaison d'une page : les objets ancrés se replacent (et, si demandé, se redimensionnent)
 * pour une autre taille. Aucune coordonnée absolue n'est recopiée d'un format à l'autre — c'est
 * l'ancrage qui porte l'intention, et le calcul qui la traduit.
 */
export type PageSize = { width: number; height: number }

export type RelayoutProblemCode = 'OUT_OF_PAGE' | 'TEXT_OVERFLOW' | 'FONT_FLOOR'

export type RelayoutProblem = { code: RelayoutProblemCode; objectId: string; detail: string }

export type RelayoutReport = {
  from: PageSize
  to: PageSize
  /** Objets repositionnés par un ancrage. */
  moved: number
  /** Objets dont la taille ou la typographie a suivi la page. */
  scaled: number
  /** Textes remis en lignes à leur nouvelle largeur. */
  reflowed: number
  problems: RelayoutProblem[]
}

export type RelayoutOptions = { measure?: TextMeasure }

const DEFAULT_LINE_HEIGHT = 1.15

export function hasAnchors(page: ArtboardPage): boolean {
  return page.objects.some((object) => object.anchor !== undefined)
}

function fraction(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) return 0
  return Math.min(1, Math.max(0, value))
}

function round(value: number): number {
  return Math.round(value * 100) / 100
}

function anchorX(anchor: ObjectAnchor, objectWidth: number, pageWidth: number): number {
  const left = fraction(anchor.left)
  const right = fraction(anchor.right)
  switch (anchor.horizontal ?? 'start') {
    case 'end': return pageWidth * (1 - right) - objectWidth
    case 'center': return (pageWidth - objectWidth) / 2
    case 'stretch': return pageWidth * left
    default: return pageWidth * left
  }
}

function anchorY(anchor: ObjectAnchor, objectHeight: number, pageHeight: number): number {
  const top = fraction(anchor.top)
  const bottom = fraction(anchor.bottom)
  switch (anchor.vertical ?? 'start') {
    case 'end': return pageHeight * (1 - bottom) - objectHeight
    case 'center': return (pageHeight - objectHeight) / 2
    case 'stretch': return pageHeight * top
    default: return pageHeight * top
  }
}

function outside(object: CanvasObject, size: PageSize): RelayoutProblem | undefined {
  const edges: Array<[string, number]> = [
    ['gauche', -object.x],
    ['haut', -object.y],
    ['droite', object.x + object.width - size.width],
    ['bas', object.y + object.height - size.height],
  ]
  const worst = edges.reduce((max, edge) => (edge[1] > max[1] ? edge : max), edges[0])
  if (worst[1] <= 0.5) return undefined
  return {
    code: 'OUT_OF_PAGE',
    objectId: object.id,
    detail: `${object.name || object.id} dépasse de ${Math.round(worst[1])} px le bord ${worst[0]}${object.anchor ? '' : ' (aucun ancrage déclaré)'}`,
  }
}

/**
 * Recalcule une page pour une autre taille. Les objets sans ancrage ne bougent pas : une page qui
 * n'en déclare aucun ressort identique, et le dit si ses objets tombent hors du nouveau cadre.
 */
export function relayoutPage(page: ArtboardPage, target: PageSize, options: RelayoutOptions = {}): { page: ArtboardPage; report: RelayoutReport } {
  const measure = options.measure ?? tableMeasure
  const width = Math.max(1, target.width)
  const height = Math.max(1, target.height)
  const scale = Math.min(width / page.width, height / page.height)
  const problems: RelayoutProblem[] = []
  let moved = 0
  let scaled = 0
  let reflowed = 0

  const objects = page.objects.map((object) => {
    const anchor = object.anchor
    const pageScale = anchor && (anchor.scale ?? 'page') === 'page' ? scale : 1
    if (anchor) {
      moved += 1
      if (pageScale !== 1) scaled += 1
    }

    let objectWidth = object.width * pageScale
    let objectHeight = object.height * pageScale
    if (anchor?.horizontal === 'stretch') {
      objectWidth = width * (1 - fraction(anchor.left) - fraction(anchor.right))
    }
    if (anchor?.vertical === 'stretch') {
      objectHeight = height * (1 - fraction(anchor.top) - fraction(anchor.bottom))
    }

    let fontSize = object.fontSize === undefined ? undefined : object.fontSize * pageScale
    let text = object.text
    if (anchor && object.kind === 'text' && text !== undefined) {
      const base = fontSize !== undefined && fontSize > 0 ? fontSize : 28 * pageScale
      const fit = fitText({
        text,
        width: objectWidth,
        fontSize: base,
        minFontSize: Math.max(1, Math.round(base * 0.4)),
        measure,
      })
      text = fit.lines.join('\n')
      fontSize = fit.fontSize
      reflowed += 1
      if (!fit.fits) {
        problems.push({
          code: 'FONT_FLOOR',
          objectId: object.id,
          detail: `${object.name || object.id} ne tient pas à la taille plancher ${fit.fontSize} px (${Math.round(fit.overflowPx)} px de trop, ${fit.reason})`,
        })
      }
      const needed = fit.lines.length * fit.fontSize * (object.lineHeight ?? DEFAULT_LINE_HEIGHT)
      if (anchor?.vertical === 'stretch') {
        if (needed > objectHeight + 0.5) {
          problems.push({
            code: 'TEXT_OVERFLOW',
            objectId: object.id,
            detail: `${object.name || object.id} demande ${Math.round(needed)} px de haut pour ${Math.round(objectHeight)} px étirés`,
          })
        }
      } else {
        objectHeight = needed
      }
    }

    if (!anchor) {
      const problem = outside(object, { width, height })
      if (problem) problems.push(problem)
      return object
    }

    const x = anchorX(anchor, objectWidth, width)
    const y = anchorY(anchor, objectHeight, height)
    const next: CanvasObject = {
      ...object,
      x: round(x),
      y: round(y),
      width: round(objectWidth),
      height: round(objectHeight),
      ...(fontSize !== undefined ? { fontSize: round(fontSize) } : {}),
      ...(object.letterSpacing !== undefined ? { letterSpacing: round(object.letterSpacing * pageScale) } : {}),
      ...(object.strokeWidth ? { strokeWidth: round(object.strokeWidth * pageScale) } : {}),
      ...(text !== object.text ? { text } : {}),
    }
    const problem = outside(next, { width, height })
    if (problem) problems.push(problem)
    return next
  })

  return {
    page: { ...page, width, height, objects },
    report: { from: { width: page.width, height: page.height }, to: { width, height }, moved, scaled, reflowed, problems },
  }
}

/** Une page → une page par taille, avec le rapport de chacune. */
export function declinePage(page: ArtboardPage, sizes: readonly PageSize[], options: RelayoutOptions = {}): Array<{ size: PageSize; page: ArtboardPage; report: RelayoutReport }> {
  return sizes.map((size) => {
    const result = relayoutPage(page, size, options)
    return { size, page: result.page, report: result.report }
  })
}
