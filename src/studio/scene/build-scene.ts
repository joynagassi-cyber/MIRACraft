import { hashDocument } from '../../socle/canonical.ts'
import type { ArtboardPage, CanvasObject, GraphicDocument } from '../../workspace/model.ts'
import type { Scene, SceneNode, ScenePage, ScenePaint, SceneStop, SceneTextStyle } from './scene.ts'
import { SceneBuildError } from './scene.ts'

/**
 * Document → scène. Fonction **pure** : aucun accès moteur, aucun DOM, aucune
 * horloge, aucun aléatoire. Deux appels sur le même document produisent la même
 * scène, octet pour octet — c'est ce qui rend la parité mesurable et le cache de
 * mesure de texte possible.
 *
 * Elle ne décide de rien : elle traduit. Toute décision de mise en page est déjà
 * écrite dans le document ; toute décision de rendu appartient au renderer.
 */

const DEFAULT_LINE_HEIGHT = 1.15

export type BuildSceneOptions = {
  /** Page visée ; par défaut la première page `graphic`, sinon la première page. */
  pageId?: string
}

export function buildScene(document: GraphicDocument, options: BuildSceneOptions = {}): Scene {
  const page = selectPage(document, options.pageId)
  return {
    schema: 'miracraft.scene/1',
    page: mapPage(page),
    sourceRevision: document.revision,
    // L'empreinte porte sur le document, pas sur la page : deux pages du même
    // document partagent le même cache de polices.
    sourceHash: hashDocument(document),
  }
}

export function selectPage(document: GraphicDocument, pageId?: string): ArtboardPage {
  if (document.pages.length === 0) {
    throw new SceneBuildError('EMPTY_DOCUMENT', 'Le document ne contient aucune page : rien à rendre.')
  }
  if (pageId) {
    const found = document.pages.find((page) => page.id === pageId)
    if (!found) throw new SceneBuildError('PAGE_NOT_FOUND', `Page inconnue : ${pageId}.`)
    return found
  }
  return document.pages.find((page) => page.mode === 'graphic') ?? document.pages[0]
}

function mapPage(page: ArtboardPage): ScenePage {
  return {
    id: page.id,
    name: page.name,
    width: page.width,
    height: page.height,
    unit: page.unit,
    dpi: page.dpi,
    background: page.background,
    nodes: page.objects.map(mapObject),
  }
}

export function mapObject(object: CanvasObject): SceneNode {
  const base = {
    id: object.id,
    name: object.name,
    x: object.x,
    y: object.y,
    width: object.width,
    height: object.height,
    paint: toPaint(object),
    stroke: object.stroke && object.stroke !== 'none' && object.strokeWidth > 0
      ? { color: object.stroke, width: object.strokeWidth }
      : undefined,
    opacity: clamp(object.opacity ?? 1, 0, 1),
    rotation: typeof object.rotation === 'number' && Number.isFinite(object.rotation) ? object.rotation : 0,
    visible: object.visible,
  }

  switch (object.kind) {
    case 'ellipse':
      return { ...base, kind: 'ellipse' }
    case 'rect':
      return { ...base, kind: 'rect', radius: 0 }
    case 'image':
      return { ...base, kind: 'image', href: object.imageData }
    case 'path':
      return { ...base, kind: 'polygon', points: trianglePoints(object) }
    case 'text':
      return { ...base, kind: 'text', lines: splitLines(object.text ?? ''), style: toTextStyle(object) }
    default:
      // Un type inconnu ne doit pas disparaître en silence : on le rend comme un rectangle.
      return { ...base, kind: 'rect', radius: 0 }
  }
}

function toPaint(object: CanvasObject): ScenePaint {
  const gradient = object.gradient
  if (gradient && gradient.stops.length >= 2) {
    const stops = normalizeStops(gradient.stops)
    return gradient.type === 'linear'
      ? { kind: 'linear-gradient', angle: Number.isFinite(gradient.angle) ? gradient.angle : 0, stops }
      : { kind: 'radial-gradient', stops }
  }
  return { kind: 'solid', color: object.fill }
}

function normalizeStops(stops: Array<{ offset: number; color: string }>): SceneStop[] {
  return stops
    .map((stop) => ({ offset: clamp(stop.offset, 0, 1), color: stop.color }))
    .sort((left, right) => left.offset - right.offset)
}

function toTextStyle(object: CanvasObject): SceneTextStyle {
  return {
    fontSize: object.fontSize && object.fontSize > 0 ? object.fontSize : 28,
    fontFamily: object.fontFamily ?? 'sans-serif',
    lineHeight: DEFAULT_LINE_HEIGHT,
    letterSpacing: 0,
    align: 'left',
  }
}

/** Géométrie provisoire du `kind: 'path'` du document, en attendant les vrais Bézier (P2.1). */
function trianglePoints(object: CanvasObject): Array<[number, number]> {
  return [
    [object.x, object.y + object.height],
    [object.x + object.width / 2, object.y],
    [object.x + object.width, object.y + object.height],
  ]
}

function splitLines(text: string): string[] {
  return text.split('\n').map((line) => line.trimEnd())
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return max
  return Math.min(max, Math.max(min, value))
}
