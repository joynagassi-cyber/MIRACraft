/** Contraste WCAG entre deux couleurs hexadécimales, et correction déterministe d'un texte illisible. */

function channel(value: number): number {
  const ratio = value / 255
  return ratio <= 0.04045 ? ratio / 12.92 : ((ratio + 0.055) / 1.055) ** 2.4
}

function parse(hex: string): [number, number, number] | null {
  const match = /^#?([0-9a-f]{6})$/iu.exec(hex.trim())
  if (!match) return null
  const value = Number.parseInt(match[1], 16)
  return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff]
}

function toHex(rgb: readonly [number, number, number]): string {
  return `#${rgb.map((part) => Math.round(Math.min(255, Math.max(0, part))).toString(16).padStart(2, '0')).join('')}`
}

export function relativeLuminance(hex: string): number | null {
  const rgb = parse(hex)
  if (!rgb) return null
  return 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2])
}

export function contrastRatio(foreground: string, background: string): number | null {
  const front = relativeLuminance(foreground)
  const back = relativeLuminance(background)
  if (front === null || back === null) return null
  return (Math.max(front, back) + 0.05) / (Math.min(front, back) + 0.05)
}

/**
 * Ramène une couleur de texte au contraste exigé en l'éloignant du fond (assombrit sur fond clair,
 * éclaircit sur fond sombre). Une palette de marque peut échouer AA sans que personne ne le voie :
 * mesuré sur la palette « élégante », `#6B7280` sur `#F8F5EE` donne 4,44:1, sous le seuil de 4,5.
 */
export function ensureContrast(foreground: string, background: string, target = 4.5): string {
  const rgb = parse(foreground)
  const back = relativeLuminance(background)
  if (!rgb || back === null) return foreground
  if ((contrastRatio(foreground, background) ?? 0) >= target) return foreground
  const towardWhite = back < 0.18
  for (let step = 1; step <= 40; step += 1) {
    const factor = step / 40
    const candidate: [number, number, number] = towardWhite
      ? [rgb[0] + (255 - rgb[0]) * factor, rgb[1] + (255 - rgb[1]) * factor, rgb[2] + (255 - rgb[2]) * factor]
      : [rgb[0] * (1 - factor), rgb[1] * (1 - factor), rgb[2] * (1 - factor)]
    const hex = toHex(candidate)
    if ((contrastRatio(hex, background) ?? 0) >= target) return hex
  }
  return towardWhite ? '#ffffff' : '#000000'
}
