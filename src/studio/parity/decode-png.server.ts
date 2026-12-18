import { Canvas, Image } from 'skia-canvas'
import type { RgbaImage } from './pixel-diff.ts'

/**
 * Décodage PNG → pixels RGBA, via le moteur déjà présent (skia-canvas).
 *
 * Volontairement isolé : `pixel-diff.ts` reste pur et sans dépendance, donc
 * utilisable dans le navigateur et testable sans binaire natif.
 */
export function decodePngToRgba(png: Uint8Array): RgbaImage {
  const image = new Image()
  image.src = png
  if (!image.complete || image.width === 0 || image.height === 0) {
    throw new Error('PNG illisible ou vide.')
  }
  const canvas = new Canvas(image.width, image.height)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0)
  const data = ctx.getImageData(0, 0, image.width, image.height).data
  return { width: image.width, height: image.height, data: Uint8ClampedArray.from(data) }
}
