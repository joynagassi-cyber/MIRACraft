/**
 * Vocabulaire partagé des codes d'erreur (RND-PROP-138). Les classes d'erreur de
 * chaque module restent distinctes (`BrandSystemError`, `ProductModelError`…) mais
 * leurs codes viennent de ce vocabulaire ou le prolongent explicitement.
 */
export const COMMON_ERROR_CODES = ['INVALID', 'CONFLICT', 'BROKEN_REFERENCE', 'PROVENANCE'] as const;
export type CommonErrorCode = (typeof COMMON_ERROR_CODES)[number];

/** Correspondance provisoire des codes historiques vers le vocabulaire commun (lecture seule). */
export const LEGACY_ERROR_CODE_MAP: Readonly<Record<string, CommonErrorCode>> = Object.freeze({
  REVISION_CONFLICT: 'CONFLICT',
  DUPLICATE_RELEASE: 'CONFLICT',
  IMMUTABLE_RELEASE: 'CONFLICT',
  CORRUPT_STORAGE: 'INVALID',
  CORRUPT_INDEX: 'INVALID',
  CORRUPT_SNAPSHOT: 'INVALID',
  UNKNOWN_RELEASE: 'BROKEN_REFERENCE',
  INTEGRITY: 'INVALID',
  IN_USE: 'CONFLICT',
  STALE: 'CONFLICT',
});

export function commonErrorCode(code: string): CommonErrorCode | undefined {
  if ((COMMON_ERROR_CODES as readonly string[]).includes(code)) return code as CommonErrorCode;
  return LEGACY_ERROR_CODE_MAP[code];
}
