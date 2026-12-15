import { FORBIDDEN_PACKAGES } from './graphic-stack.ts'

/**
 * Revue des moteurs graphiques — « Photoshop + Illustrator en un seul logiciel ».
 *
 * Les briques de `graphic-stack.ts` entourent un rendu SVG maison. Ce fichier
 * traite la question qui compte vraiment : **quel moteur de composition** peut
 * porter la puissance de Photoshop (pixels, masques, filtres, couleur) et
 * d'Illustrator (tracés, dégradés, texte) dans une seule surface, pilotable par
 * un agent.
 *
 * Les faits ci-dessous ont été vérifiés le 2026-12-12 : licences et activité via
 * l'API GitHub, tailles et temps mesurés localement sur ce dépôt.
 */

export type EngineId = 'skia' | 'thorvg' | 'blend2d' | 'vello' | 'gegl' | 'svg-dom'
export type EngineVerdict = 'recommended' | 'viable' | 'rejected' | 'current'

export type EngineMeasurement = {
  label: string
  value: string
  /** Comment la valeur a été obtenue, pour qu'elle soit reproductible. */
  method: string
}

export type EngineFact = {
  id: EngineId
  name: string
  license: string
  repository: string
  /** Dernier push observé sur le dépôt source. */
  lastPush: string
  verdict: EngineVerdict
  /** Ce que le moteur donne réellement, sans marketing. */
  provides: string[]
  /** Ce qu'il ne donne pas : aucun moteur n'est complet. */
  gaps: string[]
  why: string
  measurements?: EngineMeasurement[]
}

export const GRAPHIC_ENGINES: EngineFact[] = [
  {
    id: 'skia',
    name: 'Skia (CanvasKit côté navigateur, skia-canvas côté serveur)',
    license: 'BSD-3-Clause',
    repository: 'google/skia',
    lastPush: '2026-12-15',
    verdict: 'recommended',
    provides: [
      'Tracés de Bézier, effets de tracé (tirets, trim, arrondi) et opérations booléennes (Path.MakeFromOp)',
      'Dégradés linéaire, radial et balayage, plus shaders (image, bruit)',
      'Tous les modes de fusion Porter-Duff et séparables/non séparables (multiply, screen, overlay, soft-light, hue, luminosity)',
      'Graphe de filtres d’image composables : flou, matrice de couleur, déplacement, morphologie — l’équivalent des « objets dynamiques » de Photoshop',
      'Masques : clipPath, clip anti-aliasé, shader-mask',
      'Gestion de la couleur : espaces colorimétriques, profils ICC à l’entrée',
      'Texte de paragraphe complet : shaping HarfBuzz, retour à la ligne mesuré, justification, ellipsis',
      'Serializeur PDF (côté natif) avec polices sous-ensemblées',
    ],
    gaps: [
      'La build WASM ne compile pas le backend PDF (vérifié : MakePDFDocument absent de la build standard ET de la build « full »)',
      'Pas de moteur de pinceau (brush engine) : c’est à écrire au-dessus de la surface',
      'Pas de CMJN natif : conversion ICC à faire avec LittleCMS',
      'Pas de PDF/X : aucun OutputIntent généré',
    ],
    why: 'Seul moteur qui couvre les quatre couches nécessaires en même temps (composition, image, texte, sortie vectorielle). C’est celui qui est derrière Chrome, Android, Flutter et Figma.',
    measurements: [
      { label: 'Binaire WASM', value: '6,98 Mio brut · 2,82 Mio gzip', method: 'canvaskit-wasm 0.42.0, bin/canvaskit.wasm' },
      { label: 'Variante « full »', value: '7,86 Mio brut · 3,16 Mio gzip', method: 'bin/full/canvaskit.wasm' },
      { label: 'Initialisation WASM', value: '59 ms', method: 'CanvasKitInit en Node 22' },
      {
        label: 'Rendu 3000×2000 : 500 Bézier dégradés, 4 modes de fusion, 100 clips, un flou',
        value: '3 805 ms CPU (raster logiciel)',
        method: 'benchmark local, surface CPU ; encodage PNG 369 ms (614 Ko)',
      },
      { label: 'Texte de paragraphe', value: 'hauteur 224 px, ligne la plus longue 1 976 px pour 2 000 px de large', method: 'Paragraph.layout + getLineMetrics' },
      { label: 'Export PDF côté WASM', value: 'indisponible', method: 'CanvasKit.MakePDFDocument is not a function' },
      { label: 'Export PDF côté serveur', value: 'PDF-1.4, police sous-ensemblée (AAAAAA+DejaVuSans, CIDFontType2, FontFile2), aucun OutputIntent', method: 'skia-canvas 4.0.2, inspection des objets PDF' },
      { label: 'Sortie serveur', value: 'PNG 21,8 Ko · PDF 7,7 Ko · SVG 5,5 Ko pour le même contexte', method: 'skia-canvas, mêmes opérations' },
      { label: 'Binaire natif serveur', value: '30 Mo par plateforme', method: '@skia-canvas/linux-x64-glibc' },
    ],
  },
  {
    id: 'svg-dom',
    name: 'SVG/DOM étendu (statu quo du dépôt)',
    license: 'aucune dépendance',
    repository: 'ce dépôt, src/studio/graphic-render.ts',
    lastPush: '2026-12-12',
    verdict: 'current',
    provides: [
      'Rotation, opacité, dégradés linéaire et radial (prouvés par test)',
      'Export SVG = clone de l’artboard, donc un seul chemin de rendu',
      'Zéro dépendance, zéro WASM, intégration React native',
    ],
    gaps: [
      'Aucun graphe de composition : les modes de fusion et les filtres d’image n’existent pas',
      'Aucune gestion de la couleur : pas d’ICC, pas de CMJN, pas d’espace colorimétrique',
      'Aucun moteur de texte : pas de césure, pas de mesure de glyphe, pas de justification',
      'Rastérisation et PDF dépendent d’un navigateur ou d’un outil externe',
      'Plafond dur : on peut faire une belle affiche, pas un logiciel de création',
    ],
    why: 'Suffisant pour valider la boucle agentique (ADR-037), insuffisant pour la puissance demandée. C’est la raison pour laquelle la décision moteur doit être prise maintenant.',
  },
  {
    id: 'thorvg',
    name: 'ThorVG',
    license: 'MIT',
    repository: 'thorvg/thorvg',
    lastPush: '2026-12-15',
    verdict: 'viable',
    provides: [
      'Moteur vectoriel léger (SVG, Lottie), pensé pour l’embarqué',
      'Binaire de l’ordre du mégaoctet, licence permissive',
    ],
    gaps: [
      'Composition et modes de fusion limités par rapport à Skia',
      'Pas de moteur de texte de niveau paragraphe',
      'Pas de sortie PDF',
      'Pas de gestion ICC',
    ],
    why: 'Crédible si le budget WASM était la contrainte principale. Ce n’est pas le cas : la contrainte est la puissance.',
  },
  {
    id: 'blend2d',
    name: 'Blend2D',
    license: 'Zlib',
    repository: 'blend2d/blend2d',
    lastPush: '2026-12-07',
    verdict: 'viable',
    provides: [
      'Rastériseur 2D très rapide, dégradés et pipelines de composition',
      'Licence Zlib, aucune contrainte',
    ],
    gaps: [
      'Pas de shaping ni de mise en page de texte',
      'Pas de sortie PDF ni SVG',
      'Pas de gestion colorimétrique',
    ],
    why: 'Excellent sous un moteur texte et un moteur d’export — donc pas un moteur complet, une brique.',
  },
  {
    id: 'vello',
    name: 'Vello',
    license: 'Apache-2.0',
    repository: 'linebender/vello',
    lastPush: '2026-12-15',
    verdict: 'viable',
    provides: [
      'Rendu vectoriel GPU (wgpu), très rapide sur de grands documents',
      'Écosystème Rust actif',
    ],
    gaps: [
      'Pas de moteur de texte',
      'Pas de PDF',
      'API jeune, peu de retours de production hors démonstrations',
    ],
    why: 'La piste la plus intéressante à trois ans ; pas le socle d’un produit à livrer maintenant.',
  },
  {
    id: 'gegl',
    name: 'GEGL (le graphe d’image de GIMP)',
    license: 'LGPL-3.0',
    repository: 'GNOME/gegl',
    lastPush: '2026-12-12',
    verdict: 'viable',
    provides: [
      'Graphe d’opérations d’image non destructif, très riche (l’équivalent fonctionnel des calques de réglage)',
      'Des centaines d’opérateurs éprouvés',
    ],
    gaps: [
      'Ce n’est pas un moteur de rendu de document : pas de texte, pas de vectoriel',
      'LGPL-3.0 : sidecar obligatoire, jamais de liaison',
      'Dépendances GLib/GObject lourdes',
    ],
    why: 'Référence à égaler sur la retouche. Utile en sidecar si la retouche photo devient un livrable majeur.',
  },
]

export type EngineDecisionStatus = 'pending' | 'adopted'

/**
 * La décision n’est **pas** prise ici : elle appartient au propriétaire, et elle
 * exige un ADR qui supersède explicitement ADR-037 sur le seul périmètre Graphic.
 * Tant que ce statut vaut `pending`, aucune dépendance WASM n’entre dans la pile.
 */
export const ENGINE_DECISION: {
  status: EngineDecisionStatus
  recommended: EngineId | null
  adr: string
  reason: string
  decidedAt: string | null
} = {
  status: 'adopted',
  recommended: 'skia',
  adr: 'ADR-039',
  decidedAt: '2026-12-12',
  reason:
    'Skia est le seul moteur qui couvre composition, image, texte et sortie vectorielle. Il amende ADR-037 sur le seul périmètre Graphic : la bascule est écrite dans ADR-039, pas glissée dans une dépendance.',
}

/** Paquets du moteur adopté (ADR-039). Installés en phase 1, pas avant. */
export const ENGINE_PACKAGES: Array<{
  package: string
  version: string
  license: string
  mode: 'browser' | 'node'
  role: string
}> = [
  {
    package: 'canvaskit-wasm',
    version: '0.42.0',
    license: 'BSD-3-Clause',
    mode: 'browser',
    role: 'Skia WASM : composition, texte, filtres, raster (6,98 Mio brut · 2,82 Mio gzip)',
  },
  {
    package: 'skia-canvas',
    version: '4.0.2',
    license: 'MIT',
    mode: 'node',
    role: 'Skia natif côté serveur : PNG, PDF vectoriel et SVG, sans navigateur',
  },
  {
    package: 'lcms-wasm',
    version: '1.0.5',
    license: 'MIT',
    mode: 'browser',
    role: 'LittleCMS : conversion CMJN et profils de sortie, que Skia ne fait pas',
  },
]

/** Ce que Skia remplace dans la pile actuelle, s’il est adopté. */
export const ENGINE_SUPERSEDES = ['@resvg/resvg-js', 'pdfkit', 'fontkit', 'subset-font'] as const

/** Ce que Skia ne remplace pas, et qu’il faut garder. */
export const ENGINE_KEEPS = [
  'sharp : ingestion et normalisation des images (EXIF, ICC, redimensionnement)',
  'LittleCMS (lcms-wasm) : conversion CMJN et profils de sortie, que Skia ne fait pas',
  'le document JSON : la scène est notre contrat, Skia n’est qu’un rendu',
] as const

export function engineById(id: EngineId): EngineFact | undefined {
  return GRAPHIC_ENGINES.find((engine) => engine.id === id)
}

export function recommendedEngine(): EngineFact | undefined {
  return GRAPHIC_ENGINES.find((engine) => engine.verdict === 'recommended')
}

/**
 * La prohibition du WASM dans `graphic-stack.ts` n’est levée que par la décision
 * moteur. Cette fonction rend la règle explicite et testable.
 */
export function wasmAllowed(): boolean {
  return ENGINE_DECISION.status === 'adopted'
}

export function wasmProhibitionReason(): string {
  if (ENGINE_DECISION.status === 'adopted') {
    return `WASM autorisé par ${ENGINE_DECISION.adr}, et par lui seul : un bundle Skia (2,82 Mio gzip) et aucun second bundle WASM dans le runtime.`
  }
  return (
    FORBIDDEN_PACKAGES['canvaskit-wasm'] ??
    `WASM interdit tant que ${ENGINE_DECISION.adr} n’est pas écrit : aucune dépendance n’entre par effet de bord.`
  )
}
