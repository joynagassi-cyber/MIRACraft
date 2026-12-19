import type { ArtboardPage, CanvasObject } from '../../workspace/model.ts'
import { missingGlyphs, splitLines, tableMeasure, type TextMeasure } from './measure.ts'
import { contrastRatio } from './color.ts'

export type PosterAuditCode =
  | 'OUT_OF_MARGIN'
  | 'OVERLAP'
  | 'TEXT_OVERFLOW'
  | 'LOW_CONTRAST'
  | 'TITLE_NOT_LARGEST'
  | 'MISSING_GLYPH'
  | 'PLACEHOLDER_TEXT'

export type PosterAuditIssue = { code: PosterAuditCode; objectId?: string; detail: string }

export type PosterAuditOptions = {
  measure?: TextMeasure
  /** Rapport de contraste minimal texte/fond (WCAG AA pour du texte courant). */
  minContrast?: number
  /** Marge exigée, en fraction du plus petit côté. */
  marginRatio?: number
}

const PLACEHOLDER = /à préciser|à compléter|lorem ipsum|xxxx|tbd/iu

function textObjects(page: ArtboardPage): CanvasObject[] {
  return page.objects.filter((object) => object.kind === 'text' && object.visible !== false)
}

function overlaps(left: CanvasObject, right: CanvasObject): boolean {
  const horizontal = Math.min(left.x + left.width, right.x + right.width) - Math.max(left.x, right.x)
  const vertical = Math.min(left.y + left.height, right.y + right.height) - Math.max(left.y, right.y)
  return horizontal > 1 && vertical > 1
}

/**
 * Contrôle de composition : ce qu'un rendu ne dit pas. Un titre hors marge, deux blocs superposés
 * ou un gris illisible passent tous les seuils de pixels d'une affiche — ils se voient seulement
 * quand on les cherche. `measure` permet de confronter la boîte déclarée à la largeur réelle.
 */
export function auditPoster(page: ArtboardPage, options: PosterAuditOptions = {}): PosterAuditIssue[] {
  const measure = options.measure ?? tableMeasure
  const minContrast = options.minContrast ?? 4.5
  const margin = Math.round(Math.min(page.width, page.height) * (options.marginRatio ?? 0.05))
  const issues: PosterAuditIssue[] = []
  const texts = textObjects(page)

  for (const object of texts) {
    const label = object.name || object.id
    const fontSize = object.fontSize ?? 16
    if (object.x < margin - 1 || object.y < -1 || object.x + object.width > page.width - margin + 1 || object.y + object.height > page.height + 1) {
      issues.push({ code: 'OUT_OF_MARGIN', objectId: object.id, detail: `${label} sort de la marge (${Math.round(object.x)},${Math.round(object.y)} → ${Math.round(object.x + object.width)},${Math.round(object.y + object.height)})` })
    }
    const lines = splitLines(object.text ?? '')
    const widest = lines.reduce((widestLine, line) => Math.max(widestLine, measure(line, fontSize)), 0)
    if (widest > object.width + 1) {
      issues.push({ code: 'TEXT_OVERFLOW', objectId: object.id, detail: `${label} déborde en largeur : ${Math.round(widest)} px mesurés pour ${Math.round(object.width)} px déclarés` })
    }
    const needed = lines.length * fontSize * 1.15
    if (needed > object.height + 1) {
      issues.push({ code: 'TEXT_OVERFLOW', objectId: object.id, detail: `${label} déborde en hauteur : ${Math.round(needed)} px nécessaires pour ${Math.round(object.height)} px` })
    }
    const ratio = contrastRatio(object.fill, page.background)
    if (ratio !== null && ratio < minContrast) {
      issues.push({ code: 'LOW_CONTRAST', objectId: object.id, detail: `${label} : contraste ${ratio.toFixed(2)}:1 pour ${object.fill} sur ${page.background}` })
    }
    const missing = missingGlyphs(object.text ?? '')
    if (missing.length > 0) {
      issues.push({ code: 'MISSING_GLYPH', objectId: object.id, detail: `${label} : ${missing.join('')} absent(s) de la police livrée` })
    }
    if (PLACEHOLDER.test(object.text ?? '')) {
      issues.push({ code: 'PLACEHOLDER_TEXT', objectId: object.id, detail: `${label} contient un texte de remplissage` })
    }
  }

  for (let left = 0; left < texts.length; left += 1) {
    for (let right = left + 1; right < texts.length; right += 1) {
      if (overlaps(texts[left], texts[right])) {
        issues.push({ code: 'OVERLAP', objectId: texts[right].id, detail: `${texts[left].name || texts[left].id} recouvre ${texts[right].name || texts[right].id}` })
      }
    }
  }

  const largest = texts.reduce((max, object) => Math.max(max, object.fontSize ?? 16), 0)
  const title = texts.find((object) => object.name === 'Titre') ?? texts[0]
  if (title && (title.fontSize ?? 16) < largest) {
    issues.push({ code: 'TITLE_NOT_LARGEST', objectId: title.id, detail: `le titre fait ${title.fontSize ?? 16} px alors qu'un autre texte fait ${largest} px` })
  }

  return issues
}

/**
 * Centre de gravité vertical du texte, en fraction de la hauteur. **Mesure, pas verdict** : un titre
 * court en haut et un pied de page léger donnent 34 %, ce qui est un choix de composition, pas un
 * défaut. L'audit ne le juge pas ; le rapport l'affiche pour qu'un humain le voie.
 */
export function textCentroid(page: ArtboardPage): number {
  const texts = textObjects(page)
  const totalArea = texts.reduce((total, object) => total + object.width * object.height, 0)
  if (totalArea === 0) return 0
  return texts.reduce((total, object) => total + (object.y + object.height / 2) * object.width * object.height, 0) / totalArea / page.height
}
