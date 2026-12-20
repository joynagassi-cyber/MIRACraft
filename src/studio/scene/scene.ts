/**
 * Scène de dessin — la couche 2 de l'architecture Graphic.
 *
 * La scène est **dérivée du document**, jamais persistée. Elle ne connaît ni
 * React, ni le DOM, ni le moteur : deux rendus différents (navigateur et
 * serveur) la consomment et doivent produire la même image.
 *
 * Ce fichier ne décrit que des données. Aucune fonction de dessin n'y vit.
 */

import type { PathCommand } from '../../workspace/model.ts'
import type { PixelAdjustment } from '../image/adjustments.ts'

export type SceneStop = { offset: number; color: string }

export type ScenePaint =
  | { kind: 'solid'; color: string }
  /** `angle` en degrés : 0 = gauche → droite, 90 = haut → bas. */
  | { kind: 'linear-gradient'; angle: number; stops: SceneStop[] }
  | { kind: 'radial-gradient'; stops: SceneStop[] }

export type SceneStroke = { color: string; width: number }

export type SceneTextStyle = {
  fontSize: number
  fontFamily: string
  /** Multiplicateur de la taille de police. */
  lineHeight: number
  /** En pixels, peut être négatif (approche serrée). */
  letterSpacing: number
  align: 'left' | 'center' | 'right'
}

/**
 * Écrêtage : géométrie d'un autre objet de la page, projetée en coordonnées document.
 * Le masque reste une référence dans le document ; la scène en porte la forme, jamais un bitmap aplati.
 */
export type SceneClip = {
  /** Contour absolu, en coordonnées document, rotation du masque déjà appliquée. */
  commands: PathCommand[]
}

type SceneNodeBase = {
  id: string
  name: string
  x: number
  y: number
  width: number
  height: number
  paint: ScenePaint
  stroke?: SceneStroke
  /** 0–1, déjà borné par la construction. */
  opacity: number
  /** Rotation autour du centre, en degrés. */
  rotation: number
  visible: boolean
  /** Écrêtage par un autre objet. Absent = pas de masque. */
  clip?: SceneClip
  /** Masque alpha appliqué au calque seul, étiré dans sa boîte. */
  alphaMask?: { href: string }
  /** Réglages appliqués au calque déjà rastérisé, dans cet ordre. */
  adjust?: PixelAdjustment[]
}

export type SceneRectNode = SceneNodeBase & { kind: 'rect'; radius: number }

export type SceneEllipseNode = SceneNodeBase & { kind: 'ellipse' }

/** Chemin vectoriel projeté dans le repère de la page (commandes absolues). */
export type ScenePathNode = SceneNodeBase & { kind: 'path'; commands: PathCommand[]; closed: boolean }

export type SceneTextNode = SceneNodeBase & {
  kind: 'text'
  lines: string[]
  /** Décalage horizontal de chaque ligne dans la boîte (alignement). Absent = gauche. */
  lineOffsets?: number[]
  style: SceneTextStyle
}

export type SceneImageNode = SceneNodeBase & {
  kind: 'image'
  /** Absent tant que le contenu binaire n'est pas résolu par la couche asset. */
  href?: string
  /** Source (pixels de l'image), destination (unités de page) et cadre d'écrêtage. */
  imageRect?: {
    image: { width: number; height: number }
    source: { x: number; y: number; width: number; height: number }
    destination: { x: number; y: number; width: number; height: number }
    clip: { x: number; y: number; width: number; height: number }
  }
}

export type SceneNode = SceneRectNode | SceneEllipseNode | ScenePathNode | SceneTextNode | SceneImageNode

export type ScenePage = {
  id: string
  name: string
  width: number
  height: number
  unit: 'px' | 'mm' | 'cm' | 'in' | 'pt'
  dpi: number
  background: string
  nodes: SceneNode[]
}

export type Scene = {
  schema: 'miracraft.scene/1'
  page: ScenePage
  /** Révision du document d'origine : la scène n'est jamais persistée, mais reste traçable. */
  sourceRevision: number
  /** Empreinte du document d'origine, pour le cache de mesure de texte. */
  sourceHash: string
}

export class SceneBuildError extends Error {
  readonly code: 'PAGE_NOT_FOUND' | 'EMPTY_DOCUMENT' | 'MASK_MISSING' | 'MASK_SELF' | 'MASK_CYCLE'
  constructor(code: SceneBuildError['code'], message: string) {
    super(message)
    this.name = 'SceneBuildError'
    this.code = code
  }
}

/** Échelle de rendu cohérente avec le DPI de la page, bornée pour éviter l'explosion mémoire. */
export function renderScaleFor(page: Pick<ScenePage, 'dpi'>, min = 0.5, max = 4): number {
  if (!Number.isFinite(page.dpi) || page.dpi <= 0) return 1
  return Math.min(max, Math.max(min, page.dpi / 96))
}

/**
 * Attributs effectifs d'un nœud, dans l'ordre d'application du rendu :
 * opacité d'abord, puis transformation autour du centre.
 */
export function nodeTransform(node: SceneNode): { translateX: number; translateY: number; rotation: number } {
  return {
    translateX: node.x + node.width / 2,
    translateY: node.y + node.height / 2,
    rotation: node.rotation,
  }
}
