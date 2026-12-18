/**
 * Comparaison de pixels — l'instrument de la promesse « un moteur, deux rendus ».
 *
 * La parité n'est jamais affirmée, elle est **mesurée**. Ce module ne corrige
 * rien : il compte les pixels qui diffèrent et rend la décision à l'appelant,
 * qui compare au seuil de 2 % fixé par ADR-039.
 */

export type RgbaImage = { width: number; height: number; data: Uint8ClampedArray | Uint8Array }

export type PixelDiff = {
  /** Part de pixels différents, entre 0 et 1. */
  ratio: number
  changed: number
  total: number
  /** Plus grand écart observé sur un canal, 0–255. */
  maxChannelDelta: number
}

export class PixelDiffError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'PixelDiffError'
  }
}

/**
 * @param tolerance écart par canal en dessous duquel deux pixels sont tenus pour identiques
 *   (compense l'anticrénelage et l'arrondi de composition, jamais une différence de couleur).
 */
export function diffPixels(left: RgbaImage, right: RgbaImage, tolerance = 2): PixelDiff {
  if (left.width !== right.width || left.height !== right.height) {
    throw new PixelDiffError(
      `Dimensions incompatibles : ${left.width}×${left.height} contre ${right.width}×${right.height}.`,
    )
  }
  const total = left.width * left.height
  if (total === 0) throw new PixelDiffError('Image vide : rien à comparer.')
  let changed = 0
  let maxChannelDelta = 0
  for (let index = 0; index < left.data.length; index += 4) {
    const delta = Math.max(
      Math.abs(left.data[index] - right.data[index]),
      Math.abs(left.data[index + 1] - right.data[index + 1]),
      Math.abs(left.data[index + 2] - right.data[index + 2]),
      Math.abs(left.data[index + 3] - right.data[index + 3]),
    )
    if (delta > maxChannelDelta) maxChannelDelta = delta
    if (delta > tolerance) changed += 1
  }
  return { ratio: changed / total, changed, total, maxChannelDelta }
}

export type ParityThreshold = { maxRatio: number }

/** Seuil d'ADR-039 : au-delà de 2 % de pixels, on n'exporte pas. */
export const PARITY_THRESHOLD: ParityThreshold = { maxRatio: 0.02 }

export function meetsParity(diff: PixelDiff, threshold: ParityThreshold = PARITY_THRESHOLD): boolean {
  return diff.ratio <= threshold.maxRatio
}
