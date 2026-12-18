import type { CanvasKit, Typeface } from 'canvaskit-wasm'

/**
 * Police du rendu navigateur — la pièce sans laquelle CanvasKit n'écrit **rien**.
 *
 * Mesuré : `new ck.Font(null, taille)` et un rendu sans `Typeface` ne produisent
 * aucune erreur et aucun pixel de texte. C'est le piège le plus coûteux du
 * moteur, parce qu'il est silencieux et que le ratio global de parité (0,2 % pour
 * un titre sur une affiche) ne le voit pas.
 *
 * La police livrée est `DejaVuSans-subset.ttf` (Bitstream Vera, redistribution
 * autorisée), déjà versionnée avec sa licence et son manifeste dans
 * `engines/mira-engine-figcraft-wasm/fonts/`. La servir depuis le dépôt évite la
 * résolution `sans-serif`, qui diffère d'une machine à l'autre.
 */

export class TypefaceError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'TypefaceError'
  }
}

export type TypefaceSource = ArrayBuffer | Uint8Array

/** Décode des octets de police. Échoue explicitement : un `null` silencieux coûte un rendu vide. */
export function typefaceFromBytes(ck: CanvasKit, bytes: TypefaceSource): Typeface {
  const buffer = bytes instanceof Uint8Array ? toArrayBuffer(bytes) : bytes
  const typeface = ck.Typeface.MakeFreeTypeFaceFromData(buffer)
  if (!typeface) throw new TypefaceError('Police illisible : CanvasKit n’a pas pu décoder les octets fournis.')
  return typeface
}

export type FetchLike = (url: string) => Promise<{ ok: boolean; status: number; arrayBuffer(): Promise<ArrayBuffer> }>

/** Charge la police depuis une URL (chemin Vite `?url`, fichier statique, blob). */
export async function loadTypefaceFromUrl(
  ck: CanvasKit,
  url: string,
  fetchImpl: FetchLike = fetch as unknown as FetchLike,
): Promise<Typeface> {
  const response = await fetchImpl(url)
  if (!response.ok) throw new TypefaceError(`Police introuvable à ${url} (HTTP ${response.status}).`)
  return typefaceFromBytes(ck, await response.arrayBuffer())
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  // Une vue sur un buffer partagé enverrait à Skia des octets hors de la police.
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  return copy.buffer
}
