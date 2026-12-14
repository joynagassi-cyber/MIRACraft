/**
 * Règle d'identifiants écrite (RND-PROP-131) :
 * - un identifiant **racine** est lisible et préfixé par sa nature (`product-…`, `brand-…`,
 *   `page-…`, `val-${révision}`, `handoff-${révision}`), pour se lire dans un journal ;
 * - un identifiant **interne** est un UUID (`makeId(prefix)`), sans signification métier.
 * Aucun consommateur ne doit déduire quoi que ce soit du format d'un id : seul son caractère
 * non vide et unique dans son document compte. Les identifiants internes ne sont pas des UUIDv7.
 */
export const IDENTIFIER_RULE = Object.freeze({
  root: 'readable-prefixed',
  internal: 'opaque-uuid',
});

/**
 * Enveloppe d'identité minimale (RND-PROP-136) : contrat de stockage lisible par tous les
 * documents (`BrandSystemV1`, `GraphicDocumentV1`, `ProductProjectV1`), sans aucun champ métier.
 * Brand nomme son titre `name` ; l'enveloppe accepte `title` ou `name` à la lecture.
 */
export type DocumentHeader = {
  schema: string;
  id: string;
  title: string;
  revision: number;
  updatedAt: string;
};

export function readDocumentHeader(document: { schema?: unknown; id?: unknown; title?: unknown; name?: unknown; revision?: unknown; updatedAt?: unknown }): DocumentHeader | null {
  const schema = typeof document.schema === 'string' ? document.schema : null;
  const id = typeof document.id === 'string' ? document.id : null;
  const title = typeof document.title === 'string' ? document.title : typeof document.name === 'string' ? document.name : null;
  const revision = typeof document.revision === 'number' && Number.isInteger(document.revision) ? document.revision : null;
  const updatedAt = typeof document.updatedAt === 'string' ? document.updatedAt : null;
  if (!schema || !id || !title || revision === null || !updatedAt) return null;
  return { schema, id, title, revision, updatedAt };
}

/** Identifiant interne unique : préfixe lisible + UUID (ou repli horodaté hors navigateur). */
export function newId(prefix = 'id'): string {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`}`;
}
