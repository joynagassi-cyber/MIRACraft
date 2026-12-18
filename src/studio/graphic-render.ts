import type { CanvasObject, PathCommand } from '../workspace/model.ts'
import { pathFromPoints, pathToBox, serializePathData } from './scene/path.ts'

/**
 * Noyau de rendu vectoriel, volontairement pur.
 *
 * Le rendu ne vit plus uniquement dans le JSX de l'éditeur : les attributs
 * SVG d'un objet sont calculés ici, testables hors navigateur, et consommés
 * par le canvas, la vignette et l'export (qui clone le même SVG).
 *
 * Une capacité n'est réputée acquise que si elle est décrite dans
 * `graphic-capability.ts` **et** prouvée par un test de ce module.
 */

export type GradientStop = { offset: number; color: string }

export type ObjectGradient = {
  type: 'linear' | 'radial'
  /** Degrés : 0 = gauche → droite, 90 = haut → bas. */
  angle: number
  stops: GradientStop[]
}

export type ObjectRenderPlan = {
  /** `undefined` quand l'objet n'est pas transformé. */
  transform?: string
  /** `undefined` quand l'objet est opaque. */
  opacity?: number
  /** Couleur, `none`, ou `url(#grad-…)`. */
  fill: string
  gradientId?: string
  gradient?: ObjectGradient
}

export function gradientIdFor(objectId: string): string {
  return `grad-${objectId.replace(/[^\w-]+/g, '-')}`
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function objectGradient(object: CanvasObject): ObjectGradient | null {
  const gradient = object.gradient
  if (!gradient || gradient.stops.length < 2) return null
  return {
    type: gradient.type,
    angle: Number.isFinite(gradient.angle) ? gradient.angle : 0,
    stops: gradient.stops
      .map((stop) => ({ offset: clamp(stop.offset, 0, 1), color: stop.color }))
      .sort((left, right) => left.offset - right.offset),
  }
}

export function objectFill(object: CanvasObject): string {
  return objectGradient(object) ? `url(#${gradientIdFor(object.id)})` : object.fill
}

/** Rotation autour du centre de l'objet, en degrés. */
export function objectTransform(object: CanvasObject): string | undefined {
  const rotation = object.rotation
  if (!rotation || !Number.isFinite(rotation)) return undefined
  const centerX = object.x + object.width / 2
  const centerY = object.y + object.height / 2
  return `rotate(${rotation} ${round(centerX)} ${round(centerY)})`
}

export function objectOpacity(object: CanvasObject): number | undefined {
  const opacity = object.opacity
  if (opacity === undefined || !Number.isFinite(opacity)) return undefined
  const bounded = clamp(opacity, 0, 1)
  // Une opacité pleine n'émet aucun attribut : le rendu reste identique aux documents existants.
  return bounded >= 1 ? undefined : bounded
}

/**
 * Chemin de l'objet en coordonnées **unitaires** (0–1 dans sa boîte). Un `kind:
 * « path »` sans commandes garde son repli triangulaire, mais sous forme de
 * chemin réel : éditable, exporté en `<path>`, identique dans les trois rendus.
 */
export function objectUnitPath(object: CanvasObject): PathCommand[] {
  if (object.path && object.path.length > 0) return object.path
  return pathFromPoints([{ x: 0, y: 1 }, { x: 0.5, y: 0 }, { x: 1, y: 1 }])
}

/** Attribut `d` du chemin d'un objet, en coordonnées document. */
export function objectPathData(object: CanvasObject): string {
  return serializePathData(pathToBox(objectUnitPath(object), { x: object.x, y: object.y, width: object.width, height: object.height }))
}

export function objectRenderPlan(object: CanvasObject): ObjectRenderPlan {
  const gradient = objectGradient(object) ?? undefined
  return {
    transform: objectTransform(object),
    opacity: objectOpacity(object),
    fill: objectFill(object),
    gradientId: gradient ? gradientIdFor(object.id) : undefined,
    gradient,
  }
}

/**
 * Coordonnées du vecteur de dégradé linéaire en unités `objectBoundingBox`.
 * Un angle de 0° va de gauche à droite, 90° de haut en bas.
 */
export function linearGradientVector(angle: number): { x1: number; y1: number; x2: number; y2: number } {
  const radians = (angle * Math.PI) / 180
  const dx = Math.cos(radians)
  const dy = Math.sin(radians)
  // Projette sur la boîte unité pour que le dégradé la traverse entièrement.
  const length = (Math.abs(dx) + Math.abs(dy)) / 2
  return {
    x1: round(0.5 - dx * length),
    y1: round(0.5 - dy * length),
    x2: round(0.5 + dx * length),
    y2: round(0.5 + dy * length),
  }
}

function round(value: number): number {
  // `+ 0` normalise -0 en 0 : deux dégradés opposés doivent produire les mêmes nombres.
  return Math.round(value * 1000) / 1000 + 0
}
