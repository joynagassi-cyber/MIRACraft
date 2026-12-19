import { createDemoDocument, type GraphicDocument } from './model.ts'
import { parseGraphicDocument } from '../studio/graphic-document.ts'

export type WorkspaceLoad = {
  documents: GraphicDocument[]
  issue: string | null
  /** `false` dès qu'un contenu existant n'a pas pu être relu : l'écrire le détruirait. */
  writable: boolean
}

/**
 * Décide ce qu'on peut relire, et surtout ce qu'on a le droit de réécrire. Un document refusé par le
 * parseur (objet en trop, champ invalide) n'est pas une raison de le remplacer par la démonstration :
 * l'écrasement rendrait la perte définitive et silencieuse.
 */
export function loadWorkspaceDocuments(raw: string | null): WorkspaceLoad {
  if (!raw) return { documents: [createDemoDocument()], issue: null, writable: true }
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return {
      documents: [createDemoDocument()],
      issue: 'Le stockage local est illisible. Il est conservé intact ; aucun écrasement automatique n’a été effectué.',
      writable: false,
    }
  }
  if (!Array.isArray(parsed)) {
    return {
      documents: [createDemoDocument()],
      issue: 'Le stockage local ne contient aucun projet exploitable. Il est conservé intact.',
      writable: false,
    }
  }
  const documents: GraphicDocument[] = []
  for (const item of parsed) {
    const document = item && typeof item === 'object' && typeof (item as GraphicDocument).id === 'string'
      ? parseGraphicDocument(item, (item as GraphicDocument).id)
      : null
    if (!document) {
      return {
        documents: [createDemoDocument()],
        issue: 'Le stockage local contient un projet illisible. Il est conservé intact ; aucun écrasement automatique n’a été effectué.',
        writable: false,
      }
    }
    documents.push(document)
  }
  if (documents.length === 0) {
    return { documents: [createDemoDocument()], issue: 'Le stockage local ne contient aucun projet exploitable. Il est conservé intact.', writable: true }
  }
  return { documents, issue: null, writable: true }
}

/** Nom de fichier stable : un horodatage lisible, sans deux-points (interdits sous Windows). */
export function recoveryFileName(now: Date = new Date()): string {
  return `miracraft-stockage-illisible-${now.toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`
}
