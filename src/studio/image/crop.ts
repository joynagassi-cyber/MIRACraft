/**
 * Recadrage : la région gardée est exprimée **dans l'image source**, normalisée 0–1. Le cadre, lui,
 * change de proportions ; il ne doit jamais changer ce qu'on garde de la photo.
 */
export type Rect = { x: number; y: number; width: number; height: number }
export type FitMode = 'cover' | 'contain' | 'fill'

export type CropInput = {
  image: { width: number; height: number }
  /** Région gardée, normalisée dans l'image. Absent = image entière. */
  crop?: Rect
  fit?: FitMode
  box: Rect
}

export type CropGeometry =
  | { ok: true; source: Rect; destination: Rect; clip: Rect }
  | { ok: false; reason: 'OUT_OF_BOUNDS' | 'EMPTY_REGION'; message: string }

function withinUnit(value: number): boolean {
  return Number.isFinite(value) && value >= 0 && value <= 1
}

export function cropGeometry(input: CropInput): CropGeometry {
  const region = input.crop ?? { x: 0, y: 0, width: 1, height: 1 }
  if (!withinUnit(region.x) || !withinUnit(region.y) || !withinUnit(region.width) || !withinUnit(region.height)) {
    return { ok: false, reason: 'OUT_OF_BOUNDS', message: `Recadrage hors bornes 0–1 : ${JSON.stringify(region)}` }
  }
  if (region.width <= 0 || region.height <= 0 || region.x + region.width > 1 + 1e-9 || region.y + region.height > 1 + 1e-9) {
    return { ok: false, reason: 'EMPTY_REGION', message: `Recadrage vide ou débordant : ${JSON.stringify(region)}` }
  }
  const source = {
    x: region.x * input.image.width,
    y: region.y * input.image.height,
    width: region.width * input.image.width,
    height: region.height * input.image.height,
  }
  const { box } = input
  const fit = input.fit ?? 'cover'
  if (fit === 'fill') {
    return { ok: true, source, destination: { ...box }, clip: { ...box } }
  }
  const scale = fit === 'cover'
    ? Math.max(box.width / source.width, box.height / source.height)
    : Math.min(box.width / source.width, box.height / source.height)
  const width = source.width * scale
  const height = source.height * scale
  return {
    ok: true,
    source,
    destination: {
      x: box.x + (box.width - width) / 2,
      y: box.y + (box.height - height) / 2,
      width,
      height,
    },
    clip: { ...box },
  }
}
