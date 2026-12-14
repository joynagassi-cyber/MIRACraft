import { clone, makeId } from '../workspace/model.ts'
import type { BrandSystemV1 } from '../studio/brand-system.ts'
import { analyzeProductIntent, intentSummary, type ProductIntent } from './product-intent.ts'
import { createProductProjectFromIntent } from './product-blueprint.ts'
import {
  diffProductProjects,
  latestCurrentValidationRun,
  nextProductRevision,
  productContentHash,
  validateProductProject,
  type AcceptanceCriterion,
  type Breakpoint,
  type DecisionRecord,
  type DesignSystemReference,
  type FlowEdge,
  type FlowNode,
  type HandoffPackage,
  type HumanReviewAttestation,
  type InformationArchitecture,
  type ProductArtifactRef,
  type ProductImpact,
  type ProductProjectV1,
  type ProductReviewFlag,
  type PrototypeInteraction,
  type Requirement,
  type UIComponentDefinition,
  type UINode,
  type UIScreen,
  type UseCase,
  type ValidationCheck,
  type ValidationRun,
  type Wireframe,
} from './product-model.ts'

export type ProductProposalKind = 'build' | 'modify' | 'clarify' | 'unsupported'

export type ProductProposal = {
  id: string
  request: string
  kind: ProductProposalKind
  summary: string
  missing?: string[]
  baseRevision: number
  project: ProductProjectV1
  impact: ProductImpact
  intent?: ProductIntent
  state: 'awaiting_approval' | 'accepted' | 'rejected' | 'stale'
}

export type ProductProposalErrorCode = 'STALE' | 'INVALID'

export class ProductProposalError extends Error {
  readonly code: ProductProposalErrorCode

  constructor(code: ProductProposalErrorCode, message: string) {
    super(message)
    this.name = 'ProductProposalError'
    this.code = code
  }
}

function brandToken(system: BrandSystemV1, releaseId: string, tokenId: string, fallback: string): string {
  const release = system.releases.find((item) => item.id === releaseId) ?? system.releases.at(-1)
  return release?.snapshot.tokens.find((token) => token.id === tokenId)?.value ?? fallback
}

function nextId(prefix: string, ids: Iterable<string>): string {
  const used = new Set(ids)
  let index = 1
  while (used.has(`${prefix}-${index}`)) index += 1
  return `${prefix}-${index}`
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
    provenance: 'ai_suggestion',
  }
}

function demoDesignSystem(system: BrandSystemV1, releaseId: string): DesignSystemReference {
  const primary = brandToken(system, releaseId, 'color.primary', '#ED6848')
  const surface = brandToken(system, releaseId, 'color.surface', '#FBFCFF')
  const text = brandToken(system, releaseId, 'color.text', '#17181C')
  const fontDisplay = brandToken(system, releaseId, 'font.display', 'Inter, system-ui, sans-serif')
  const tokens: DesignSystemReference['tokens'] = [
    { id: 'pd.color.primary', name: 'Couleur principale', type: 'color', value: primary, brandTokenId: 'color.primary', provenance: 'ai_suggestion' },
    { id: 'pd.color.surface', name: 'Surface', type: 'color', value: surface, brandTokenId: 'color.surface', provenance: 'ai_suggestion' },
    { id: 'pd.color.text', name: 'Texte', type: 'color', value: text, brandTokenId: 'color.text', provenance: 'ai_suggestion' },
    { id: 'pd.font.display', name: 'Typographie de titre', type: 'fontFamily', value: fontDisplay, brandTokenId: 'font.display', provenance: 'ai_suggestion' },
    { id: 'pd.space.md', name: 'Espacement médian', type: 'spacing', value: '16px', provenance: 'ai_suggestion' },
    { id: 'pd.radius.md', name: 'Rayon médian', type: 'radius', value: '12px', provenance: 'ai_suggestion' },
  ]
  const tokenBindings: DesignSystemReference['tokenBindings'] = [
    { cssVariable: '--pd-color-primary', brandTokenId: 'pd.color.primary', fallback: primary },
    { cssVariable: '--pd-color-surface', brandTokenId: 'pd.color.surface', fallback: surface },
    { cssVariable: '--pd-color-text', brandTokenId: 'pd.color.text', fallback: text },
    { cssVariable: '--pd-color-muted', brandTokenId: 'pd.color.text', fallback: '#55555A' },
    { cssVariable: '--pd-font-display', brandTokenId: 'pd.font.display', fallback: fontDisplay },
    { cssVariable: '--pd-space-md', brandTokenId: 'pd.space.md', fallback: '16px' },
    { cssVariable: '--pd-radius-md', brandTokenId: 'pd.radius.md', fallback: '12px' },
  ]
  return {
    id: 'design-system-learning',
    name: 'Design System · Carnet d’apprentissage',
    sourceBrandSystemId: system.id,
    releaseId,
    tokens,
    tokenBindings,
    provenance: 'ai_suggestion',
  }
}

function demoComponents(): UIComponentDefinition[] {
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
      states: ['default', 'hover', 'focus', 'disabled'], tokenBindings: bindings, provenance: 'ai_suggestion',
    },
    {
      id: 'cmp-input', name: 'Champ', description: 'Champ de formulaire avec libellé et état.',
      properties: [
        { name: 'label', type: 'string', defaultValue: 'E-mail' },
        { name: 'placeholder', type: 'string', defaultValue: 'vous@exemple.fr' },
        { name: 'type', type: 'enum', defaultValue: 'text', options: ['text', 'email', 'password'] },
      ],
      variants: [{ id: 'variant-default', name: 'Default', props: { type: 'text' } }],
      states: ['default', 'focus', 'error', 'disabled'], tokenBindings: bindings, provenance: 'ai_suggestion',
    },
    {
      id: 'cmp-card', name: 'Carte', description: 'Carte de contenu ou de parcours.',
      properties: [
        { name: 'title', type: 'string', defaultValue: 'Titre' },
        { name: 'body', type: 'string', defaultValue: 'Description' },
      ],
      variants: [{ id: 'variant-default', name: 'Default', props: {} }],
      states: ['default', 'hover', 'selected'], tokenBindings: bindings, provenance: 'ai_suggestion',
    },
    {
      id: 'cmp-nav', name: 'Navigation', description: 'Barre de navigation courte.',
      properties: [{ name: 'label', type: 'string', defaultValue: 'Apprendre' }],
      variants: [{ id: 'variant-default', name: 'Default', props: {} }],
      states: ['default'], tokenBindings: bindings, provenance: 'ai_suggestion',
    },
    {
      id: 'cmp-list', name: 'Liste', description: 'Liste de parcours ou de ressources.',
      properties: [{ name: 'label', type: 'string', defaultValue: 'Parcours' }],
      variants: [{ id: 'variant-default', name: 'Default', props: {} }],
      states: ['default'], tokenBindings: bindings, provenance: 'ai_suggestion',
    },
  ]
}

function demoWireframes(): Wireframe[] {
  const block = (id: string, type: Wireframe['blocks'][number]['type'], x: number, y: number, width: number, height: number, label: string) => ({ id, type, x, y, width, height, label, provenance: 'ai_suggestion' as const })
  return [
    {
      id: 'wf-welcome', name: 'Accueil', screenId: 'screen-welcome', width: 390, height: 844, provenance: 'ai_suggestion',
      blocks: [
        block('wf-welcome-nav', 'nav', 20, 20, 350, 44, 'Apprendre'),
        block('wf-welcome-title', 'text', 20, 100, 350, 110, 'Titre de promesse'),
        block('wf-welcome-copy', 'text', 20, 220, 350, 70, 'Sous-titre'),
        block('wf-welcome-card', 'card', 20, 330, 350, 170, 'Prochain parcours'),
        block('wf-welcome-primary', 'button', 20, 700, 350, 52, 'Action principale'),
        block('wf-welcome-secondary', 'button', 20, 764, 350, 52, 'Action secondaire'),
      ],
    },
    {
      id: 'wf-discover', name: 'Découvrir', screenId: 'screen-discover', width: 390, height: 844, provenance: 'ai_suggestion',
      blocks: [
        block('wf-discover-nav', 'nav', 20, 20, 350, 44, 'Découvrir'),
        block('wf-discover-title', 'text', 20, 96, 350, 80, 'Explorer les parcours'),
        block('wf-discover-list', 'list', 20, 200, 350, 380, 'Liste de parcours'),
        block('wf-discover-primary', 'button', 20, 700, 350, 52, 'Commencer'),
        block('wf-discover-secondary', 'button', 20, 764, 350, 52, 'Créer un compte'),
      ],
    },
    {
      id: 'wf-signup', name: 'Inscription', screenId: 'screen-signup', width: 390, height: 844, provenance: 'ai_suggestion',
      blocks: [
        block('wf-signup-nav', 'nav', 20, 20, 350, 44, 'Compte'),
        block('wf-signup-title', 'text', 20, 96, 350, 80, 'Créer votre compte'),
        block('wf-signup-email', 'input', 20, 220, 350, 64, 'E-mail'),
        block('wf-signup-password', 'input', 20, 300, 350, 64, 'Mot de passe'),
        block('wf-signup-primary', 'button', 20, 700, 350, 52, 'Créer mon compte'),
        block('wf-signup-secondary', 'button', 20, 764, 350, 52, 'Continuer sans compte'),
      ],
    },
  ]
}

function demoFlows(): ProductProjectV1['flows'] {
  const flowNode = (id: string, label: string, kind: FlowNode['kind'], x: number, y: number, screenId?: string): FlowNode => ({ id, label, kind, x, y, ...(screenId ? { screenId } : {}), provenance: 'ai_suggestion' })
  const edge = (id: string, from: string, to: string, label?: string): FlowEdge => ({ id, from, to, ...(label ? { label } : {}), provenance: 'ai_suggestion' })
  return [{
    id: 'flow-onboarding', name: 'Parcours d’entrée', provenance: 'ai_suggestion',
    nodes: [
      flowNode('flow-start', 'Arrivée', 'start', 40, 90),
      flowNode('flow-welcome', 'Accueil', 'screen', 200, 90, 'screen-welcome'),
      flowNode('flow-signup', 'Créer un compte', 'screen', 400, 90, 'screen-signup'),
      flowNode('flow-discover', 'Découvrir', 'screen', 600, 90, 'screen-discover'),
      flowNode('flow-end', 'Parcours actif', 'end', 800, 90),
    ],
    edges: [
      edge('edge-start-welcome', 'flow-start', 'flow-welcome'),
      edge('edge-welcome-signup', 'flow-welcome', 'flow-signup', 'Créer un compte'),
      edge('edge-signup-discover', 'flow-signup', 'flow-discover', 'Compte créé'),
      edge('edge-discover-end', 'flow-discover', 'flow-end', 'Parcours choisi'),
    ],
  }]
}

function demoScreens(): UIScreen[] {
  const breakpoints: Breakpoint[] = [
    { id: 'bp-mobile', label: 'Mobile', width: 390, height: 844 },
    { id: 'bp-desktop', label: 'Desktop', width: 1280, height: 800 },
  ]
  const frame = (id: string, children: UINode[]): UINode => node({
    id, type: 'frame', name: 'Écran', children,
    style: { display: 'flex', flexDirection: 'column', gap: '20px', padding: '28px', minHeight: '100%', background: 'var(--pd-color-surface)', color: 'var(--pd-color-text)', fontFamily: 'var(--pd-font-display)' },
  })
  const text = (id: string, name: string, value: string, style: Record<string, string | number> = {}): UINode => node({ id, type: 'text', name, props: { text: value }, style: { fontSize: '17px', lineHeight: '1.5', ...style } })
  const button = (id: string, label: string, variant: 'primary' | 'secondary', style: Record<string, string | number> = {}): UINode => node({ id, type: 'button', name: label, componentRef: { componentId: 'cmp-button', variantId: variant === 'primary' ? 'variant-primary' : 'variant-secondary' }, props: { label, variant, ariaLabel: label }, style })
  const nav = (id: string, label: string): UINode => node({ id, type: 'nav', name: 'Navigation', componentRef: { componentId: 'cmp-nav' }, props: { label, ariaLabel: label }, style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid rgba(0,0,0,.08)', fontWeight: '600' } })
  const input = (id: string, label: string, type: string): UINode => node({ id, type: 'input', name: label, componentRef: { componentId: 'cmp-input' }, props: { label, placeholder: label, type, ariaLabel: label }, style: { display: 'grid', gap: '8px' } })
  return [
    {
      id: 'screen-welcome', name: 'Accueil', width: 390, height: 844, breakpoints, provenance: 'ai_suggestion',
      root: frame('welcome-root', [
        nav('welcome-nav', 'Apprendre'),
        text('welcome-title', 'Titre', 'Apprendre, sans perdre le fil.', { fontSize: '34px', fontWeight: '700', lineHeight: '1.08', marginTop: '24px' }),
        text('welcome-copy', 'Sous-titre', 'Transformez vos envies en parcours concrets, à votre rythme.', { color: 'var(--pd-color-muted)' }),
        node({ id: 'welcome-card', type: 'card', name: 'Prochain parcours', componentRef: { componentId: 'cmp-card' }, props: { title: 'Votre prochain parcours', body: 'Une sélection de 3 objectifs pour commencer cette semaine.' }, style: { padding: '20px', border: '1px solid rgba(0,0,0,.10)', borderRadius: 'var(--pd-radius-md)', background: 'rgba(0,0,0,.02)', marginTop: '12px' } }),
        button('welcome-signup', 'Créer un compte', 'primary', { marginTop: 'auto' }),
        button('welcome-discover', 'Découvrir sans compte', 'secondary'),
      ]),
    },
    {
      id: 'screen-discover', name: 'Découvrir', width: 390, height: 844, breakpoints, provenance: 'ai_suggestion',
      root: frame('discover-root', [
        nav('discover-nav', 'Découvrir'),
        text('discover-title', 'Titre', 'Explorer les parcours', { fontSize: '32px', fontWeight: '700', lineHeight: '1.1', marginTop: '24px' }),
        text('discover-copy', 'Sous-titre', 'Choisissez un objectif, puis avancez à votre rythme.', { color: 'var(--pd-color-muted)' }),
        node({
          id: 'discover-list', type: 'list', name: 'Parcours', componentRef: { componentId: 'cmp-list' }, props: { label: 'Parcours disponibles' }, style: { display: 'grid', gap: '12px' }, children: [
            node({ id: 'discover-card-1', type: 'card', name: 'Parcours design', componentRef: { componentId: 'cmp-card' }, props: { title: 'Design d’interface', body: 'Les bases pour concevoir une interface claire.' }, style: { padding: '16px', border: '1px solid rgba(0,0,0,.10)', borderRadius: 'var(--pd-radius-md)' } }),
            node({ id: 'discover-card-2', type: 'card', name: 'Parcours recherche', componentRef: { componentId: 'cmp-card' }, props: { title: 'Recherche utilisateur', body: 'Préparer et conduire un entretien utile.' }, style: { padding: '16px', border: '1px solid rgba(0,0,0,.10)', borderRadius: 'var(--pd-radius-md)' } }),
            node({ id: 'discover-card-3', type: 'card', name: 'Parcours produit', componentRef: { componentId: 'cmp-card' }, props: { title: 'Décisions produit', body: 'Transformer une observation en décision.' }, style: { padding: '16px', border: '1px solid rgba(0,0,0,.10)', borderRadius: 'var(--pd-radius-md)' } }),
          ],
        }),
        button('discover-start', 'Commencer ce parcours', 'primary', { marginTop: 'auto' }),
        button('discover-signup', 'Créer un compte pour sauvegarder', 'secondary'),
      ]),
    },
    {
      id: 'screen-signup', name: 'Inscription', width: 390, height: 844, breakpoints, provenance: 'ai_suggestion',
      root: frame('signup-root', [
        nav('signup-nav', 'Compte'),
        text('signup-title', 'Titre', 'Créer votre compte', { fontSize: '32px', fontWeight: '700', lineHeight: '1.1', marginTop: '24px' }),
        text('signup-copy', 'Sous-titre', 'Sauvegardez vos parcours et retrouvez votre progression.', { color: 'var(--pd-color-muted)' }),
        input('signup-email', 'E-mail', 'email'),
        input('signup-password', 'Mot de passe', 'password'),
        button('signup-submit', 'Créer mon compte', 'primary', { marginTop: 'auto' }),
        button('signup-discover', 'Continuer sans compte', 'secondary'),
        text('signup-legal', 'Mention', 'Démo fictive : aucun compte réel n’est créé.', { fontSize: '12px', color: 'var(--pd-color-muted)' }),
      ]),
    },
  ]
}

function demoPrototype(): ProductProjectV1['prototype'] {
  const interaction = (id: string, screenId: string, nodeId: string, trigger: PrototypeInteraction['trigger'], targetScreenId: string): PrototypeInteraction => ({
    id, screenId, nodeId, trigger, action: { type: 'navigate', targetScreenId }, provenance: 'ai_suggestion',
  })
  return {
    id: 'proto-learning', name: 'Prototype · entrée dans le produit', startScreenId: 'screen-welcome', provenance: 'ai_suggestion',
    states: { authenticated: false, discovered: false },
    interactions: [
      interaction('int-welcome-signup', 'screen-welcome', 'welcome-signup', 'tap', 'screen-signup'),
      interaction('int-welcome-discover', 'screen-welcome', 'welcome-discover', 'tap', 'screen-discover'),
      interaction('int-signup-submit', 'screen-signup', 'signup-submit', 'submit', 'screen-discover'),
      interaction('int-signup-discover', 'screen-signup', 'signup-discover', 'tap', 'screen-discover'),
      interaction('int-discover-start', 'screen-discover', 'discover-start', 'tap', 'screen-welcome'),
      interaction('int-discover-signup', 'screen-discover', 'discover-signup', 'tap', 'screen-signup'),
    ],
  }
}

function demoIA(): InformationArchitecture {
  return {
    id: 'ia-learning', name: 'Architecture de l’information', provenance: 'ai_suggestion',
    items: [{
      id: 'ia-root', label: 'Carnet d’apprentissage', kind: 'section', parentId: null, provenance: 'ai_suggestion',
      children: [
        { id: 'ia-discover-section', label: 'Découverte', kind: 'section', parentId: 'ia-root', provenance: 'ai_suggestion', children: [
          { id: 'ia-welcome', label: 'Accueil', kind: 'screen', parentId: 'ia-discover-section', screenId: 'screen-welcome', provenance: 'ai_suggestion', children: [] },
          { id: 'ia-discover', label: 'Découvrir', kind: 'screen', parentId: 'ia-discover-section', screenId: 'screen-discover', provenance: 'ai_suggestion', children: [] },
        ] },
        { id: 'ia-account-section', label: 'Compte', kind: 'section', parentId: 'ia-root', provenance: 'ai_suggestion', children: [
          { id: 'ia-signup', label: 'Créer un compte', kind: 'screen', parentId: 'ia-account-section', screenId: 'screen-signup', provenance: 'ai_suggestion', children: [] },
          { id: 'ia-save', label: 'Sauvegarder un parcours', kind: 'action', parentId: 'ia-account-section', provenance: 'ai_suggestion', children: [] },
        ] },
      ],
    }],
  }
}

export function createDemoProductProject(projectId: string, brandSystem: BrandSystemV1, releaseId: string, now = new Date().toISOString()): ProductProjectV1 {
  const designSystem = demoDesignSystem(brandSystem, releaseId)
  const requirements: Requirement[] = [
    {
      id: 'req-1', title: 'Découvrir avant de créer un compte', description: 'Un visiteur peut parcourir les parcours et ouvrir une fiche avant de s’inscrire.', type: 'functional', priority: 'must', status: 'accepted',
      acceptanceCriterionIds: ['ac-1', 'ac-2'], useCaseIds: ['uc-1'], provenance: 'ai_suggestion',
    },
    {
      id: 'req-2', title: 'Sauvegarder sa progression', description: 'Un compte permet de conserver les parcours et la progression.', type: 'functional', priority: 'should', status: 'accepted',
      acceptanceCriterionIds: ['ac-3'], useCaseIds: ['uc-2'], provenance: 'ai_suggestion',
    },
    {
      id: 'req-3', title: 'Interface responsive et accessible', description: 'Les écrans restent utilisables au clavier et sur les viewports déclarés.', type: 'non_functional', priority: 'should', status: 'accepted',
      acceptanceCriterionIds: ['ac-4'], useCaseIds: ['uc-1', 'uc-2'], provenance: 'ai_suggestion',
    },
  ]
  const acceptanceCriteria: AcceptanceCriterion[] = [
    { id: 'ac-1', requirementId: 'req-1', statement: 'L’accueil propose une action « Découvrir sans compte ».', status: 'unverified', provenance: 'ai_suggestion' },
    { id: 'ac-2', requirementId: 'req-1', statement: 'Un visiteur peut atteindre la liste des parcours sans compte.', status: 'unverified', provenance: 'ai_suggestion' },
    { id: 'ac-3', requirementId: 'req-2', statement: 'Après création de compte, la progression est associée au compte.', status: 'unverified', provenance: 'ai_suggestion' },
    { id: 'ac-4', requirementId: 'req-3', statement: 'Les écrans sont utilisables à 390 px et 1280 px avec navigation clavier.', status: 'unverified', provenance: 'ai_suggestion' },
  ]
  const useCases: UseCase[] = [
    {
      id: 'uc-1', title: 'Découvrir un parcours sans compte', actor: 'Visiteur', goal: 'Explorer le catalogue avant de s’inscrire.',
      steps: ['Ouvrir l’application', 'Choisir « Découvrir sans compte »', 'Parcourir les parcours', 'Ouvrir une fiche'], requirementIds: ['req-1'], screenIds: ['screen-welcome', 'screen-discover'], flowId: 'flow-onboarding', provenance: 'ai_suggestion',
    },
    {
      id: 'uc-2', title: 'Créer un compte après découverte', actor: 'Visiteur', goal: 'Sauvegarder le parcours choisi et sa progression.',
      steps: ['Depuis la découverte, choisir « Créer un compte »', 'Renseigner e-mail et mot de passe', 'Valider le formulaire', 'Retrouver le parcours sauvegardé'], requirementIds: ['req-2'], screenIds: ['screen-discover', 'screen-signup'], flowId: 'flow-onboarding', provenance: 'ai_suggestion',
    },
  ]
  const base: ProductProjectV1 = {
    schema: 'miracraft.product/1', id: `product-${projectId}`, title: 'Carnet d’apprentissage', revision: 1, updatedAt: now,
    brandRef: { brandSystemId: brandSystem.id, brandReleaseId: releaseId, mode: 'pinned' },
    metadata: { locale: 'fr', fictional: true },
    brief: {
      id: 'brief-learning', title: 'Carnet d’apprentissage', problem: 'Les apprenants abandonnent avant d’avoir trouvé un parcours qui leur convient.',
      objectives: ['Aider à choisir un parcours sans friction', 'Rendre la progression visible et sauvegardable'], audience: 'Adultes qui apprennent en autonomie',
      context: 'Produit de démonstration explicitement fictif, destiné à valider le studio Product Design.',
      constraints: ['Aucune donnée réelle collectée', 'Prototype déclaratif uniquement'], successMetrics: ['Un visiteur atteint un parcours en moins de 3 actions', 'Un compte sauvegarde un parcours choisi'],
      provenance: 'ai_suggestion',
    },
    problem: { id: 'problem-learning', statement: 'Le premier pas vers un parcours est trop demandé avant d’avoir montré la valeur du contenu.', provenance: 'ai_suggestion' },
    sources: [{ id: 'src-demo-brief', title: 'Brief de démonstration fourni pour le scénario', kind: 'document', notes: 'Source fictive, créée pour la démonstration. Aucun entretien réel n’a été mené.', provenance: 'user_provided' }],
    observations: [{ id: 'obs-demo-1', sourceId: 'src-demo-brief', statement: 'Le brief fictif demande de pouvoir découvrir le contenu avant de créer un compte.', provenance: 'imported_source' }],
    hypotheses: [
      { id: 'hyp-1', statement: 'Montrer un parcours concret avant l’inscription réduit l’hésitation.', status: 'open', provenance: 'hypothesis' },
      { id: 'hyp-2', statement: 'La sauvegarde de progression devient utile après une première découverte.', status: 'open', provenance: 'hypothesis' },
    ],
    requirements, acceptanceCriteria, useCases,
    informationArchitecture: demoIA(), flows: demoFlows(), diagrams: [],
    wireframes: demoWireframes(), screens: demoScreens(), components: demoComponents(), designSystem,
    prototype: demoPrototype(), validationRuns: [], humanReviews: [], decisions: [{
      id: 'dec-1', title: 'Périmètre du premier prototype', decision: 'Trois écrans suffisent pour valider la boucle découverte → compte.', rationale: 'Le scénario doit rester lisible et testable de bout en bout.', status: 'proposed', createdAt: now, provenance: 'ai_suggestion',
    }],
    handoff: null, reviewFlags: [], links: [
      { id: 'link-req-uc-1', fromType: 'requirement', fromId: 'req-1', toType: 'useCase', toId: 'uc-1', relation: 'covers', provenance: 'ai_suggestion' },
      { id: 'link-uc-screen-1', fromType: 'useCase', fromId: 'uc-1', toType: 'screen', toId: 'screen-welcome', relation: 'uses', provenance: 'ai_suggestion' },
      { id: 'link-uc-screen-2', fromType: 'useCase', fromId: 'uc-1', toType: 'screen', toId: 'screen-discover', relation: 'uses', provenance: 'ai_suggestion' },
      { id: 'link-req-uc-2', fromType: 'requirement', fromId: 'req-2', toType: 'useCase', toId: 'uc-2', relation: 'covers', provenance: 'ai_suggestion' },
      { id: 'link-uc-screen-3', fromType: 'useCase', fromId: 'uc-2', toType: 'screen', toId: 'screen-signup', relation: 'uses', provenance: 'ai_suggestion' },
    ],
  }
  const run = runProductValidation(base, now)
  const withRun: ProductProjectV1 = { ...base, validationRuns: [run] }
  const handoff = buildHandoffPackage(withRun)
  return validateProductProject({ ...withRun, handoff })
}

export function isProductBuildRequest(request: string): boolean {
  return /(construis|construire|crée|créer|commence|génère|générer|conçois|concevoir|application|produit|apprentissage|scénario|demo|démo)/i.test(request)
}

export function isDiscoverFirstRequest(request: string): boolean {
  return /(inscription|compte|découvrir|decouvrir|avant|sans compte)/i.test(request)
}

function modifyDiscoverFirst(project: ProductProjectV1, now: string): ProductProjectV1 {
  const next = clone(project)
  const requirement = next.requirements.find((item) => item.id === 'req-1')
  if (requirement) {
    requirement.title = 'Découvrir avant de créer un compte'
    requirement.description = 'Un visiteur peut parcourir les parcours et ouvrir une fiche avant de s’inscrire ; l’inscription intervient après la découverte.'
    requirement.acceptanceCriterionIds = [...new Set([...requirement.acceptanceCriterionIds, 'ac-5'])]
  }
  if (!next.acceptanceCriteria.some((item) => item.id === 'ac-5')) {
    next.acceptanceCriteria.push({
      id: 'ac-5', requirementId: 'req-1', statement: 'L’action principale de l’accueil mène à la découverte sans compte.', status: 'unverified', provenance: 'ai_suggestion',
    })
  }
  const useCase = next.useCases.find((item) => item.id === 'uc-1')
  if (useCase) {
    useCase.title = 'Découvrir un parcours sans compte'
    useCase.goal = 'Explorer le catalogue avant de s’inscrire, puis créer un compte seulement si la valeur est perçue.'
    useCase.steps = ['Ouvrir l’application', 'Choisir « Découvrir sans compte »', 'Parcourir les parcours', 'Créer un compte pour sauvegarder']
  }
  const flow = next.flows.find((item) => item.id === 'flow-onboarding')
  if (flow) {
    flow.edges = flow.edges.filter((edge) => !['edge-welcome-signup', 'edge-signup-discover', 'edge-discover-end'].includes(edge.id))
    flow.edges.push(
      { id: 'edge-welcome-discover-first', from: 'flow-welcome', to: 'flow-discover', label: 'Découvrir sans compte', provenance: 'ai_suggestion' },
      { id: 'edge-discover-signup', from: 'flow-discover', to: 'flow-signup', label: 'Créer un compte', provenance: 'ai_suggestion' },
      { id: 'edge-signup-end', from: 'flow-signup', to: 'flow-end', label: 'Compte créé', provenance: 'ai_suggestion' },
    )
    const welcome = flow.nodes.find((item) => item.id === 'flow-welcome')
    if (welcome) welcome.label = 'Accueil · découvrir d’abord'
    const discover = flow.nodes.find((item) => item.id === 'flow-discover')
    if (discover) { discover.label = 'Découvrir avant compte'; discover.x = 400 }
    const signupNode = flow.nodes.find((item) => item.id === 'flow-signup')
    if (signupNode) signupNode.x = 600
  }
  const screen = next.screens.find((item) => item.id === 'screen-welcome')
  if (screen) {
    const signup = screen.root.children.find((item) => item.id === 'welcome-signup')
    const discover = screen.root.children.find((item) => item.id === 'welcome-discover')
    if (signup) signup.props = { ...signup.props, variant: 'secondary' }
    if (discover) discover.props = { ...discover.props, variant: 'primary' }
    const signupIndex = screen.root.children.findIndex((item) => item.id === 'welcome-signup')
    const discoverIndex = screen.root.children.findIndex((item) => item.id === 'welcome-discover')
    if (signupIndex >= 0 && discoverIndex >= 0) {
      const [discoverNode] = screen.root.children.splice(discoverIndex, 1)
      screen.root.children.splice(signupIndex, 0, discoverNode)
    }
  }
  const welcomeSignup = next.screens.find((item) => item.id === 'screen-welcome')?.root.children.find((item) => item.id === 'welcome-signup')
  if (welcomeSignup) welcomeSignup.props = { ...welcomeSignup.props, label: 'Créer un compte', variant: 'secondary' }
  const welcomeDiscover = next.screens.find((item) => item.id === 'screen-welcome')?.root.children.find((item) => item.id === 'welcome-discover')
  if (welcomeDiscover) welcomeDiscover.props = { ...welcomeDiscover.props, label: 'Découvrir sans compte', variant: 'primary' }
  if (!next.decisions.some((item) => item.id === 'dec-discover-first')) {
    next.decisions.push({
      id: 'dec-discover-first', title: 'Découvrir avant de créer un compte', decision: 'Le parcours principal mène d’abord à la découverte, puis à l’inscription.', rationale: 'La valeur du contenu est montrée avant de demander un compte.', status: 'proposed', createdAt: now, provenance: 'ai_suggestion',
    })
  }
  if (!next.links.some((item) => item.id === 'link-ac-5-welcome')) {
    next.links.push({ id: 'link-ac-5-welcome', fromType: 'acceptanceCriterion', fromId: 'ac-5', toType: 'screen', toId: 'screen-welcome', relation: 'verified_by', provenance: 'ai_suggestion' })
  }
  next.updatedAt = now
  return validateProductProject(next)
}

function modifyMobile(project: ProductProjectV1, now: string): ProductProjectV1 {
  const next = clone(project)
  const breakpoint: Breakpoint = { id: 'bp-tablet', label: 'Tablette', width: 768, height: 1024 }
  for (const screen of next.screens) {
    if (!screen.breakpoints.some((item) => item.id === breakpoint.id)) screen.breakpoints.push({ ...breakpoint })
    screen.root.style = { ...screen.root.style, maxWidth: '100%', minHeight: '100%' }
  }
  next.updatedAt = now
  return validateProductProject(next)
}

function clarificationProposal(project: ProductProjectV1, request: string, intent: ProductIntent): ProductProposal {
  return {
    id: makeId('product-proposal'), request, kind: intent.supported ? 'clarify' : 'unsupported',
    summary: intent.clarification ?? 'Précisez votre intention pour que je puisse construire le projet.',
    missing: intent.missing, baseRevision: project.revision, project: clone(project), intent,
    impact: { created: [], updated: [], needsReview: [], notes: [] }, state: 'awaiting_approval',
  }
}

function collectIaArtifacts(items: InformationArchitecture['items'], screenIds: Set<string>, found: { value: boolean }) {
  for (const item of items) {
    if (item.screenId && screenIds.has(item.screenId)) found.value = true
    collectIaArtifacts(item.children, screenIds, found)
  }
}

function downstreamArtifacts(project: ProductProjectV1, requirementId: string): ProductArtifactRef[] {
  const requirement = project.requirements.find((item) => item.id === requirementId)
  if (!requirement) return []
  const useCaseIds = new Set(requirement.useCaseIds)
  const useCases = project.useCases.filter((item) => useCaseIds.has(item.id) || item.requirementIds.includes(requirement.id))
  const screenIds = new Set(useCases.flatMap((item) => item.screenIds))
  const refs: ProductArtifactRef[] = []
  const push = (type: string, item: { id: string }, title: string) => refs.push({ type, id: item.id, title })
  for (const criterion of project.acceptanceCriteria.filter((item) => item.requirementId === requirement.id)) {
    push('acceptanceCriterion', criterion, criterion.statement.slice(0, 120))
  }
  for (const useCase of useCases) push('useCase', useCase, useCase.title)
  for (const screen of project.screens.filter((item) => screenIds.has(item.id))) push('screen', screen, screen.name)
  for (const wireframe of project.wireframes.filter((item) => item.screenId && screenIds.has(item.screenId))) push('wireframe', wireframe, wireframe.name)
  for (const flow of project.flows.filter((item) => item.nodes.some((node) => node.screenId && screenIds.has(node.screenId)))) push('flow', flow, flow.name)
  if (project.informationArchitecture) {
    const found = { value: false }
    collectIaArtifacts(project.informationArchitecture.items, screenIds, found)
    if (found.value) push('informationArchitecture', project.informationArchitecture, project.informationArchitecture.name)
  }
  if (project.prototype?.interactions.some((item) => screenIds.has(item.screenId))) push('prototype', project.prototype, project.prototype.name)
  const seen = new Set<string>()
  return refs.filter((item) => {
    const key = `${item.type}:${item.id}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function reviewFlagsForChange(project: ProductProjectV1, requirement: Requirement, sourceRevision: number): ProductReviewFlag[] {
  return downstreamArtifacts(project, requirement.id).map((artifact) => ({
    id: `review-${artifact.type}-${artifact.id}`,
    artifactType: artifact.type,
    artifactId: artifact.id,
    artifactTitle: artifact.title,
    status: 'needs_review' as const,
    reason: `Dépend de l’exigence ${requirement.id} modifiée à la révision ${sourceRevision} ; une révision humaine est requise.`,
    causedByType: 'requirement',
    causedById: requirement.id,
    sourceRevision,
    provenance: 'ai_suggestion' as const,
  }))
}

function mergeReviewFlags(existing: ProductReviewFlag[], incoming: ProductReviewFlag[]): ProductReviewFlag[] {
  const byArtifact = new Map(existing.map((flag) => [`${flag.artifactType}:${flag.artifactId}`, flag]))
  for (const flag of incoming) byArtifact.set(`${flag.artifactType}:${flag.artifactId}`, flag)
  return [...byArtifact.values()]
}

function modifyFeature(project: ProductProjectV1, request: string, now: string): ProductProjectV1 | null {
  const rules: Array<{ request: RegExp; requirement: RegExp }> = [
    { request: /(objectif|hebdomadaire)/i, requirement: /objectif/i },
    { request: /(journal|progression|séance|seance)/i, requirement: /journal/i },
    { request: /(rappel|notification)/i, requirement: /rappel/i },
    { request: /(catégorie|categorie|classement)/i, requirement: /catégorie/i },
    { request: /(épargne|epargne)/i, requirement: /épargne/i },
    { request: /(dépense|depense)/i, requirement: /dépense/i },
    { request: /(créneau|creneau|rendez-vous)/i, requirement: /créneaux|rendez-vous/i },
    { request: /(budget)/i, requirement: /budget/i },
  ]
  const rule = rules.find((item) => item.request.test(request))
  if (!rule) return null
  const target = project.requirements.find((item) => rule.requirement.test(item.title))
  if (!target) return null
  const next = clone(project)
  const requirement = next.requirements.find((item) => item.id === target.id)
  if (!requirement) return null
  requirement.description = `${requirement.description} Mise à jour demandée : ${request}`
  for (const useCaseId of requirement.useCaseIds) {
    const useCase = next.useCases.find((item) => item.id === useCaseId)
    if (useCase) useCase.goal = `${useCase.goal} ${request}`.slice(0, 800)
  }
  next.decisions.push({
    id: nextId('dec', next.decisions.map((item) => item.id)), title: request.slice(0, 120) || 'Demande produit', decision: request.slice(0, 2000),
    rationale: `Mise à jour ciblée de l’exigence ${requirement.id} et de ses cas d’usage ; les artefacts dépendants sont signalés à revoir et les autres restent inchangés.`, status: 'proposed', createdAt: now, provenance: 'ai_suggestion',
  })
  next.reviewFlags = mergeReviewFlags(next.reviewFlags, reviewFlagsForChange(next, requirement, project.revision))
  next.updatedAt = now
  return validateProductProject(next)
}

export function proposeProductResponse(project: ProductProjectV1, request: string, brandSystem: BrandSystemV1, releaseId: string, now = new Date().toISOString(), previousIntent?: ProductIntent): ProductProposal {
  const before = project.brief ? project : null
  let next: ProductProjectV1
  let summary: string
  let kind: ProductProposalKind = 'modify'
  let intent: ProductIntent | undefined
  if (!project.brief || !project.screens.length) {
    intent = analyzeProductIntent(request, previousIntent)
    if (!intent.supported || !intent.complete) return clarificationProposal(project, request, intent)
    next = createProductProjectFromIntent(projectIdFromProduct(project), brandSystem, releaseId, intent, now)
    next = validateProductProject({ ...next, validationRuns: [runProductValidation(next, now)] })
    next = validateProductProject({ ...next, handoff: buildHandoffPackage(next) })
    const continued = intent.requestTurns.length > 1
    summary = `Projet « ${next.title} » construit à partir de l’intention${continued ? ' complétée par la clarification' : ''}. ${intentSummary(intent)}`
    kind = 'build'
  } else if (isDiscoverFirstRequest(request)) {
    next = modifyDiscoverFirst(project, now)
    summary = 'Parcours d’inscription ajusté : la découverte passe avant la création de compte. Les autres artefacts restent inchangés.'
  } else if (/(mobile|responsive|tablette|téléphone)/i.test(request)) {
    next = modifyMobile(project, now)
    summary = 'Viewport tablette ajouté et contraintes responsive déclarées sur les écrans.'
  } else if (/(validation|valider|vérifier)/i.test(request)) {
    const run = runProductValidation(project, now)
    next = validateProductProject({ ...clone(project), validationRuns: [...project.validationRuns, run], updatedAt: now })
    summary = 'Validation déterministe exécutée sur la révision courante ; les critères non testés restent signalés.'
  } else if (/(handoff|livraison|transmission)/i.test(request)) {
    next = validateProductProject({ ...clone(project), handoff: buildHandoffPackage(project), updatedAt: now })
    summary = 'Package de handoff régénéré avec dépendances et éléments non vérifiés.'
  } else {
    const featureUpdate = modifyFeature(project, request, now)
    if (featureUpdate) {
      next = featureUpdate
      summary = 'Exigence et cas d’usage concernés mis à jour ; les autres artefacts et les éditions humaines restent conservés.'
    } else {
      next = clone(project)
      const decision: DecisionRecord = {
        id: nextId('dec', next.decisions.map((item) => item.id)), title: request.slice(0, 120) || 'Demande produit', decision: request.slice(0, 2000), rationale: 'Demande enregistrée comme décision à examiner ; aucun artefact existant n’est réécrit silencieusement.', status: 'proposed', createdAt: now, provenance: 'ai_suggestion',
      }
      next.decisions.push(decision)
      next.updatedAt = now
      summary = 'Décision produit proposée. Les artefacts existants restent inchangés.'
      next = validateProductProject(next)
    }
  }
  const impact = diffProductProjects(before, next)
  return {
    id: makeId('product-proposal'), request, kind, summary, baseRevision: project.revision, project: next, impact, intent, state: 'awaiting_approval',
  }
}

export function acceptProductProposal(project: ProductProjectV1, proposal: ProductProposal, now = new Date().toISOString()): ProductProjectV1 {
  if (proposal.kind === 'clarify' || proposal.kind === 'unsupported') throw new ProductProposalError('INVALID', 'cette proposition attend une clarification, elle ne peut pas être acceptée')
  if (proposal.baseRevision !== project.revision) throw new ProductProposalError('STALE', 'la proposition ne correspond plus à la révision courante')
  const next = clone(proposal.project)
  const revision = nextProductRevision(project, next)
  const knownRuns = new Set(project.validationRuns.map((run) => run.id))
  next.validationRuns = next.validationRuns.map((run) => knownRuns.has(run.id) ? run : {
    ...run,
    revision,
    contentHash: productContentHash(next),
  })
  next.revision = revision
  next.updatedAt = now
  if (next.handoff) next.handoff = buildHandoffPackage(next, now)
  return validateProductProject(next)
}

function projectIdFromProduct(project: ProductProjectV1): string {
  return project.id.startsWith('product-') ? project.id.slice('product-'.length) : project.id
}

function allUINodes(node: UINode, visit: (item: UINode) => void) {
  visit(node)
  for (const child of node.children) allUINodes(child, visit)
}

function check(id: string, ruleId: string, label: string, category: ValidationCheck['category'], status: ValidationCheck['status'], message: string, provenance: ValidationCheck['provenance'] = status === 'pass' || status === 'fail' ? 'validated_result' : 'ai_suggestion'): ValidationCheck {
  return { id, ruleId, label, category, status, message, provenance }
}

export type ProductValidationStart = {
  id: string
  revision: number
  contentHash: string
  startedAt: string
  status: ValidationRun['status']
  checks: ValidationCheck[]
  warnings: string[]
  unverifiedCriteria: string[]
}

export const PRODUCT_VALIDATION_ENGINE_VERSION = 'product-validation/1'

export function startProductValidation(project: ProductProjectV1, now = new Date().toISOString()): ProductValidationStart {
  const checks: ValidationCheck[] = []
  try {
    validateProductProject(project)
    checks.push(check('check-structure', 'PD-STRUCT-001', 'Intégrité structurelle', 'structural', 'pass', 'Schémas, identifiants et références valides.'))
  } catch (error) {
    checks.push(check('check-structure', 'PD-STRUCT-001', 'Intégrité structurelle', 'structural', 'fail', error instanceof Error ? error.message : String(error)))
  }
  const traceable = project.requirements.every((requirement) => requirement.useCaseIds.length > 0)
    && project.useCases.every((useCase) => useCase.screenIds.length > 0)
  checks.push(check('check-traceability', 'PD-TRACE-001', 'Traçabilité exigences → cas d’usage → écrans', 'semantic', traceable ? 'pass' : 'fail', traceable ? 'Chaque exigence possède un cas d’usage et chaque cas d’usage un écran.' : 'Une exigence ou un cas d’usage n’est pas relié.'))
  const flowsValid = project.flows.every((flow) => {
    const ids = new Set(flow.nodes.map((node) => node.id))
    return flow.nodes.some((node) => node.kind === 'start') && flow.nodes.some((node) => node.kind === 'end') && flow.edges.every((edge) => ids.has(edge.from) && ids.has(edge.to))
  })
  checks.push(check('check-flows', 'PD-FLOW-001', 'Flux éditables et complets', 'structural', flowsValid ? 'pass' : 'fail', flowsValid ? 'Les flux ont un début, une fin et des transitions valides.' : 'Un flux est incomplet ou contient une transition invalide.'))
  const prototype = project.prototype
  const interactionsValid = Boolean(prototype) && prototype!.interactions.every((interaction) => {
    const screen = project.screens.find((item) => item.id === interaction.screenId)
    if (!screen) return false
    let found = false
    allUINodes(screen.root, (node) => { if (node.id === interaction.nodeId) found = true })
    return found && (!interaction.action.targetScreenId || project.screens.some((item) => item.id === interaction.action.targetScreenId))
  })
  checks.push(check('check-prototype', 'PD-PROTO-001', 'Interactions du prototype', 'interaction', interactionsValid ? 'pass' : 'fail', interactionsValid ? 'Toutes les interactions ciblent un nœud et un écran existants.' : 'Le prototype est absent ou une interaction cible un élément inconnu.'))
  const unlabeled = project.screens.flatMap((screen) => {
    const values: string[] = []
    allUINodes(screen.root, (node) => {
      if ((node.type === 'button' || node.type === 'input') && !node.props.ariaLabel && !node.props.label) values.push(`${screen.name}/${node.id}`)
    })
    return values
  })
  checks.push(check('check-a11y', 'PD-A11Y-001', 'Libellés accessibles des contrôles', 'accessibility', unlabeled.length ? 'fail' : 'pass', unlabeled.length ? `Contrôles sans libellé : ${unlabeled.join(', ')}` : 'Les boutons et champs portent un libellé accessible.'))
  const responsive = project.screens.every((screen) => screen.breakpoints.length >= 2)
  checks.push(check('check-responsive', 'PD-RESP-001', 'Viewports déclarés', 'technical', responsive ? 'pass' : 'fail', responsive ? 'Chaque écran déclare au moins deux viewports.' : 'Un écran ne déclare pas ses viewports responsive.'))
  const tokenIds = new Set(project.designSystem?.tokens.map((token) => token.id) ?? [])
  const tokensValid = Boolean(project.designSystem) && project.designSystem!.tokenBindings.every((binding) => tokenIds.has(binding.brandTokenId))
  checks.push(check('check-tokens', 'PD-TOKEN-001', 'Mapping Brand → variables CSS', 'technical', tokensValid ? 'pass' : 'fail', tokensValid ? 'Chaque variable CSS référence un token du Design System produit.' : 'Le Design System ou un mapping de token est incomplet.'))
  const observationsValid = project.observations.every((observation) => project.sources.some((source) => source.id === observation.sourceId))
  checks.push(check('check-provenance', 'PD-PROV-001', 'Provenance des observations', 'provenance', observationsValid ? 'pass' : 'fail', observationsValid ? 'Chaque observation référence une source traçable.' : 'Une observation ne référence aucune source.'))
  const unverifiedCriteria = project.acceptanceCriteria.filter((criterion) => criterion.status !== 'verified').map((criterion) => criterion.id)
  checks.push(check('check-acceptance', 'PD-AC-001', 'Critères d’acceptation vérifiés', 'semantic', unverifiedCriteria.length ? 'warning' : 'pass', unverifiedCriteria.length ? `${unverifiedCriteria.length} critère(s) restent non vérifiés : ${unverifiedCriteria.join(', ')}.` : 'Tous les critères sont vérifiés.'))
  checks.push(check('check-human', 'PD-HUMAN-001', 'Revue de qualité subjective', 'human_review', 'inconclusive', 'La qualité perçue et la pertinence du contenu nécessitent une revue humaine ; aucune certification automatique.', 'ai_suggestion'))
  const status: ValidationRun['status'] = checks.some((item) => item.status === 'fail') ? 'blocked'
    : checks.some((item) => item.status === 'inconclusive' || item.status === 'error' || item.status === 'skipped') ? 'inconclusive'
      : checks.some((item) => item.status === 'warning') ? 'passed_with_warnings' : 'passed'
  return {
    id: nextId('val', project.validationRuns.map((run) => run.id)),
    revision: project.revision,
    contentHash: productContentHash(project),
    startedAt: now,
    status,
    checks,
    warnings: checks.filter((item) => item.status === 'warning').map((item) => `${item.ruleId} — ${item.message}`),
    unverifiedCriteria,
  }
}

export function finishProductValidation(start: ProductValidationStart): ValidationRun {
  return {
    id: start.id,
    revision: start.revision,
    contentHash: start.contentHash,
    engineVersion: PRODUCT_VALIDATION_ENGINE_VERSION,
    createdAt: start.startedAt,
    status: start.status,
    checks: start.checks,
    warnings: start.warnings,
    unverifiedCriteria: start.unverifiedCriteria,
    provenance: 'validated_result',
  }
}

export function runProductValidation(project: ProductProjectV1, now = new Date().toISOString()): ValidationRun {
  return finishProductValidation(startProductValidation(project, now))
}

export function buildHandoffPackage(project: ProductProjectV1, now = new Date().toISOString()): HandoffPackage {
  const artifacts: HandoffPackage['artifacts'] = []
  if (project.brief) artifacts.push({ type: 'brief', id: project.brief.id, title: project.brief.title })
  for (const item of project.requirements) artifacts.push({ type: 'requirement', id: item.id, title: item.title })
  for (const item of project.useCases) artifacts.push({ type: 'useCase', id: item.id, title: item.title })
  for (const item of project.flows) artifacts.push({ type: 'flow', id: item.id, title: item.name })
  for (const item of project.wireframes) artifacts.push({ type: 'wireframe', id: item.id, title: item.name })
  for (const item of project.screens) artifacts.push({ type: 'screen', id: item.id, title: item.name })
  for (const item of project.components) artifacts.push({ type: 'component', id: item.id, title: item.name })
  if (project.designSystem) artifacts.push({ type: 'designSystem', id: project.designSystem.id, title: project.designSystem.name })
  if (project.prototype) artifacts.push({ type: 'prototype', id: project.prototype.id, title: project.prototype.name })
  const dependencies: HandoffPackage['dependencies'] = []
  for (const requirement of project.requirements) {
    for (const useCaseId of requirement.useCaseIds) dependencies.push({ from: `requirement:${requirement.id}`, to: `useCase:${useCaseId}`, type: 'requirement-use-case' })
  }
  for (const useCase of project.useCases) {
    if (useCase.flowId) dependencies.push({ from: `useCase:${useCase.id}`, to: `flow:${useCase.flowId}`, type: 'use-case-flow' })
    for (const screenId of useCase.screenIds) dependencies.push({ from: `useCase:${useCase.id}`, to: `screen:${screenId}`, type: 'use-case-screen' })
  }
  for (const flow of project.flows) {
    for (const node of flow.nodes) if (node.screenId) dependencies.push({ from: `flow:${flow.id}`, to: `screen:${node.screenId}`, type: 'flow-screen' })
  }
  for (const screen of project.screens) {
    allUINodes(screen.root, (node) => {
      if (node.componentRef) dependencies.push({ from: `screen:${screen.id}`, to: `component:${node.componentRef.componentId}`, type: 'screen-component' })
    })
  }
  if (project.designSystem) {
    for (const token of project.designSystem.tokens) {
      if (token.brandTokenId) dependencies.push({ from: `designSystem:${project.designSystem.id}`, to: `brand:${token.brandTokenId}`, type: 'brand-token' })
    }
  }
  const unverified = project.acceptanceCriteria.filter((criterion) => criterion.status !== 'verified').map((criterion) => `${criterion.id} — ${criterion.statement}`)
  const run = project.validationRuns.at(-1)
  if (run) {
    for (const item of run.checks) {
      if (item.status !== 'pass' && item.status !== 'not_applicable') unverified.push(`${item.ruleId} — ${item.message}`)
    }
  }
  return {
    id: `handoff-${project.revision}`, generatedAt: now, revision: project.revision,
    summary: `Handoff du produit fictif « ${project.title} » : ${project.screens.length} écrans, ${project.components.length} composants, ${project.requirements.length} exigences. Les éléments non vérifiés restent explicitement listés.`,
    artifacts, unverified, dependencies, provenance: 'ai_suggestion',
  }
}

export function addValidationRun(project: ProductProjectV1, now = new Date().toISOString()): ProductProjectV1 {
  return validateProductProject({ ...clone(project), validationRuns: [...project.validationRuns, runProductValidation(project, now)], updatedAt: now })
}

export function attestHumanReview(project: ProductProjectV1, reviewer?: string, now = new Date().toISOString()): ProductProjectV1 {
  const currentRun = latestCurrentValidationRun(project)
  const review: HumanReviewAttestation = {
    id: nextId('human-review', project.humanReviews.map((item) => item.id)),
    revision: project.revision,
    contentHash: productContentHash(project),
    createdAt: now,
    ...(reviewer?.trim() ? { reviewer: reviewer.trim().slice(0, 160) } : {}),
    status: 'attested',
    ...(currentRun ? { validationRunId: currentRun.id } : {}),
    provenance: 'human_decision',
  }
  return validateProductProject({ ...clone(project), humanReviews: [...project.humanReviews, review], updatedAt: now })
}

export function addHandoff(project: ProductProjectV1, now = new Date().toISOString()): ProductProjectV1 {
  return validateProductProject({ ...clone(project), handoff: buildHandoffPackage(project, now), updatedAt: now })
}
