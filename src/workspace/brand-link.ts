import type { BrandRef, GraphicDocument } from './model.ts'

/**
 * RND-PROP-128 (C04) — le runtime déclare ce qu'il n'exécute pas.
 *
 * `BrandRef.mode` accepte trois valeurs (`pinned`, `follow-latest`, `selective`) depuis
 * ADR-038, mais la V1 ne sait résoudre qu'une release épinglée : la résolution d'une page
 * se fait par `brandReleaseId`, jamais par le mode. Un document déclarant un autre mode se
 * comporterait comme `pinned` en silence. À la lecture, cet écart est signalé explicitement.
 */
export type BrandLinkWarning = {
  code: 'BRAND_MODE_NOT_EXECUTED'
  fiche: string
  brandSystemId: string
  brandReleaseId: string
  mode: BrandRef['mode']
  message: string
}

export function brandLinkWarnings(refs: Array<BrandRef | undefined | null>): BrandLinkWarning[] {
  const warnings: BrandLinkWarning[] = []
  const seen = new Set<string>()
  for (const ref of refs) {
    if (!ref || ref.mode === 'pinned') continue
    const key = `${ref.brandSystemId}:${ref.brandReleaseId}:${ref.mode}`
    if (seen.has(key)) continue
    seen.add(key)
    warnings.push({
      code: 'BRAND_MODE_NOT_EXECUTED',
      fiche: ref.brandReleaseId,
      brandSystemId: ref.brandSystemId,
      brandReleaseId: ref.brandReleaseId,
      mode: ref.mode,
      message: `Mode de liaison « ${ref.mode} » non exécuté par ce runtime : la page reste résolue sur la release ${ref.brandReleaseId} (traitée comme « pinned »).`,
    })
  }
  return warnings
}

export function graphicDocumentBrandLinkWarnings(document: Pick<GraphicDocument, 'pages'>): BrandLinkWarning[] {
  return brandLinkWarnings(document.pages.map((page) => page.brandRef))
}
