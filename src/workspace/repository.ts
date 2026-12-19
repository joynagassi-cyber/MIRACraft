import { clone, createDemoDocument, makeId, type GraphicDocument } from './model'
import { loadWorkspaceDocuments } from './workspace-storage.ts'
import { remapLayerIds } from '../studio/scene/layers.ts'

const STORAGE_KEY = 'miracraft.workspace.documents.v1'
let loadIssue: string | null = null
let storageWritable = true
let rawBackup: string | null = null
let documents = loadDocuments()
const pendingDocuments = new Map<string, GraphicDocument>()
const listeners = new Set<() => void>()

function loadDocuments(): GraphicDocument[] {
  if (typeof window === 'undefined') return [createDemoDocument()]
  let raw: string | null = null
  try {
    raw = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    loadIssue = 'Le stockage local est inaccessible ; les projets ne peuvent pas être relus.'
    return [createDemoDocument()]
  }
  const loaded = loadWorkspaceDocuments(raw)
  loadIssue = loaded.issue
  storageWritable = loaded.writable
  rawBackup = loaded.writable ? null : raw
  if (!raw) {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(loaded.documents)) } catch { /* in-memory fallback */ }
  }
  return loaded.documents
}

export function getWorkspaceLoadIssue(): string | null {
  return loadIssue
}

/** Octets d'origine, tel quel, quand ils n'ont pas pu être relus. `null` sinon. */
export function getWorkspaceRawBackup(): string | null {
  return rawBackup
}

/** Faux quand le stockage existant n'a pas pu être relu : écrire détruirait ces octets. */
export function isWorkspaceWritable(): boolean {
  return storageWritable
}

function publish(next: GraphicDocument[]) {
  documents = next
  for (const document of next) pendingDocuments.delete(document.id)
  // Contenu existant illisible : la session reste en mémoire, les octets d'origine restent en place.
  if (storageWritable) try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(documents)) } catch { /* caller exposes the real save status */ }
  listeners.forEach((listener) => listener())
}

export function getWorkspaceDocuments() {
  return documents
}

export function subscribeWorkspaceDocuments(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function findWorkspaceDocument(id?: string): GraphicDocument | undefined {
  return id ? documents.find((item) => item.id === id) : documents[0]
}

/** Compatibilité : les écrans historiques sans identifiant retombent sur le premier projet. */
export function getWorkspaceDocument(id?: string) {
  return findWorkspaceDocument(id) ?? documents[0] ?? createDemoDocument()
}

function buildWorkspaceDocument(projectId: string, title: string): GraphicDocument {
  const source = createDemoDocument()
  const releaseId = `brand-${projectId}-release-0`
  return {
    ...source,
    schema: source.schema ?? 'miracraft.graphic/1',
    id: projectId,
    title,
    revision: 1,
    updatedAt: new Date().toISOString(),
    brand: { ...source.brand, releaseId },
    pages: source.pages.map((page) => {
      const mapping = new Map(page.objects.map((object) => [object.id, makeId('object')]))
      return {
        ...page,
        id: makeId('page'),
        name: page.mode === 'brand' ? 'Identité' : 'Visuel',
        releaseId,
        brandRef: { brandSystemId: `brand-${projectId}`, brandReleaseId: releaseId, mode: 'pinned' },
        objects: page.objects.map((object) => ({ ...object, id: mapping.get(object.id) ?? object.id })),
        layers: page.layers ? remapLayerIds(page.layers, mapping) : undefined,
      }
    }),
  }
}

export function saveWorkspaceDocument(document: GraphicDocument) {
  publish(documents.some((item) => item.id === document.id)
    ? documents.map((item) => item.id === document.id ? clone(document) : item)
    : [clone(document), ...documents])
}

export function createWorkspaceDocument(title = 'Nouveau projet') {
  const document = buildWorkspaceDocument(makeId('project'), title)
  publish([document, ...documents])
  return document
}

/** Crée en mémoire le document d'un identifiant explicite sans notifier pendant le rendu. */
export function ensureWorkspaceDocument(projectId: string, title = 'Nouveau projet') {
  const existing = findWorkspaceDocument(projectId)
  if (existing) return existing
  const pending = pendingDocuments.get(projectId)
  if (pending) return pending
  const document = buildWorkspaceDocument(projectId, title)
  pendingDocuments.set(projectId, document)
  return document
}

export function duplicateWorkspaceDocument(document: GraphicDocument, title?: string) {
  const copy = clone(document)
  const projectId = makeId('project')
  copy.id = projectId
  copy.schema = document.schema ?? 'miracraft.graphic/1'
  copy.title = title ?? `${document.title} — branche`
  copy.revision = 1
  copy.updatedAt = new Date().toISOString()
  copy.pages = copy.pages.map((page) => {
    const mapping = new Map(page.objects.map((object) => [object.id, makeId('object')]))
    return {
      ...page,
      id: makeId('page'),
      brandRef: page.brandRef ? { ...page.brandRef, brandSystemId: `brand-${projectId}` } : undefined,
      objects: page.objects.map((object) => ({ ...object, id: mapping.get(object.id) ?? object.id })),
      layers: page.layers ? remapLayerIds(page.layers, mapping) : undefined,
    }
  })
  publish([copy, ...documents])
  return copy
}

export function removeWorkspaceDocument(id: string) {
  if (documents.length <= 1) return false
  publish(documents.filter((item) => item.id !== id))
  return true
}
