/**
 * Lecture d'image à l'entrée : dimensions réelles, orientation EXIF, et résolution effective.
 * Aucune décodage complet, aucune dépendance : les octets d'en-tête suffisent, et c'est vérifiable.
 */

export type ImageFormat = 'png' | 'jpeg'

export type ImageInfo = {
  format: ImageFormat
  /** Largeur telle qu'elle sera affichée, orientation EXIF appliquée. */
  width: number
  height: number
  /** Orientation EXIF brute (1–8). 1 = normale. */
  orientation: number
}

function dataUrlBytes(dataUrl: string): Buffer | null {
  const match = /^data:image\/(png|jpeg|jpg);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl)
  if (!match) return null
  return Buffer.from(match[2], 'base64')
}

function pngSize(bytes: Buffer): { width: number; height: number } | null {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
  if (bytes.length < 24 || !signature.every((byte, index) => bytes[index] === byte)) return null
  if (bytes.toString('ascii', 12, 16) !== 'IHDR') return null
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }
}

function exifOrientation(bytes: Buffer, start: number, end: number): number {
  // APP1 : « Exif\0\0 » puis un TIFF dont l'IFD0 porte le tag 0x0112.
  if (end - start < 14 || bytes.toString('latin1', start, start + 6) !== 'Exif\0\0') return 1
  const tiff = start + 6
  const order = bytes.toString('latin1', tiff, tiff + 2)
  if (order !== 'II' && order !== 'MM') return 1
  const little = order === 'II'
  const read16 = (offset: number) => (little ? bytes.readUInt16LE(offset) : bytes.readUInt16BE(offset))
  const read32 = (offset: number) => (little ? bytes.readUInt32LE(offset) : bytes.readUInt32BE(offset))
  const ifd = tiff + read32(tiff + 4)
  if (ifd + 2 > end) return 1
  const entries = read16(ifd)
  for (let index = 0; index < entries; index += 1) {
    const entry = ifd + 2 + index * 12
    if (entry + 12 > end) break
    if (read16(entry) === 0x0112) {
      const value = read16(entry + 8)
      return value >= 1 && value <= 8 ? value : 1
    }
  }
  return 1
}

function jpegInfo(bytes: Buffer): { width: number; height: number; orientation: number } | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null
  let offset = 2
  let orientation = 1
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) return null
    const marker = bytes[offset + 1]
    const length = bytes.readUInt16BE(offset + 2)
    if (length < 2) return null
    const payload = offset + 4
    const end = offset + 2 + length
    if (marker === 0xe1) orientation = exifOrientation(bytes, payload, end)
    const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc
    if (isSof) {
      if (end > bytes.length) return null
      return { height: bytes.readUInt16BE(payload + 1), width: bytes.readUInt16BE(payload + 3), orientation }
    }
    offset = end
  }
  return null
}

/** Dimensions et orientation, lues dans l'en-tête. `null` si le format n'est pas reconnu. */
export function readImageInfo(dataUrl: string): ImageInfo | null {
  const bytes = dataUrlBytes(dataUrl)
  if (!bytes) return null
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    const info = jpegInfo(bytes)
    if (!info) return null
    const swap = info.orientation >= 5 && info.orientation <= 8
    return {
      format: 'jpeg',
      width: swap ? info.height : info.width,
      height: swap ? info.width : info.height,
      orientation: info.orientation,
    }
  }
  const png = pngSize(bytes)
  return png ? { format: 'png', ...png, orientation: 1 } : null
}

/**
 * Résolution effective : les pixels du fichier divisés par la taille **placée**, exprimée en pouces
 * à la résolution de la page. Une image 4 000 px posée sur 20 cm à 300 dpi ne vaut pas 300 dpi.
 */
export function effectiveDpi(pixelWidth: number, placedWidthPx: number, pageDpi: number): number {
  if (pixelWidth <= 0 || placedWidthPx <= 0 || pageDpi <= 0) return 0
  const placedInches = placedWidthPx / pageDpi
  return pixelWidth / placedInches
}

/** Seuil de sortie : 300 dpi pour l'impression, 150 dpi pour l'écran. */
export const MIN_PRINT_DPI = 300
export const MIN_SCREEN_DPI = 150
