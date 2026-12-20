/**
 * Déclarations minimales pour `skia-canvas` (MIT, amont vérifié — ADR-039).
 *
 * Le paquet publie `lib/index.d.ts` mais ne le déclare pas dans `package.json` :
 * TypeScript ne le voit pas. On déclare donc **le sous-ensemble réellement
 * utilisé** par le rendu serveur, pas l'API entière — une déclaration large
 * donnerait l'illusion de méthodes qui n'existent pas.
 */
declare module 'skia-canvas' {
  export interface SkiaGradient {
    addColorStop(offset: number, color: string): void
  }

  export type SkiaImageData = { data: Uint8ClampedArray; width: number; height: number }

  export interface SkiaContext {
    fillStyle: string | SkiaGradient
    strokeStyle: string | SkiaGradient
    lineWidth: number
    globalAlpha: number
    globalCompositeOperation: string
    font: string
    textAlign: 'left' | 'center' | 'right'
    textBaseline: 'top' | 'middle' | 'alphabetic' | 'bottom'
    save(): void
    restore(): void
    translate(x: number, y: number): void
    rotate(angle: number): void
    scale(x: number, y: number): void
    clearRect(x: number, y: number, width: number, height: number): void
    fillRect(x: number, y: number, width: number, height: number): void
    strokeRect(x: number, y: number, width: number, height: number): void
    beginPath(): void
    closePath(): void
    moveTo(x: number, y: number): void
    lineTo(x: number, y: number): void
    arc(x: number, y: number, radius: number, start: number, end: number): void
    ellipse(x: number, y: number, rx: number, ry: number, rotation: number, start: number, end: number): void
    fill(): void
    stroke(): void
    clip(): void
    fillText(text: string, x: number, y: number): void
    measureText(text: string): { width: number }
    createLinearGradient(x0: number, y0: number, x1: number, y1: number): SkiaGradient
    createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number): SkiaGradient
    drawImage(image: SkiaImage | Canvas, x: number, y: number, width?: number, height?: number): void
    getImageData(x: number, y: number, width: number, height: number): SkiaImageData
    /** Ignore la transformation courante : coordonnées en pixels du calque. */
    putImageData(data: SkiaImageData, x: number, y: number): void
  }

  export class SkiaImage {
    /** `Buffer` accepté en constructeur ; une `Uint8Array` nue serait convertie en chemin. */
    constructor(source?: Uint8Array | string)
    src: Uint8Array | string
    width: number
    height: number
    complete: boolean
    decode(): Promise<void>
  }

  export class Canvas {
    constructor(width: number, height: number)
    width: number
    height: number
    getContext(type: '2d'): SkiaContext
    toBuffer(format: 'png' | 'pdf' | 'svg' | 'jpg'): Promise<Buffer>
    readonly png: Promise<Buffer>
    readonly pdf: Promise<Buffer>
    readonly svg: Promise<Buffer>
  }

  export const FontLibrary: {
    /** Associe une famille à un fichier de police : indispensable pour comparer deux moteurs sur la même police. */
    use(family: string, path: string): void
  }

  export const Image: typeof SkiaImage
  export type Image = SkiaImage
}
