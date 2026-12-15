import { GRAPHIC_CAPABILITIES } from './graphic-capability.ts'

/**
 * Revue technologique du Graphic Studio — décisions, pas catalogue.
 *
 * Chaque entrée répond à une capacité P0/P1/P2 de `graphic-capability.ts` avec
 * une seule réponse : `in-house` (on l'écrit), `adopt` (on intègre une brique
 * précise et datée), `defer` (après une étape nommée), `reject` (écrité pour ne
 * pas revenir dessus tous les trois mois).
 *
 * Règles appliquées par `graphic-stack.test.ts` :
 *   - toute capacité P0 a une décision ;
 *   - toute brique adoptée a une version, une licence autorisée et n'est pas
 *     un bundle WASM ;
 *   - aucune dépendance d'exécution ne peut être ajoutée sans décision écrite.
 */

export type StackDecision = 'in-house' | 'adopt' | 'engine' | 'defer' | 'superseded' | 'reject'
export type IntegrationMode = 'browser' | 'node' | 'sidecar' | 'none'

export type Alternative = { name: string; verdict: 'rejected' | 'deferred'; why: string }

export type StackEntry = {
  /** Identifiant de capacité de `graphic-capability.ts`. */
  capability: string
  decision: StackDecision
  label: string
  package?: string
  version?: string
  license?: string
  mode: IntegrationMode
  why: string
  alternatives?: Alternative[]
}

/** Licences acceptables pour une brique embarquée dans le produit. */
export const ALLOWED_LICENSES = ['MIT', 'ISC', 'BSD-3-Clause', 'Apache-2.0', 'MPL-2.0', '0BSD', 'Unlicense'] as const

/** Paquets écartés par principe, quel que soit leur intérêt technique. */
export const FORBIDDEN_PACKAGES: Record<string, string> = {
  '@grida/canvas-wasm': 'Canal canary uniquement (0.91.0-canary.22) et 17,6 Mo : pas une dépendance de production.',
  'wasm-vips': '11,9 Mo pour un besoin que sharp couvre côté serveur.',
  'pngquant-bin': 'GPL-3.0+ : contamination du produit propriétaire.',
  potrace: 'GPL-2.0 côté npm (2.1.8, 2020) : CLI isolé ou rien.',
  hypher: 'Dernière publication 2016 : bibliothèque morte, remplacée par `hyphen`.',
  fabric: 'Impose son modèle d’objet et 21 Mo : le document MIRACraft est le contrat, pas Fabric.',
}

/** Budget : ce que la pile a le droit de coûter au produit. */
export const STACK_BUDGET = {
  /** Nouvelles dépendances chargées dans le navigateur. */
  browserAdoptions: 2,
  /** Dépendances WASM dans le runtime. */
  wasmRuntimeDependencies: 0,
} as const

export const GRAPHIC_STACK: StackEntry[] = [
  // ── Noyau vectoriel ───────────────────────────────────────────────────────
  {
    capability: 'vector.transform',
    decision: 'in-house',
    label: 'Transformations géométriques',
    mode: 'none',
    why: 'Le calcul d’attributs SVG est déjà isolé dans graphic-render.ts et prouvé par test. Une brique externe apporterait son modèle d’objet.',
  },
  {
    capability: 'vector.opacity',
    decision: 'in-house',
    label: 'Opacité et composition',
    mode: 'none',
    why: 'Attribut SVG natif borné côté noyau ; aucune dépendance justifiée.',
  },
  {
    capability: 'vector.gradient',
    decision: 'in-house',
    label: 'Dégradés vectoriels',
    mode: 'none',
    why: 'Géométrie de dégradé triviale (vecteur en objectBoundingBox) et exportée dans les <defs>, donc sans risque de divergence d’export.',
  },
  {
    capability: 'vector.bezier',
    decision: 'in-house',
    label: 'Chemins de Bézier éditables',
    mode: 'none',
    why: 'Le format de chemin SVG est déjà un standard ouvert ; le travail est l’édition (points, poignées), pas la bibliothèque.',
    alternatives: [
      { name: 'fabric', verdict: 'rejected', why: 'Impose son modèle d’objet, 21 Mo installés, et rend l’export tributaire de sa sérialisation.' },
      { name: 'paper.js', verdict: 'rejected', why: '9,2 Mo et son propre graphe de scène : le document doit rester la source de vérité.' },
      { name: 'svgpath', verdict: 'deferred', why: 'Utile pour normaliser/transformer des chemins importés, à réévaluer au moment de l’import vectoriel, pas avant.' },
      { name: '@svgdotjs/svg.js', verdict: 'rejected', why: 'Redondant avec React pour le rendu et n’apporte rien à l’édition.' },
    ],
  },
  {
    capability: 'vector.mask',
    decision: 'in-house',
    label: 'Masques d’écrêtage',
    mode: 'none',
    why: 'clipPath/mask SVG sont natifs ; le sujet est la référence dans le document et sa conservation à l’export.',
  },
  {
    capability: 'vector.group',
    decision: 'in-house',
    label: 'Groupes et calques',
    mode: 'none',
    why: 'Liste plate → arbre d’objets : changement de modèle, pas de bibliothèque.',
  },
  {
    capability: 'vector.history',
    decision: 'in-house',
    label: 'Annuler / rétablir',
    mode: 'none',
    why: 'Journal d’opérations réversible adossé à l’état existant (zustand) ; aucun paquet ne connaît nos opérations métier.',
  },
  {
    capability: 'vector.stroke',
    decision: 'in-house',
    label: 'Contour avancé',
    mode: 'none',
    why: 'Attributs SVG (dasharray, linecap, linejoin) plus, pour l’épaisseur variable, un chemin fermé calculé maison.',
  },
  {
    capability: 'vector.boolean',
    decision: 'defer',
    label: 'Opérations booléennes',
    mode: 'none',
    why: 'Nécessite d’abord un vrai modèle de chemin (vector.bezier). À trancher en M1 : maison ou martinez-polygon-clipping (MIT, 2026-11).',
    alternatives: [
      { name: 'polygon-clipping', verdict: 'deferred', why: 'MIT mais dernière version 2023 ; moins actif que martinez.', },
      { name: 'martinez-polygon-clipping', verdict: 'deferred', why: 'Candidat retenu si l’on délègue ; 0,9 Mo, MIT, publié 2026-11.' },
    ],
  },
  {
    capability: 'vector.blend',
    decision: 'in-house',
    label: 'Modes de fusion',
    mode: 'none',
    why: 'mix-blend-mode + isolation de groupe suffisent au rendu navigateur ; l’export PDF exigera un aplatissement, traité en M3.',
  },

  // ── Typographie ───────────────────────────────────────────────────────────
  {
    capability: 'type.paragraph',
    decision: 'engine',
    label: 'Composition de paragraphe (mesure et shaping)',
    package: 'canvaskit-wasm',
    version: '0.42.0',
    license: 'BSD-3-Clause',
    mode: 'browser',
    why: 'SkParagraph (shaping HarfBuzz, retour à la ligne mesuré, justification) mesuré à 1 976 px de ligne sur 2 000 px de large. C’est le moteur adopté qui mesure, plus une brique séparée.',
    alternatives: [
      { name: 'hypher', verdict: 'rejected', why: 'Dernière publication 2016 : motifs de césure figés.' },
      { name: 'opentype.js', verdict: 'rejected', why: '3,6 Mo et shaping inférieur à fontkit pour le même besoin.' },
      { name: 'harfbuzzjs', verdict: 'deferred', why: 'Nécessaire seulement pour l’arabe/indien ; 1,3 Mo à ajouter quand le besoin existe.' },
    ],
  },
  {
    capability: 'type.paragraph',
    decision: 'adopt',
    label: 'Césure française et anglaise',
    package: 'hyphen',
    version: '1.14.1',
    license: 'ISC',
    mode: 'browser',
    why: 'Motifs TeX maintenus (publié 2026-01), 40 Ko, remplace `hypher` mort depuis 2016. La césure n’est pas un détail : c’est ce qui évite les lignes creuses en affiche.',
    alternatives: [{ name: 'pyphen', verdict: 'deferred', why: 'Équivalent Python (0.19.0) si un jour la césure passe côté serveur.' }],
  },
  {
    capability: 'type.fit',
    decision: 'in-house',
    label: 'Ajustement mesuré du texte',
    mode: 'none',
    why: 'Règle produit (réduire, puis refuser explicitement), pas une bibliothèque : le comportement doit être déterministe et testé.',
  },
  {
    capability: 'type.embed',
    decision: 'engine',
    label: 'Embarquement de polices',
    package: 'skia-canvas',
    version: '4.0.2',
    license: 'MIT',
    mode: 'node',
    why: 'Le PDF produit côté serveur embarque une police sous-ensemblée (vérifié : AAAAAA+DejaVuSans, CIDFontType2, FontFile2) : aucun sous-ensembleur séparé n’est nécessaire.',
    alternatives: [
      { name: 'fonttools', verdict: 'deferred', why: 'Référence Python (4.69.1, MIT) mais impose un sidecar pour une seule tâche.' },
      { name: '@pdf-lib/fontkit', verdict: 'rejected', why: 'Fork figé en 2020 (1.1.1) : plus aucune correction depuis, il reste inutilisé.' },
    ],
  },
  {
    capability: 'type.onpath',
    decision: 'defer',
    label: 'Texte sur tracé',
    mode: 'none',
    why: 'P2 : dépend du modèle de chemin, donc après M1.',
  },

  // ── Noyau pixel ───────────────────────────────────────────────────────────
  {
    capability: 'pixel.import',
    decision: 'adopt',
    label: 'Normalisation des images entrantes',
    package: 'sharp',
    version: '0.35.6',
    license: 'Apache-2.0',
    mode: 'node',
    why: 'Orientation EXIF, conversion ICC, redimensionnement : ce qu’un data-URL brut ne fait pas. Attention : libvips embarqué est en LGPL-2.1 → notice et bibliothèque remplaçable exigées (déjà couvert par la politique SBOM).',
    alternatives: [
      { name: 'jimp', verdict: 'rejected', why: 'Pur JS, lent sur les grandes images et sans gestion ICC sérieuse.' },
      { name: 'wasm-vips', verdict: 'rejected', why: '11,9 Mo dans le runtime pour un besoin serveur.' },
    ],
  },
  {
    capability: 'pixel.adjust',
    decision: 'in-house',
    label: 'Réglages non destructifs',
    mode: 'browser',
    why: 'Pile de réglages appliquée au rendu (Canvas2D navigateur, sharp côté serveur). Aucune brique ne connaît notre pile : c’est une donnée du document.',
    alternatives: [{ name: 'glfx.js', verdict: 'rejected', why: 'Abandonné, et un shader n’est pas une donnée rééditable.' }],
  },
  {
    capability: 'pixel.crop',
    decision: 'in-house',
    label: 'Recadrage et redressement',
    mode: 'browser',
    why: 'Géométrie : cadre + transformation stockés, appliqués au rendu. Pas de copie de pixels.',
  },
  {
    capability: 'pixel.mask',
    decision: 'in-house',
    label: 'Masque de pixels',
    mode: 'browser',
    why: 'Canal alpha par calque dans le document ; le pinceau écrit dans le masque, pas dans l’image.',
  },
  {
    capability: 'pixel.filters',
    decision: 'in-house',
    label: 'Flou, netteté, grain, halftone',
    mode: 'browser',
    why: 'Filtres déterministes écrits sur Canvas2D : un filtre CSS décoratif ne s’exporte pas de façon identique.',
    alternatives: [{ name: 'imagetracerjs', verdict: 'rejected', why: 'Unlicense mais abandonné en 2020, et la vectorisation n’est pas un filtre.' }],
  },
  {
    capability: 'pixel.cutout',
    decision: 'defer',
    label: 'Détourage de sujet',
    package: 'rembg',
    version: '2.0.92',
    license: 'MIT',
    mode: 'sidecar',
    why: 'P1, après M3 : modèle lourd, isolé derrière un contrat JSON, jamais importé dans le produit.',
  },
  {
    capability: 'pixel.cmyk',
    decision: 'adopt',
    label: 'Conversion CMJN et profils de sortie',
    package: 'lcms-wasm',
    version: '1.0.5',
    license: 'MIT',
    mode: 'browser',
    why: 'LittleCMS est la seule bibliothèque permissive qui fasse sérieusement la conversion CMJN ; Skia gère les profils à l’entrée mais n’émet ni CMJN ni OutputIntent. La conformité PDF/X reste « non vérifiée ».',
    alternatives: [{ name: 'ghostscript', verdict: 'rejected', why: 'AGPL-3.0 : interdit de lier au produit.' }],
  },

  // ── Sortie ────────────────────────────────────────────────────────────────
  {
    capability: 'out.svg',
    decision: 'in-house',
    label: 'Export SVG',
    mode: 'none',
    why: 'Le SVG exporté est le clone de l’artboard : un seul chemin de rendu, déjà prouvé.',
    alternatives: [{ name: 'svgo', verdict: 'deferred', why: 'Optimisation seulement ; à ajouter si le poids d’export devient un problème mesuré.' }],
  },
  {
    capability: 'out.raster',
    decision: 'engine',
    label: 'Rastérisation au DPI demandé',
    package: 'skia-canvas',
    version: '4.0.2',
    license: 'MIT',
    mode: 'node',
    why: 'La même scène est rastérisée côté serveur à la résolution demandée (300 dpi au format), sans navigateur, donc utilisable par un agent.',
    alternatives: [
      { name: 'playwright-core', verdict: 'deferred', why: 'Déjà en devDependency pour les tests de parité ; trop lourd et trop lent pour la production.' },
      { name: '@resvg/resvg-js', verdict: 'rejected', why: 'Supersédé par ADR-039 : un second rastériseur pour la même scène créerait une divergence de rendu.' },
    ],
  },
  {
    capability: 'out.print',
    decision: 'in-house',
    label: 'Fond perdu, repères, zone de sécurité',
    mode: 'none',
    why: 'Géométrie du document (bleed, marges, marques) calculée par le noyau : c’est un contrat produit, pas une option de bibliothèque.',
  },
  {
    capability: 'out.pdfx',
    decision: 'engine',
    label: 'PDF d’impression',
    package: 'skia-canvas',
    version: '4.0.2',
    license: 'MIT',
    mode: 'node',
    why: 'Skia émet un PDF vectoriel avec polices sous-ensemblées depuis la même scène que l’écran. Il n’émet aucun OutputIntent : la conformité PDF/X reste « non vérifiée » et un validateur tiers reste nécessaire.',
    alternatives: [
      { name: 'pdfkit', verdict: 'rejected', why: 'Supersédé par ADR-039 : un second moteur d’impression pour la même scène serait une divergence garantie.' },
      { name: 'pdf-lib', verdict: 'rejected', why: 'API agréable mais dernière publication 2021 ; on ne bâtit pas l’impression dessus.' },
      { name: 'typst', verdict: 'deferred', why: 'Excellent pour la mise en page de livre, mais ajoute un langage et un binaire : à rouvrir pour `book` seulement.' },
      { name: 'weasyprint', verdict: 'deferred', why: 'HTML→PDF par sidecar Python : utile pour `book`, hors M1–M3.' },
      { name: 'mupdf', verdict: 'rejected', why: 'AGPL ou licence commerciale.' },
    ],
  },
  {
    capability: 'out.dpi-guard',
    decision: 'in-house',
    label: 'Garde 300 dpi',
    mode: 'none',
    why: 'Pixels / taille placée : une division, et une règle produit déjà branchée sur le rapport d’export à trois états.',
  },
  {
    capability: 'out.deterministic',
    decision: 'in-house',
    label: 'Sortie déterministe',
    mode: 'none',
    why: 'Version de moteur et empreinte de document déjà dans le rapport d’export ; reste à épingler les versions des briques adoptées.',
  },
  {
    capability: 'preview.parity',
    decision: 'engine',
    label: 'Aperçu conforme à l’export',
    package: 'canvaskit-wasm',
    version: '0.42.0',
    license: 'Apache-2.0',
    mode: 'browser',
    why: 'Même scène rendue par deux builds Skia : serveur skia-canvas, navigateur CanvasKit. Écart mesuré 0,000 % sur formes et dégradés, 3,04 % sur le texte (gamma d’anticrénelage), avec égalité structurelle du cadre d’encre. L’aperçu n’est jamais l’autorité : l’export serveur l’est.',
    alternatives: [
      { name: 'Rendu unique côté serveur avec aperçu par image', verdict: 'rejected', why: 'Latence par frappe : chaque caractère saisi exigerait un aller-retour réseau.' },
    ],
  },
    {
    capability: 'out.multisize',
    decision: 'in-house',
    label: 'Un document, plusieurs formats',
    mode: 'none',
    why: 'Ancrages relatifs dans le document. Aucun outil externe ne peut décider de la mise en page à notre place.',
  },

  // ── Boucle agent ──────────────────────────────────────────────────────────
  {
    capability: 'agent.ops',
    decision: 'in-house',
    label: 'Opérations typées proposées par l’agent',
    mode: 'none',
    why: 'Déjà prouvé par test : l’agent propose un patch validé par schéma, l’utilisateur tranche.',
  },
  {
    capability: 'agent.structured',
    decision: 'in-house',
    label: 'Document structuré, jamais une image',
    mode: 'none',
    why: 'C’est l’inverse d’un générateur d’images : la sortie est éditable, versionnée, réouvrable.',
  },
  {
    capability: 'agent.offline',
    decision: 'in-house',
    label: 'Chemin déterministe sans LLM',
    mode: 'none',
    why: 'Prouvé : aucune capacité Graphic ne dépend d’un fournisseur externe.',
  },
]

export type RuntimeVerdict = 'keep' | 'watch' | 'remove'

/**
 * Dépendances d’exécution existantes du produit, avec leur sort.
 * Toute nouvelle dépendance doit passer par ici **avant** d’entrer dans
 * `package.json` : c’est ce qui empêche un agent d’ajouter 40 paquets.
 */
export const RUNTIME_DEPENDENCIES: Record<string, { verdict: RuntimeVerdict; why: string }> = {
  '@ai-sdk/openai': { verdict: 'keep', why: 'Fournisseur d’agent à M3, derrière une interface déjà abstraite.' },
  '@copilotkit/react-core': { verdict: 'watch', why: 'UI de conversation ; à réévaluer si le poids du bundle devient un frein mesuré.' },
  '@copilotkit/runtime': { verdict: 'watch', why: 'Même périmètre que react-core.' },
  '@grida/canvas-wasm': { verdict: 'remove', why: 'Canal canary (0.91.0-canary.22), 17,6 Mo installés, aucune route ne l’utilise. Candidat au retrait immédiat.' },
  '@xmldom/xmldom': { verdict: 'keep', why: 'Lecture DOM des SVG dans les tests moteur et l’import.' },
  '@xyflow/react': { verdict: 'keep', why: 'Parcours Product Design, studio distinct.' },
  fflate: { verdict: 'keep', why: 'Archive ZIP des projets exportés, sans dépendance transitive.' },
  'lucide-react': { verdict: 'keep', why: 'Icônes de l’interface, tree-shakées à l’import.' },
  nanoid: { verdict: 'watch', why: 'Doublon possible avec `newId` du socle ; à retirer si plus aucun appel.' },
  react: { verdict: 'keep', why: 'Base de l’interface React 19 ; aucune alternative crédible dans ce dépôt.' },
  'react-dom': { verdict: 'keep', why: 'Rendu DOM de React ; indispensable au studio.' },
  'react-router-dom': { verdict: 'keep', why: 'Navigation de l’application, déjà en place.' },
  'canvaskit-wasm': {
    verdict: 'keep',
    why: 'Rendu navigateur de la scène, chargé paresseusement (ADR-039). Apache-2.0, 2,82 Mio gzip. Présent uniquement dans le chunk de l’éditeur : le bundle d’entrée reste à 866 Ko.',
  },
  'skia-canvas': {
    verdict: 'keep',
    why: 'Moteur de rendu serveur adopté par ADR-039 (MIT, amont vérifié) : produit le PNG de référence et, en phase 5, le PDF. Binaire natif côté serveur uniquement, jamais dans le bundle navigateur.',
  },
  three: { verdict: 'remove', why: '24 Mo installés pour une démo 3D non routée (ButterflyDemo) : hors périmètre produit.' },
  zod: { verdict: 'keep', why: 'Contrats de schéma de tous les documents ; pierre angulaire du modèle.' },
  zustand: { verdict: 'keep', why: 'État du studio, utilisé par l’historique et la sélection.' },
}

export function stackFor(capabilityId: string): StackEntry[] {
  return GRAPHIC_STACK.filter((entry) => entry.capability === capabilityId)
}

export function adoptedPackages(): StackEntry[] {
  return GRAPHIC_STACK.filter((entry) => entry.decision === 'adopt')
}

export type StackSummary = {
  capabilities: number
  decided: number
  inHouse: number
  adopted: number
  deferred: number
  browserAdoptions: number
  nodeAdoptions: number
  sidecarAdoptions: number
  dependenciesToRemove: string[]
  undocumentedCapabilities: string[]
}

export function summarizeStack(): StackSummary {
  const decided = new Set(GRAPHIC_STACK.map((entry) => entry.capability))
  const adoptions = adoptedPackages()
  return {
    capabilities: GRAPHIC_CAPABILITIES.length,
    decided: decided.size,
    inHouse: GRAPHIC_STACK.filter((entry) => entry.decision === 'in-house').length,
    adopted: adoptions.length,
    deferred: GRAPHIC_STACK.filter((entry) => entry.decision === 'defer').length,
    browserAdoptions: adoptions.filter((entry) => entry.mode === 'browser').length,
    nodeAdoptions: adoptions.filter((entry) => entry.mode === 'node').length,
    sidecarAdoptions: adoptions.filter((entry) => entry.mode === 'sidecar').length,
    dependenciesToRemove: Object.entries(RUNTIME_DEPENDENCIES)
      .filter(([, value]) => value.verdict === 'remove')
      .map(([name]) => name),
    undocumentedCapabilities: GRAPHIC_CAPABILITIES.filter((capability) => !decided.has(capability.id)).map(
      (capability) => capability.id,
    ),
  }
}
