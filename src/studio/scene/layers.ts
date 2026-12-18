import type { ArtboardPage, CanvasObject, LayerNode } from '../../workspace/model.ts'

/** L'arbre effectif : un document v1 n'en a pas, il vaut un seul calque dans l'ordre des objets. */
export function layerTree(page: ArtboardPage): LayerNode[] {
  if (page.layers && page.layers.length > 0) return page.layers
  return [{
    kind: 'group',
    id: `layer-${page.id}`,
    name: 'Calque 1',
    visible: true,
    locked: false,
    children: page.objects.map((object) => ({ kind: 'object', id: object.id })),
  }]
}

/**
 * Ordre de peinture, profondeur d'abord. Un groupe masqué retire tout son sous-arbre.
 * Un objet absent de l'arbre reste peint : une référence perdue ne doit pas effacer un dessin.
 */
export function pageObjects(page: ArtboardPage): CanvasObject[] {
  const byId = new Map(page.objects.map((object) => [object.id, object]))
  const tree = layerTree(page)
  const referenced = new Set(layerObjectIds(tree))
  const painted = new Set<string>()
  const ordered: CanvasObject[] = []
  const walk = (nodes: LayerNode[]) => {
    for (const node of nodes) {
      if (node.kind === 'object') {
        const object = byId.get(node.id)
        if (object && !painted.has(object.id)) {
          painted.add(object.id)
          ordered.push(object)
        }
        continue
      }
      if (!node.visible) continue
      walk(node.children)
    }
  }
  walk(tree)
  for (const object of page.objects) if (!referenced.has(object.id)) ordered.push(object)
  return ordered
}

/**
 * Objets invisibles, groupe compris. `visible` sur l'objet ne suffit pas : l'interface cache par les
 * calques, donc une règle écrite sur le drapeau seul laisse passer le cas du groupe masqué.
 */
export function hiddenObjectIds(page: ArtboardPage): Set<string> {
  const hidden = new Set<string>()
  const walk = (nodes: LayerNode[], inherited: boolean): void => {
    for (const node of nodes) {
      if (node.kind === 'object') {
        if (inherited) hidden.add(node.id)
        continue
      }
      walk(node.children, inherited || node.visible === false)
    }
  }
  walk(layerTree(page), false)
  for (const object of page.objects) if (object.visible === false) hidden.add(object.id)
  return hidden
}

/**
 * Identifiants consommés comme forme d'écrêtage. Une forme qui découpe un autre objet n'est pas
 * peinte elle-même : sinon le masque se voit, ce qui est exactement ce qu'on ne veut pas.
 *
 * Deux exceptions, mesurées : une auto-référence doit échouer au build plutôt qu'escamoter l'objet,
 * et un masque **masqué** ne découpe rien — donc il ne consomme rien, sinon la forme disparaîtrait
 * sans que rien ne la découpe. Cette règle doit rester alignée sur `resolveClip`.
 */
export function maskSourceIds(objects: readonly CanvasObject[], hidden: ReadonlySet<string> = new Set()): Set<string> {
  const ids = new Set<string>()
  for (const object of objects) {
    const reference = object.mask?.objectId
    if (!reference || reference === object.id) continue
    // Un objet non peint ne consomme pas sa forme : sinon masquer la cible ferait disparaître le masque.
    if (object.visible === false || hidden.has(object.id)) continue
    // Un masque masqué ne découpe plus (voir `resolveClip`) : il redevient une forme comme une autre.
    if (hidden.has(reference)) continue
    ids.add(reference)
  }
  return ids
}

/** Objets réellement peints, dans l'ordre de peinture. L'éditeur continue de voir tous les objets. */
export function paintedObjects(page: ArtboardPage, hidden: ReadonlySet<string> = hiddenObjectIds(page)): CanvasObject[] {
  const consumed = maskSourceIds(page.objects, hidden)
  const ordered = pageObjects(page)
  if (consumed.size === 0) return ordered
  return ordered.filter((object) => !consumed.has(object.id))
}

/** Identifiants dans l'ordre de peinture, groupes masqués compris : sert à vérifier une migration. */
export function layerObjectIds(nodes: LayerNode[]): string[] {
  const ids: string[] = []
  const walk = (current: LayerNode[]) => {
    for (const node of current) {
      if (node.kind === 'object') ids.push(node.id)
      else walk(node.children)
    }
  }
  walk(nodes)
  return ids
}

export function countGroups(nodes: LayerNode[]): number {
  return nodes.reduce((total, node) => (node.kind === 'group' ? total + 1 + countGroups(node.children) : total), 0)
}

function withoutIds(nodes: LayerNode[], removed: ReadonlySet<string>): LayerNode[] {
  const kept: LayerNode[] = []
  for (const node of nodes) {
    if (node.kind === 'object') {
      if (!removed.has(node.id)) kept.push(node)
      continue
    }
    const children = withoutIds(node.children, removed)
    if (children.length > 0) kept.push({ ...node, children })
  }
  return kept
}

/** Retire des références sans toucher aux objets : l'appelant décide de leur suppression. */
export function removeFromLayers(page: ArtboardPage, ids: readonly string[]): ArtboardPage {
  if (!page.layers || ids.length === 0) return page
  const layers = withoutIds(page.layers, new Set(ids))
  return layers.length > 0 ? { ...page, layers } : { ...page, layers: undefined }
}

/**
 * Groupe des objets existants. Le groupe prend la place du premier objet groupé dans l'ordre de
 * peinture ; grouper des objets non contigus les rapproche, comme dans tout éditeur — l'ordre
 * relatif des objets groupés et celui des autres est conservé.
 */
export function createGroup(
  page: ArtboardPage,
  options: { id: string; name: string; objectIds: readonly string[] },
): ArtboardPage {
  const paintOrder = layerObjectIds(layerTree(page))
  const selected = new Set(options.objectIds)
  const ordered = paintOrder.filter((id) => selected.has(id))
  if (ordered.length === 0) return page

  const group: LayerNode = {
    kind: 'group',
    id: options.id,
    name: options.name,
    visible: true,
    locked: false,
    children: ordered.map((id) => ({ kind: 'object', id })),
  }
  const tree = withoutIds(layerTree(page), selected)
  if (tree.length === 0) return { ...page, layers: [group] }

  // Position : le groupe prend la place du premier objet groupé. On insère avant le premier
  // nœud qui commence après lui, ce qui marche aussi quand des objets intercalés ont été retirés.
  const anchorId = ordered[0]
  const anchorIndex = paintOrder.indexOf(anchorId)
  const paintRange = (node: LayerNode): [number, number] => {
    const ids = node.kind === 'object' ? [node.id] : layerObjectIds([node])
    const indexes = ids.map((id) => paintOrder.indexOf(id)).filter((index) => index >= 0)
    return indexes.length > 0 ? [Math.min(...indexes), Math.max(...indexes)] : [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY]
  }
  const insertInto = (nodes: LayerNode[]): LayerNode[] => {
    const next = [...nodes]
    for (let index = 0; index < next.length; index += 1) {
      const node = next[index]
      const [first, last] = paintRange(node)
      if (node.kind === 'group' && first <= anchorIndex && anchorIndex <= last) {
        next[index] = { ...node, children: insertInto(node.children) }
        return next
      }
      if (first > anchorIndex) {
        next.splice(index, 0, group)
        return next
      }
    }
    return [...next, group]
  }
  return { ...page, layers: insertInto(tree) }
}

/** Retire les références orphelines (objet supprimé sans passer par l'arbre). */
export function pruneLayers(page: ArtboardPage): ArtboardPage {
  if (!page.layers) return page
  const known = new Set(page.objects.map((object) => object.id))
  const prune = (nodes: LayerNode[]): LayerNode[] => {
    const kept: LayerNode[] = []
    for (const node of nodes) {
      if (node.kind === 'object') {
        if (known.has(node.id)) kept.push(node)
        continue
      }
      const children = prune(node.children)
      if (children.length > 0) kept.push({ ...node, children })
    }
    return kept
  }
  const layers = prune(page.layers)
  return layers.length > 0 ? { ...page, layers } : { ...page, layers: undefined }
}

/** Réécrit les références après duplication d'une page (les objets reçoivent de nouveaux ids). */
export function remapLayerIds(layers: LayerNode[], mapping: ReadonlyMap<string, string>): LayerNode[] {
  return layers.map((node) => node.kind === 'object'
    ? { ...node, id: mapping.get(node.id) ?? node.id }
    : { ...node, children: remapLayerIds(node.children, mapping) })
}
