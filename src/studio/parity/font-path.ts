import { existsSync } from 'node:fs'

/**
 * Police utilisée pour comparer deux moteurs : il faut **la même** des deux côtés,
 * sinon on mesure la différence de polices, pas celle des moteurs.
 *
 * Aucune police n'est embarquée dans le dépôt (question de licence et de poids) :
 * on prend la première police système connue, et on échoue explicitement si
 * aucune n'est là plutôt que de comparer du vide.
 */
const CANDIDATES = [
  '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
  '/usr/share/fonts/TTF/DejaVuSans.ttf',
  '/System/Library/Fonts/Supplemental/Arial.ttf',
  'C:/Windows/Fonts/arial.ttf',
  '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
]

export const DejaVuPath = CANDIDATES.find((candidate) => existsSync(candidate)) ?? CANDIDATES[0]

export function comparisonFontExists(): boolean {
  return existsSync(DejaVuPath)
}
