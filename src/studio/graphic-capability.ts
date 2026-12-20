/**
 * Contrat de capacité du Graphic Studio — la cible, en données.
 *
 * Le problème que ce fichier résout : une recherche peut inventer 115 outils et
 * un agent peut « livrer » un compilateur de recettes sans qu'aucune capacité
 * produit ne progresse. Ici, une capacité n'existe que si :
 *
 *   1. elle nomme ce que le document doit savoir porter (`requires`) ;
 *   2. elle nomme au moins un test qui la prouve (`evidence`) ;
 *   3. ce test existe réellement dans le dépôt.
 *
 * Le statut n'est donc pas une opinion : il est **calculé** à partir du code
 * et des tests présents. Une capacité sans preuve est `planned`, jamais
 * `proven`, et le tableau de bord l'affiche comme un manque.
 */

export type CapabilityLayer = 'vector' | 'pixel' | 'output' | 'agent'

/** Les livrables que le studio doit savoir produire. */
export type DeliverableFamily = 'poster' | 'card' | 'social' | 'label' | 'banner' | 'cover' | 'book' | 'photo'

export type CapabilityPriority = 'P0' | 'P1' | 'P2'

export type Capability = {
  id: string
  layer: CapabilityLayer
  priority: CapabilityPriority
  label: string
  /** Familles de livrables qui ne peuvent pas être correctes sans cette capacité. */
  serves: DeliverableFamily[]
  /** Ce que le modèle de document ou le moteur doit porter pour que ce soit vrai. */
  requires: string
  /** Titres exacts de tests qui prouvent la capacité. Vide = non prouvé. */
  evidence: string[]
}

export const DELIVERABLE_LABELS: Record<DeliverableFamily, string> = {
  poster: 'Affiche',
  card: 'Carte / invitation',
  social: 'Post social',
  label: 'Étiquette / packaging',
  banner: 'Bannière / couverture web',
  cover: 'Couverture de livre / ebook',
  book: 'Mise en page livre / brochure',
  photo: 'Retouche photo',
}

/**
 * P0 = sans cela, le livrable est faux ou refusé par un imprimeur.
 * P1 = sans cela, le livrable est possible mais artisanal.
 * P2 = confort professionnel.
 */
export const GRAPHIC_CAPABILITIES: Capability[] = [
  // ── Noyau vectoriel ────────────────────────────────────────────────────────
  {
    id: 'vector.transform',
    layer: 'vector',
    priority: 'P0',
    label: 'Rotation libre d’un objet autour de son centre',
    serves: ['poster', 'card', 'social', 'label', 'banner', 'cover', 'book'],
    requires: 'CanvasObject.rotation (degrés), appliqué au rendu',
    evidence: [
      'rotation — un objet tourne autour de son centre, pas de l’origine',
      'la rotation vise, s’aligne sur le pas, et reste dans [0, 360)',
      'redimensionner garde le coin opposé fixe',
    ],
  },
  {
    id: 'vector.opacity',
    layer: 'vector',
    priority: 'P0',
    label: 'Opacité par objet',
    serves: ['poster', 'card', 'social', 'label', 'banner', 'cover'],
    requires: 'CanvasObject.opacity (0–1), borné',
    evidence: ['opacité — bornée à 0–1 et absente quand l’objet est opaque'],
  },
  {
    id: 'vector.gradient',
    layer: 'vector',
    priority: 'P0',
    label: 'Remplissage dégradé linéaire et radial',
    serves: ['poster', 'card', 'social', 'label', 'banner', 'cover', 'book'],
    requires: 'CanvasObject.gradient + defs SVG exportés avec le document',
    evidence: ['dégradé — le vecteur linéaire suit l’angle demandé'],
  },
  {
    id: 'vector.bezier',
    layer: 'vector',
    priority: 'P0',
    label: 'Tracés de Bézier éditables (points et poignées)',
    serves: ['poster', 'label', 'cover', 'book'],
    requires: 'kind « path » avec commandes réelles, pas un triangle implicite',
    evidence: [
      'un chemin SVG se relit à l’identique, absolu, relatif et implicite compris',
      'la boîte d’un chemin est exacte, pas l’enveloppe des poignées',
      'déplacer un point emporte ses deux poignées, sans toucher aux autres',
      'insérer un point sur une cubique ne change pas la courbe',
      'un chemin se prend dans sa forme, pas dans sa boîte',
      'parité des chemins courbes : cubiques remplies et tracées',
    ],
  },
  {
    id: 'vector.stroke',
    layer: 'vector',
    priority: 'P1',
    label: 'Contour avancé : tirets, extrémités, épaisseur variable',
    serves: ['poster', 'label', 'book'],
    requires: 'CanvasObject.strokeDash / cap / join',
    evidence: [],
  },
  {
    id: 'vector.boolean',
    layer: 'vector',
    priority: 'P1',
    label: 'Opérations booléennes (union, soustraction, intersection)',
    serves: ['label', 'poster'],
    requires: 'Géométrie de chemins + opérateur, résultat stocké comme chemin',
    evidence: [],
  },
  {
    id: 'vector.mask',
    layer: 'vector',
    priority: 'P0',
    label: 'Masque d’écrêtage (image dans un texte ou une forme)',
    serves: ['poster', 'cover', 'social', 'banner'],
    requires: 'clipPath référencé par l’objet, conservé à l’export',
    evidence: [
      'la scène porte l’écrêtage de l’objet masqué, et seulement de lui',
      'la rotation du masque est appliquée aux commandes, pas au canevas',
      'le SVG de l’artboard garde un clipPath, pas un bitmap aplati',
      'parité des masques d’écrêtage : un dégradé découpé par une ellipse et par un chemin',
      'un masque introuvable est refusé, jamais ignoré en silence',
      'un cycle de masques est refusé',
      'le hit-test refuse un point hors du masque',
      'le rendu montre l’objet masqué, pas la forme qui découpe',
      'l’éditeur ne peint pas la forme d’écrêtage, et découpe la cible',
      'un masque caché par son groupe ne découpe pas, dans l’éditeur aussi',
      'un masque masqué ne découpe plus : la cible redevient entière',
      'la forme d’écrêtage redevient peinte quand l’objet qu’elle masque est masqué',
    ],
  },
  {
    id: 'vector.blend',
    layer: 'vector',
    priority: 'P1',
    label: 'Modes de fusion (multiply, screen, overlay…)',
    serves: ['poster', 'cover'],
    requires: 'CanvasObject.blendMode → mix-blend-mode + isolation de groupe',
    evidence: [],
  },
  {
    id: 'vector.group',
    layer: 'vector',
    priority: 'P0',
    label: 'Groupes et calques imbriqués, ordre de superposition explicite',
    serves: ['poster', 'card', 'cover', 'book'],
    requires: 'Arbre d’objets au lieu d’une liste plate',
    evidence: [
      'l’ordre de peinture suit l’arbre, profondeur d’abord, pas l’ordre du tableau',
      'un groupe masqué retire tout son sous-arbre du rendu',
      'grouper prend la place du premier objet groupé et garde l’ordre relatif',
      'la migration v1 → v2 conserve identifiants, ordre et géométrie',
      'la migration ne change pas un pixel du rendu de référence',
      'un document v1 chargé reste v1 : aucune réécriture silencieuse',
      'un document v2 se relit à l’identique, calques compris',
    ],
  },
  {
    id: 'vector.history',
    layer: 'vector',
    priority: 'P0',
    label: 'Annuler / rétablir sur toute opération',
    serves: ['poster', 'card', 'social', 'label', 'banner', 'cover', 'book', 'photo'],
    requires: 'Journal d’opérations réversible, pas un historique de titres',
    evidence: [
      'annuler un geste rend un document identique à l’origine',
      'les gestes sont purs : le nœud d’origine ne bouge pas',
    ],
  },

  // ── Typographie ───────────────────────────────────────────────────────────
  {
    id: 'type.paragraph',
    layer: 'vector',
    priority: 'P0',
    label: 'Bloc de texte : césure, interlignage, approche, alignement',
    serves: ['poster', 'card', 'book', 'cover', 'label'],
    requires: 'lineHeight, letterSpacing, align, hyphens + mesure de ligne',
    evidence: [
      'un paragraphe se coupe à la mesure, approche comprise',
      'l’alignement déplace la ligne dans sa boîte, sans changer sa largeur',
      'la césure ne coupe qu’aux césures douces et rend le trait d’union visible',
      'une ligne insécable trop large est signalée, pas rognée',
    ],
  },
  {
    id: 'type.fit',
    layer: 'vector',
    priority: 'P0',
    label: 'Le texte ne déborde jamais de son cadre (ajustement mesuré)',
    serves: ['poster', 'card', 'social', 'label', 'banner', 'cover', 'book'],
    requires: 'Mesure de la largeur réelle des glyphes + réduction ou refus explicite',
    evidence: [
      'la largeur d’un texte est mesurée glyphe par glyphe, pas estimée',
      'un texte trop large rétrécit jusqu’à tenir dans sa boîte',
      'sous la taille plancher, le refus est explicite et donne le débordement',
    ],
  },
  {
    id: 'type.embed',
    layer: 'vector',
    priority: 'P0',
    label: 'Polices embarquées ou vectorisées à l’export',
    serves: ['poster', 'card', 'label', 'book', 'cover'],
    requires: 'Sous-ensemble de police dans le PDF/SVG, ou conversion en tracés',
    evidence: [],
  },
  {
    id: 'type.onpath',
    layer: 'vector',
    priority: 'P2',
    label: 'Texte sur tracé',
    serves: ['poster', 'label'],
    requires: 'Référence de chemin sur le bloc de texte',
    evidence: [],
  },

  // ── Noyau pixel ───────────────────────────────────────────────────────────
  {
    id: 'pixel.import',
    layer: 'pixel',
    priority: 'P0',
    label: 'Importer une photo : orientation EXIF, profil ICC, taille réelle',
    serves: ['photo', 'poster', 'cover', 'social'],
    requires: 'Normalisation à l’entrée, pas un data-URL brut',
    evidence: [
      'une image importée prend sa taille naturelle, pas une taille arbitraire',
      'une photo mal orientée est tournée à l’import, pas laissée de travers',
      'un format non supporté est refusé avec son motif, jamais importé en silence',
      'une image trop grande est refusée avec ses dimensions mesurées',
    ],
  },
  {
    id: 'pixel.adjust',
    layer: 'pixel',
    priority: 'P0',
    label: 'Réglages photo : exposition, contraste, niveaux, courbes, saturation',
    serves: ['photo', 'poster', 'cover'],
    requires: 'Pile de réglages non destructive appliquée au rendu',
    evidence: [
      'l’exposition éclaircit en lumière linéaire, pas en sRGB',
      'les niveaux ramènent le point noir à zéro et le point blanc à 255',
      'une courbe tonale interpole entre ses points, plate au-delà',
      'la pile de réglages est une liste ordonnée : contraste puis niveaux ≠ niveaux puis contraste',
      'un réglage ne touche pas l’alpha : un pixel transparent reste transparent',
      'les réglages ne touchent que leur calque, pas le fond',
      'un réglage et un masque se composent dans le même calque, sans déborder',
      'rouvrir le document après sauvegarde redonne exactement le même rendu',
      'un réglage invalide est refusé avec ses valeurs',
      'le SVG porte un filtre par étape, dans l’ordre de la pile',
    ],
  },
  {
    id: 'pixel.crop',
    layer: 'pixel',
    priority: 'P0',
    label: 'Recadrage, redressement et redimensionnement dans le cadre',
    serves: ['photo', 'poster', 'cover', 'social'],
    requires: 'Cadre + transformation d’image, pas un `slice` figé',
    evidence: [
      'le recadrage est exprimé dans l’image source, pas dans le cadre',
      'une image sans recadrage remplit la boîte en cover, sans déformation',
      'le cadrage demandé survit au changement de proportions de la boîte',
      'un recadrage hors de l’image est refusé avec ses bornes',
      'le rendu serveur ne peint que la région gardée, pixel par pixel',
    ],
  },
  {
    id: 'pixel.mask',
    layer: 'pixel',
    priority: 'P0',
    label: 'Masque de pixels (pinceau, dégradé, luminosité)',
    serves: ['photo', 'poster', 'cover'],
    requires: 'Canal alpha par calque',
    evidence: [
      'un masque alpha découpe le calque, il ne teinte pas la page',
      'le masque ne touche pas les autres calques',
      'sans masque, le calque est peint en entier',
    ],
  },
  {
    id: 'pixel.filters',
    layer: 'pixel',
    priority: 'P1',
    label: 'Flou, netteté, grain, halftone, bichromie',
    serves: ['photo', 'poster', 'label'],
    requires: 'Filtres déterministes appliqués côté rendu, pas un effet CSS décoratif',
    evidence: [],
  },
  {
    id: 'pixel.cutout',
    layer: 'pixel',
    priority: 'P1',
    label: 'Détourage de sujet avec contour corrigeable',
    serves: ['photo', 'poster', 'cover', 'label'],
    requires: 'Masque alpha + outil de raffinement',
    evidence: [],
  },
  {
    id: 'pixel.cmyk',
    layer: 'pixel',
    priority: 'P2',
    label: 'Aperçu et conversion CMJN pour l’impression',
    serves: ['poster', 'label', 'book'],
    requires: 'Profil de sortie déclaré, conversion mesurée',
    evidence: [],
  },

  // ── Sortie / impression ───────────────────────────────────────────────────
  {
    id: 'out.svg',
    layer: 'output',
    priority: 'P0',
    label: 'Export SVG propre et rééditable',
    serves: ['poster', 'card', 'social', 'label', 'banner', 'cover', 'book'],
    requires: 'SVG sans artefact d’interface, identifiants stables',
    evidence: ['RND-PL-06 — l’export Graphic porte un rapport à trois états, non vérifié sans preuve tierce'],
  },
  {
    id: 'out.raster',
    layer: 'output',
    priority: 'P0',
    label: 'Export PNG/JPG à la résolution demandée (300 dpi au format)',
    serves: ['poster', 'card', 'social', 'label', 'banner', 'cover'],
    requires: 'Rastérisation à l’échelle du DPI, pas au pixel écran',
    evidence: [
      'le rendu serveur produit un PNG à la taille de la page, sans navigateur',
      'le rendu serveur respecte le DPI de la page',
    ],
  },
  {
    id: 'out.print',
    layer: 'output',
    priority: 'P0',
    label: 'Fond perdu, traits de coupe, zone de sécurité',
    serves: ['poster', 'card', 'label', 'book', 'cover'],
    requires: 'Bleed/marges/repères dans le document et à l’export',
    evidence: [
      'un fond perdu hors bornes rend le document illisible, un réglage d’impression valide le laisse passer',
      'le fond perdu agrandit la boîte, la marge de sécurité la rétrécit',
      'les repères de coupe vivent dans le fond perdu, jamais sur le visuel',
      'le fond perdu agrandit la toile et prolonge le fond, les repères restent dans la marge',
      'les pixels du PDF sont ceux du rendu : masque, dégradé et chemin y survivent',
      'les boîtes du PDF disent le format de coupe et le fond perdu, en points',
      'les repères de coupe sont des traits vectoriels, pas des pixels',
      'le PDF est déterministe : mêmes octets pour la même page',
    ],
  },
  {
    id: 'out.pdfx',
    layer: 'output',
    priority: 'P0',
    label: 'PDF d’impression honnête : PDF/X déclaré ou « non vérifié »',
    serves: ['poster', 'card', 'label', 'book', 'cover'],
    requires: 'Rapport à trois états, jamais de conformité affirmée sans preuve',
    evidence: ['RND-PL-06 — l’export Graphic porte un rapport à trois états, non vérifié sans preuve tierce'],
  },
  {
    id: 'out.dpi-guard',
    layer: 'output',
    priority: 'P0',
    label: 'Alerte quand une image placée passe sous 300 dpi',
    serves: ['poster', 'card', 'label', 'book', 'cover'],
    requires: 'Résolution effective = pixels / taille placée',
    evidence: [
      'les dimensions sont lues dans l’en-tête PNG ou JPEG, pas devinées',
      'une photo mal orientée arrive droite : l’orientation EXIF est lue, pas devinée',
      'le DPI effectif se calcule à la taille placée, pas à la taille du fichier',
      'une image sous 300 dpi pour l’impression est refusée avec son chiffre',
      'un export sans image mesurable sort non vérifié, jamais conforme',
    ],
  },
  {
    id: 'out.deterministic',
    layer: 'output',
    priority: 'P1',
    label: 'Même document + même version de moteur = même sortie',
    serves: ['poster', 'card', 'social', 'label', 'banner', 'cover', 'book'],
    requires: 'Empreinte du document et version du moteur dans le rapport',
    evidence: ['deux rendus de la même scène sont identiques : la sortie est déterministe'],
  },
  {
    id: 'preview.parity',
    layer: 'output',
    priority: 'P0',
    label: 'Aperçu conforme à l’export',
    serves: ['poster', 'card', 'social', 'label', 'banner', 'cover', 'book', 'photo'],
    requires: 'Deux rendus consommant la même scène, et un écart mesuré à chaque version de moteur',
    evidence: [
      'parité des formes pleines : rectangle, ellipse, polygone, rotation, opacité',
      'parité des dégradés : linéaire et radial',
      'synthèse : chaque mesure est sous le seuil d’ADR-039',
      'un texte absent côté navigateur est détecté, même si le ratio global reste bas',
      'la police embarquée du dépôt rend le texte de la démo, cadre d’encre identique au serveur',
    ],
  },
  {
    id: 'out.multisize',
    layer: 'output',
    priority: 'P0',
    label: 'Un document → plusieurs formats sans redessiner',
    serves: ['social', 'banner', 'poster', 'card'],
    requires: 'Mise en page relative (ancrages) et non coordonnées absolues',
    evidence: [
      'décliner une affiche composée vers les cinq formats ne produit aucun défaut',
      'la page de démonstration se décline dans les cinq formats sans défaut',
      'le contenu et le style traversent les formats : mêmes objets, mêmes textes, mêmes couleurs',
      'un texte ancré est remis en lignes à sa nouvelle largeur, jamais étiré',
      'une page sans ancrage ressort identique, et dit ce qui tombe hors cadre',
      'un ancrage hors bornes rend le document illisible, un ancrage valide le laisse passer',
    ],
  },

  // ── Boucle agent ──────────────────────────────────────────────────────────
  {
    id: 'agent.ops',
    layer: 'agent',
    priority: 'P0',
    label: 'L’agent propose des opérations typées, le moteur les applique, l’utilisateur tranche',
    serves: ['poster', 'card', 'social', 'label', 'banner', 'cover', 'book', 'photo'],
    requires: 'Patch d’opérations validé par schéma et réversible',
    evidence: ['une modification ciblée du titre produit un patch de texte éditable'],
  },
  {
    id: 'agent.structured',
    layer: 'agent',
    priority: 'P0',
    label: 'Le résultat de l’agent est un document structuré éditable, pas une image',
    serves: ['poster', 'card', 'social', 'label', 'banner', 'cover', 'book'],
    requires: 'Aucune capacité produit ne dépend d’un rendu bitmap opaque',
    evidence: ['une affiche générée reste un document structuré, épinglé et éditable'],
  },
  {
    id: 'agent.offline',
    layer: 'agent',
    priority: 'P1',
    label: 'Le chemin déterministe fonctionne sans fournisseur LLM',
    serves: ['poster', 'card', 'social', 'label', 'banner', 'cover'],
    requires: 'Génération locale testée sans réseau',
    evidence: ['la demande de campagne est reconnue sans imposer de fournisseur LLM'],
  },
]

export type CapabilityStatus = 'proven' | 'partial' | 'planned'

export type CapabilityAssessment = Capability & { status: CapabilityStatus; missingEvidence: string[] }

export type CapabilitySummary = {
  total: number
  proven: number
  partial: number
  planned: number
  /** Part des P0 prouvées — l'indicateur qui compte. */
  p0Coverage: number
  byLayer: Record<CapabilityLayer, { proven: number; total: number }>
}

export type FamilyReadiness = {
  family: DeliverableFamily
  /** Une famille est « prête » quand toutes ses capacités P0 sont prouvées. */
  ready: boolean
  blockedBy: string[]
  p0Proven: number
  p0Total: number
}

/** Titres de tests réellement présents dans le dépôt. */
export function assessCapabilities(
  capabilities: Capability[],
  existingTestTitles: Iterable<string>,
): CapabilityAssessment[] {
  const existing = new Set(existingTestTitles)
  return capabilities.map((capability) => {
    const missingEvidence = capability.evidence.filter((title) => !existing.has(title))
    const provenCount = capability.evidence.length - missingEvidence.length
    const status: CapabilityStatus =
      capability.evidence.length > 0 && missingEvidence.length === 0
        ? 'proven'
        : provenCount > 0
          ? 'partial'
          : 'planned'
    return { ...capability, status, missingEvidence }
  })
}

export function summarizeCapabilities(assessments: CapabilityAssessment[]): CapabilitySummary {
  const layers: CapabilityLayer[] = ['vector', 'pixel', 'output', 'agent']
  const byLayer = Object.fromEntries(
    layers.map((layer) => {
      const scoped = assessments.filter((item) => item.layer === layer)
      return [layer, { proven: scoped.filter((item) => item.status === 'proven').length, total: scoped.length }]
    }),
  ) as CapabilitySummary['byLayer']
  const p0 = assessments.filter((item) => item.priority === 'P0')
  return {
    total: assessments.length,
    proven: assessments.filter((item) => item.status === 'proven').length,
    partial: assessments.filter((item) => item.status === 'partial').length,
    planned: assessments.filter((item) => item.status === 'planned').length,
    p0Coverage: p0.length === 0 ? 1 : p0.filter((item) => item.status === 'proven').length / p0.length,
    byLayer,
  }
}

export function familyReadiness(assessments: CapabilityAssessment[]): FamilyReadiness[] {
  return (Object.keys(DELIVERABLE_LABELS) as DeliverableFamily[]).map((family) => {
    const scoped = assessments.filter((item) => item.serves.includes(family) && item.priority === 'P0')
    const blockedBy = scoped.filter((item) => item.status !== 'proven').map((item) => item.id)
    return {
      family,
      ready: blockedBy.length === 0,
      blockedBy,
      p0Proven: scoped.length - blockedBy.length,
      p0Total: scoped.length,
    }
  })
}

export function formatScorecard(assessments: CapabilityAssessment[]): string {
  const summary = summarizeCapabilities(assessments)
  const lines = [
    `Capacités Graphic : ${summary.proven}/${summary.total} prouvées · ${summary.partial} partielles · ${summary.planned} manquantes`,
    `Couverture P0 : ${Math.round(summary.p0Coverage * 100)} %`,
    '',
    'Livrables :',
    ...familyReadiness(assessments).map(
      (item) =>
        `  ${DELIVERABLE_LABELS[item.family].padEnd(24)} ${item.ready ? 'prêt' : 'bloqué'}  ${item.p0Proven}/${item.p0Total} P0`,
    ),
    '',
    'Manques P0 par couche :',
    ...(['vector', 'pixel', 'output', 'agent'] as CapabilityLayer[]).map((layer) => {
      const scoped = assessments.filter((item) => item.layer === layer && item.priority === 'P0' && item.status !== 'proven')
      return `  ${layer.padEnd(8)} ${scoped.length} manquant(s)${scoped.length ? ` : ${scoped.map((item) => item.id).join(', ')}` : ''}`
    }),
  ]
  return lines.join('\n')
}
