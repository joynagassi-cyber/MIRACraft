import { sha256Hex } from './hash.ts';

/**
 * JSON canonique (socle commun, RND-PROP-135 / RND-PROP-138) : clés triées,
 * `undefined` omis des objets, `undefined` → `null` dans les tableaux.
 * Le même code sert au conteneur, aux releases Brand et aux sauvegardes Product.
 */
export function canonicalJson(value: unknown): string {
  if (value === null) return 'null';
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'undefined') return 'null';
  if (Array.isArray(value)) return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).filter((key) => record[key] !== undefined).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`).join(',')}}`;
}

/** Empreinte SHA-256 d'un document : canonicalJson puis sha256Hex. */
export function hashDocument(value: unknown): string {
  return sha256Hex(new TextEncoder().encode(canonicalJson(value)));
}
