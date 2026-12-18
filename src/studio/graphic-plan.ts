import { GRAPHIC_CAPABILITIES } from './graphic-capability.ts'
import { TOOLBOX } from './graphic-toolbox.ts'

/**
 * Plan de codage du Graphic Studio — la contrepartie exécutable de l'architecture.
 *
 * Une architecture qui n'est pas découpée en tâches vérifiables reste un schéma.
 * Ici chaque tâche porte : les fichiers qu'elle crée ou remplace, les capacités
 * du contrat qu'elle fait passer `proven`, les outils de la boîte qu'elle branche,
 * et **le critère de sortie** qui autorise à la considérer comme finie.
 *
 * `graphic-plan.test.ts` refuse : une capacité sans tâche, une tâche sans critère,
 * une dépendance inexistante ou circulaire, un fichier cible hors périmètre.
 */

export type PhaseId = 'P0' | 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6' | 'P7'

export type TaskSize = 'S' | 'M' | 'L'

export type PlanTask = {
  id: string
  phase: PhaseId
  title: string
  /** Fichiers créés ou remplacés. Les chemins sont relatifs à la racine du dépôt. */
  targets: string[]
  /** Capacités de `graphic-capability.ts` que la tâche rend prouvables. */
  capabilities: string[]
  /** Outils de `graphic-toolbox.ts` branchés par la tâche. */
  tools: string[]
  /** Ce qui doit être vrai pour dire la tâche finie. */
  gate: string
  size: TaskSize
  dependsOn: string[]
}

export type PlanPhase = {
  id: PhaseId
  title: string
  goal: string
  /** Critère de sortie de la phase entière. */
  exit: string
  /** Vrai si la phase bloque tout le reste. */
  blocking: boolean
}

export const PLAN_PHASES: PlanPhase[] = [
  {
    id: 'P0',
    title: 'Scène et parité',
    goal: 'Sortir le document du rendu : une scène pure, un rendu serveur, une mesure de parité',
    exit: 'écart de pixels ≤ 2 % sur trois formats entre le rendu de référence et le rendu serveur',
    blocking: true,
  },
  {
    id: 'P1',
    title: 'Moteur navigateur',
    goal: 'Rendre la même scène dans CanvasKit et remplacer le rendu DOM sur l’artboard',
    exit: 'édition interactive sur 26 formats, repli SVG conservé si le WASM ne charge pas',
    blocking: true,
  },
  {
    id: 'P2',
    title: 'Composition vectorielle',
    goal: 'Atteindre le niveau Illustrator : chemins réels, calques, masques, fusion, booléens',
    exit: 'les 6 capacités vectorielles P0 sont `proven` et survivent à l’export',
    blocking: false,
  },
  {
    id: 'P3',
    title: 'Typographie tenue',
    goal: 'Mesurer, césurer, ajuster, embarquer — sans jamais déborder',
    exit: 'zéro débordement mesuré sur 26 formats, polices embarquées à l’export',
    blocking: false,
  },
  {
    id: 'P4',
    title: 'Image et effets',
    goal: 'Atteindre le niveau Photoshop utile : réglages non destructifs, filtres, grain, masques',
    exit: 'une photo importée, retouchée et réouverte est identique ; 6/6 capacités photo P0 prouvées',
    blocking: false,
  },
  {
    id: 'P5',
    title: 'Couleur et impression',
    goal: 'Produire un fichier de production honnête : profil, fond perdu, PDF, contrôle',
    exit: '26 formats × 3 contrôles d’impression verts, aucune conformité PDF/X affirmée',
    blocking: false,
  },
  {
    id: 'P6',
    title: 'Modèles hors boucle',
    goal: 'Brancher détourage, agrandissement, effacement, vectorisation sans bloquer le rendu',
    exit: 'chaque modèle a une empreinte épinglée ou l’outil est désactivé avec un repli utilisable',
    blocking: false,
  },
  {
    id: 'P7',
    title: 'Déclinaisons et nettoyage',
    goal: 'Un document, 26 sorties, et une pile sans dépendance morte',
    exit: '1 document → 26 formats ; plus aucun paquet WASM inutilisé ni gateway orphelin',
    blocking: false,
  },
]

export const PLAN_TASKS: PlanTask[] = [
  // ── P0 — Scène et parité ──────────────────────────────────────────────────
  {
    id: 'P0.1',
    phase: 'P0',
    title: 'Types de scène et construction pure depuis le document',
    targets: ['src/studio/scene/scene.ts', 'src/studio/scene/build-scene.ts', 'src/studio/scene/build-scene.test.ts'],
    capabilities: ['agent.structured', 'vector.group'],
    tools: ['edit.layers'],
    gate: 'buildScene(document) est pure, déterministe, et l’arbre de scène est sérialisable',
    size: 'M',
    dependsOn: [],
  },
  {
    id: 'P0.2',
    phase: 'P0',
    title: 'Rendu de référence serveur (skia-canvas) de la scène',
    targets: ['src/studio/scene/render-skia.server.ts', 'src/studio/scene/render-skia.server.test.ts'],
    capabilities: ['out.raster', 'vector.transform', 'vector.opacity', 'vector.gradient'],
    tools: ['export.raster', 'edit.transform', 'edit.gradient'],
    gate: 'une scène de démonstration produit un PNG non vide, au DPI demandé, sans navigateur',
    size: 'M',
    dependsOn: ['P0.1'],
  },
  {
    id: 'P0.3',
    phase: 'P0',
    title: 'Banc de parité pixel entre deux rendus',
    targets: ['src/studio/parity/pixel-diff.ts', 'src/studio/parity/pixel-diff.test.ts', 'scripts/parity-bench.mjs'],
    capabilities: ['out.deterministic', 'preview.parity'],
    tools: ['export.raster'],
    gate: 'le banc mesure un écart de pixels et échoue au-delà de 2 % ; deux rendus identiques donnent 0',
    size: 'M',
    dependsOn: ['P0.2'],
  },
  {
    id: 'P0.4',
    phase: 'P0',
    title: 'Rapport de parité sur trois formats du registre',
    targets: ['src/studio/parity/parity-report.ts', 'src/studio/parity/parity-report.test.ts'],
    capabilities: ['out.deterministic', 'agent.structured'],
    tools: ['export.raster'],
    gate: 'affiche A3, post carré et bannière : écart documenté par format, jamais affirmé sans mesure',
    size: 'S',
    dependsOn: ['P0.3'],
  },

  // ── P1 — Moteur navigateur ────────────────────────────────────────────────
  {
    id: 'P1.1',
    phase: 'P1',
    title: 'Chargement paresseux de CanvasKit',
    targets: ['src/studio/scene/canvaskit-loader.ts', 'src/studio/scene/canvaskit-loader.test.ts'],
    capabilities: ['out.raster'],
    tools: ['export.raster'],
    gate: 'le bundle navigateur ne charge pas le WASM avant le premier rendu ; l’échec de chargement est récupérable',
    size: 'S',
    dependsOn: ['P0.4'],
  },
  {
    id: 'P1.2',
    phase: 'P1',
    title: 'Rendu navigateur de la même scène',
    targets: ['src/studio/scene/render-canvaskit.client.ts'],
    capabilities: ['out.raster', 'vector.blend', 'vector.mask'],
    tools: ['edit.blend', 'edit.mask'],
    gate: 'la scène de P0.2 rendue dans CanvasKit donne le même écart mesuré par P0.3',
    size: 'L',
    dependsOn: ['P1.1'],
  },
  {
    id: 'P1.3',
    phase: 'P1',
    title: 'Artboard branché sur la scène, avec repli SVG',
    targets: ['src/workspace/StudioWorkspace.tsx', 'src/studio/scene/artboard-surface.ts'],
    capabilities: ['agent.ops'],
    tools: ['edit.transform'],
    gate: 'si le moteur n’est pas disponible, l’artboard SVG reste fonctionnel et le dit',
    size: 'L',
    dependsOn: ['P1.2'],
  },
  {
    id: 'P1.4',
    phase: 'P1',
    title: 'Interaction : sélection, transformation, hit-test',
    targets: ['src/studio/scene/hit-test.ts', 'src/studio/scene/hit-test.test.ts', 'src/studio/scene/handles.ts'],
    capabilities: ['vector.transform', 'vector.history'],
    tools: ['edit.transform', 'edit.history'],
    gate: 'sélectionner, déplacer, tourner et annuler sur les 26 formats sans perdre l’état du document',
    size: 'L',
    dependsOn: ['P1.3'],
  },

  // ── P2 — Composition vectorielle ──────────────────────────────────────────
  {
    id: 'P2.1',
    phase: 'P2',
    title: 'Chemins réels : commandes, édition de points, poignées',
    targets: ['src/studio/scene/path.ts', 'src/studio/scene/path.test.ts', 'src/studio/scene/path-editor.ts'],
    capabilities: ['vector.bezier', 'vector.stroke'],
    tools: ['edit.pen'],
    gate: 'un chemin importé se relit à l’identique, ses points se déplacent, l’export ne le triangule plus',
    size: 'L',
    dependsOn: ['P1.4'],
  },
  {
    id: 'P2.2',
    phase: 'P2',
    title: 'Arbre de calques et groupes (document v2, migration incluse)',
    targets: ['src/workspace/model.ts', 'src/studio/graphic-document.ts', 'src/studio/scene/migrate-v1-v2.ts'],
    capabilities: ['vector.group', 'vector.history'],
    tools: ['edit.layers'],
    gate: 'les documents v1 existants se chargent sans perte et sans réécriture silencieuse',
    size: 'L',
    dependsOn: ['P2.1'],
  },
  {
    id: 'P2.3',
    phase: 'P2',
    title: 'Masques : clip, alpha, masque de luminance',
    targets: ['src/studio/scene/mask.ts', 'src/studio/scene/mask.test.ts'],
    capabilities: ['vector.mask', 'pixel.mask'],
    tools: ['edit.mask'],
    gate: 'le masque survit à l’export PNG et PDF, jamais aplati à la volée',
    size: 'M',
    dependsOn: ['P2.2'],
  },
  {
    id: 'P2.4',
    phase: 'P2',
    title: 'Modes de fusion et isolation de groupe',
    targets: ['src/studio/scene/blend.ts', 'src/studio/scene/blend.test.ts'],
    capabilities: ['vector.blend', 'vector.opacity'],
    tools: ['edit.blend'],
    gate: 'multiply, screen et soft-light donnent le même résultat dans les deux rendus',
    size: 'M',
    dependsOn: ['P2.3'],
  },
  {
    id: 'P2.5',
    phase: 'P2',
    title: 'Opérations booléennes',
    targets: ['src/studio/scene/boolean.ts', 'src/studio/scene/boolean.test.ts'],
    capabilities: ['vector.boolean'],
    tools: ['edit.pen'],
    gate: 'union, soustraction et intersection produisent un chemin éditable, pas un bitmap',
    size: 'M',
    dependsOn: ['P2.1'],
  },

  // ── P3 — Typographie ──────────────────────────────────────────────────────
  {
    id: 'P3.1',
    phase: 'P3',
    title: 'Moteur de texte : mesure, mise en ligne, cache par empreinte',
    targets: ['src/studio/text/layout.ts', 'src/studio/text/layout.test.ts'],
    capabilities: ['type.paragraph', 'type.fit'],
    tools: ['type.paragraph', 'direction.typography-scale'],
    gate: 'la mesure est identique dans les deux rendus et mise en cache par (empreinte doc, version moteur)',
    size: 'L',
    dependsOn: ['P2.4'],
  },
  {
    id: 'P3.2',
    phase: 'P3',
    title: 'Césure française et anglaise',
    targets: ['src/studio/text/hyphenate.ts', 'src/studio/text/hyphenate.test.ts'],
    capabilities: ['type.paragraph'],
    tools: ['type.hyphen'],
    gate: 'aucune coupure sur deux lettres, aucun mot coupé sans trait d’union',
    size: 'S',
    dependsOn: ['P3.1'],
  },
  {
    id: 'P3.3',
    phase: 'P3',
    title: 'Ajustement mesuré et refus explicite',
    targets: ['src/studio/text/fit.ts', 'src/studio/text/fit.test.ts'],
    capabilities: ['type.fit'],
    tools: ['type.paragraph'],
    gate: 'en cas d’impossibilité, le produit refuse et explique, il ne réduit pas en silence',
    size: 'S',
    dependsOn: ['P3.2'],
  },
  {
    id: 'P3.4',
    phase: 'P3',
    title: 'Polices variables, effets de texte, embarquement',
    targets: ['src/studio/text/variable-fonts.ts', 'src/studio/text/text-effects.ts', 'src/studio/text/embed.test.ts'],
    capabilities: ['type.embed', 'type.onpath'],
    tools: ['type.effects', 'type.variable', 'type.embed'],
    gate: 'le PDF exporté contient une police sous-ensemblée et aucun texte rasterisé',
    size: 'M',
    dependsOn: ['P3.3'],
  },

  // ── P4 — Image et effets ──────────────────────────────────────────────────
  {
    id: 'P4.1',
    phase: 'P4',
    title: 'Ingestion normalisée : EXIF, ICC, DPI effectif',
    targets: ['src/studio/image/ingest.ts', 'src/studio/image/ingest.test.ts'],
    capabilities: ['pixel.import', 'out.dpi-guard'],
    tools: ['assets.import', 'finish.dpi'],
    gate: 'une photo mal orientée arrive droite, et son DPI effectif est calculé à la taille placée',
    size: 'M',
    dependsOn: ['P3.4'],
  },
  {
    id: 'P4.2',
    phase: 'P4',
    title: 'Pile de réglages non destructifs et LUT',
    targets: ['src/studio/image/adjustments.ts', 'src/studio/image/lut.ts', 'src/studio/image/adjustments.test.ts'],
    capabilities: ['pixel.adjust', 'pixel.crop'],
    tools: ['image.adjust', 'image.lut', 'edit.crop'],
    gate: 'rouvrir le document après sauvegarde redonne exactement le même rendu',
    size: 'L',
    dependsOn: ['P4.1'],
  },
  {
    id: 'P4.3',
    phase: 'P4',
    title: 'Filtres et matières : flou, netteté, déplacement, grain, halftone',
    targets: ['src/studio/image/filters.ts', 'src/studio/image/textures.ts', 'src/studio/image/filters.test.ts'],
    capabilities: ['pixel.filters'],
    tools: ['image.filters', 'image.grain', 'assets.texture'],
    gate: 'même graine et même paramètres donnent un rendu identique entre les deux moteurs',
    size: 'L',
    dependsOn: ['P4.2'],
  },
  {
    id: 'P4.4',
    phase: 'P4',
    title: 'Masque alpha, pinceau de correction, détourage corrigeable',
    targets: ['src/studio/image/alpha-mask.ts', 'src/studio/image/brush.ts'],
    capabilities: ['pixel.mask'],
    tools: ['edit.mask'],
    gate: 'le masque se corrige au pinceau sans détruire l’image d’origine',
    size: 'M',
    dependsOn: ['P4.3'],
  },

  // ── P5 — Couleur et impression ────────────────────────────────────────────
  {
    id: 'P5.1',
    phase: 'P5',
    title: 'Chaîne ICC et conversion CMJN',
    targets: ['src/studio/color/icc.ts', 'src/studio/color/icc.test.ts'],
    capabilities: ['pixel.cmyk'],
    tools: ['color.cmyk', 'color.proof'],
    gate: 'un profil de sortie déclaré est appliqué et tracé ; l’épreuvage est annoncé non contractuel',
    size: 'M',
    dependsOn: ['P4.4'],
  },
  {
    id: 'P5.2',
    phase: 'P5',
    title: 'Inventaire des profils ICC redistribuables',
    targets: ['src/studio/color/profiles.ts', 'docs/miracraft/integration/icc-profiles.md'],
    capabilities: ['pixel.cmyk'],
    tools: ['color.cmyk'],
    gate: 'chaque profil livré a une licence de redistribution écrite ; aucun profil non documenté',
    size: 'S',
    dependsOn: ['P5.1'],
  },
  {
    id: 'P5.3',
    phase: 'P5',
    title: 'Géométrie de production : fond perdu, marges, repères',
    targets: ['src/studio/print/imposition.ts', 'src/studio/print/imposition.test.ts'],
    capabilities: ['out.print'],
    tools: ['finish.bleed', 'finish.safe-area'],
    gate: '3 mm de fond perdu et repères mesurés sur les 26 formats, aucun texte en marge',
    size: 'M',
    dependsOn: ['P5.2'],
  },
  {
    id: 'P5.4',
    phase: 'P5',
    title: 'PDF de production et chemin OutputIntent',
    targets: ['src/server/render/pdf.ts', 'src/server/render/pdf.test.ts'],
    capabilities: ['out.pdfx', 'out.svg'],
    tools: ['export.pdf', 'export.svg'],
    gate: 'PDF vectoriel avec police embarquée ; en RVB déclaré tant qu’aucun OutputIntent vérifié',
    size: 'L',
    dependsOn: ['P5.3'],
  },
  {
    id: 'P5.5',
    phase: 'P5',
    title: 'Préflight connecté au rapport à trois états',
    targets: ['src/studio/graphic-export-report.ts', 'src/studio/print/preflight.test.ts'],
    capabilities: ['out.print', 'out.pdfx'],
    tools: ['finish.preflight', 'finish.dpi'],
    gate: 'aucune conformité affirmée sans preuve tierce ; les contrôles non exécutés restent `unverified`',
    size: 'M',
    dependsOn: ['P5.4'],
  },

  // ── P6 — Modèles hors boucle ──────────────────────────────────────────────
  {
    id: 'P6.1',
    phase: 'P6',
    title: 'Passerelle de modèles : contrat JSON, empreinte, cache',
    targets: ['src/studio/models/gateway.ts', 'src/studio/models/gateway.test.ts'],
    capabilities: ['pixel.cutout'],
    tools: ['assets.cutout'],
    gate: 'un modèle non approuvé est refusé ; un résultat est mis en cache par (modèle, empreinte d’entrée)',
    size: 'M',
    dependsOn: ['P5.5'],
  },
  {
    id: 'P6.2',
    phase: 'P6',
    title: 'Détourage avec repli libre',
    targets: ['src/studio/models/cutout.ts', 'src/studio/models/cutout.test.ts'],
    capabilities: ['pixel.cutout', 'pixel.mask'],
    tools: ['assets.cutout'],
    gate: 'si aucun modèle approuvé, le masque manuel prend le relais sans casser le parcours',
    size: 'M',
    dependsOn: ['P6.1'],
  },
  {
    id: 'P6.3',
    phase: 'P6',
    title: 'Agrandissement, effacement, vectorisation',
    targets: ['src/studio/models/upscale.ts', 'src/studio/models/inpaint.ts', 'src/studio/models/vectorize.ts'],
    capabilities: ['pixel.adjust', 'vector.bezier'],
    tools: ['assets.upscale', 'assets.inpaint', 'assets.vectorize'],
    gate: 'chaque sortie de modèle entre dans la scène comme ressource adressée par empreinte',
    size: 'L',
    dependsOn: ['P6.2'],
  },

  // ── P7 — Déclinaisons et nettoyage ────────────────────────────────────────
  {
    id: 'P7.1',
    phase: 'P7',
    title: 'Ancrages et déclinaison vers les 26 formats',
    targets: ['src/studio/scene/anchors.ts', 'src/studio/scene/anchors.test.ts'],
    capabilities: ['out.multisize'],
    tools: ['export.variants'],
    gate: 'un document produit 26 sorties sans retouche manuelle, avec contrôle de débordement',
    size: 'L',
    dependsOn: ['P6.3'],
  },
  {
    id: 'P7.2',
    phase: 'P7',
    title: 'Retrait des dépendances mortes',
    targets: ['src/studio/graphic-stack.ts', 'src/canvas/PosterCanvas.tsx', 'package.json'],
    capabilities: ['out.deterministic'],
    tools: [],
    gate: 'plus de `three` ni de `@grida/canvas-wasm` ; `npm ci` plus léger, build identique',
    size: 'S',
    dependsOn: ['P7.1'],
  },
  {
    id: 'P7.3',
    phase: 'P7',
    title: 'Retrait du gateway FigCraft orphelin',
    targets: ['src/engines/wasm/', 'src/engines/contract.ts'],
    capabilities: ['agent.offline'],
    tools: [],
    gate: 'aucun import résiduel ; les tests de contrat qui disparaissent sont justifiés dans la PR',
    size: 'S',
    dependsOn: ['P7.2'],
  },
]

export function tasksByPhase(phase: PhaseId): PlanTask[] {
  return PLAN_TASKS.filter((task) => task.phase === phase)
}

export function taskById(id: string): PlanTask | undefined {
  return PLAN_TASKS.find((task) => task.id === id)
}

export type PlanSummary = {
  phases: number
  tasks: number
  size: Record<TaskSize, number>
  capabilitiesPlanned: number
  capabilitiesMissing: string[]
  toolsPlanned: number
  toolsMissing: string[]
  blockingPhases: PhaseId[]
}

export function summarizePlan(): PlanSummary {
  const capabilities = new Set(PLAN_TASKS.flatMap((task) => task.capabilities))
  const tools = new Set(PLAN_TASKS.flatMap((task) => task.tools))
  const size = { S: 0, M: 0, L: 0 } as Record<TaskSize, number>
  for (const task of PLAN_TASKS) size[task.size] += 1
  return {
    phases: PLAN_PHASES.length,
    tasks: PLAN_TASKS.length,
    size,
    capabilitiesPlanned: capabilities.size,
    capabilitiesMissing: GRAPHIC_CAPABILITIES.filter((capability) => !capabilities.has(capability.id)).map(
      (capability) => capability.id,
    ),
    toolsPlanned: tools.size,
    toolsMissing: TOOLBOX.filter((tool) => !tools.has(tool.id)).map((tool) => tool.id),
    blockingPhases: PLAN_PHASES.filter((phase) => phase.blocking).map((phase) => phase.id),
  }
}
