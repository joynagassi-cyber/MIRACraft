import type { ArtboardPage, GraphicDocument, LayerNode } from '../../workspace/model.ts'
import { countGroups, layerObjectIds, layerTree } from './layers.ts'

export type MigrationReport = {
  migrated: boolean
  from: 'miracraft.graphic/1' | 'miracraft.graphic/2'
  to: 'miracraft.graphic/2'
  pages: number
  objects: number
  groups: number
  /** Aucun identifiant perdu, aucun dupliqué : la preuve que rien ne s'évapore. */
  idsPreserved: boolean
  /** Même ordre de peinture avant et après : la preuve que rien ne passe devant. */
  orderPreserved: boolean
}

function defaultLayer(page: ArtboardPage): LayerNode {
  return {
    kind: 'group',
    id: `layer-${page.id}`,
    name: 'Calque 1',
    visible: true,
    locked: false,
    children: page.objects.map((object) => ({ kind: 'object', id: object.id })),
  }
}

/**
 * Migration v1 → v2 : un document plat devient un document à un calque contenant les mêmes
 * objets, dans le même ordre. Elle est **explicite** : `parseGraphicDocument` ne migre pas, il
 * conserve la version d'origine, sinon un simple chargement réécrirait le document de l'utilisateur.
 */
export function migrateV1ToV2(document: GraphicDocument): { document: GraphicDocument; report: MigrationReport } {
  const alreadyV2 = document.schema === 'miracraft.graphic/2'
  const pages = document.pages.map((page) => {
    if (alreadyV2 && page.layers && page.layers.length > 0) return page
    return { ...page, layers: [defaultLayer(page)] }
  })

  const before = document.pages.flatMap((page) => layerObjectIds(layerTree(page)))
  const after = pages.flatMap((page) => layerObjectIds(layerTree(page)))
  const uniqueBefore = new Set(before)
  const uniqueAfter = new Set(after)
  const idsPreserved = before.length === after.length
    && uniqueBefore.size === uniqueAfter.size
    && [...uniqueBefore].every((id) => uniqueAfter.has(id))
  const orderPreserved = before.length === after.length && before.every((id, index) => after[index] === id)

  const migrated: GraphicDocument = { ...document, schema: 'miracraft.graphic/2', pages }
  return {
    document: migrated,
    report: {
      migrated: !alreadyV2 || pages.some((page, index) => page !== document.pages[index]),
      from: document.schema === 'miracraft.graphic/2' ? 'miracraft.graphic/2' : 'miracraft.graphic/1',
      to: 'miracraft.graphic/2',
      pages: pages.length,
      objects: after.length,
      groups: pages.reduce((total, page) => total + countGroups(layerTree(page)), 0),
      idsPreserved,
      orderPreserved,
    },
  }
}
