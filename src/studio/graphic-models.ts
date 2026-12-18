/**
 * Registre des modèles hors boucle — la licence qui compte n'est pas celle du paquet.
 *
 * Leçon de la revue de licences du 2026-12-12 : `rembg` est MIT, mais son modèle
 * par défaut peut être en CC BY-NC 4.0. Un test sur `package.json` ne voit pas ce
 * fichier ONNX téléchargé à l'exécution. Ce registre sépare donc explicitement :
 *
 *   - `packageLicense` : le code que l'on installe ;
 *   - `weightsLicense` : les poids du modèle, qui font le travail ;
 *   - `datasetProvenance` : le jeu d'entraînement, quand sa licence restreint l'usage ;
 *   - `pinnedSha256` : l'empreinte du fichier réellement chargé.
 *
 * Règles appliquées par `graphic-models.test.ts` :
 *   1. un modèle sans licence de poids déclarée n'existe pas ;
 *   2. un modèle `approved` doit avoir une empreinte SHA-256 épinglée ;
 *   3. aucun outil hors boucle ne dépend d'un modèle non approuvé sans repli déclaré ;
 *   4. aucun modèle par défaut : le modèle est nommé et épinglé, jamais implicite.
 */

export type ModelTask = 'cutout' | 'upscale' | 'inpaint' | 'vectorize' | 'reference'

export type ModelStatus =
  /** Poids et licence compatibles, empreinte épinglée : utilisable en production. */
  | 'approved'
  /** Licence lisible, empreinte pas encore relevée : interdit d'expédier. */
  | 'pending-vendor'
  /** Licence incertaine, ou données d'entraînement restreintes : décision juridique requise. */
  | 'blocked'
  /** Licence incompatible avec un produit commercial. */
  | 'rejected'

export type GraphicModel = {
  id: string
  task: ModelTask
  label: string
  /** Licence du code qui charge le modèle. */
  packageLicense: string
  /** Licence des poids — celle qui décide de l'usage commercial. */
  weightsLicense: string
  /** Jeu d'entraînement et réserve éventuelle sur ses conditions. */
  datasetProvenance: string
  /** Empreinte du fichier de poids, `null` tant qu'elle n'a pas été relevée. */
  pinnedSha256: string | null
  /** Poids indicatif en mégaoctets, `null` si non mesuré. */
  sizeMb: number | null
  status: ModelStatus
  why: string
}

export const GRAPHIC_MODELS: GraphicModel[] = [
  {
    id: 'birefnet-general',
    task: 'cutout',
    label: 'BiRefNet (détourage général)',
    packageLicense: 'MIT',
    weightsLicense: 'MIT (déclarée dans le dépôt du modèle)',
    datasetProvenance: 'DIS5K — jeu publié pour un usage de recherche ; la licence des données n’est pas celle des poids',
    pinnedSha256: null,
    sizeMb: null,
    status: 'blocked',
    why: 'Les poids sont MIT, mais l’entraînement repose sur un jeu à usage restreint : la question « licence de données ≠ licence de poids » doit être tranchée par écrit avant expédition.',
  },
  {
    id: 'bria-rmbg',
    task: 'cutout',
    label: 'RMBG 2.0 (Bria)',
    packageLicense: 'propriétaire (poids diffusés)',
    weightsLicense: 'CC BY-NC 4.0',
    datasetProvenance: 'jeu propriétaire Bria',
    pinnedSha256: null,
    sizeMb: null,
    status: 'rejected',
    why: 'CC BY-NC interdit l’usage commercial sans accord séparé. C’est le modèle par défaut historique de rembg : ne jamais le laisser se télécharger implicitement.',
  },
  {
    id: 'u2net',
    task: 'cutout',
    label: 'U-2-Net (repli libre)',
    packageLicense: 'Apache-2.0',
    weightsLicense: 'Apache-2.0',
    datasetProvenance: 'DUTS — usage académique, aucune restriction déclarée sur les poids',
    pinnedSha256: null,
    sizeMb: 176,
    status: 'pending-vendor',
    why: 'Qualité inférieure à BiRefNet, mais licence sans ambiguïté : c’est le repli si le juridique refuse BiRefNet.',
  },
  {
    id: 'modnet',
    task: 'cutout',
    label: 'MODNet (portrait)',
    packageLicense: 'Apache-2.0',
    weightsLicense: 'Apache-2.0',
    datasetProvenance: 'portraits publics + synthétiques',
    pinnedSha256: null,
    sizeMb: 25,
    status: 'pending-vendor',
    why: 'Alternative légère pour les portraits, licence claire.',
  },
  {
    id: 'realesr-general-x4v3',
    task: 'upscale',
    label: 'Real-ESRGAN general x4 v3',
    packageLicense: 'BSD-3-Clause',
    weightsLicense: 'BSD-3-Clause',
    datasetProvenance: 'DF2K + OST — conditions permissives',
    pinnedSha256: null,
    sizeMb: 4.9,
    status: 'pending-vendor',
    why: 'Poids propres et modèle léger (≈4,9 Mo, 1,2 M de paramètres) : la seule variante à épingler, contrairement aux modèles communautaires.',
  },
  {
    id: 'realesrgan-community',
    task: 'upscale',
    label: 'Variantes communautaires (UltraSharp, Remacri, AnimeSharp)',
    packageLicense: 'variable',
    weightsLicense: 'CC-BY-NC-SA-4.0',
    datasetProvenance: 'variable selon la variante',
    pinnedSha256: null,
    sizeMb: null,
    status: 'rejected',
    why: 'Non commercial et partage à l’identique : incompatible avec un produit. On épingle un fichier précis, jamais « un modèle ESRGAN ».',
  },
  {
    id: 'big-lama',
    task: 'inpaint',
    label: 'LaMa (effacement d’objet)',
    packageLicense: 'Apache-2.0',
    weightsLicense: 'Apache-2.0 (déclarée par les mainteneurs, sans fichier LICENSE séparé)',
    datasetProvenance: 'Places2 — conditions d’usage orientées recherche',
    pinnedSha256: null,
    sizeMb: 200,
    status: 'blocked',
    why: 'Licence de poids affirmée mais non matérialisée dans le dépôt, et données d’entraînement restreintes : même traitement que BiRefNet, décision juridique écrite.',
  },
  {
    id: 'mi-gan',
    task: 'inpaint',
    label: 'MI-GAN',
    packageLicense: 'MIT',
    weightsLicense: 'non déclarée pour les poids pré-entraînés',
    datasetProvenance: 'Places2',
    pinnedSha256: null,
    sizeMb: null,
    status: 'blocked',
    why: 'Code MIT mais silence sur les poids : un modèle sans licence de poids déclarée n’entre pas dans le registre.',
  },
  {
    id: 'vtracer',
    task: 'vectorize',
    label: 'VTracer (vectorisation)',
    packageLicense: 'MIT OR Apache-2.0',
    weightsLicense: 'aucun poids — algorithme déterministe',
    datasetProvenance: 'sans objet',
    pinnedSha256: null,
    sizeMb: null,
    status: 'pending-vendor',
    why: 'Aucun modèle à licencier, donc aucun risque de poids. La version npm 1.0.0 est sortie le 2026-11-30 : la réserve « alpha » ne tient plus.',
  },
  {
    id: 'clip-vit-l14',
    task: 'reference',
    label: 'CLIP ViT-L/14 (similarité de références)',
    packageLicense: 'MIT',
    weightsLicense: 'MIT',
    datasetProvenance: 'paires image/texte du web public — provenance non traçable image par image',
    pinnedSha256: null,
    sizeMb: 350,
    status: 'pending-vendor',
    why: 'Usage en similarité, jamais en génération : aucune reproduction d’œuvre. Empreinte à épingler avant expédition.',
  },
]

export function modelsForTask(task: ModelTask): GraphicModel[] {
  return GRAPHIC_MODELS.filter((model) => model.task === task)
}

export function approvedModelFor(task: ModelTask): GraphicModel | undefined {
  return modelsForTask(task).find((model) => model.status === 'approved')
}

export type ModelRegistrySummary = {
  total: number
  byStatus: Record<ModelStatus, number>
  tasksWithoutApprovedModel: ModelTask[]
  withoutWeightsLicense: string[]
  approvedWithoutHash: string[]
}

export function summarizeModels(): ModelRegistrySummary {
  const byStatus = { approved: 0, 'pending-vendor': 0, blocked: 0, rejected: 0 } as Record<ModelStatus, number>
  for (const model of GRAPHIC_MODELS) byStatus[model.status] += 1
  const tasks: ModelTask[] = ['cutout', 'upscale', 'inpaint', 'vectorize', 'reference']
  return {
    total: GRAPHIC_MODELS.length,
    byStatus,
    tasksWithoutApprovedModel: tasks.filter((task) => !approvedModelFor(task)),
    withoutWeightsLicense: GRAPHIC_MODELS.filter((model) => model.weightsLicense.trim().length < 3).map((model) => model.id),
    approvedWithoutHash: GRAPHIC_MODELS.filter((model) => model.status === 'approved' && !model.pinnedSha256).map((model) => model.id),
  }
}
