import { hashDocument } from '../../socle/canonical.ts'
import type { ArtboardPage, CanvasObject, GraphicDocument, PathCommand } from '../../workspace/model.ts'
import type { Scene, SceneNode, ScenePage, ScenePaint, SceneStop, SceneTextStyle } from './scene.ts'
import { hiddenObjectIds, paintedObjects } from './layers.ts'
import { indexObjects, resolveClipFrom } from './mask.ts'
import { SceneBuildError } from './scene.ts'
import { pathFromPoints, pathIsClosed, pathToBox } from './path.ts'
import { layoutParagraph } from './paragraph.ts'
import { cropGeometry } from '../image/crop.ts'
import { readImageInfo } from '../image/ingest.ts'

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

function isObjectIndex(value: readonly CanvasObject[] | ReadonlyMap<string, CanvasObject>): value is ReadonlyMap<string, CanvasObject> {
  return !Array.isArray(value)
}

function mapPage(page: ArtboardPage): ScenePage {
  // Un index et un ensemble de visibilité par page : les recalculer par objet rendait le build
  // quadratique (mesuré : 103 ms à 1 600 objets, 16,4 ms pour le seul plan de peinture à 800).
  const hidden = hiddenObjectIds(page)
  const index = indexObjects(page.objects)
  return {
    id: page.id,
    name: page.name,
    width: page.width,
    height: page.height,
    unit: page.unit,
    dpi: page.dpi,
    background: page.background,
    nodes: paintedObjects(page, hidden).map((object) => mapObject(object, index, hidden)),
  }
}

export function mapObject(
  object: CanvasObject,
  objects: readonly CanvasObject[] | ReadonlyMap<string, CanvasObject> = [],
  hidden: ReadonlySet<string> = new Set(),
): SceneNode {
  const index = isObjectIndex(objects) ? objects : indexObjects(objects)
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
    clip: resolveClipFrom(object, index, hidden) ?? undefined,
    ...(object.alphaMask ? { alphaMask: { href: object.alphaMask.imageData } } : {}),
    ...(object.adjust && object.adjust.length > 0 ? { adjust: object.adjust } : {}),
  }

  switch (object.kind) {
    case 'ellipse':
      return { ...base, kind: 'ellipse' }
    case 'rect':
      return { ...base, kind: 'rect', radius: 0 }
    case 'image':
      return { ...base, kind: 'image', href: object.imageData, imageRect: imageRectFor(object, base) }
    case 'path': {
      const commands = object.path && object.path.length > 0 ? pathToBox(object.path, base) : triangleCommands(base)
      return { ...base, kind: 'path', commands, closed: pathIsClosed(commands) }
    }
    case 'text': {
      const style = toTextStyle(object)
      return { ...base, kind: 'text', ...textLines(object, style), style }
    }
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

function imageRectFor(
  object: CanvasObject,
  box: { x: number; y: number; width: number; height: number },
): { image: { width: number; height: number }; source: { x: number; y: number; width: number; height: number }; destination: { x: number; y: number; width: number; height: number }; clip: { x: number; y: number; width: number; height: number } } | undefined {
  if (!object.imageData) return undefined
  const info = readImageInfo(object.imageData)
  if (!info) return undefined
  const geometry = cropGeometry({ image: info, crop: object.crop, fit: object.fit, box })
  return geometry.ok
    ? { image: { width: info.width, height: info.height }, source: geometry.source, destination: geometry.destination, clip: geometry.clip }
    : undefined
}

function toTextStyle(object: CanvasObject): SceneTextStyle {
  return {
    fontSize: object.fontSize && object.fontSize > 0 ? object.fontSize : 28,
    fontFamily: object.fontFamily ?? 'sans-serif',
    lineHeight: object.lineHeight ?? DEFAULT_LINE_HEIGHT,
    letterSpacing: object.letterSpacing ?? 0,
    align: object.align ?? 'left',
  }
}

/**
 * Un objet sans champ de paragraphe garde exactement le rendu historique (découpe sur `\n`).
 * Dès qu'il en déclare un, la boîte fait foi : les lignes sont mises à la mesure, et chaque ligne
 * porte son décalage d'alignement. Le décalage est calculé ici, une fois, avec la table livrée —
 * les trois renderers le consomment, aucun ne refait le calcul.
 */
function textLines(object: CanvasObject, style: SceneTextStyle): { lines: string[]; lineOffsets?: number[] } {
  const declared = object.align !== undefined || object.lineHeight !== undefined || object.letterSpacing !== undefined || object.hyphens !== undefined
  if (!declared) return { lines: splitLines(object.text ?? '') }
  const layout = layoutParagraph({
    text: object.text ?? '',
    width: object.width,
    fontSize: style.fontSize,
    lineHeight: style.lineHeight,
    letterSpacing: style.letterSpacing,
    align: style.align,
    hyphens: object.hyphens ?? false,
  })
  return { lines: layout.lines.map((line) => line.text), lineOffsets: layout.lines.map((line) => line.x) }
}

/**
 * Repli pour les documents antérieurs au modèle de chemin : un `kind: 'path'`
 * sans commandes reste un triangle, mais il est désormais un vrai chemin, donc
 * éditable et exporté en `<path>`.
 */
function triangleCommands(box: { x: number; y: number; width: number; height: number }): PathCommand[] {
  return pathFromPoints([
    { x: box.x, y: box.y + box.height },
    { x: box.x + box.width / 2, y: box.y },
    { x: box.x + box.width, y: box.y + box.height },
  ])
}

function splitLines(text: string): string[] {
  return text.split('\n').map((line) => line.trimEnd())
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return max
  return Math.min(max, Math.max(min, value))
}
