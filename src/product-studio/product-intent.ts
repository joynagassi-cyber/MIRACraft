export type ProductDomain = 'reading' | 'appointments' | 'budget' | 'unknown'

export type ProductIntent = {
  rawRequest: string
  domain: ProductDomain
  domainLabel: string
  title: string
  problem: string
  audience: string
  objectives: string[]
  features: string[]
  constraints: string[]
  platforms: string[]
  assumptions: string[]
  missing: string[]
  complete: boolean
  supported: boolean
  clarification?: string
  explicitAudience: string | null
  explicitFeatures: string[]
  requestTurns: string[]
}

type DomainDefinition = {
  key: Exclude<ProductDomain, 'unknown'>
  label: string
  keywords: RegExp
  defaultAudience: string
  defaultTitle: string
  problem: string
  objectives: string[]
  successMetrics: string[]
  features: Array<{ pattern: RegExp; label: string }>
  defaultFeatures: string[]
}

const DOMAINS: DomainDefinition[] = [
  {
    key: 'reading',
    label: 'Suivi de lecture',
    keywords: /(lecture|lectures|lire|livre|livres|reading|apprentissage|apprendre)/,
    defaultAudience: 'Enfants et parents',
    defaultTitle: 'Suivi de lecture',
    problem: 'Les enfants lisent irrégulièrement et les parents manquent de visibilité sur les progrès et les objectifs.',
    objectives: ['Donner envie de lire régulièrement', 'Rendre les progrès visibles', 'Transformer les objectifs en séances concrètes'],
    successMetrics: ['Un parent fixe un objectif hebdomadaire en moins de 2 minutes', 'Une séance de lecture est enregistrée après chaque lecture'],
    features: [
      { pattern: /(objectif|hebdo|semaine)/, label: 'Objectifs hebdomadaires' },
      { pattern: /(journal|progression|seance|séance)/, label: 'Journal de progression' },
      { pattern: /(bibliotheque|bibliothèque|catalogue|livre)/, label: 'Bibliothèque de lectures' },
      { pattern: /(badge|recompense|récompense)/, label: 'Récompenses' },
      { pattern: /(recommandation|suggestion)/, label: 'Recommandations' },
      { pattern: /(apprentissage|apprendre)/, label: "Suivi de l'apprentissage" },
    ],
    defaultFeatures: ['Objectifs hebdomadaires', 'Journal de progression', 'Bibliothèque de lectures'],
  },
  {
    key: 'appointments',
    label: 'Gestion des rendez-vous',
    keywords: /(rendez[- ]?vous|rdv|agenda|planning|reservation|réservation|reserver|réserver|booking|creneau|créneau|creneaux|créneaux)/,
    defaultAudience: 'Petits commerces',
    defaultTitle: 'Gestion des rendez-vous',
    problem: 'Les petits commerces perdent des rendez-vous à cause d’une prise de rendez-vous manuelle et de créneaux mal suivis.',
    objectives: ['Réduire les rendez-vous manqués', 'Éviter les doubles réservations', 'Donner une vue claire du planning'],
    successMetrics: ['Un client réserve un créneau en moins de 3 actions', 'Le planning du jour est visible sans outil externe'],
    features: [
      { pattern: /(prise de rendez|reserv|réserv|creneau|créneau|booking)/, label: 'Prise de rendez-vous' },
      { pattern: /(calendrier|agenda|planning)/, label: 'Calendrier et planning' },
      { pattern: /(rappel|notification)/, label: 'Rappels' },
      { pattern: /(client|fiche)/, label: 'Fiches clients' },
      { pattern: /(disponibilite|disponibilité)/, label: 'Disponibilités' },
      { pattern: /(paiement|acompte)/, label: 'Paiement' },
    ],
    defaultFeatures: ['Prise de rendez-vous', 'Calendrier et planning', 'Fiches clients'],
  },
  {
    key: 'budget',
    label: 'Gestion du budget',
    keywords: /(budget|depense|dépense|depenses|dépenses|finance|finances|epargne|épargne|argent|famille|familial|foyer)/,
    defaultAudience: 'Familles',
    defaultTitle: 'Gestion du budget',
    problem: 'Les familles ne voient pas où part leur budget mensuel et arbitrent trop tard entre dépenses et épargne.',
    objectives: ['Comprendre les dépenses du foyer', 'Respecter le budget mensuel', 'Suivre les objectifs d’épargne'],
    successMetrics: ['Une dépense est enregistrée et classée en moins d’une minute', 'Le budget restant est visible sur le tableau de bord'],
    features: [
      { pattern: /(depense|dépense|achat)/, label: 'Saisie des dépenses' },
      { pattern: /(categorie|catégorie|classement)/, label: 'Catégories de dépenses' },
      { pattern: /(budget mensuel|enveloppe|limite)/, label: 'Budget mensuel' },
      { pattern: /(budget)/, label: 'Budget mensuel' },
      { pattern: /(tableau de bord|suivi|analyse)/, label: 'Tableau de bord' },
      { pattern: /(epargne|épargne|objectif)/, label: "Objectifs d'épargne" },
      { pattern: /(revenu|salaire)/, label: 'Revenus' },
    ],
    defaultFeatures: ['Saisie des dépenses', 'Catégories de dépenses', 'Budget mensuel', 'Tableau de bord'],
  },
]

const UNSUPPORTED_HINTS = /(flotte|camion|logistique|stock|inventaire|rh|paie|crm|erp|reseau social|réseau social|jeu video|jeu vidéo|sante|santé|medical|médical|banque|immobilier)/

function normalize(value: string): string {
  return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
}

function domainFor(request: string): DomainDefinition | undefined {
  const normalized = normalize(request)
  return DOMAINS
    .map((domain) => ({ domain, score: normalized.match(domain.keywords)?.length ?? 0 }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)[0]?.domain
}

function detectedAudience(request: string, domain: DomainDefinition): string | undefined {
  const normalized = normalize(request)
  const candidates: Record<ProductDomain, Array<{ pattern: RegExp; label: string }>> = {
    reading: [
      { pattern: /(enfants?|enfant)/, label: 'Enfants et parents' },
      { pattern: /(parents?)/, label: 'Parents' },
      { pattern: /(eleves?|élèves?)/, label: 'Élèves' },
      { pattern: /(adultes?)/, label: 'Adultes' },
      { pattern: /(familles?)/, label: 'Familles' },
    ],
    appointments: [
      { pattern: /(petits? commerces?|commercants?|commerçants?)/, label: 'Petits commerces' },
      { pattern: /(salons?)/, label: 'Salons' },
      { pattern: /(cabinets?)/, label: 'Cabinets' },
      { pattern: /(clients?)/, label: 'Clients' },
    ],
    budget: [
      { pattern: /(familles?|familial|familiale)/, label: 'Familles' },
      { pattern: /(foyers?)/, label: 'Foyers' },
      { pattern: /(parents?)/, label: 'Parents' },
      { pattern: /(personnel|personnelle)/, label: 'Budget personnel' },
    ],
    unknown: [],
  }
  return candidates[domain.key].find((candidate) => candidate.pattern.test(normalized))?.label
}

function detectedFeatures(request: string, domain: DomainDefinition): string[] {
  const normalized = normalize(request)
  return domain.features
    .filter((feature) => feature.pattern.test(normalized))
    .map((feature) => feature.label)
    .filter((label, index, list) => list.indexOf(label) === index)
}

function detectedConstraints(request: string): string[] {
  const normalized = normalize(request)
  const constraints: string[] = []
  if (/(sans compte|sans inscription)/.test(normalized)) constraints.push('Fonctionner sans compte pour la découverte')
  if (/(hors ligne|offline)/.test(normalized)) constraints.push('Fonctionner hors ligne')
  if (/(accessible|accessibilite|clavier)/.test(normalized)) constraints.push('Accessibilité clavier et libellés explicites')
  if (/(rgpd|donnees personnelles|données personnelles)/.test(normalized)) constraints.push('Minimiser les données personnelles')
  if (/(simple|petit budget|leger|léger)/.test(normalized)) constraints.push('Interface simple et légère')
  return constraints
}

function detectedPlatforms(request: string): string[] {
  const normalized = normalize(request)
  const platforms: string[] = []
  if (/(mobile|telephone|téléphone|ios|android)/.test(normalized)) platforms.push('Mobile')
  if (/(tablette|tablet)/.test(normalized)) platforms.push('Tablette')
  if (/(web|desktop|ordinateur)/.test(normalized)) platforms.push('Web')
  return platforms
}

function titleFor(domain: DomainDefinition, audience: string | undefined): string {
  if (domain.key === 'reading') return audience?.toLowerCase().includes('enfant') ? 'Suivi de lecture pour enfants' : 'Suivi de lecture'
  if (domain.key === 'appointments') return audience?.toLowerCase().includes('commerce') ? 'Gestion des rendez-vous pour petits commerces' : 'Gestion des rendez-vous'
  return audience?.toLowerCase().includes('famille') || audience?.toLowerCase().includes('foyer') ? 'Budget familial' : 'Gestion du budget'
}

function domainByKey(key: ProductDomain): DomainDefinition | undefined {
  return DOMAINS.find((domain) => domain.key === key)
}

function unique(values: string[]): string[] {
  return values.filter((value, index, list) => list.indexOf(value) === index)
}

function buildIntent(input: {
  requestTurns: string[]
  domain: DomainDefinition
  explicitAudience: string | null
  explicitFeatures: string[]
  constraints: string[]
  platforms: string[]
}): ProductIntent {
  const { domain } = input
  const features = input.explicitFeatures.length ? input.explicitFeatures : domain.defaultFeatures
  const assumptions: string[] = []
  if (!input.explicitAudience) assumptions.push(`Utilisateurs cibles supposés : ${domain.defaultAudience}.`)
  if (!input.explicitFeatures.length) assumptions.push(`Fonctionnalités de base supposées : ${domain.defaultFeatures.join(', ')}.`)
  const missing: string[] = []
  if (!input.explicitAudience && !input.explicitFeatures.length) missing.push('utilisateurs cibles', 'fonctionnalités principales')
  const complete = missing.length === 0
  return {
    rawRequest: input.requestTurns.join('\n'),
    domain: domain.key,
    domainLabel: domain.label,
    title: titleFor(domain, input.explicitAudience ?? undefined),
    problem: domain.problem,
    audience: input.explicitAudience ?? domain.defaultAudience,
    objectives: domain.objectives,
    features,
    constraints: input.constraints,
    platforms: input.platforms,
    assumptions,
    missing,
    complete,
    supported: true,
    clarification: complete ? undefined : `Précisez ${missing.join(' et ')} pour construire un projet fidèle à votre intention.`,
    explicitAudience: input.explicitAudience,
    explicitFeatures: input.explicitFeatures,
    requestTurns: input.requestTurns,
  }
}

function analyzeWithDomain(request: string, domain: DomainDefinition, requestTurns: string[]): ProductIntent {
  return buildIntent({
    requestTurns,
    domain,
    explicitAudience: detectedAudience(request, domain) ?? null,
    explicitFeatures: detectedFeatures(request, domain),
    constraints: detectedConstraints(request),
    platforms: detectedPlatforms(request),
  })
}

function analyzeSingleRequest(request: string): ProductIntent {
  const domain = domainFor(request)
  if (!domain) {
    const unsupported = UNSUPPORTED_HINTS.test(normalize(request))
    return {
      rawRequest: request,
      domain: 'unknown',
      domainLabel: 'Domaine non couvert',
      title: 'Intention à préciser',
      problem: '',
      audience: '',
      objectives: [],
      features: [],
      constraints: detectedConstraints(request),
      platforms: detectedPlatforms(request),
      assumptions: [],
      missing: unsupported ? ['domaine pris en charge'] : ['domaine ou type de produit', 'utilisateurs cibles', 'fonctionnalités principales'],
      complete: false,
      supported: !unsupported,
      clarification: unsupported
        ? 'Je ne couvre pas encore ce domaine. Précisez s’il s’agit de lecture, de rendez-vous ou de budget, ou décrivez le produit dans un périmètre couvert.'
        : 'Précisez le domaine du produit, les utilisateurs cibles et les fonctionnalités principales pour que je puisse construire le bon projet.',
      explicitAudience: null,
      explicitFeatures: [],
      requestTurns: [request],
    }
  }
  return analyzeWithDomain(request, domain, [request])
}

export function analyzeProductIntent(request: string, previous?: ProductIntent): ProductIntent {
  const current = analyzeSingleRequest(request)
  if (!previous || !previous.supported || previous.domain === 'unknown') return current
  if (!current.supported) return current
  if (current.domain !== 'unknown' && current.domain !== previous.domain) return current
  const domain = domainByKey(current.domain !== 'unknown' ? current.domain : previous.domain)
  if (!domain) return current
  const detected = analyzeWithDomain(request, domain, [request])
  const requestTurns = [...previous.requestTurns, request]
  return buildIntent({
    requestTurns,
    domain,
    explicitAudience: detected.explicitAudience ?? previous.explicitAudience,
    explicitFeatures: unique([...previous.explicitFeatures, ...detected.explicitFeatures]),
    constraints: unique([...previous.constraints, ...detected.constraints]),
    platforms: unique([...previous.platforms, ...detected.platforms]),
  })
}

export function intentSummary(intent: ProductIntent): string {
  const parts = [
    `Domaine : ${intent.domainLabel}`,
    `Utilisateurs : ${intent.audience}`,
    `Fonctionnalités : ${intent.features.join(', ')}`,
  ]
  if (intent.platforms.length) parts.push(`Plateformes : ${intent.platforms.join(', ')}`)
  if (intent.assumptions.length) parts.push(`Hypothèses : ${intent.assumptions.join(' ')}`)
  return parts.join(' · ')
}
