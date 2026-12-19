import { hashDocument } from '../socle/canonical.ts'
import { buildVerificationReport, type CheckStatus, type VerificationReport, type VerifiedWith } from '../socle/verification.ts'
import type { GraphicDocument } from '../workspace/model.ts'
import { effectiveDpi, MIN_PRINT_DPI, MIN_SCREEN_DPI, readImageInfo } from './image/ingest.ts'

export type GraphicExportTarget = 'json' | 'png' | 'pdf'

/**
 * Rapport d'export Graphic à trois états (RND-PL-06 §6.3, RND-GB-13) : chaque contrôle est
 * **conforme**, **non conforme** ou **non vérifié**. Aucun contrôle PDF/X n'est exécuté : il n'y a
 * pas de validateur libre (RND-PROP-154). Un export reste « non vérifié » jusqu'à ce qu'une
 * preuve tierce (`verifiedWith`, RND-PROP-155) l'atteste pour une empreinte donnée.
 */
export function graphicExportChecks(document: GraphicDocument, target: GraphicExportTarget): Array<{ ruleId: string; label: string; status: CheckStatus; message: string }> {
  const pages = document.pages.length
  const objects = document.pages.reduce((total, page) => total + page.objects.length, 0)
  const pagesWithinLimit = document.pages.every((page) => page.objects.length <= 2000)
  const hasVisibleContent = objects > 0
  return [
    resolutionCheck(document, target),
    {
      ruleId: 'EXP-STRUCT-001', label: 'Structure du document', status: hasVisibleContent && pages > 0 ? 'pass' : 'fail',
      message: pages > 0 && hasVisibleContent ? `${pages} page(s), ${objects} objet(s) exportables.` : 'Le document ne contient aucun objet exportable.',
    },
    {
      ruleId: 'EXP-LIMIT-001', label: 'Limite de 2 000 objets par page', status: pagesWithinLimit ? 'pass' : 'fail',
      message: pagesWithinLimit ? 'Chaque page reste sous la limite de 2 000 objets.' : 'Au moins une page dépasse 2 000 objets.',
    },
    {
      ruleId: 'EXP-FONT-001', label: 'Polices incorporées', status: 'skipped',
      message: 'Contrôle non exécuté : aucune lecture de polices incorporées dans ce build ; les polices restent non vérifiées.',
    },
    {
      ruleId: 'EXP-COLOR-001', label: 'Profil colorimétrique de sortie', status: 'skipped',
      message: 'Contrôle non exécuté : aucun profil ICC n’est appliqué ni vérifié à l’export.',
    },
    {
      ruleId: 'EXP-PDFX-001', label: 'Conformité PDF/X', status: 'not_applicable',
      message: target === 'pdf'
        ? 'Aucun validateur PDF/X libre n’est intégré ; la conformité PDF/X reste déclarée, jamais certifiée.'
        : 'Règle non applicable : l’export demandé n’est pas un PDF/X.',
    },
  ]
}

export function buildGraphicExportReport(document: GraphicDocument, target: GraphicExportTarget, now: string, verifiedWith?: VerifiedWith | null): VerificationReport {
  return buildVerificationReport({
    id: `export-${target}-r${document.revision}`,
    target: `${document.title || document.id} (${target})`,
    targetSha256: hashDocument(document),
    createdAt: now,
    checks: graphicExportChecks(document, target),
    verifiedWith: verifiedWith ?? null,
  })
}

/**
 * Résolution effective : pixels du fichier / taille placée. Un export d'impression sous 300 dpi est
 * refusé avec le chiffre ; un export sans image mesurable reste « non vérifié », jamais « conforme ».
 */
function resolutionCheck(document: GraphicDocument, target: GraphicExportTarget): { ruleId: string; label: string; status: CheckStatus; message: string } {
  const threshold = target === 'pdf' ? MIN_PRINT_DPI : MIN_SCREEN_DPI
  const measured: Array<{ id: string; dpi: number }> = []
  let unreadable = 0
  for (const page of document.pages) {
    for (const object of page.objects) {
      if (object.kind !== 'image' || !object.imageData) continue
      const info = readImageInfo(object.imageData)
      if (!info) {
        unreadable += 1
        continue
      }
      measured.push({ id: object.id, dpi: effectiveDpi(info.width, object.width, page.dpi) })
    }
  }
  if (measured.length === 0) {
    return {
      ruleId: 'EXP-RES-001', label: 'Résolution effective des images', status: 'skipped',
      message: unreadable > 0
        ? `Contrôle non exécuté : ${unreadable} image(s) sans en-tête lisible.`
        : 'Contrôle non exécuté : aucune image placée dans le document.',
    }
  }
  const worst = measured.reduce((min, item) => (item.dpi < min.dpi ? item : min), measured[0])
  const low = measured.filter((item) => item.dpi < threshold)
  const rounded = Math.round(worst.dpi)
  return {
    ruleId: 'EXP-RES-001', label: 'Résolution effective des images',
    status: low.length === 0 ? 'pass' : 'fail',
    message: low.length === 0
      ? `${measured.length} image(s) mesurée(s) à la taille placée ; la plus faible : ${worst.id} à ${rounded} dpi (seuil ${threshold}).`
      : `${low.length} image(s) sous ${threshold} dpi à la taille placée : ${low.map((item) => `${item.id} à ${Math.round(item.dpi)} dpi`).join(', ')}.`,
  }
}
