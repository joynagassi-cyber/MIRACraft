import type { ArtboardPage, CanvasObject } from '../../workspace/model.ts'
import { hiddenObjectIds, paintedObjects } from './layers.ts'
import { indexObjects, resolveClipFrom } from './mask.ts'
import { serializePathData } from './path.ts'

/**
 * Plan de peinture d'une page, pour les surfaces qui dessinent objet par objet (l'éditeur SVG).
 *
 * L'éditeur a son propre rendu : sans ce plan, il peint la forme d'écrêtage et ne découpe pas la
 * cible, donc il montre autre chose que l'artboard. La règle vit ici une seule fois, alimentée par
 * les mêmes fonctions que la scène.
 */
export type PaintPlan = {
  /** Objets réellement peints, dans l'ordre de peinture. */
  objects: CanvasObject[]
  /** `objectId` → attribut `d` du contour d'écrêtage, en coordonnées document. */
  clips: Map<string, string>
  /** Masques inexploitables : l'artboard échoue, l'éditeur continue sans découpe mais le dit. */
  errors: string[]
}

export function paintPlan(page: ArtboardPage): PaintPlan {
  const hidden = hiddenObjectIds(page)
  const index = indexObjects(page.objects)
  const objects = paintedObjects(page, hidden)
  const clips = new Map<string, string>()
  const errors: string[] = []
  for (const object of objects) {
    if (!object.mask) continue
    try {
      const clip = resolveClipFrom(object, index, hidden)
      if (clip) clips.set(object.id, serializePathData(clip.commands))
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error))
    }
  }
  return { objects, clips, errors }
}
