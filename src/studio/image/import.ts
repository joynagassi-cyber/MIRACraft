import { effectiveDpi, readImageInfo } from './ingest.ts'

/**
 * Normalisation à l'entrée : une image qui entre dans le document est mesurée, orientée et placée à
 * sa taille naturelle. Ce qui ne peut pas être rendu fidèlement est refusé avec son motif — jamais
 * importé en silence pour produire un cadre vide.
 */
export type ImportRefusal = 'UNSUPPORTED_FORMAT' | 'MIRRORED_ORIENTATION' | 'TOO_LARGE'

export type ImportPlan =
  | {
      ok: true
      format: 'png' | 'jpeg'
      pixelWidth: number
      pixelHeight: number
      rotation: 0 | 90 | 180 | 270
      box: { x: number; y: number; width: number; height: number }
      effectiveDpi: number
    }
  | { ok: false; reason: ImportRefusal; message: string }

export type ImportOptions = {
  pageWidth: number
  pageHeight: number
  pageDpi: number
  /** Plafond de pixels décodés ; au-delà, le navigateur peut refuser de rendre. */
  maxPixels?: number
}

const ROTATION_BY_ORIENTATION: Record<number, 0 | 90 | 180 | 270> = { 1: 0, 3: 180, 6: 90, 8: 270 }
const MIRRORED = new Set([2, 4, 5, 7])

export function planImageImport(dataUrl: string, options: ImportOptions): ImportPlan {
  const info = readImageInfo(dataUrl)
  if (!info) {
    return { ok: false, reason: 'UNSUPPORTED_FORMAT', message: 'Format non reconnu : PNG ou JPEG attendus.' }
  }
  if (MIRRORED.has(info.orientation)) {
    return {
      ok: false, reason: 'MIRRORED_ORIENTATION',
      message: `Orientation EXIF ${info.orientation} (image en miroir) non prise en charge par le rendu.`,
    }
  }
  const maxPixels = options.maxPixels ?? 40_000_000
  const pixels = info.width * info.height
  if (pixels > maxPixels) {
    return {
      ok: false, reason: 'TOO_LARGE',
      message: `${info.width} × ${info.height} = ${pixels} pixels, au-delà du plafond de ${maxPixels}.`,
    }
  }
  // Taille naturelle : les pixels du fichier à la résolution de la page, réduits pour tenir dans 80 %.
  const fit = Math.min(1, (options.pageWidth * 0.8) / info.width, (options.pageHeight * 0.8) / info.height)
  const width = info.width * fit
  const height = info.height * fit
  return {
    ok: true,
    format: info.format,
    pixelWidth: info.width,
    pixelHeight: info.height,
    rotation: ROTATION_BY_ORIENTATION[info.orientation] ?? 0,
    box: {
      x: Math.round((options.pageWidth - width) / 2),
      y: Math.round((options.pageHeight - height) / 2),
      width: Math.round(width),
      height: Math.round(height),
    },
    effectiveDpi: effectiveDpi(info.width, width, options.pageDpi),
  }
}
