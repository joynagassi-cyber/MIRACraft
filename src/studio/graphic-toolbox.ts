import { ENGINE_PACKAGES } from './graphic-engine.ts'

/**
 * La boîte à outils du designer — et comment elle se coordonne.
 *
 * Un designer ne fait pas une affiche avec un seul outil : il enchaîne des gestes
 * (direction artistique, assets, composition, typographie, image, effets, couleur,
 * finition, contrôle, export) et chacun a ses outils. Ce fichier décrit ces gestes,
 * la technologie open source retenue pour chacun, **où** elle tourne, et **quel
 * contrôle** prouve que le résultat est bon.
 *
 * Trois règles sont appliquées par `graphic-toolbox.test.ts` :
 *   1. aucun outil ne bloque le rendu (l'IA et les services lourds sont hors boucle) ;
 *   2. aucun outil n'existe sans contrôle qualité associé ;
 *   3. toute capacité P0 est servie par au moins un outil.
 *
 * Le moteur (Skia, ADR-039) n'est pas un outil parmi d'autres : c'est la surface où
 * les outils s'appliquent. `mode: 'engine'` le désigne.
 */

export type ToolboxStage =
  | 'intention'
  | 'direction'
  | 'assets'
  | 'composition'
  | 'typography'
  | 'image'
  | 'effects'
  | 'color'
  | 'finish'
  | 'export'

/** Où tourne l'outil. `engine` = dans Skia, sur la scène. */
export type ToolMode = 'engine' | 'in-process' | 'sidecar' | 'offline' | 'external'

export type ToolboxTool = {
  id: string
  stage: ToolboxStage
  label: string
  /** Le geste du designer, en une phrase. */
  need: string
  /** Technologie open source retenue. */
  tech: string
  license: string
  mode: ToolMode
  /** Coût réel : poids, latence, dépendance. */
  cost: string
  /** Le contrôle qui prouve que le résultat tient. */
  gate: string
  /** Capacités de `graphic-capability.ts` servies. */
  serves: string[]
  /** Modèle hors boucle utilisé, s'il y en a un (voir `graphic-models.ts`). */
  model?: string
  /** Ce qui reste possible si le modèle n'est pas approuvé ou est indisponible. */
  fallback?: string
}

export type PipelineStage = {
  stage: ToolboxStage
  purpose: string
  /** Contrat d'entrée. */
  input: string
  /** Contrat de sortie, versionné dans le document. */
  output: string
  /** Une étape bloquante est dans la boucle de rendu : rien de lent n'y entre. */
  blocking: boolean
  gate: string
}

export const PIPELINE: PipelineStage[] = [
  {
    stage: 'intention',
    purpose: 'Comprendre la demande : format, public, ton, contraintes',
    input: 'demande en langage naturel',
    output: 'intention structurée (format, audience, ton, contenu obligatoire)',
    blocking: true,
    gate: 'les quatre champs sont extraits ou une clarification est demandée',
  },
  {
    stage: 'direction',
    purpose: 'Choisir la direction artistique : palette, typographie, grille',
    input: 'intention structurée + Brand System épinglé',
    output: 'direction (palette, échelle typographique, grille, densité)',
    blocking: true,
    gate: 'contraste AA calculé et hiérarchie à trois niveaux',
  },
  {
    stage: 'assets',
    purpose: 'Rassembler et préparer les matières : photos, détourages, textures',
    input: 'direction + demande',
    output: 'ressources référencées par empreinte, avec licence et provenance',
    blocking: false,
    gate: 'chaque ressource a une licence, une empreinte et une résolution utile',
  },
  {
    stage: 'composition',
    purpose: 'Placer la scène : calques, groupes, masques, fusion',
    input: 'direction + ressources',
    output: 'scène (arbre d’objets) sérialisée dans le document',
    blocking: true,
    gate: 'aucun objet hors grille sans justification, ordre de superposition explicite',
  },
  {
    stage: 'typography',
    purpose: 'Composer le texte : mesure, césure, interlignage, effets',
    input: 'scène + contenu textuel',
    output: 'blocs de texte mesurés, aucun débordement',
    blocking: true,
    gate: 'zéro débordement sur les 26 formats du registre',
  },
  {
    stage: 'image',
    purpose: 'Traiter la matière : réglages, recadrage, filtres, grain',
    input: 'ressources + scène',
    output: 'pile de réglages non destructifs attachée aux objets',
    blocking: true,
    gate: 'pile rejouable à l’identique après réouverture du document',
  },
  {
    stage: 'effects',
    purpose: 'Ajouter la finition visuelle : ombres, perspective, motifs',
    input: 'scène composée',
    output: 'effets déclarés comme nœuds de la scène',
    blocking: true,
    gate: 'effet rendu identique côté navigateur et côté serveur',
  },
  {
    stage: 'color',
    purpose: 'Maîtriser la couleur : espace, gamut, CMJN, épreuvage',
    input: 'scène finale',
    output: 'profil de sortie déclaré, conversion appliquée à l’export',
    blocking: true,
    gate: 'profil déclaré ; épreuvage annoncé comme non contractuel',
  },
  {
    stage: 'finish',
    purpose: 'Rendre le fichier imprimable : fond perdu, repères, sécurité',
    input: 'scène + format cible',
    output: 'géométrie de production (bleed 3 mm, marges, repères)',
    blocking: true,
    gate: '3 mm de fond perdu mesurés, aucun texte dans la marge de sécurité',
  },
  {
    stage: 'export',
    purpose: 'Produire les fichiers : raster, PDF, SVG, déclinaisons',
    input: 'scène validée',
    output: 'fichiers + rapport d’export à trois états',
    blocking: false,
    gate: 'aucune conformité affirmée sans preuve ; empreinte du document dans le rapport',
  },
]

export const TOOLBOX: ToolboxTool[] = [
  // ── Intention ─────────────────────────────────────────────────────────────
  {
    id: 'brief.interpret',
    stage: 'intention',
    label: 'Lecture de la demande',
    need: 'Transformer « une affiche pour le concert de samedi » en contraintes exploitables',
    tech: 'agent déterministe du dépôt, LLM optionnel à M3',
    license: 'aucune (code du produit)',
    mode: 'in-process',
    cost: 'instantané hors LLM',
    gate: 'format, public, ton et contenu extraits, sinon clarification demandée',
    serves: ['agent.ops', 'agent.structured'],
  },

  // ── Direction artistique ─────────────────────────────────────────────────
  {
    id: 'direction.palette',
    stage: 'direction',
    label: 'Palette et contraste',
    need: 'Une palette qui fonctionne, pas cinq couleurs au hasard',
    tech: 'culori (OKLCH, gamut, contraste)',
    license: 'MIT',
    mode: 'in-process',
    cost: '39 Ko, instantané',
    gate: 'contraste AA vérifié sur chaque paire texte/fond',
    serves: ['agent.ops'],
  },
  {
    id: 'direction.palette-from-image',
    stage: 'direction',
    label: 'Palette tirée d’une photo',
    need: 'Faire dériver la charte de l’affiche de l’image principale',
    tech: 'extraction de palette (quantification en k-means) sur la scène Skia',
    license: 'MIT',
    mode: 'offline',
    cost: 'quelques centaines de ms sur une image de 12 Mpx',
    gate: 'cinq couleurs dominantes, contraste recalculé après extraction',
    serves: ['agent.ops'],
  },
  {
    id: 'direction.typography-scale',
    stage: 'direction',
    label: 'Échelle typographique',
    need: 'Un titre, un sous-titre, un texte : trois niveaux lisibles',
    tech: 'règles du produit sur métriques de police (Skia / SkParagraph)',
    license: 'BSD-3-Clause',
    mode: 'engine',
    cost: 'inclus dans le moteur',
    gate: 'rapport d’échelle ≥ 1,25 entre niveaux, hiérarchie vérifiée',
    serves: ['type.paragraph', 'type.fit'],
  },
  {
    id: 'direction.grid',
    stage: 'direction',
    label: 'Grille et hiérarchie',
    need: 'Une composition tenue, pas un collage',
    tech: 'règles de grille du produit (colonnes, marges optiques, point focal)',
    license: 'aucune (code du produit)',
    mode: 'in-process',
    cost: 'instantané',
    gate: 'aucun objet hors grille sans justification déclarée',
    serves: ['agent.ops'],
  },
  {
    id: 'direction.reference',
    stage: 'direction',
    label: 'Lecture d’une référence',
    need: 'Retrouver l’esprit d’une affiche fournie par le client',
    tech: 'CLIP (embeddings) via ONNX Runtime, résultat mis en cache par empreinte',
    license: 'MIT',
    mode: 'offline',
    cost: 'modèle ~350 Mo, 200–600 ms par image, pré-calculé hors rendu',
    gate: 'seuil de similarité déclaré ; une référence n’est jamais copiée',
    serves: ['agent.ops'],
    model: 'clip-vit-l14',
    fallback: 'aucune analyse automatique : la direction est choisie par l’utilisateur',
  },

  // ── Assets ────────────────────────────────────────────────────────────────
  {
    id: 'assets.import',
    stage: 'assets',
    label: 'Importer une photo',
    need: 'Utiliser la photo du client sans mauvaise surprise à l’impression',
    tech: 'sharp (EXIF, ICC, redimensionnement)',
    license: 'Apache-2.0',
    mode: 'sidecar',
    cost: '60–150 ms par image, libvips en LGPL-2.1 transitive',
    gate: 'orientation EXIF appliquée, DPI effectif calculé à la taille placée',
    serves: ['pixel.import'],
  },
  {
    id: 'assets.cutout',
    stage: 'assets',
    label: 'Détourage de sujet',
    need: 'Sortir le produit ou la personne de son fond en un clic',
    tech: 'rembg / BiRefNet via ONNX Runtime',
    license: 'MIT',
    mode: 'sidecar',
    cost: 'modèle ~40–170 Mo, 300 ms à 2 s selon la taille',
    gate: 'masque alpha conservé et corrigeable au pinceau, original intact',
    serves: ['pixel.mask'],
    model: 'birefnet-general',
    fallback: 'masque peint au pinceau : l’utilisateur détoure à la main, le produit ne bloque pas',
  },
  {
    id: 'assets.upscale',
    stage: 'assets',
    label: 'Agrandissement',
    need: 'Sauver une image trop petite pour un A3 à 300 dpi',
    tech: 'Real-ESRGAN via ONNX Runtime',
    license: 'BSD-3-Clause',
    mode: 'sidecar',
    cost: '1–4 s par image, GPU conseillé',
    gate: 'résolution effective ≥ 300 dpi au format, sinon avertissement explicite',
    serves: ['pixel.import', 'out.dpi-guard'],
    model: 'realesr-general-x4v3',
    fallback: 'redimensionnement bicubique, avec avertissement de résolution insuffisante',
  },
  {
    id: 'assets.inpaint',
    stage: 'assets',
    label: 'Effacer un élément',
    need: 'Retirer un passant, un logo parasite, un fil',
    tech: 'LaMa (inpainting) via ONNX Runtime',
    license: 'Apache-2.0',
    mode: 'sidecar',
    cost: '1–5 s, résultat stocké comme calque séparé',
    gate: 'l’original reste dans le document : retouche non destructive',
    serves: ['pixel.adjust'],
    model: 'big-lama',
    fallback: 'aucun : l’outil est désactivé si le modèle n’est pas approuvé, le reste du studio fonctionne',
  },
  {
    id: 'assets.vectorize',
    stage: 'assets',
    label: 'Vectoriser',
    need: 'Récupérer un logo en scan et le manipuler comme un tracé',
    tech: 'VTracer',
    license: 'MIT',
    mode: 'sidecar',
    cost: '< 1 s pour un logo simple',
    gate: 'chemins éditables (points et poignées), pas une bouillie de points',
    serves: ['vector.bezier'],
    model: 'vtracer',
    fallback: 'aucun : import du bitmap tel quel, sans tracé éditable',
  },
  {
    id: 'assets.texture',
    stage: 'assets',
    label: 'Textures procédurales',
    need: 'Grain, papier, bruit pour que l’affiche ne sente pas le fichier numérique',
    tech: 'shaders de bruit Skia (Perlin, fractal)',
    license: 'BSD-3-Clause',
    mode: 'engine',
    cost: 'inclus, rendu GPU/CPU selon la surface',
    gate: 'même graine = même texture : déterminisme vérifié',
    serves: ['pixel.adjust'],
  },
  {
    id: 'assets.icons',
    stage: 'assets',
    label: 'Pictogrammes',
    need: 'Des icônes cohérentes sans dessiner chacune',
    tech: 'Lucide (jeu d’icônes, déjà dans le produit)',
    license: 'ISC',
    mode: 'in-process',
    cost: 'tree-shaké, quelques Ko',
    gate: 'même épaisseur de trait et même taille optique que la grille',
    serves: ['vector.bezier'],
  },

  // ── Composition et édition ────────────────────────────────────────────────
  {
    id: 'edit.pen',
    stage: 'composition',
    label: 'Plume et Bézier',
    need: 'Dessiner une forme exacte, la retoucher point par point',
    tech: 'Chemins Skia (MoveFromSVGString, MakeFromOp)',
    license: 'BSD-3-Clause',
    mode: 'engine',
    cost: 'inclus',
    gate: 'édition des points et poignées, booléens exacts',
    serves: ['vector.bezier'],
  },
  {
    id: 'edit.transform',
    stage: 'composition',
    label: 'Transformer',
    need: 'Déplacer, tourner, mettre à l’échelle, opacifier',
    tech: 'matrices Skia, appliquées à la scène',
    license: 'BSD-3-Clause',
    mode: 'engine',
    cost: 'inclus',
    gate: 'transformation stockée dans le document, pas aplatie',
    serves: ['vector.transform', 'vector.opacity'],
  },
  {
    id: 'edit.gradient',
    stage: 'composition',
    label: 'Dégradés et shaders',
    need: 'Un fond vivant, un titre en dégradé, un halo',
    tech: 'Shaders Skia (linéaire, radial, balayage, image)',
    license: 'BSD-3-Clause',
    mode: 'engine',
    cost: 'inclus',
    gate: 'dégradé exporté à l’identique en PNG et PDF',
    serves: ['vector.gradient'],
  },
  {
    id: 'edit.layers',
    stage: 'composition',
    label: 'Calques et groupes',
    need: 'Organiser sans se perdre, isoler un effet',
    tech: 'arbre de scène + saveLayer Skia',
    license: 'BSD-3-Clause',
    mode: 'engine',
    cost: 'inclus',
    gate: 'ordre de superposition explicite et sérialisé',
    serves: ['vector.group'],
  },
  {
    id: 'edit.mask',
    stage: 'composition',
    label: 'Masques',
    need: 'Mettre une photo dans un titre, découper proprement',
    tech: 'clipPath, shader-mask et masque alpha Skia',
    license: 'BSD-3-Clause',
    mode: 'engine',
    cost: 'inclus',
    gate: 'masque conservé à l’export, jamais rastérisé à la volée',
    serves: ['vector.mask'],
  },
  {
    id: 'edit.blend',
    stage: 'composition',
    label: 'Modes de fusion',
    need: 'Un rendu « imprimé » plutôt que des aplats posés côte à côte',
    tech: 'Skia : Porter-Duff + modes séparables et non séparables',
    license: 'BSD-3-Clause',
    mode: 'engine',
    cost: 'inclus',
    gate: 'rendu identique navigateur/serveur (parité ≤ 2 % de pixels)',
    serves: ['vector.opacity'],
  },
  {
    id: 'edit.history',
    stage: 'composition',
    label: 'Annuler / rétablir',
    need: 'Essayer sans risque',
    tech: 'journal d’opérations du produit',
    license: 'aucune (code du produit)',
    mode: 'in-process',
    cost: 'mémoire proportionnelle aux opérations, pas aux pixels',
    gate: 'toute mutation est réversible et rejouable',
    serves: ['vector.history'],
  },
  {
    id: 'edit.crop',
    stage: 'image',
    label: 'Recadrage',
    need: 'Cadrer sans perdre l’original',
    tech: 'transformation d’image de la scène',
    license: 'BSD-3-Clause',
    mode: 'engine',
    cost: 'inclus',
    gate: 'cadre et redressement stockés, original conservé',
    serves: ['pixel.crop'],
  },

  // ── Typographie ───────────────────────────────────────────────────────────
  {
    id: 'type.paragraph',
    stage: 'typography',
    label: 'Paragraphe mesuré',
    need: 'Un texte long qui se compose correctement, pas un pavé qui déborde',
    tech: 'SkParagraph (shaping HarfBuzz, mesures, justification)',
    license: 'BSD-3-Clause',
    mode: 'engine',
    cost: 'inclus, mesuré à 1 976 px de ligne sur 2 000',
    gate: 'zéro débordement sur les 26 formats',
    serves: ['type.paragraph', 'type.fit'],
  },
  {
    id: 'type.hyphen',
    stage: 'typography',
    label: 'Césure FR/EN',
    need: 'Éviter les lignes creuses et les mots coupés n’importe où',
    tech: 'hyphen (motifs TeX)',
    license: 'ISC',
    mode: 'in-process',
    cost: '40 Ko',
    gate: 'pas de coupure sur deux lettres, pas de veuve ni d’orpheline',
    serves: ['type.paragraph'],
  },
  {
    id: 'type.effects',
    stage: 'typography',
    label: 'Effets de texte',
    need: 'Un titre qui prend toute la surface, cintré, découpé, contouré',
    tech: 'glyphes convertis en chemins par Skia, puis transformations du produit',
    license: 'BSD-3-Clause',
    mode: 'engine',
    cost: 'inclus',
    gate: 'le texte reste éditable : on déforme des chemins, pas un bitmap',
    serves: ['vector.bezier', 'vector.mask'],
  },
  {
    id: 'type.variable',
    stage: 'typography',
    label: 'Polices variables',
    need: 'Un seul fichier pour dix graisses, et une graisse exacte',
    tech: 'axes variables Skia, instance figée dans le document',
    license: 'BSD-3-Clause',
    mode: 'engine',
    cost: 'inclus ; une police variable remplace plusieurs fichiers',
    gate: 'l’instance (poids, largeur) est écrite dans le document, pas dans l’interface',
    serves: ['type.paragraph'],
  },
  {
    id: 'type.embed',
    stage: 'typography',
    label: 'Polices à l’export',
    need: 'Que l’imprimeur n’ait jamais à installer la police',
    tech: 'sous-ensemble de police dans le PDF Skia',
    license: 'MIT',
    mode: 'engine',
    cost: 'inclus',
    gate: 'PDF vérifié : police sous-ensemblée présente, aucun texte en image',
    serves: ['type.embed'],
  },

  // ── Image ─────────────────────────────────────────────────────────────────
  {
    id: 'image.adjust',
    stage: 'image',
    label: 'Réglages photo',
    need: 'Exposition, contraste, niveaux, courbes, saturation — comme dans Photoshop',
    tech: 'filtres de couleur Skia + tables de correspondance',
    license: 'BSD-3-Clause',
    mode: 'engine',
    cost: 'inclus, GPU si disponible',
    gate: 'pile de réglages dans le document, rejouable à l’identique',
    serves: ['pixel.adjust'],
  },
  {
    id: 'image.lut',
    stage: 'image',
    label: 'Looks cinéma (.cube)',
    need: 'Appliquer une ambiance colorée cohérente à toute l’affiche',
    tech: 'lecteur LUT du produit + filtre Skia',
    license: 'aucune (code du produit)',
    mode: 'in-process',
    cost: 'LUT de 1 à 5 Mo selon la résolution',
    gate: 'LUT référencée par empreinte, donc reproductible',
    serves: ['pixel.adjust'],
  },
  {
    id: 'image.filters',
    stage: 'image',
    label: 'Flou, netteté, déplacement',
    need: 'Profondeur, dynamisme, effet de mouvement',
    tech: 'graphe SkImageFilter (blur, matrix, displacement, morphology)',
    license: 'BSD-3-Clause',
    mode: 'engine',
    cost: 'coût GPU/CPU proportionnel au rayon',
    gate: 'filtre déclaré comme nœud, jamais appliqué en dur sur les pixels',
    serves: ['pixel.adjust'],
  },
  {
    id: 'image.grain',
    stage: 'image',
    label: 'Grain, halftone, bichromie',
    need: 'Une matière d’impression, pas un rendu écran',
    tech: 'shaders Skia + modes de fusion',
    license: 'BSD-3-Clause',
    mode: 'engine',
    cost: 'inclus',
    gate: 'densité et trame mesurées à la résolution de sortie',
    serves: ['pixel.adjust'],
  },

  // ── Effets ────────────────────────────────────────────────────────────────
  {
    id: 'effects.shadow',
    stage: 'effects',
    label: 'Ombres et lueurs',
    need: 'Détacher un élément, sans halo sale',
    tech: 'SkImageFilter (blur + offset + blend)',
    license: 'BSD-3-Clause',
    mode: 'engine',
    cost: 'inclus',
    gate: 'rayon borné par la taille de l’objet, pas de frange',
    serves: ['vector.opacity'],
  },
  {
    id: 'effects.perspective',
    stage: 'effects',
    label: 'Perspective et mockup',
    need: 'Voir l’affiche sur un mur, une bâche, un écran',
    tech: 'matrices de projection Skia sur quad cible',
    license: 'BSD-3-Clause',
    mode: 'engine',
    cost: 'inclus',
    gate: 'les quatre coins du quad sont respectés, pas d’approximation',
    serves: ['vector.transform'],
  },
  {
    id: 'effects.pattern',
    stage: 'effects',
    label: 'Motifs et répétition',
    need: 'Un fond à motifs qui se raccorde sans couture',
    tech: 'tiling Skia + génération du produit',
    license: 'BSD-3-Clause',
    mode: 'engine',
    cost: 'inclus',
    gate: 'raccord invisible vérifié par comparaison de bord',
    serves: ['vector.gradient'],
  },

  // ── Couleur ───────────────────────────────────────────────────────────────
  {
    id: 'color.space',
    stage: 'color',
    label: 'Espaces et gamut',
    need: 'Un orange qui reste un orange sur écran large gamut',
    tech: 'culori + espaces colorimétriques Skia',
    license: 'MIT',
    mode: 'in-process',
    cost: '39 Ko',
    gate: 'hors gamut signalé, conversion tracée',
    serves: ['agent.ops'],
  },
  {
    id: 'color.cmyk',
    stage: 'color',
    label: 'CMJN et profils',
    need: 'Un fichier qui ne vire pas au vert chez l’imprimeur',
    tech: 'LittleCMS (lcms-wasm)',
    license: 'MIT',
    mode: 'engine',
    cost: '565 Ko',
    gate: 'profil de sortie déclaré dans le rapport d’export',
    serves: ['out.pdfx'],
  },
  {
    id: 'color.proof',
    stage: 'color',
    label: 'Épreuvage écran',
    need: 'Voir approximativement le rendu imprimé',
    tech: 'LittleCMS (simulation de profil)',
    license: 'MIT',
    mode: 'in-process',
    cost: 'instantané',
    gate: 'affiché comme non contractuel, jamais comme une garantie',
    serves: ['out.pdfx'],
  },

  // ── Finition ──────────────────────────────────────────────────────────────
  {
    id: 'finish.bleed',
    stage: 'finish',
    label: 'Fond perdu et repères',
    need: 'Un fichier que l’imprimeur accepte sans le renvoyer',
    tech: 'géométrie de production du produit',
    license: 'aucune (code du produit)',
    mode: 'in-process',
    cost: 'instantané',
    gate: '3 mm de fond perdu mesurés, traits de coupe présents',
    serves: ['out.print'],
  },
  {
    id: 'finish.safe-area',
    stage: 'finish',
    label: 'Zones de sécurité',
    need: 'Aucun texte mangé par un bord ou par l’interface d’un réseau',
    tech: 'registre des formats (26 formats avec marges propres)',
    license: 'aucune (code du produit)',
    mode: 'in-process',
    cost: 'instantané',
    gate: 'aucun texte dans la marge de sécurité du format',
    serves: ['out.print'],
  },
  {
    id: 'finish.dpi',
    stage: 'finish',
    label: 'Garde 300 dpi',
    need: 'Savoir avant l’envoi qu’une image ne suivra pas',
    tech: 'calcul pixels / taille placée',
    license: 'aucune (code du produit)',
    mode: 'in-process',
    cost: 'instantané',
    gate: 'toute image sous 300 dpi est signalée, pas corrigée en silence',
    serves: ['out.dpi-guard'],
  },
  {
    id: 'finish.parity',
    stage: 'finish',
    label: 'Contrôle d’aperçu',
    need: 'Savoir si ce que je vois à l’écran sortira tel quel',
    tech: 'banc de parité pixel du produit (scène identique, deux rendus)',
    license: 'aucune (code du produit)',
    mode: 'in-process',
    cost: 'environ une seconde par page',
    gate: 'écart au-delà du seuil = export bloqué, pas de « ça a l’air bon »',
    serves: ['preview.parity'],
  },
  {
    id: 'finish.preflight',
    stage: 'finish',
    label: 'Contrôle final',
    need: 'Un rapport lisible avant de livrer',
    tech: 'rapport à trois états du produit',
    license: 'aucune (code du produit)',
    mode: 'in-process',
    cost: 'instantané',
    gate: 'aucune conformité affirmée sans preuve tierce (PDF/X jamais certifié)',
    serves: ['out.pdfx'],
  },

  // ── Export ────────────────────────────────────────────────────────────────
  {
    id: 'export.raster',
    stage: 'export',
    label: 'PNG / JPG',
    need: 'Un fichier pour le web et un pour l’impression, à la bonne résolution',
    tech: 'skia-canvas (rastérisation serveur)',
    license: 'MIT',
    mode: 'engine',
    cost: '30 Mo de binaire natif par plateforme, jamais envoyé au client',
    gate: 'DPI exact demandé, colorimétrie correcte',
    serves: ['out.raster'],
  },
  {
    id: 'export.pdf',
    stage: 'export',
    label: 'PDF vectoriel',
    need: 'Un PDF qui s’imprime net, à n’importe quelle taille',
    tech: 'backend PDF de Skia',
    license: 'MIT',
    mode: 'engine',
    cost: 'inclus côté serveur (absent de la build WASM)',
    gate: 'texte vectoriel et police embarquée, pas de rasterisation',
    serves: ['out.pdfx'],
  },
  {
    id: 'export.svg',
    stage: 'export',
    label: 'SVG',
    need: 'Un fichier vectoriel réutilisable ailleurs',
    tech: 'sérialiseur de scène du produit',
    license: 'aucune (code du produit)',
    mode: 'engine',
    cost: 'instantané',
    gate: 'SVG valide, sans artefact d’interface, rééditable',
    serves: ['out.svg'],
  },
  {
    id: 'export.variants',
    stage: 'export',
    label: 'Déclinaisons',
    need: 'Une affiche et ses 20 formats sociaux sans redessiner',
    tech: 'ancrages relatifs du produit',
    license: 'aucune (code du produit)',
    mode: 'in-process',
    cost: 'une passe par format',
    gate: 'un document → les 26 formats du registre, sans retouche manuelle',
    serves: ['out.multisize'],
  },
]

const ENGINE_PACKAGE_SET = new Set(ENGINE_PACKAGES.map((item) => item.package))

export function toolsByStage(stage: ToolboxStage): ToolboxTool[] {
  return TOOLBOX.filter((tool) => tool.stage === stage)
}

export function sidecarTools(): ToolboxTool[] {
  return TOOLBOX.filter((tool) => tool.mode === 'sidecar' || tool.mode === 'external')
}

export function blockingStages(): ToolboxStage[] {
  return PIPELINE.filter((stage) => stage.blocking).map((stage) => stage.stage)
}

export type ToolboxSummary = {
  stages: number
  tools: number
  byMode: Record<ToolMode, number>
  enginePackages: number
  toolsWithoutGate: string[]
  toolsInBlockingStageWithoutEngine: string[]
}

export function summarizeToolbox(): ToolboxSummary {
  const byMode = { engine: 0, 'in-process': 0, sidecar: 0, offline: 0, external: 0 } as Record<ToolMode, number>
  for (const tool of TOOLBOX) byMode[tool.mode] += 1
  const blocking = new Set(blockingStages())
  return {
    stages: PIPELINE.length,
    tools: TOOLBOX.length,
    byMode,
    enginePackages: ENGINE_PACKAGE_SET.size,
    toolsWithoutGate: TOOLBOX.filter((tool) => tool.gate.trim().length < 20).map((tool) => tool.id),
    toolsInBlockingStageWithoutEngine: TOOLBOX.filter(
      (tool) => blocking.has(tool.stage) && (tool.mode === 'sidecar' || tool.mode === 'external'),
    ).map((tool) => tool.id),
  }
}
