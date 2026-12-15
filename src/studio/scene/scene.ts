/**
 * Scène de dessin — la couche 2 de l'architecture Graphic.
 *
 * La scène est **dérivée du document**, jamais persistée. Elle ne connaît ni
 * React, ni le DOM, ni le moteur : deux rendus différents (navigateur et
 * serveur) la consomment et doivent produire la même image.
 *
 * Ce fichier ne décrit que des données. Aucune fonction de dessin n'y vit.
 */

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
}

export type SceneRectNode = SceneNodeBase & { kind: 'rect'; radius: number }

export type SceneEllipseNode = SceneNodeBase & { kind: 'ellipse' }

/**
 * Polygone fermé. Remplace provisoirement le `kind: 'path'` du document, qui ne
 * porte pas encore de commandes de Bézier (tâche P2.1).
 */
export type ScenePolygonNode = SceneNodeBase & { kind: 'polygon'; points: Array<[number, number]> }

export type SceneTextNode = SceneNodeBase & {
  kind: 'text'
  lines: string[]
  style: SceneTextStyle
}

export type SceneImageNode = SceneNodeBase & {
  kind: 'image'
  /** Absent tant que le contenu binaire n'est pas résolu par la couche asset. */
  href?: string
}

export type SceneNode = SceneRectNode | SceneEllipseNode | ScenePolygonNode | SceneTextNode | SceneImageNode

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
  readonly code: 'PAGE_NOT_FOUND' | 'EMPTY_DOCUMENT'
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
