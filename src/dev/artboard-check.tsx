import { createRoot } from 'react-dom/client'
import { SceneArtboard } from '../workspace/SceneArtboard'
import { createDemoDocument } from '../workspace/model'
import type { GraphicDocument } from '../workspace/model'

/**
 * Page de vérification, pas de production : monte **uniquement** `SceneArtboard`
 * avec le document de démonstration, pour qu'un navigateur réel puisse prouver
 * que le moteur charge et rend des pixels (voir `scripts/smoke/artboard-browser-smoke.mjs`).
 *
 * Deux écarts assumés par rapport à la démo produit, tous deux pour que la preuve
 * couvre ce qu'elle prétend couvrir :
 *   - l'ellipse reçoit un dégradé linéaire réel (la démo produit est en aplat) ;
 *   - les zones à contrôler sont publiées sur `window.__artboardCheck`, pour que le
 *     smoke vérifie **chaque** élément au lieu d'un ratio global (un titre absent
 *     pèse 0,2 % d'une affiche).
 */
const checkDocument: GraphicDocument = createDemoDocument()
const page = checkDocument.pages.find((candidate) => candidate.id === 'page-graphic')
const shape = page?.objects.find((object) => object.id === 'graphic-shape')
if (shape) shape.gradient = { type: 'linear', angle: 90, stops: [{ offset: 0, color: '#46CEFA' }, { offset: 1, color: '#2D85F9' }] }

export type ArtboardProbe = {
  background: string
  textZones: Array<{ id: string; x: number; y: number; width: number; height: number }>
  gradientZone: { id: string; x: number; y: number; width: number; height: number } | null
}

declare global {
  interface Window {
    __artboardCheck?: ArtboardProbe
  }
}

if (page) {
  window.__artboardCheck = {
    background: page.background,
    textZones: page.objects
      .filter((object) => object.kind === 'text')
      .map((object) => ({ id: object.id, x: object.x, y: object.y, width: object.width, height: object.height })),
    gradientZone: shape ? { id: shape.id, x: shape.x, y: shape.y, width: shape.width, height: shape.height } : null,
  }
}

const container = document.getElementById('root')
if (!container) throw new Error('Conteneur #root absent.')
createRoot(container).render(<SceneArtboard document={checkDocument} pageId="page-graphic" />)

