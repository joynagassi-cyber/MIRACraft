/**
 * Pile de réglages photo — non destructive.
 *
 * La pile vit dans le document ; les octets de l'image source ne sont jamais
 * réécrits. Chaque étape transforme les canaux RGB du calque **déjà rastérisé**,
 * dans l'ordre déclaré, et laisse l'alpha intact : un pixel transparent le reste,
 * donc un réglage ne peut pas déborder du calque.
 *
 * L'ordre est une donnée, pas un détail d'implémentation : contraste puis niveaux
 * ne donne pas le même pixel que niveaux puis contraste. C'est pour cela que la
 * pile est une liste ordonnée et non un objet de cinq champs.
 */

import { LUMA, toneTable, type ToneAdjustment } from './lut.ts'

export type PixelAdjustment = ToneAdjustment | { kind: 'saturation'; amount: number }

export const MAX_ADJUSTMENTS = 32
export const MAX_CURVE_POINTS = 16

export type AdjustmentCheck =
  | { ok: true; adjustments: PixelAdjustment[] }
  | {
      ok: false
      reason: 'NOT_AN_ARRAY' | 'TOO_MANY' | 'UNKNOWN_KIND' | 'OUT_OF_RANGE' | 'INVALID_CURVE'
      message: string
    }

const KINDS = new Set(['exposure', 'contrast', 'saturation', 'levels', 'curve'])

/** Valide et normalise une pile venue d'un document non typé. Refuse avec ses valeurs, jamais en silence. */
export function validateAdjustments(value: unknown): AdjustmentCheck {
  if (!Array.isArray(value)) {
    return { ok: false, reason: 'NOT_AN_ARRAY', message: `Pile de réglages attendue (tableau), reçue ${typeof value}.` }
  }
  if (value.length > MAX_ADJUSTMENTS) {
    return {
      ok: false,
      reason: 'TOO_MANY',
      message: `${value.length} réglages pour un plafond de ${MAX_ADJUSTMENTS}.`,
    }
  }
  const adjustments: PixelAdjustment[] = []
  for (const [index, entry] of value.entries()) {
    const checked = validateOne(entry, index)
    if (!checked.ok) return checked
    adjustments.push(checked.adjustment)
  }
  return { ok: true, adjustments }
}

function validateOne(
  entry: unknown,
  index: number,
): { ok: true; adjustment: PixelAdjustment } | Extract<AdjustmentCheck, { ok: false }> {
  const at = `réglage ${index + 1}`
  if (typeof entry !== 'object' || entry === null || !KINDS.has(String((entry as { kind?: unknown }).kind))) {
    return { ok: false, reason: 'UNKNOWN_KIND', message: `${at} : type inconnu ${JSON.stringify(entry)}.` }
  }
  const value = entry as Record<string, unknown>
  switch (value.kind) {
    case 'exposure': {
      if (!within(value.stops, -10, 10)) {
        return outOfRange(`${at} : exposition hors de −10…10 EV`, value.stops)
      }
      return { ok: true, adjustment: { kind: 'exposure', stops: value.stops as number } }
    }
    case 'contrast':
    case 'saturation': {
      if (!within(value.amount, -1, 1)) {
        return outOfRange(`${at} : intensité hors de −1…1`, value.amount)
      }
      return { ok: true, adjustment: { kind: value.kind, amount: value.amount as number } }
    }
    case 'levels': {
      if (!within(value.black, 0, 0.99) || !within(value.white, 0.01, 1)) {
        return outOfRange(`${at} : niveaux hors de 0…1`, { black: value.black, white: value.white })
      }
      if ((value.black as number) >= (value.white as number)) {
        return outOfRange(`${at} : le point noir doit précéder le point blanc`, {
          black: value.black,
          white: value.white,
        })
      }
      if (!within(value.gamma, 0.1, 5)) {
        return outOfRange(`${at} : gamma hors de 0,1…5`, value.gamma)
      }
      return {
        ok: true,
        adjustment: {
          kind: 'levels',
          black: value.black as number,
          white: value.white as number,
          gamma: value.gamma as number,
        },
      }
    }
    default: {
      const points = value.points
      if (!Array.isArray(points) || points.length < 2 || points.length > MAX_CURVE_POINTS) {
        return {
          ok: false,
          reason: 'INVALID_CURVE',
          message: `${at} : une courbe demande 2 à ${MAX_CURVE_POINTS} points, reçu ${Array.isArray(points) ? points.length : typeof points}.`,
        }
      }
      const normalized: Array<{ x: number; y: number }> = []
      for (const [pointIndex, point] of points.entries()) {
        if (typeof point !== 'object' || point === null) {
          return outOfRange(`${at} : point ${pointIndex + 1} illisible`, point)
        }
        const candidate = point as { x?: unknown; y?: unknown }
        if (!within(candidate.x, 0, 1) || !within(candidate.y, 0, 1)) {
          return outOfRange(`${at} : point ${pointIndex + 1} hors de 0…1`, point)
        }
        const previous = normalized[normalized.length - 1]
        if (previous && candidate.x! <= previous.x) {
          return {
            ok: false,
            reason: 'INVALID_CURVE',
            message: `${at} : les abscisses doivent être strictement croissantes (${previous.x} puis ${candidate.x}).`,
          }
        }
        normalized.push({ x: candidate.x as number, y: candidate.y as number })
      }
      return { ok: true, adjustment: { kind: 'curve', points: normalized } }
    }
  }
}

/** Applique la pile sur des pixels RGBA entrelacés. L'alpha n'est jamais touché. */
export function applyAdjustments(data: Uint8ClampedArray, adjustments: readonly PixelAdjustment[]): void {
  for (const adjustment of adjustments) {
    if (adjustment.kind === 'saturation') {
      applySaturation(data, adjustment.amount)
      continue
    }
    const table = toneTable(adjustment)
    for (let index = 0; index < data.length; index += 4) {
      data[index] = table[data[index]]
      data[index + 1] = table[data[index + 1]]
      data[index + 2] = table[data[index + 2]]
    }
  }
}

function applySaturation(data: Uint8ClampedArray, amount: number): void {
  const factor = 1 + amount
  for (let index = 0; index < data.length; index += 4) {
    const red = data[index]
    const green = data[index + 1]
    const blue = data[index + 2]
    const luma = LUMA.r * red + LUMA.g * green + LUMA.b * blue
    data[index] = Math.round(luma + (red - luma) * factor)
    data[index + 1] = Math.round(luma + (green - luma) * factor)
    data[index + 2] = Math.round(luma + (blue - luma) * factor)
  }
}

function within(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max
}

function outOfRange(message: string, value: unknown): Extract<AdjustmentCheck, { ok: false }> {
  return { ok: false, reason: 'OUT_OF_RANGE', message: `${message} : ${JSON.stringify(value)}.` }
}
