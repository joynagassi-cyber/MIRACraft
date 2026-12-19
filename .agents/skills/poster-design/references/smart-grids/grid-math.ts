/**
 * smart-grids — calcul de grille typographique modulaire (portage TypeScript).
 *
 * Source : CarlJKurtz/smart-grids, `grid_functions.py` (BSD-3-Clause, © 2023 Carl J. Kurtz).
 * Licence : ../../LICENSES/smart-grids-BSD-3-Clause.txt
 * Le portage reprend les formules à l'identique (hauteur de capitale / ascendante / x-height,
 * lignes entières dans la zone de texte, marge basse corrigée). Validé contre l'exécution
 * Python upstream sur 4 jeux de paramètres (grid-math.test.ts, VERIFICATION.md).
 *
 * Ce module ne porte que le calcul : l'application desktop PyQt5 (GPL-3.0) n'est pas reprise.
 */

export interface GridSpec {
  /** hauteur de page, dans l'unité du document (pt) */
  readonly pageHeight: number
  readonly topMargin: number
  readonly bottomMargin: number
  /** interlignage (leading) */
  readonly leading: number
  /** lignes comprises dans la gouttière horizontale */
  readonly linesInGutter: number
  readonly rows: number
  /** hauteur de capitale, d'ascendante ou d'x-height selon l'alignement choisi */
  readonly topAlignment: number
  /** 0 pour aligner sur la ligne de base, sinon descente de la police */
  readonly bottomAlignment: number
}

export interface GridResult {
  readonly textAreaHeight: number
  readonly possibleLines: number
  readonly possibleDivisions: readonly number[]
  readonly correctedBottomMargin: number
  readonly linesInCell: number
  readonly gutter: number
  readonly gridStartPosition: number
  readonly rowsValid: boolean
}

function leadingGap(spec: GridSpec): number {
  return spec.leading - spec.topAlignment
}

export function textAreaHeight(spec: GridSpec): number {
  return spec.pageHeight - spec.topMargin - spec.bottomMargin
}

export function possibleLines(spec: GridSpec): number {
  return (textAreaHeight(spec) + leadingGap(spec)) / spec.leading
}

function isGridValid(spec: GridSpec, cells: number, floorLines: number): boolean {
  if (cells <= 0) return false
  const linesPerCell = (floorLines - (cells - 1) * spec.linesInGutter) / cells
  return Number.isInteger(linesPerCell) && linesPerCell > 0
}

export function possibleDivisions(spec: GridSpec): number[] {
  const floorLines = Math.floor(possibleLines(spec))
  const out: number[] = []
  for (let cells = 0; cells < 100; cells++) {
    if (cells !== 1 && isGridValid(spec, cells, floorLines)) out.push(cells)
  }
  return out
}

export function correctedBottomMargin(spec: GridSpec): number {
  const correctedHeight = spec.leading * Math.floor(possibleLines(spec)) - leadingGap(spec) + spec.bottomAlignment
  return spec.pageHeight - correctedHeight - spec.topMargin
}

export function linesInCell(spec: GridSpec): number {
  const lines = possibleLines(spec)
  return isGridValid(spec, spec.rows, Math.floor(lines))
    ? Math.trunc((lines - (spec.rows - 1) * spec.linesInGutter) / spec.rows)
    : 0
}

export function gutter(spec: GridSpec): number {
  return spec.leading * spec.linesInGutter + leadingGap(spec) - spec.bottomAlignment
}

export function gridStartPosition(spec: GridSpec): number {
  return spec.topMargin - leadingGap(spec) + spec.bottomAlignment
}

export function computeGrid(spec: GridSpec): GridResult {
  const lines = possibleLines(spec)
  return {
    textAreaHeight: textAreaHeight(spec),
    possibleLines: lines,
    possibleDivisions: possibleDivisions(spec),
    correctedBottomMargin: correctedBottomMargin(spec),
    linesInCell: linesInCell(spec),
    gutter: gutter(spec),
    gridStartPosition: gridStartPosition(spec),
    rowsValid: isGridValid(spec, spec.rows, Math.floor(lines)),
  }
}
