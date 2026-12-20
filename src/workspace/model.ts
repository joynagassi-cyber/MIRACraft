import type { BrandSystemV1 } from '../studio/brand-system.ts'
import type { PixelAdjustment } from '../studio/image/adjustments.ts'
import { newId } from '../socle/identity.ts'

export type Unit = 'px' | 'mm' | 'cm' | 'in' | 'pt'
export type StudioMode = 'brand' | 'graphic'
export type ToolId = 'select' | 'text' | 'shape' | 'image' | 'path'
export type ObjectKind = 'rect' | 'ellipse' | 'text' | 'path' | 'image'

export type AssetRef = {
  sha256: string
  mimeType: string
  bytes: number
}

export type PathPoint = { x: number; y: number }

/**
 * Commandes d'un chemin vectoriel, en coordonnées **unitaires** de la boîte de
 * l'objet (0–1) : la géométrie reste portée par `x/y/width/height`, donc un
 * déplacement ou un redimensionnement n'a aucune commande à réécrire.
 */
export type PathCommand =
  | { kind: 'move'; to: PathPoint }
  | { kind: 'line'; to: PathPoint }
  | { kind: 'curve'; c1: PathPoint; c2: PathPoint; to: PathPoint }
  | { kind: 'quad'; c: PathPoint; to: PathPoint }
  | { kind: 'close' }

export type CanvasObject = {
  id: string
  name: string
  kind: ObjectKind
  x: number
  y: number
  width: number
  height: number
  fill: string
  stroke: string
  strokeWidth: number
  text?: string
  fontSize?: number
  visible: boolean
  locked: boolean
  imageData?: string
  asset?: AssetRef
  /** Token Brand résolu à la release de la page, jamais copié dans le document. */
  fillToken?: string
  strokeToken?: string
  /** Token Brand typographique résolu à la release de la page. */
  fontToken?: string
  fontFamily?: string
  /** Rotation autour du centre de l'objet, en degrés. Absent = 0. */
  rotation?: number
  /** Opacité 0–1. Absent = 1. */
  opacity?: number
  /** Chemin vectoriel (kind « path ») : commandes réelles, pas un triangle implicite. */
  path?: PathCommand[]
  /** Écrêtage par un autre objet de la page : référence, jamais un bitmap. */
  mask?: { objectId: string }
  /** Remplissage dégradé (vecteur). Absent = `fill` uni. */
  gradient?: {
    type: 'linear' | 'radial'
    /** Degrés : 0 = gauche → droite, 90 = haut → bas. */
    angle: number
    stops: Array<{ offset: number; color: string }>
  }
  /** Interlignage, multiple de la taille. Absent = 1,15 (valeur historique, inchangée). */
  lineHeight?: number
  /** Approche en pixels, négative pour serrer. Absent = 0. */
  letterSpacing?: number
  /** Alignement des lignes dans la largeur de l'objet. Absent = gauche. */
  align?: 'left' | 'center' | 'right'
  /** Césure aux points de césure douce (`U+00AD`) quand un mot dépasse la boîte. */
  hyphens?: boolean
  /** Région gardée de l'image, normalisée 0–1 dans la source. Absent = image entière. */
  crop?: { x: number; y: number; width: number; height: number }
  /** Comment la région gardée remplit la boîte. Absent = cover (sans déformation). */
  fit?: 'cover' | 'contain' | 'fill'
  /** Masque alpha (data URL PNG/JPEG), étiré dans la boîte de l'objet. */
  alphaMask?: { imageData: string }
  /**
   * Pile de réglages appliquée au rendu, dans l'ordre déclaré. Les octets de
   * `imageData` ne sont jamais réécrits : la pile est la seule source de vérité.
   */
  adjust?: PixelAdjustment[]
  /**
   * Ancrage de la mise en page : la position (et, si `scale: 'page'`, la taille) se recalcule
   * pour chaque format au lieu d'être recopiée en coordonnées absolues. Absent = géométrie fixe.
   */
  anchor?: ObjectAnchor
}

/** Bord de page auquel un objet s'accroche sur un axe. */
export type AnchorEdge = 'start' | 'center' | 'end' | 'stretch'

export type ObjectAnchor = {
  horizontal?: AnchorEdge
  vertical?: AnchorEdge
  /** Marges en fraction de la page cible (0–1), pour les bords accrochés. */
  left?: number
  right?: number
  top?: number
  bottom?: number
  /** `page` (défaut) : taille, typographie et approche suivent le plus petit ratio des côtés. */
  scale?: 'none' | 'page'
}

/**
 * Impression : fond perdu, marge de sécurité et repères de coupe. Absent = export au format exact.
 * Les distances sont en unités de page (px) ; la conversion en points se fait à l'export PDF.
 */
export type PrintSpec = {
  bleed: number
  margin: number
  marks: boolean
}

export type BrandRef = {
  brandSystemId: string
  brandReleaseId: string
  mode: 'pinned' | 'follow-latest' | 'selective'
}

/**
 * Nœud de l'arbre de calques. Les feuilles ne portent qu'un identifiant : la géométrie
 * reste dans `page.objects`, un seul endroit où l'écrire.
 */
export type LayerNode =
  | { kind: 'group'; id: string; name: string; visible: boolean; locked: boolean; children: LayerNode[] }
  | { kind: 'object'; id: string }

export type ArtboardPage = {
  id: string
  name: string
  mode: StudioMode
  width: number
  height: number
  unit: Unit
  dpi: number
  /** Réglages d'impression de la page. Absent = aucune marge, aucun repère. */
  print?: PrintSpec
  background: string
  releaseId?: string
  brandRef?: BrandRef
  objects: CanvasObject[]
  /** Arbre de calques (document v2). Absent = un seul calque dans l'ordre de `objects`. */
  layers?: LayerNode[]
}

export type BrandDocument = {
  brief: string
  directions: string[]
  palette: Array<{ name: string; value: string; role: string }>
  typography: Array<{ name: string; role: string }>
  releaseId: string
  releaseLabel: string
}

export type GraphicDocument = {
  schema?: 'miracraft.graphic/1' | 'miracraft.graphic/2'
  id: string
  title: string
  revision: number
  updatedAt: string
  pages: ArtboardPage[]
  brand: BrandDocument
}

export type ProposalPatch =
  | { kind: 'add'; object: CanvasObject }
  | { kind: 'update'; objectId: string; changes: Partial<Pick<CanvasObject, 'name' | 'x' | 'y' | 'width' | 'height' | 'fill' | 'stroke' | 'strokeWidth' | 'text' | 'fontSize' | 'fillToken' | 'fontToken' | 'fontFamily'>> }
  | { kind: 'variant'; page: ArtboardPage }
  | { kind: 'pages'; pages: ArtboardPage[] }
  | { kind: 'brand'; system: BrandSystemV1 }

export type AgentProposal = {
  id: string
  request: string
  summary: string
  baseRevision: number
  pageId: string
  patch: ProposalPatch
  state: 'awaiting_approval' | 'stale' | 'accepted' | 'rejected'
}

export type AgentEvent =
  | { type: 'thinking'; text: string }
  | { type: 'plan'; steps: string[] }
  | { type: 'executing'; step: string }
  | { type: 'proposal'; proposal: AgentProposal }
  | { type: 'failed'; reason: string }

export type HistoryEntry = {
  label: string
  before: GraphicDocument
  after: GraphicDocument
}

const butterflyStops = ['#46CEFA', '#2D86F9', '#415AF8', '#8445FA', '#E061FA', '#FE78C7', '#FE8280', '#FEB055', '#FED268']

export function makeId(prefix = 'id') {
  return newId(prefix)
}

export function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export function createDemoDocument(): GraphicDocument {
  const brandRef = { brandSystemId: 'brand-miracraft-demo-project', brandReleaseId: 'brand-release-draft', mode: 'pinned' as const }
  const brandPage: ArtboardPage = {
    id: 'page-brand', name: 'Identité · brouillon', mode: 'brand', width: 1080, height: 1080, unit: 'px', dpi: 300,
    background: '#FBFCFF', releaseId: 'brand-release-draft', brandRef,
    objects: [
      { id: 'brand-mark', name: 'Marque temporaire', kind: 'ellipse', x: 150, y: 150, width: 180, height: 180, fill: '#000000', stroke: '#000000', strokeWidth: 0, visible: true, locked: false, fillToken: 'color.primary' },
      { id: 'brand-name', name: 'Nom provisoire', kind: 'text', x: 150, y: 390, width: 760, height: 132, fill: '#000000', stroke: 'none', strokeWidth: 0, text: 'Votre marque', fontSize: 92, visible: true, locked: false },
      { id: 'brand-caption', name: 'Mention de démonstration', kind: 'text', x: 154, y: 560, width: 700, height: 60, fill: '#66666B', stroke: 'none', strokeWidth: 0, text: 'Brouillon de démonstration · à personnaliser', fontSize: 28, visible: true, locked: false },
    ],
  }
  const graphicPage: ArtboardPage = {
    id: 'page-graphic', name: 'Visuel · brouillon', mode: 'graphic', width: 1080, height: 1350, unit: 'px', dpi: 300,
    background: '#FBFCFF', releaseId: 'brand-release-draft', brandRef,
    objects: [
      { id: 'graphic-title', name: 'Titre', kind: 'text', x: 96, y: 165, width: 820, height: 190, fill: '#000000', stroke: 'none', strokeWidth: 0, text: 'Une idée,\nplusieurs formats', fontSize: 76, visible: true, locked: false, anchor: { horizontal: 'start', vertical: 'start', left: 0.0889, top: 0.1222, scale: 'page' } },
      { id: 'graphic-shape', name: 'Forme de démonstration', kind: 'ellipse', x: 630, y: 500, width: 280, height: 280, fill: butterflyStops[0], stroke: 'none', strokeWidth: 0, visible: true, locked: false, fillToken: 'color.primary', anchor: { horizontal: 'end', vertical: 'start', right: 0.1574, top: 0.3704, scale: 'page' } },
      { id: 'graphic-caption', name: 'Légende', kind: 'text', x: 96, y: 1120, width: 880, height: 60, fill: '#55555A', stroke: 'none', strokeWidth: 0, text: 'Composition de démonstration · contenu modifiable', fontSize: 28, visible: true, locked: false, anchor: { horizontal: 'stretch', vertical: 'end', left: 0.0889, right: 0.0963, bottom: 0.1259, scale: 'page' } },
    ],
  }
  return {
    schema: 'miracraft.graphic/1',
    id: 'miracraft-demo-project', title: 'Projet de démonstration', revision: 1, updatedAt: new Date().toISOString(), pages: [brandPage, graphicPage],
    brand: {
      brief: 'Exemple local uniquement. Aucun brief réel ni contenu personnel n’est transmis.',
      directions: ['À définir avec la personne'],
      palette: butterflyStops.map((value, index) => ({ name: `Teinte ${index + 1}`, value, role: index === 0 ? 'Accent de démonstration' : 'Échantillon de référence' })),
      typography: [{ name: 'Geist / système', role: 'Proposition typographique de démonstration' }],
      releaseId: 'brand-release-draft', releaseLabel: 'Brouillon non publié',
    },
  }
}

export const formatPresets = [
  { id: 'square', label: 'Carré', width: 1080, height: 1080 },
  { id: 'post', label: 'Post portrait', width: 1080, height: 1350 },
  { id: 'story', label: 'Story', width: 1080, height: 1920 },
  { id: 'poster', label: 'Affiche', width: 2480, height: 3508 },
  { id: 'landscape', label: 'Paysage', width: 1920, height: 1080 },
]

export function unitsPerInch(unit: Unit) {
  return unit === 'px' ? 96 : unit === 'pt' ? 72 : unit === 'in' ? 1 : unit === 'cm' ? 2.54 : 25.4
}

export function convertDimension(value: number, from: Unit, to: Unit, dpi: number) {
  if (from === to) return value
  const physicalInches = from === 'px' ? value / dpi : value / unitsPerInch(from)
  return to === 'px' ? physicalInches * dpi : physicalInches * unitsPerInch(to)
}

export function displayDimensionInPx(value: number, unit: Unit, dpi: number) {
  return unit === 'px' ? value : (value / unitsPerInch(unit)) * dpi
}

function requestedReplacement(request: string): string | undefined {
  const quoted = request.match(/[«"]([^»"]{2,160})[»"]/u)
  if (quoted) return quoted[1].trim()
  const after = request.match(/(?:en|par|:|=>)\s+(.+)$/iu)
  return after ? after[1].replace(/^[\s"'«]+|[\s"'»]+$/g, '').trim() : undefined
}

export function createAgentPatch(request: string, page: ArtboardPage, selected: CanvasObject | undefined): ProposalPatch {
  const targetedText = /(?:change|modifie|remplace|mets|mettre|ajuste|corrige).*(?:titre|texte|accroche|sous-titre)/iu.test(request)
  if (targetedText) {
    const replacement = requestedReplacement(request)
    const target = selected?.kind === 'text'
      ? selected
      : page.objects.find((object) => object.kind === 'text' && /titre/iu.test(object.name))
        ?? page.objects.find((object) => object.kind === 'text')
    if (target && replacement) return { kind: 'update', objectId: target.id, changes: { text: replacement } }
  }
  const textIntent = /text|titre|mot|phrase|nom|typo|écri|ecri/i.test(request)
  if (selected && !selected.locked && !textIntent) {
    if (selected.kind === 'text') {
      return { kind: 'update', objectId: selected.id, changes: { text: `${selected.text ?? ''}\nProposition`, y: Math.min(page.height - selected.height, selected.y + Math.max(24, selected.height * 0.2)) } }
    }
    return { kind: 'update', objectId: selected.id, changes: { x: Math.min(page.width - selected.width, selected.x + 36), y: Math.min(page.height - selected.height, selected.y + 36) } }
  }
  const object: CanvasObject = {
    id: makeId('agent-object'), name: textIntent ? 'Texte proposé par la démo' : 'Forme proposée par la démo',
    kind: textIntent ? 'text' : 'rect', x: Math.round(page.width * 0.22), y: Math.round(page.height * 0.34),
    width: Math.round(page.width * 0.5), height: Math.round(page.height * (textIntent ? 0.12 : 0.22)),
    fill: textIntent ? '#000000' : '#ECF0FD', stroke: '#000000', strokeWidth: 2,
    ...(textIntent ? { text: 'Proposition à ajuster', fontSize: Math.max(24, Math.round(page.width * 0.06)) } : {}), visible: true, locked: false,
  }
  return { kind: 'add', object }
}
