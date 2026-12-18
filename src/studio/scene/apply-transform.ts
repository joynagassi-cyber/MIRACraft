import type { CanvasObject, GraphicDocument } from '../../workspace/model.ts'
import type { SceneNode } from './scene.ts'

/**
 * Application d'un geste au document.
 *
 * Le document n'est **jamais** modifié en place : un geste produit un nouveau
 * document. L'annulation n'est donc pas un mécanisme à part, c'est la
 * conservation du précédent — et un glissement interrompu ne peut pas laisser le
 * document à moitié transformé.
 */

export type DocumentMutation = { document: GraphicDocument; changed: CanvasObject | null }

export function applyNodeTransform(document: GraphicDocument, pageId: string, next: SceneNode): DocumentMutation {
  const page = document.pages.find((candidate) => candidate.id === pageId)
  if (!page) return { document, changed: null }
  const index = page.objects.findIndex((object) => object.id === next.id)
  if (index < 0) return { document, changed: null }

  const current = page.objects[index]
  const updated: CanvasObject = {
    ...current,
    // Seuls les champs géométriques sont repris : un nœud de scène ne transporte pas
    // les métadonnées du document (nom, verrou, jeton de couleur), qui resteraient sinon perdues.
    x: next.x,
    y: next.y,
    width: next.width,
    height: next.height,
    rotation: next.rotation,
    opacity: next.opacity,
    visible: next.visible,
  }

  return {
    document: {
      ...document,
      revision: document.revision + 1,
      updatedAt: document.updatedAt,
      pages: document.pages.map((candidate) =>
        candidate.id === pageId
          ? { ...candidate, objects: candidate.objects.map((object) => (object.id === next.id ? updated : object)) }
          : candidate,
      ),
    },
    changed: updated,
  }
}

/** Remet un objet dans l'état précédent : c'est l'annulation, sans pile à maintenir. */
export function restoreObject(document: GraphicDocument, pageId: string, previous: CanvasObject): GraphicDocument {
  return {
    ...document,
    revision: document.revision + 1,
    pages: document.pages.map((candidate) =>
      candidate.id === pageId
        ? { ...candidate, objects: candidate.objects.map((object) => (object.id === previous.id ? previous : object)) }
        : candidate,
    ),
  }
}
