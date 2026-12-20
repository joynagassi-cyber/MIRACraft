import { zlibSync } from 'fflate'
import type { ArtboardPage } from '../../workspace/model.ts'
import { cropMarkSegments, printBoxes } from './print-spec.ts'

/**
 * Écrivain PDF d'impression : une page, un flux d'image, des repères de coupe **vectoriels** et les
 * trois boîtes (MediaBox, BleedBox, TrimBox). Les octets sont déterministes — aucune date, aucun
 * identifiant aléatoire — pour que deux exports de la même page soient comparables.
 *
 * Ce que ce writer ne fait pas : le texte reste une image. Le rendre extractible demande un
 * sous-ensemble de police ou une conversion en tracés — c'est la capacité `type.embed`, pas celle-ci.
 */

export type PdfRaster = { width: number; height: number; rgba: Uint8Array | Uint8ClampedArray }
export type PageToPdfOptions = { raster: PdfRaster; title?: string }

const POINTS_PER_UNIT: Record<string, number> = { mm: 72 / 25.4, cm: 72 / 2.54, in: 72, pt: 1 }

/** Points PostScript par unité de page. Les pixels dépendent du DPI, les unités physiques non. */
export function pointsPerUnit(page: Pick<ArtboardPage, 'unit' | 'dpi'>): number {
  if (page.unit === 'px') return 72 / Math.max(1, page.dpi)
  return POINTS_PER_UNIT[page.unit] ?? 1
}

const latin1 = (text: string): Uint8Array => {
  const bytes = new Uint8Array(text.length)
  for (let index = 0; index < text.length; index += 1) bytes[index] = text.charCodeAt(index) & 0xff
  return bytes
}

function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, part) => sum + part.length, 0)
  const out = new Uint8Array(total)
  let offset = 0
  for (const part of parts) {
    out.set(part, offset)
    offset += part.length
  }
  return out
}

function pdfNumber(value: number): string {
  const rounded = Math.round(value * 1000) / 1000
  return `${Object.is(rounded, -0) ? 0 : rounded}`
}

function pdfString(value: string): string {
  return `(${value.replace(/[\\()]/g, (character) => `\\${character}`)})`
}

export function pageToPdf(page: ArtboardPage, options: PageToPdfOptions): Uint8Array {
  const boxes = printBoxes(page)
  const k = pointsPerUnit(page)
  const bleed = -boxes.bleed.x
  const mediaWidth = boxes.bleed.width * k
  const mediaHeight = boxes.bleed.height * k
  const trim = [bleed * k, bleed * k, (bleed + page.width) * k, (bleed + page.height) * k].map(pdfNumber).join(' ')

  const { width, height, rgba } = options.raster
  if (width < 1 || height < 1) throw new Error('Raster vide : aucune image à placer dans le PDF.')
  if (rgba.length < width * height * 4) throw new Error(`Raster incohérent : ${rgba.length} octets pour ${width}×${height}.`)

  const rgb = new Uint8Array(width * height * 3)
  const alpha = new Uint8Array(width * height)
  for (let index = 0; index < width * height; index += 1) {
    rgb[index * 3] = rgba[index * 4]
    rgb[index * 3 + 1] = rgba[index * 4 + 1]
    rgb[index * 3 + 2] = rgba[index * 4 + 2]
    alpha[index] = rgba[index * 4 + 3]
  }

  const rgbBytes = zlibSync(rgb)
  const alphaBytes = zlibSync(alpha)

  // Repères en coordonnées PDF : origine en bas à gauche de la boîte de fond perdu, y vers le haut.
  const marks = cropMarkSegments(page)
    .map((segment) => {
      const x1 = (segment.x1 + bleed) * k
      const y1 = (page.height + bleed - segment.y1) * k
      const x2 = (segment.x2 + bleed) * k
      const y2 = (page.height + bleed - segment.y2) * k
      return `${pdfNumber(x1)} ${pdfNumber(y1)} m ${pdfNumber(x2)} ${pdfNumber(y2)} l S`
    })
    .join('\n')

  const content = [
    'q',
    `${pdfNumber(mediaWidth)} 0 0 ${pdfNumber(mediaHeight)} 0 0 cm`,
    '/Im0 Do',
    'Q',
    ...(marks ? ['0 0 0 RG', '0.25 w', marks] : []),
    '',
  ].join('\n')

  const objects: Uint8Array[] = [
    latin1('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n'),
    latin1('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n'),
    latin1(
      `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pdfNumber(mediaWidth)} ${pdfNumber(mediaHeight)}]` +
        ` /BleedBox [0 0 ${pdfNumber(mediaWidth)} ${pdfNumber(mediaHeight)}]` +
        ` /TrimBox [${trim}]` +
        ` /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>\nendobj\n`,
    ),
    concat([
      latin1(`4 0 obj\n<< /Length ${content.length} >>\nstream\n`),
      latin1(content),
      latin1('endstream\nendobj\n'),
    ]),
    concat([
      latin1(
        `5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height}` +
          ` /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /SMask 6 0 R /Length ${rgbBytes.length} >>\nstream\n`,
      ),
      rgbBytes,
      latin1('\nendstream\nendobj\n'),
    ]),
    concat([
      latin1(
        `6 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height}` +
          ` /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode /Length ${alphaBytes.length} >>\nstream\n`,
      ),
      alphaBytes,
      latin1('\nendstream\nendobj\n'),
    ]),
    latin1(`7 0 obj\n<< /Producer (MIRACraft)${options.title ? ` /Title ${pdfString(options.title)}` : ''} >>\nendobj\n`),
  ]

  const header = concat([latin1('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')])
  const offsets: number[] = []
  let cursor = header.length
  for (const object of objects) {
    offsets.push(cursor)
    cursor += object.length
  }
  const xref = [
    'xref',
    `0 ${objects.length + 1}`,
    '0000000000 65535 f ',
    ...offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n `),
    'trailer',
    `<< /Size ${objects.length + 1} /Root 1 0 R /Info 7 0 R >>`,
    'startxref',
    String(cursor),
    '%%EOF',
    '',
  ].join('\n')

  return concat([header, ...objects, latin1(xref)])
}
