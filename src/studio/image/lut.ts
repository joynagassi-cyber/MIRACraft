/**
 * Tables de transfert par canal — la partie des réglages qui ne dépend que de la
 * valeur d'entrée.
 *
 * Une table de 256 entrées rend la fonction exacte pour une image 8 bits, et la
 * même table se donne telle quelle au filtre SVG `feComponentTransfer` : le
 * rendu serveur et le repli SVG lisent les mêmes octets, ils ne réimplémentent
 * pas deux mathématiques.
 *
 * `exposure` travaille en lumière linéaire (une exposition est un facteur
 * physique) ; `contrast`, `levels` et `curve` travaillent en sRGB encodé, là où
 * les outils photo les définissent.
 */

export type ToneAdjustment =
  | { kind: 'exposure'; stops: number }
  | { kind: 'contrast'; amount: number }
  | { kind: 'levels'; black: number; white: number; gamma: number }
  | { kind: 'curve'; points: Array<{ x: number; y: number }> }

export const TABLE_SIZE = 256

/** Rec. 709 — les coefficients exacts du filtre SVG `saturate`, pour un même pixel des deux côtés. */
export const LUMA = { r: 0.213, g: 0.715, b: 0.072 } as const

export function toneTable(adjustment: ToneAdjustment): Uint8Array {
  const table = new Uint8Array(TABLE_SIZE)
  for (let index = 0; index < TABLE_SIZE; index += 1) {
    table[index] = Math.round(clamp01(transfer(index / (TABLE_SIZE - 1), adjustment)) * 255)
  }
  return table
}

function transfer(value: number, adjustment: ToneAdjustment): number {
  switch (adjustment.kind) {
    case 'exposure':
      return linearToSrgb(clamp01(srgbToLinear(value) * 2 ** adjustment.stops))
    case 'contrast':
      return clamp01((value - 0.5) * 2 ** (2 * adjustment.amount) + 0.5)
    case 'levels': {
      const span = adjustment.white - adjustment.black
      return clamp01(clamp01((value - adjustment.black) / span) ** (1 / adjustment.gamma))
    }
    case 'curve':
      return curveAt(value, adjustment.points)
  }
}

/** Courbe tonale : interpolation linéaire entre les points, plate au-delà des extrémités. */
export function curveAt(value: number, points: ReadonlyArray<{ x: number; y: number }>): number {
  if (points.length === 0) return value
  if (value <= points[0].x) return clamp01(points[0].y)
  const last = points[points.length - 1]
  if (value >= last.x) return clamp01(last.y)
  for (let index = 1; index < points.length; index += 1) {
    const right = points[index]
    if (value > right.x) continue
    const left = points[index - 1]
    const span = right.x - left.x
    const ratio = span <= 0 ? 0 : (value - left.x) / span
    return clamp01(left.y + (right.y - left.y) * ratio)
  }
  return clamp01(last.y)
}

function srgbToLinear(value: number): number {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

function linearToSrgb(value: number): number {
  return value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(1, Math.max(0, value))
}
