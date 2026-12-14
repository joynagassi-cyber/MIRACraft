import type { BrandSystemV1 } from '../studio/brand-system.ts'
import {
  validateProductProject,
  type AcceptanceCriterion,
  type Breakpoint,
  type DesignSystemReference,
  type FlowEdge,
  type FlowNode,
  type ProductProjectV1,
  type PrototypeInteraction,
  type Requirement,
  type UIComponentDefinition,
  type UINode,
  type UIScreen,
  type UseCase,
  type Wireframe,
} from './product-model.ts'
import type { ProductIntent } from './product-intent.ts'

type BlueprintCard = { id: string; title: string; body: string }
type BlueprintField = { id: string; label: string; type: 'text' | 'email' | 'password' }
type BlueprintAction = { id: string; label: string; target: string }
type BlueprintScreen = {
  id: string
  name: string
  nav: string
  title: string
  copy: string
  cards: BlueprintCard[]
  fields?: BlueprintField[]
  primary: BlueprintAction
  secondary?: BlueprintAction
}
type BlueprintUseCase = {
  id: string
  title: string
  actor: string
  goal: string
  steps: string[]
  screenIds: string[]
}
type BlueprintRequirement = {
  id: string
  title: string
  description: string
  type: 'functional' | 'non_functional'
  priority: 'must' | 'should' | 'could'
  acceptance: Array<{ id: string; statement: string }>
  useCases: BlueprintUseCase[]
}
type ProductBlueprint = {
  key: 'reading' | 'appointments' | 'budget'
  title: string
  problem: string
  audience: string
  objectives: string[]
  successMetrics: string[]
  constraints: string[]
  requirements: BlueprintRequirement[]
  screens: BlueprintScreen[]
  flowId: string
  flowName: string
  flowNodes?: FlowNode[]
  flowEdges?: FlowEdge[]
  prototypeId: string
  prototypeName: string
  designSystemName: string
}

function node(input: {
  id: string
  type: UINode['type']
  name: string
  props?: Record<string, string | number | boolean>
  style?: Record<string, string | number | boolean>
  componentRef?: UINode['componentRef']
  children?: UINode[]
}): UINode {
  return {
    id: input.id,
    type: input.type,
    name: input.name,
    props: input.props ?? {},
    style: input.style ?? {},
    ...(input.componentRef ? { componentRef: input.componentRef } : {}),
    children: input.children ?? [],
    provenance: 'ai_suggestion', confidence: 'inferred',
  }
}

function brandToken(system: BrandSystemV1, releaseId: string, tokenId: string, fallback: string): string {
  const release = system.releases.find((item) => item.id === releaseId) ?? system.releases.at(-1)
  return release?.snapshot.tokens.find((token) => token.id === tokenId)?.value ?? fallback
}

function designSystem(system: BrandSystemV1, releaseId: string, name: string, key: string): DesignSystemReference {
  const primary = brandToken(system, releaseId, 'color.primary', '#ED6848')
  const surface = brandToken(system, releaseId, 'color.surface', '#FBFCFF')
  const text = brandToken(system, releaseId, 'color.text', '#17181C')
  const fontDisplay = brandToken(system, releaseId, 'font.display', 'Inter, system-ui, sans-serif')
  const tokens: DesignSystemReference['tokens'] = [
    { id: 'pd.color.primary', name: 'Couleur principale', type: 'color', value: primary, brandTokenId: 'color.primary', provenance: 'ai_suggestion', confidence: 'inferred' },
    { id: 'pd.color.surface', name: 'Surface', type: 'color', value: surface, brandTokenId: 'color.surface', provenance: 'ai_suggestion', confidence: 'inferred' },
    { id: 'pd.color.text', name: 'Texte', type: 'color', value: text, brandTokenId: 'color.text', provenance: 'ai_suggestion', confidence: 'inferred' },
    { id: 'pd.font.display', name: 'Typographie de titre', type: 'fontFamily', value: fontDisplay, brandTokenId: 'font.display', provenance: 'ai_suggestion', confidence: 'inferred' },
    { id: 'pd.space.md', name: 'Espacement médian', type: 'spacing', value: '16px', provenance: 'ai_suggestion', confidence: 'inferred' },
    { id: 'pd.radius.md', name: 'Rayon médian', type: 'radius', value: '12px', provenance: 'ai_suggestion', confidence: 'inferred' },
  ]
  return {
    id: `design-system-${key}`,
    name,
    sourceBrandSystemId: system.id,
    releaseId,
    tokens,
    tokenBindings: [
      { cssVariable: '--pd-color-primary', brandTokenId: 'pd.color.primary', fallback: primary },
      { cssVariable: '--pd-color-surface', brandTokenId: 'pd.color.surface', fallback: surface },
      { cssVariable: '--pd-color-text', brandTokenId: 'pd.color.text', fallback: text },
      { cssVariable: '--pd-color-muted', brandTokenId: 'pd.color.text', fallback: '#55555A' },
      { cssVariable: '--pd-font-display', brandTokenId: 'pd.font.display', fallback: fontDisplay },
      { cssVariable: '--pd-space-md', brandTokenId: 'pd.space.md', fallback: '16px' },
      { cssVariable: '--pd-radius-md', brandTokenId: 'pd.radius.md', fallback: '12px' },
    ],
    provenance: 'ai_suggestion', confidence: 'inferred',
  }
}

function components(): UIComponentDefinition[] {
  const bindings = [
    { cssVariable: '--pd-color-primary', brandTokenId: 'pd.color.primary', fallback: '#ED6848' },
    { cssVariable: '--pd-color-text', brandTokenId: 'pd.color.text', fallback: '#17181C' },
    { cssVariable: '--pd-radius-md', brandTokenId: 'pd.radius.md', fallback: '12px' },
  ]
  return [
    {
      id: 'cmp-button', name: 'Bouton', description: 'Action principale ou secondaire.',
      properties: [
        { name: 'label', type: 'string', defaultValue: 'Continuer' },
        { name: 'variant', type: 'enum', defaultValue: 'primary', options: ['primary', 'secondary'] },
      ],
      variants: [
        { id: 'variant-primary', name: 'Primary', props: { variant: 'primary' } },
        { id: 'variant-secondary', name: 'Secondary', props: { variant: 'secondary' } },
      ],
      states: ['default', 'hover', 'focus', 'disabled'], tokenBindings: bindings, provenance: 'ai_suggestion', confidence: 'inferred',
    },
    {
      id: 'cmp-input', name: 'Champ', description: 'Champ de formulaire avec libellé et état.',
      properties: [
        { name: 'label', type: 'string', defaultValue: 'E-mail' },
        { name: 'placeholder', type: 'string', defaultValue: 'vous@exemple.fr' },
        { name: 'type', type: 'enum', defaultValue: 'text', options: ['text', 'email', 'password'] },
      ],
      variants: [{ id: 'variant-default', name: 'Default', props: { type: 'text' } }],
      states: ['default', 'focus', 'error', 'disabled'], tokenBindings: bindings, provenance: 'ai_suggestion', confidence: 'inferred',
    },
    {
      id: 'cmp-card', name: 'Carte', description: 'Carte de contenu ou de parcours.',
      properties: [
        { name: 'title', type: 'string', defaultValue: 'Titre' },
        { name: 'body', type: 'string', defaultValue: 'Description' },
      ],
      variants: [{ id: 'variant-default', name: 'Default', props: {} }],
      states: ['default', 'hover', 'selected'], tokenBindings: bindings, provenance: 'ai_suggestion', confidence: 'inferred',
    },
    {
      id: 'cmp-nav', name: 'Navigation', description: 'Barre de navigation courte.',
      properties: [{ name: 'label', type: 'string', defaultValue: 'Accueil' }],
      variants: [{ id: 'variant-default', name: 'Default', props: {} }],
      states: ['default'], tokenBindings: bindings, provenance: 'ai_suggestion', confidence: 'inferred',
    },
    {
      id: 'cmp-list', name: 'Liste', description: 'Liste de contenus ou de ressources.',
      properties: [{ name: 'label', type: 'string', defaultValue: 'Éléments' }],
      variants: [{ id: 'variant-default', name: 'Default', props: {} }],
      states: ['default'], tokenBindings: bindings, provenance: 'ai_suggestion', confidence: 'inferred',
    },
  ]
}

function screens(specs: BlueprintScreen[]): UIScreen[] {
  const breakpoints: Breakpoint[] = [
    { id: 'bp-mobile', label: 'Mobile', width: 390, height: 844 },
    { id: 'bp-desktop', label: 'Desktop', width: 1280, height: 800 },
  ]
  const frame = (id: string, children: UINode[]): UINode => node({
    id, type: 'frame', name: 'Écran', children,
    style: { display: 'flex', flexDirection: 'column', gap: '20px', padding: '28px', minHeight: '100%', background: 'var(--pd-color-surface)', color: 'var(--pd-color-text)', fontFamily: 'var(--pd-font-display)' },
  })
  const text = (id: string, name: string, value: string, style: Record<string, string | number> = {}): UINode => node({ id, type: 'text', name, props: { text: value }, style: { fontSize: '17px', lineHeight: '1.5', ...style } })
  const button = (action: BlueprintAction, variant: 'primary' | 'secondary', style: Record<string, string | number> = {}): UINode => node({
    id: action.id, type: 'button', name: action.label,
    componentRef: { componentId: 'cmp-button', variantId: variant === 'primary' ? 'variant-primary' : 'variant-secondary' },
    props: { label: action.label, variant, ariaLabel: action.label }, style,
  })
  const input = (field: BlueprintField): UINode => node({
    id: field.id, type: 'input', name: field.label, componentRef: { componentId: 'cmp-input' },
    props: { label: field.label, placeholder: field.label, type: field.type, ariaLabel: field.label },
    style: { display: 'grid', gap: '8px' },
  })
  return specs.map((spec) => {
    const list = spec.cards.length ? node({
      id: `${spec.id}-list`, type: 'list', name: spec.name, componentRef: { componentId: 'cmp-list' },
      props: { label: spec.name }, style: { display: 'grid', gap: '12px' },
      children: spec.cards.map((card) => node({
        id: card.id, type: 'card', name: card.title, componentRef: { componentId: 'cmp-card' },
        props: { title: card.title, body: card.body },
        style: { padding: '16px', border: '1px solid rgba(0,0,0,.10)', borderRadius: 'var(--pd-radius-md)' },
      })),
    }) : null
    return {
      id: spec.id, name: spec.name, width: 390, height: 844, breakpoints, provenance: 'ai_suggestion', confidence: 'inferred',
      root: frame(`${spec.id}-root`, [
        node({ id: `${spec.id}-nav`, type: 'nav', name: 'Navigation', componentRef: { componentId: 'cmp-nav' }, props: { label: spec.nav, ariaLabel: spec.nav }, style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid rgba(0,0,0,.08)', fontWeight: '600' } }),
        text(`${spec.id}-title`, 'Titre', spec.title, { fontSize: '32px', fontWeight: '700', lineHeight: '1.1', marginTop: '24px' }),
        text(`${spec.id}-copy`, 'Sous-titre', spec.copy, { color: 'var(--pd-color-muted)' }),
        ...(list ? [list] : []),
        ...(spec.fields ?? []).map(input),
        button(spec.primary, 'primary', { marginTop: 'auto' }),
        ...(spec.secondary ? [button(spec.secondary, 'secondary')] : []),
      ]),
    }
  })
}

function wireframes(specs: BlueprintScreen[]): Wireframe[] {
  const block = (id: string, type: Wireframe['blocks'][number]['type'], x: number, y: number, width: number, height: number, label: string): Wireframe['blocks'][number] => ({ id, type, x, y, width, height, label, provenance: 'ai_suggestion', confidence: 'inferred' })
  return specs.map((spec) => {
    const blocks = [
      block(`wf-${spec.id}-nav`, 'nav', 20, 20, 350, 44, spec.nav),
      block(`wf-${spec.id}-title`, 'text', 20, 96, 350, 80, spec.title),
      block(`wf-${spec.id}-copy`, 'text', 20, 190, 350, 60, spec.copy),
    ]
    if (spec.cards.length) blocks.push(block(`wf-${spec.id}-list`, 'list', 20, 280, 350, 360, spec.name))
    for (const field of spec.fields ?? []) blocks.push(block(`wf-${field.id}`, 'input', 20, blocks.length > 4 ? 320 : 280, 350, 64, field.label))
    blocks.push(block(`wf-${spec.primary.id}`, 'button', 20, 700, 350, 52, spec.primary.label))
    if (spec.secondary) blocks.push(block(`wf-${spec.secondary.id}`, 'button', 20, 764, 350, 52, spec.secondary.label))
    return { id: `wf-${spec.id}`, name: spec.name, screenId: spec.id, width: 390, height: 844, provenance: 'ai_suggestion', confidence: 'inferred', blocks }
  })
}

function genericFlow(blueprint: ProductBlueprint): ProductProjectV1['flows'][number] {
  const nodes: FlowNode[] = [{ id: `${blueprint.flowId}-start`, label: 'Arrivée', kind: 'start', x: 40, y: 90, provenance: 'ai_suggestion', confidence: 'inferred' }]
  const edges: FlowEdge[] = []
  blueprint.screens.forEach((screen, index) => {
    nodes.push({ id: `${blueprint.flowId}-${screen.id}`, label: screen.name, kind: 'screen', x: 200 + index * 220, y: 90, screenId: screen.id, provenance: 'ai_suggestion', confidence: 'inferred' })
    edges.push({ id: `${blueprint.flowId}-edge-${index}`, from: index === 0 ? `${blueprint.flowId}-start` : `${blueprint.flowId}-${blueprint.screens[index - 1].id}`, to: `${blueprint.flowId}-${screen.id}`, ...(index === 0 ? {} : { label: 'Continuer' }), provenance: 'ai_suggestion', confidence: 'inferred' })
  })
  nodes.push({ id: `${blueprint.flowId}-end`, label: 'Objectif atteint', kind: 'end', x: 200 + blueprint.screens.length * 220, y: 90, provenance: 'ai_suggestion', confidence: 'inferred' })
  edges.push({ id: `${blueprint.flowId}-edge-end`, from: `${blueprint.flowId}-${blueprint.screens.at(-1)!.id}`, to: `${blueprint.flowId}-end`, label: 'Terminer', provenance: 'ai_suggestion', confidence: 'inferred' })
  return { id: blueprint.flowId, name: blueprint.flowName, nodes, edges, provenance: 'ai_suggestion', confidence: 'inferred' }
}

function prototype(blueprint: ProductBlueprint): ProductProjectV1['prototype'] {
  const interactions: PrototypeInteraction[] = []
  for (const screen of blueprint.screens) {
    interactions.push({
      id: `int-${screen.primary.id}`, screenId: screen.id, nodeId: screen.primary.id,
      trigger: screen.fields?.length ? 'submit' : 'tap',
      action: { type: 'navigate', targetScreenId: screen.primary.target }, provenance: 'ai_suggestion', confidence: 'inferred',
    })
    if (screen.secondary) {
      interactions.push({
        id: `int-${screen.secondary.id}`, screenId: screen.id, nodeId: screen.secondary.id,
        trigger: 'tap', action: { type: 'navigate', targetScreenId: screen.secondary.target }, provenance: 'ai_suggestion', confidence: 'inferred',
      })
    }
  }
  return {
    id: blueprint.prototypeId, name: blueprint.prototypeName, startScreenId: blueprint.screens[0].id,
    states: { started: false }, interactions, provenance: 'ai_suggestion', confidence: 'inferred',
  }
}

function informationArchitecture(blueprint: ProductBlueprint): ProductProjectV1['informationArchitecture'] {
  const sections = [blueprint.screens.slice(0, 2), blueprint.screens.slice(2)]
  return {
    id: `ia-${blueprint.key}`, name: `Architecture de l’information · ${blueprint.title}`, provenance: 'ai_suggestion', confidence: 'inferred',
    items: [{
      id: `ia-${blueprint.key}-root`, label: blueprint.title, kind: 'section', parentId: null, provenance: 'ai_suggestion', confidence: 'inferred',
      children: sections.map((section, sectionIndex) => ({
        id: `ia-${blueprint.key}-section-${sectionIndex + 1}`,
        label: sectionIndex === 0 ? 'Découverte' : 'Parcours',
        kind: 'section' as const,
        parentId: `ia-${blueprint.key}-root`,
        provenance: 'ai_suggestion', confidence: 'inferred' as const,
        children: section.map((screen) => ({
          id: `ia-${blueprint.key}-${screen.id}`,
          label: screen.name,
          kind: 'screen' as const,
          parentId: `ia-${blueprint.key}-section-${sectionIndex + 1}`,
          screenId: screen.id,
          provenance: 'ai_suggestion', confidence: 'inferred' as const,
          children: [],
        })),
      })),
    }],
  }
}

function requirements(blueprint: ProductBlueprint): {
  requirements: Requirement[]
  acceptanceCriteria: AcceptanceCriterion[]
  useCases: UseCase[]
} {
  const acceptanceCriteria: AcceptanceCriterion[] = blueprint.requirements.flatMap((requirement) => requirement.acceptance.map((criterion) => ({
    id: criterion.id, requirementId: requirement.id, statement: criterion.statement, status: 'unverified' as const, provenance: 'ai_suggestion', confidence: 'inferred' as const,
  })))
  const useCases: UseCase[] = blueprint.requirements.flatMap((requirement) => requirement.useCases.map((useCase) => ({
    id: useCase.id, title: useCase.title, actor: useCase.actor, goal: useCase.goal, steps: useCase.steps,
    requirementIds: [requirement.id], screenIds: useCase.screenIds, flowId: blueprint.flowId, provenance: 'ai_suggestion', confidence: 'inferred' as const,
  })))
  const projectRequirements: Requirement[] = blueprint.requirements.map((requirement) => ({
    id: requirement.id, title: requirement.title, description: requirement.description,
    type: requirement.type, priority: requirement.priority, status: 'accepted' as const,
    acceptanceCriterionIds: requirement.acceptance.map((criterion) => criterion.id),
    useCaseIds: requirement.useCases.map((useCase) => useCase.id),
    provenance: 'ai_suggestion', confidence: 'inferred' as const,
  }))
  return { requirements: projectRequirements, acceptanceCriteria, useCases }
}

function readingBlueprint(intent: ProductIntent): ProductBlueprint {
  return {
    key: 'reading',
    title: intent.title,
    problem: intent.problem,
    audience: intent.audience,
    objectives: intent.objectives,
    successMetrics: ['Un parent fixe un objectif hebdomadaire en moins de 2 minutes', 'Une séance de lecture est enregistrée après chaque lecture'],
    constraints: intent.constraints,
    requirements: [
      {
        id: 'req-1', title: 'Découvrir avant de créer un compte',
        description: 'Un parent peut parcourir la bibliothèque et ouvrir une fiche de lecture avant de créer un compte.',
        type: 'functional', priority: 'must',
        acceptance: [
          { id: 'ac-1', statement: 'L’accueil propose une action pour explorer la bibliothèque sans compte.' },
          { id: 'ac-2', statement: 'Un parent peut atteindre la bibliothèque sans créer de compte.' },
        ],
        useCases: [
          { id: 'uc-1', title: 'Explorer la bibliothèque sans compte', actor: 'Parent', goal: 'Choisir une lecture avant de créer un compte.', steps: ['Ouvrir l’accueil', 'Choisir « Explorer la bibliothèque »', 'Parcourir les lectures'], screenIds: ['screen-welcome', 'screen-discover'] },
          { id: 'uc-2', title: 'Créer un compte après découverte', actor: 'Parent', goal: 'Sauvegarder les objectifs et le journal de progression.', steps: ['Depuis la bibliothèque, choisir « Créer un compte »', 'Renseigner e-mail et mot de passe', 'Retrouver la lecture choisie'], screenIds: ['screen-discover', 'screen-signup'] },
        ],
      },
      {
        id: 'req-2', title: 'Définir des objectifs hebdomadaires',
        description: 'Un parent fixe un objectif de lecture pour la semaine et peut le consulter avec l’enfant.',
        type: 'functional', priority: 'must',
        acceptance: [{ id: 'ac-3', statement: 'Un objectif hebdomadaire peut être défini et consulté.' }],
        useCases: [{ id: 'uc-3', title: 'Fixer un objectif hebdomadaire', actor: 'Parent', goal: 'Définir un objectif de lecture pour la semaine.', steps: ['Ouvrir l’accueil', 'Consulter l’objectif de la semaine', 'Ajuster le nombre de séances'], screenIds: ['screen-welcome', 'screen-journal'] }],
      },
      {
        id: 'req-3', title: 'Tenir un journal de progression',
        description: 'L’enfant ou le parent enregistre les séances de lecture et suit la progression.',
        type: 'functional', priority: 'must',
        acceptance: [{ id: 'ac-4', statement: 'Une séance de lecture peut être ajoutée au journal de progression.' }],
        useCases: [{ id: 'uc-4', title: 'Enregistrer une séance de lecture', actor: 'Enfant ou parent', goal: 'Mettre à jour le journal de progression.', steps: ['Ouvrir le journal', 'Choisir « Ajouter une séance »', 'Enregistrer la lecture du jour'], screenIds: ['screen-journal', 'screen-discover'] }],
      },
      {
        id: 'req-4', title: 'Interface responsive et accessible',
        description: 'Les écrans de lecture restent utilisables au clavier et sur les viewports déclarés.',
        type: 'non_functional', priority: 'should', acceptance: [],
        useCases: [
          { id: 'uc-5', title: 'Utiliser l’application sur mobile et desktop', actor: 'Parent', goal: 'Retrouver les objectifs et le journal sur tous les écrans.', steps: ['Ouvrir l’application', 'Naviguer entre les écrans', 'Utiliser les contrôles au clavier'], screenIds: ['screen-welcome', 'screen-journal'] },
        ],
      },
    ],
    screens: [
      {
        id: 'screen-welcome', name: 'Accueil', nav: 'Lire',
        title: 'Lire chaque semaine, ensemble.',
        copy: 'Suivez les objectifs et le journal de progression de votre enfant.',
        cards: [{ id: 'welcome-card', title: 'Objectif de la semaine', body: '3 séances de 15 minutes, adaptées à l’âge.' }],
        primary: { id: 'welcome-signup', label: 'Créer un compte', target: 'screen-signup' },
        secondary: { id: 'welcome-discover', label: 'Explorer la bibliothèque', target: 'screen-discover' },
      },
      {
        id: 'screen-discover', name: 'Bibliothèque', nav: 'Bibliothèque',
        title: 'Choisir une lecture',
        copy: 'Des livres adaptés à l’âge et aux objectifs de la semaine.',
        cards: [
          { id: 'discover-card-1', title: 'Le club des curieux', body: 'Une histoire courte pour une première séance.' },
          { id: 'discover-card-2', title: 'Objectif 20 minutes', body: 'Un texte progressif pour tenir la semaine.' },
          { id: 'discover-card-3', title: 'Journal illustré', body: 'Une lecture à raconter dans le journal.' },
        ],
        primary: { id: 'discover-start', label: 'Commencer cette lecture', target: 'screen-journal' },
        secondary: { id: 'discover-signup', label: 'Créer un compte pour sauvegarder', target: 'screen-signup' },
      },
      {
        id: 'screen-journal', name: 'Journal', nav: 'Journal',
        title: 'Journal de progression',
        copy: 'Chaque séance compte pour atteindre l’objectif de la semaine.',
        cards: [
          { id: 'journal-entry-1', title: 'Lundi · 15 minutes', body: 'Objectif hebdomadaire : 3 séances.' },
          { id: 'journal-entry-2', title: 'Mercredi · 20 minutes', body: 'Progression : 2 séances sur 3.' },
          { id: 'journal-entry-3', title: 'Vendredi · 10 minutes', body: 'Note de l’enfant : « J’ai aimé l’histoire. »' },
        ],
        primary: { id: 'journal-add', label: 'Ajouter une séance', target: 'screen-discover' },
        secondary: { id: 'journal-back', label: 'Revenir à l’accueil', target: 'screen-welcome' },
      },
      {
        id: 'screen-signup', name: 'Compte', nav: 'Compte',
        title: 'Créer votre compte',
        copy: 'Sauvegardez les objectifs et le journal de votre enfant.',
        cards: [],
        fields: [
          { id: 'signup-email', label: 'E-mail', type: 'email' },
          { id: 'signup-password', label: 'Mot de passe', type: 'password' },
        ],
        primary: { id: 'signup-submit', label: 'Créer mon compte', target: 'screen-journal' },
        secondary: { id: 'signup-discover', label: 'Continuer sans compte', target: 'screen-discover' },
      },
    ],
    flowId: 'flow-onboarding',
    flowName: 'Parcours d’entrée',
    flowNodes: [
      { id: 'flow-start', label: 'Arrivée', kind: 'start', x: 40, y: 90, provenance: 'ai_suggestion', confidence: 'inferred' },
      { id: 'flow-welcome', label: 'Accueil', kind: 'screen', x: 200, y: 90, screenId: 'screen-welcome', provenance: 'ai_suggestion', confidence: 'inferred' },
      { id: 'flow-signup', label: 'Créer un compte', kind: 'screen', x: 400, y: 90, screenId: 'screen-signup', provenance: 'ai_suggestion', confidence: 'inferred' },
      { id: 'flow-discover', label: 'Bibliothèque', kind: 'screen', x: 600, y: 90, screenId: 'screen-discover', provenance: 'ai_suggestion', confidence: 'inferred' },
      { id: 'flow-journal', label: 'Journal de progression', kind: 'screen', x: 800, y: 90, screenId: 'screen-journal', provenance: 'ai_suggestion', confidence: 'inferred' },
      { id: 'flow-end', label: 'Objectif suivi', kind: 'end', x: 1000, y: 90, provenance: 'ai_suggestion', confidence: 'inferred' },
    ],
    flowEdges: [
      { id: 'edge-start-welcome', from: 'flow-start', to: 'flow-welcome', provenance: 'ai_suggestion', confidence: 'inferred' },
      { id: 'edge-welcome-signup', from: 'flow-welcome', to: 'flow-signup', label: 'Créer un compte', provenance: 'ai_suggestion', confidence: 'inferred' },
      { id: 'edge-signup-discover', from: 'flow-signup', to: 'flow-discover', label: 'Compte créé', provenance: 'ai_suggestion', confidence: 'inferred' },
      { id: 'edge-discover-journal', from: 'flow-discover', to: 'flow-journal', label: 'Lecture choisie', provenance: 'ai_suggestion', confidence: 'inferred' },
      { id: 'edge-journal-end', from: 'flow-journal', to: 'flow-end', label: 'Objectif suivi', provenance: 'ai_suggestion', confidence: 'inferred' },
    ],
    prototypeId: 'proto-reading', prototypeName: 'Prototype · lecture et progression',
    designSystemName: `Design System · ${intent.title}`,
  }
}

function appointmentsBlueprint(intent: ProductIntent): ProductBlueprint {
  return {
    key: 'appointments',
    title: intent.title,
    problem: intent.problem,
    audience: intent.audience,
    objectives: intent.objectives,
    successMetrics: ['Un client réserve un créneau en moins de 3 actions', 'Le planning du jour est visible sans outil externe'],
    constraints: intent.constraints,
    requirements: [
      {
        id: 'req-appt-1', title: 'Afficher les créneaux disponibles', description: 'Le commerçant affiche des créneaux réservables et le client choisit une disponibilité.',
        type: 'functional', priority: 'must', acceptance: [{ id: 'ac-appt-1', statement: 'Les créneaux disponibles sont visibles et sélectionnables.' }],
        useCases: [{ id: 'uc-appt-1', title: 'Choisir un créneau disponible', actor: 'Client', goal: 'Réserver un rendez-vous sur un créneau libre.', steps: ['Ouvrir l’agenda', 'Choisir « Prendre rendez-vous »', 'Sélectionner un créneau'], screenIds: ['appt-home', 'appt-booking'] }],
      },
      {
        id: 'req-appt-2', title: 'Éviter les doubles réservations', description: 'Un créneau confirmé est retiré des disponibilités et apparaît dans le planning.',
        type: 'functional', priority: 'must', acceptance: [{ id: 'ac-appt-2', statement: 'Un créneau réservé ne peut pas être réservé une seconde fois.' }],
        useCases: [{ id: 'uc-appt-2', title: 'Confirmer un rendez-vous', actor: 'Client', goal: 'Bloquer le créneau choisi et le retrouver dans le planning.', steps: ['Choisir un créneau', 'Confirmer le rendez-vous', 'Vérifier le planning'], screenIds: ['appt-booking', 'appt-planning'] }],
      },
      {
        id: 'req-appt-3', title: 'Gérer le planning du jour', description: 'Le commerçant consulte et ajuste les rendez-vous du jour.',
        type: 'functional', priority: 'should', acceptance: [{ id: 'ac-appt-3', statement: 'Le planning du jour liste les rendez-vous confirmés.' }],
        useCases: [{ id: 'uc-appt-3', title: 'Consulter le planning du jour', actor: 'Commerçant', goal: 'Voir les rendez-vous et ajouter une réservation.', steps: ['Ouvrir le planning', 'Vérifier les rendez-vous', 'Ajouter un rendez-vous si nécessaire'], screenIds: ['appt-planning', 'appt-home'] }],
      },
      {
        id: 'req-appt-4', title: 'Interface responsive et accessible', description: 'L’agenda reste utilisable au clavier et sur mobile.',
        type: 'non_functional', priority: 'should', acceptance: [],
        useCases: [{ id: 'uc-appt-4', title: 'Utiliser l’agenda sur mobile et desktop', actor: 'Commerçant', goal: 'Gérer les rendez-vous sur tous les écrans.', steps: ['Ouvrir l’agenda', 'Naviguer entre les créneaux', 'Utiliser les contrôles au clavier'], screenIds: ['appt-home', 'appt-planning'] }],
      },
    ],
    screens: [
      {
        id: 'appt-home', name: 'Agenda', nav: 'Agenda',
        title: 'Votre agenda, sans double réservation.',
        copy: 'Vos clients réservent un créneau, vous gardez le contrôle.',
        cards: [
          { id: 'appt-home-card-1', title: 'Aujourd’hui · 10:00', body: 'Coupe et brushing · Client fidèle' },
          { id: 'appt-home-card-2', title: 'Aujourd’hui · 14:30', body: 'Rendez-vous conseil · Nouveau client' },
          { id: 'appt-home-card-3', title: 'Demain · 09:00', body: 'Créneau encore disponible' },
        ],
        primary: { id: 'appt-home-book', label: 'Prendre rendez-vous', target: 'appt-booking' },
        secondary: { id: 'appt-home-planning', label: 'Voir le planning', target: 'appt-planning' },
      },
      {
        id: 'appt-booking', name: 'Réservation', nav: 'Réservation',
        title: 'Choisir un créneau',
        copy: 'Les disponibilités sont mises à jour en temps réel.',
        cards: [
          { id: 'appt-slot-1', title: 'Aujourd’hui · 15:00', body: 'Disponible · 30 minutes' },
          { id: 'appt-slot-2', title: 'Aujourd’hui · 16:30', body: 'Disponible · 45 minutes' },
          { id: 'appt-slot-3', title: 'Demain · 09:00', body: 'Disponible · 30 minutes' },
        ],
        primary: { id: 'appt-booking-confirm', label: 'Confirmer le rendez-vous', target: 'appt-planning' },
        secondary: { id: 'appt-booking-back', label: 'Revenir à l’agenda', target: 'appt-home' },
      },
      {
        id: 'appt-planning', name: 'Planning', nav: 'Planning',
        title: 'Planning du jour',
        copy: 'Les rendez-vous confirmés apparaissent ici.',
        cards: [
          { id: 'appt-planning-card-1', title: '10:00 · Coupe', body: 'Confirmé · Client fidèle' },
          { id: 'appt-planning-card-2', title: '14:30 · Conseil', body: 'Confirmé · Nouveau client' },
          { id: 'appt-planning-card-3', title: '15:00 · Créneau libre', body: 'Disponible à la réservation' },
        ],
        primary: { id: 'appt-planning-add', label: 'Ajouter un rendez-vous', target: 'appt-booking' },
        secondary: { id: 'appt-planning-home', label: 'Revenir à l’agenda', target: 'appt-home' },
      },
    ],
    flowId: 'flow-appointments',
    flowName: 'Parcours de réservation',
    prototypeId: 'proto-appointments', prototypeName: 'Prototype · réservation et planning',
    designSystemName: `Design System · ${intent.title}`,
  }
}

function budgetBlueprint(intent: ProductIntent): ProductBlueprint {
  return {
    key: 'budget',
    title: intent.title,
    problem: intent.problem,
    audience: intent.audience,
    objectives: intent.objectives,
    successMetrics: ['Une dépense est enregistrée et classée en moins d’une minute', 'Le budget restant est visible sur le tableau de bord'],
    constraints: intent.constraints,
    requirements: [
      {
        id: 'req-budget-1', title: 'Enregistrer une dépense', description: 'Un membre du foyer saisit une dépense et son montant.',
        type: 'functional', priority: 'must', acceptance: [{ id: 'ac-budget-1', statement: 'Une dépense peut être enregistrée avec un montant et une date.' }],
        useCases: [{ id: 'uc-budget-1', title: 'Ajouter une dépense', actor: 'Parent', goal: 'Enregistrer une dépense du foyer.', steps: ['Ouvrir le budget', 'Choisir « Ajouter une dépense »', 'Saisir le montant'], screenIds: ['budget-home', 'budget-expenses'] }],
      },
      {
        id: 'req-budget-2', title: 'Classer les dépenses par catégorie', description: 'Chaque dépense est rattachée à une catégorie pour analyser le budget.',
        type: 'functional', priority: 'must', acceptance: [{ id: 'ac-budget-2', statement: 'Une dépense est associée à une catégorie visible dans le tableau de bord.' }],
        useCases: [{ id: 'uc-budget-2', title: 'Classer une dépense', actor: 'Parent', goal: 'Comprendre la répartition des dépenses.', steps: ['Ouvrir les dépenses', 'Choisir une catégorie', 'Vérifier la répartition'], screenIds: ['budget-expenses', 'budget-dashboard'] }],
      },
      {
        id: 'req-budget-3', title: 'Suivre le budget mensuel', description: 'Le foyer compare le budget prévu aux dépenses et aux objectifs d’épargne.',
        type: 'functional', priority: 'should', acceptance: [{ id: 'ac-budget-3', statement: 'Le tableau de bord affiche le budget restant et les objectifs.' }],
        useCases: [{ id: 'uc-budget-3', title: 'Consulter le budget mensuel', actor: 'Parent', goal: 'Ajuster les dépenses et l’épargne du mois.', steps: ['Ouvrir le tableau de bord', 'Comparer budget et dépenses', 'Ajuster le budget'], screenIds: ['budget-dashboard', 'budget-home'] }],
      },
      {
        id: 'req-budget-4', title: 'Interface responsive et accessible', description: 'Le budget reste lisible et utilisable sur mobile et desktop.',
        type: 'non_functional', priority: 'should', acceptance: [],
        useCases: [{ id: 'uc-budget-4', title: 'Utiliser le budget sur mobile et desktop', actor: 'Parent', goal: 'Consulter le budget sur tous les écrans.', steps: ['Ouvrir le budget', 'Naviguer entre les vues', 'Utiliser les contrôles au clavier'], screenIds: ['budget-home', 'budget-dashboard'] }],
      },
    ],
    screens: [
      {
        id: 'budget-home', name: 'Budget', nav: 'Budget',
        title: 'Le budget familial, en un coup d’œil.',
        copy: 'Suivez les dépenses et les objectifs d’épargne du foyer.',
        cards: [
          { id: 'budget-home-card-1', title: 'Budget du mois', body: '1 800 € prévus · 1 240 € dépensés' },
          { id: 'budget-home-card-2', title: 'Reste à dépenser', body: '560 € disponibles' },
          { id: 'budget-home-card-3', title: 'Objectif d’épargne', body: '200 € sur 300 €' },
        ],
        primary: { id: 'budget-home-add', label: 'Ajouter une dépense', target: 'budget-expenses' },
        secondary: { id: 'budget-home-dashboard', label: 'Voir le tableau de bord', target: 'budget-dashboard' },
      },
      {
        id: 'budget-expenses', name: 'Dépenses', nav: 'Dépenses',
        title: 'Dépenses du mois',
        copy: 'Chaque dépense est classée pour analyser le budget.',
        cards: [
          { id: 'budget-expense-1', title: 'Courses · 120 €', body: 'Catégorie : Alimentation' },
          { id: 'budget-expense-2', title: 'Transport · 45 €', body: 'Catégorie : Déplacements' },
          { id: 'budget-expense-3', title: 'Activités · 60 €', body: 'Catégorie : Enfants' },
        ],
        primary: { id: 'budget-expenses-save', label: 'Enregistrer la dépense', target: 'budget-dashboard' },
        secondary: { id: 'budget-expenses-back', label: 'Revenir au budget', target: 'budget-home' },
      },
      {
        id: 'budget-dashboard', name: 'Tableau de bord', nav: 'Tableau de bord',
        title: 'Répartition et objectifs',
        copy: 'Comparez le budget prévu et les dépenses réelles.',
        cards: [
          { id: 'budget-dashboard-card-1', title: 'Alimentation', body: '420 € sur 500 €' },
          { id: 'budget-dashboard-card-2', title: 'Déplacements', body: '180 € sur 250 €' },
          { id: 'budget-dashboard-card-3', title: 'Épargne', body: '200 € sur 300 €' },
        ],
        primary: { id: 'budget-dashboard-adjust', label: 'Ajuster le budget', target: 'budget-expenses' },
        secondary: { id: 'budget-dashboard-home', label: 'Revenir au budget', target: 'budget-home' },
      },
    ],
    flowId: 'flow-budget',
    flowName: 'Parcours budget',
    prototypeId: 'proto-budget', prototypeName: 'Prototype · budget et dépenses',
    designSystemName: `Design System · ${intent.title}`,
  }
}

export function blueprintForIntent(intent: ProductIntent): ProductBlueprint | null {
  if (intent.domain === 'reading') return readingBlueprint(intent)
  if (intent.domain === 'appointments') return appointmentsBlueprint(intent)
  if (intent.domain === 'budget') return budgetBlueprint(intent)
  return null
}

export function createProductProjectFromIntent(
  projectId: string,
  brandSystem: BrandSystemV1,
  releaseId: string,
  intent: ProductIntent,
  now: string,
): ProductProjectV1 {
  const blueprint = blueprintForIntent(intent)
  if (!blueprint) throw new Error(`domaine non couvert : ${intent.domain}`)
  const builtRequirements = requirements(blueprint)
  const builtScreens = screens(blueprint.screens)
  const builtWireframes = wireframes(blueprint.screens)
  const builtFlow: ProductProjectV1['flows'][number] = blueprint.flowNodes && blueprint.flowEdges
    ? { id: blueprint.flowId, name: blueprint.flowName, nodes: blueprint.flowNodes, edges: blueprint.flowEdges, provenance: 'ai_suggestion', confidence: 'inferred' }
    : genericFlow(blueprint)
  const builtPrototype = prototype(blueprint)
  const constraints = [...new Set([...intent.constraints, ...blueprint.constraints, 'Prototype déclaratif uniquement', 'Aucune donnée réelle collectée'])]
  const objectives = [...new Set([...blueprint.objectives, ...intent.features.map((feature) => `Permettre ${feature.toLowerCase()}`)])]
  const sourceId = `src-intent-${blueprint.key}`
  const links: ProductProjectV1['links'] = []
  for (const requirement of builtRequirements.requirements) {
    for (const useCaseId of requirement.useCaseIds) links.push({
      id: `link-${requirement.id}-${useCaseId}`, fromType: 'requirement', fromId: requirement.id,
      toType: 'useCase', toId: useCaseId, relation: 'covers', provenance: 'ai_suggestion', confidence: 'inferred',
    })
  }
  for (const useCase of builtRequirements.useCases) {
    for (const screenId of useCase.screenIds) links.push({
      id: `link-${useCase.id}-${screenId}`, fromType: 'useCase', fromId: useCase.id,
      toType: 'screen', toId: screenId, relation: 'uses', provenance: 'ai_suggestion', confidence: 'inferred',
    })
  }
  const project: ProductProjectV1 = {
    schema: 'miracraft.product/1', id: `product-${projectId}`, title: blueprint.title, revision: 1, updatedAt: now,
    brandRef: { brandSystemId: brandSystem.id, brandReleaseId: releaseId, mode: 'pinned' },
    metadata: { locale: 'fr', fictional: true },
    brief: {
      id: `brief-${blueprint.key}`, title: blueprint.title, problem: blueprint.problem,
      objectives, audience: blueprint.audience,
      context: `Produit fictif généré à partir de l’intention : « ${intent.rawRequest} ». Aucun scénario de démonstration n’est substitué à cette demande.`,
      constraints, successMetrics: blueprint.successMetrics, provenance: 'ai_suggestion', confidence: 'inferred',
    },
    problem: { id: `problem-${blueprint.key}`, statement: blueprint.problem, provenance: 'ai_suggestion', confidence: 'inferred' },
    sources: [{ id: sourceId, title: 'Intention utilisateur', kind: 'document', notes: `Demande initiale : ${intent.rawRequest}`, provenance: 'user_provided' }],
    observations: [
      { id: `obs-${blueprint.key}-1`, sourceId, statement: `Le produit doit ${objectives[0].toLowerCase()}.`, provenance: 'imported_source' },
      { id: `obs-${blueprint.key}-2`, sourceId, statement: `Fonctionnalités demandées : ${intent.features.join(', ')}.`, provenance: 'imported_source' },
    ],
    hypotheses: [
      { id: `hyp-${blueprint.key}-1`, statement: intent.assumptions[0] ?? `Les utilisateurs cibles sont : ${blueprint.audience}.`, status: 'open', provenance: 'hypothesis' },
      { id: `hyp-${blueprint.key}-2`, statement: 'Un prototype déclaratif suffit pour valider la cohérence des parcours avant un développement complet.', status: 'open', provenance: 'hypothesis' },
    ],
    requirements: builtRequirements.requirements,
    acceptanceCriteria: builtRequirements.acceptanceCriteria,
    useCases: builtRequirements.useCases,
    informationArchitecture: informationArchitecture(blueprint),
    flows: [builtFlow],
    diagrams: [],
    wireframes: builtWireframes,
    screens: builtScreens,
    components: components(),
    designSystem: designSystem(brandSystem, releaseId, blueprint.designSystemName, blueprint.key),
    prototype: builtPrototype,
    validationRuns: [],
    humanReviews: [],
    decisions: [
      {
        id: `dec-${blueprint.key}-intent`, title: 'Intention initiale', decision: `Domaine : ${intent.domainLabel}. Utilisateurs : ${blueprint.audience}. Fonctionnalités : ${intent.features.join(', ')}.`,
        rationale: 'Représentation structurée extraite de la demande ; aucune substitution silencieuse par un scénario de démonstration.', status: 'proposed', createdAt: now, provenance: 'ai_suggestion', confidence: 'inferred',
      },
      {
        id: `dec-${blueprint.key}-scope`, title: 'Périmètre du premier prototype', decision: `${builtScreens.length} écrans et ${builtRequirements.useCases.length} cas d’usage couvrent le parcours principal.`,
        rationale: 'Le périmètre reste lisible et testable de bout en bout.', status: 'proposed', createdAt: now, provenance: 'ai_suggestion', confidence: 'inferred',
      },
    ],
    handoff: null,
    reviewFlags: [],
    links,
  }
  return validateProductProject(project)
}
