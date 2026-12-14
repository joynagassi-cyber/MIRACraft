import { z } from 'zod'
import { hashDocument } from '../socle/canonical.ts'
import type { BrandRef } from '../workspace/model.ts'
import { canonicalJson } from '../socle/canonical.ts'

const id = z.string().min(1).max(160)
const text = z.string().max(8000)
const provenance = z.enum([
  'user_provided',
  'imported_source',
  'observed',
  'hypothesis',
  'ai_suggestion',
  'human_decision',
  'validated_result',
])

export const ProvenanceSchema = provenance
export type Provenance = z.infer<typeof ProvenanceSchema>

/**
 * Confiance déclarée (RND-PROP-129) : dimension distincte de la provenance.
 * `stated` = affirmé par une personne, `inferred` = déduit par l'agent, `unknown` = par défaut.
 * Ce n'est jamais un score chiffré inventé. Le champ est optionnel dans le schéma pour ne
 * pas migrer les documents existants : absent, il vaut `unknown` (voir `confidenceOf`).
 */
export const ConfidenceSchema = z.enum(['stated', 'inferred', 'unknown'])
export type Confidence = z.infer<typeof ConfidenceSchema>

export function confidenceOf(artifact: { confidence?: Confidence }): Confidence {
  return artifact.confidence ?? 'unknown'
}

export const ProductBriefSchema = z.object({
  id,
  title: z.string().min(1).max(200),
  problem: text,
  objectives: z.array(z.string().min(1).max(400)).min(1),
  audience: z.string().min(1).max(800),
  context: text,
  constraints: z.array(z.string().max(400)),
  successMetrics: z.array(z.string().max(400)),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type ProductBrief = z.infer<typeof ProductBriefSchema>

export const ProblemStatementSchema = z.object({
  id,
  statement: text,
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type ProblemStatement = z.infer<typeof ProblemStatementSchema>

export const ResearchSourceSchema = z.object({
  id,
  title: z.string().min(1).max(200),
  kind: z.enum(['interview', 'analytics', 'document', 'observation', 'import']),
  url: z.string().max(800).optional(),
  notes: text,
  provenance: z.enum(['user_provided', 'imported_source', 'observed']),
  confidence: ConfidenceSchema.optional(),
})
export type ResearchSource = z.infer<typeof ResearchSourceSchema>

export const ResearchObservationSchema = z.object({
  id,
  sourceId: id,
  statement: text,
  provenance: z.enum(['user_provided', 'imported_source', 'observed']),
  confidence: ConfidenceSchema.optional(),
})
export type ResearchObservation = z.infer<typeof ResearchObservationSchema>

export const HypothesisSchema = z.object({
  id,
  statement: text,
  status: z.enum(['open', 'supported', 'rejected']),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type Hypothesis = z.infer<typeof HypothesisSchema>

export const RequirementSchema = z.object({
  id,
  title: z.string().min(1).max(200),
  description: text,
  type: z.enum(['functional', 'non_functional']),
  priority: z.enum(['must', 'should', 'could']),
  status: z.enum(['draft', 'accepted', 'superseded']),
  acceptanceCriterionIds: z.array(id),
  useCaseIds: z.array(id),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type Requirement = z.infer<typeof RequirementSchema>

export const AcceptanceCriterionSchema = z.object({
  id,
  requirementId: id,
  statement: z.string().min(1).max(1200),
  status: z.enum(['unverified', 'verified', 'failed', 'inconclusive']),
  evidence: z.string().max(1200).optional(),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type AcceptanceCriterion = z.infer<typeof AcceptanceCriterionSchema>

export const UseCaseSchema = z.object({
  id,
  title: z.string().min(1).max(200),
  actor: z.string().min(1).max(160),
  goal: z.string().min(1).max(800),
  steps: z.array(z.string().min(1).max(800)).min(1),
  requirementIds: z.array(id),
  screenIds: z.array(id),
  flowId: id.optional(),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type UseCase = z.infer<typeof UseCaseSchema>

export const IAItemSchema: z.ZodType<IAItem> = z.lazy(() => z.object({
  id,
  label: z.string().min(1).max(200),
  kind: z.enum(['section', 'screen', 'action']),
  parentId: z.string().min(1).max(160).nullable(),
  screenId: id.optional(),
  children: z.array(IAItemSchema),
  provenance,
  confidence: ConfidenceSchema.optional(),
}))
export type IAItem = {
  id: string
  label: string
  kind: 'section' | 'screen' | 'action'
  parentId: string | null
  screenId?: string
  children: IAItem[]
  provenance: Provenance
  confidence?: Confidence
}

export const InformationArchitectureSchema = z.object({
  id,
  name: z.string().min(1).max(200),
  items: z.array(IAItemSchema).min(1),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type InformationArchitecture = z.infer<typeof InformationArchitectureSchema>

export const FlowNodeSchema = z.object({
  id,
  label: z.string().min(1).max(200),
  kind: z.enum(['start', 'screen', 'decision', 'action', 'end']),
  x: z.number().finite(),
  y: z.number().finite(),
  screenId: id.optional(),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type FlowNode = z.infer<typeof FlowNodeSchema>

export const FlowEdgeSchema = z.object({
  id,
  from: id,
  to: id,
  label: z.string().max(200).optional(),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type FlowEdge = z.infer<typeof FlowEdgeSchema>

export const UserFlowSchema = z.object({
  id,
  name: z.string().min(1).max(200),
  nodes: z.array(FlowNodeSchema).min(1),
  edges: z.array(FlowEdgeSchema),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type UserFlow = z.infer<typeof UserFlowSchema>

export const DiagramSchema = z.object({
  id,
  name: z.string().min(1).max(200),
  nodes: z.array(FlowNodeSchema).min(1),
  edges: z.array(FlowEdgeSchema),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type Diagram = z.infer<typeof DiagramSchema>

export const WireframeBlockSchema = z.object({
  id,
  type: z.enum(['header', 'nav', 'text', 'button', 'input', 'image', 'card', 'list', 'footer']),
  x: z.number().finite(),
  y: z.number().finite(),
  width: z.number().finite().positive(),
  height: z.number().finite().positive(),
  label: z.string().max(300),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type WireframeBlock = z.infer<typeof WireframeBlockSchema>

export const WireframeSchema = z.object({
  id,
  name: z.string().min(1).max(200),
  screenId: id.optional(),
  width: z.number().finite().positive(),
  height: z.number().finite().positive(),
  blocks: z.array(WireframeBlockSchema),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type Wireframe = z.infer<typeof WireframeSchema>

export type UIValue = string | number | boolean

export type UINode = {
  id: string
  type: 'frame' | 'stack' | 'text' | 'button' | 'input' | 'image' | 'nav' | 'card' | 'list' | 'icon'
  name: string
  props: Record<string, UIValue>
  style: Record<string, UIValue>
  componentRef?: { componentId: string; variantId?: string }
  children: UINode[]
  provenance: Provenance
  confidence?: Confidence
}

export const UINodeSchema: z.ZodType<UINode> = z.lazy(() => z.object({
  id,
  type: z.enum(['frame', 'stack', 'text', 'button', 'input', 'image', 'nav', 'card', 'list', 'icon']),
  name: z.string().min(1).max(200),
  props: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
  style: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
  componentRef: z.object({ componentId: id, variantId: id.optional() }).optional(),
  children: z.array(UINodeSchema),
  provenance,
  confidence: ConfidenceSchema.optional(),
}))

export const BreakpointSchema = z.object({
  id,
  label: z.string().min(1).max(80),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
})
export type Breakpoint = z.infer<typeof BreakpointSchema>

export const UIScreenSchema = z.object({
  id,
  name: z.string().min(1).max(200),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  root: UINodeSchema,
  breakpoints: z.array(BreakpointSchema).min(1),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type UIScreen = z.infer<typeof UIScreenSchema>

export const TokenBindingSchema = z.object({
  cssVariable: z.string().regex(/^--[a-z0-9-]+$/),
  brandTokenId: id,
  fallback: z.string().min(1).max(200),
})
export type TokenBinding = z.infer<typeof TokenBindingSchema>

export const DesignTokenSchema = z.object({
  id,
  name: z.string().min(1).max(160),
  type: z.enum(['color', 'fontFamily', 'fontSize', 'spacing', 'radius', 'shadow', 'number']),
  value: z.string().min(1).max(300),
  brandTokenId: id.optional(),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type DesignToken = z.infer<typeof DesignTokenSchema>

export const DesignSystemReferenceSchema = z.object({
  id,
  name: z.string().min(1).max(200),
  sourceBrandSystemId: id,
  releaseId: id,
  tokens: z.array(DesignTokenSchema).min(1),
  tokenBindings: z.array(TokenBindingSchema).min(1),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type DesignSystemReference = z.infer<typeof DesignSystemReferenceSchema>

export const UIComponentPropertySchema = z.object({
  name: z.string().min(1).max(120),
  type: z.enum(['string', 'number', 'boolean', 'enum']),
  defaultValue: z.union([z.string(), z.number(), z.boolean()]),
  options: z.array(z.string()).optional(),
})
export type UIComponentProperty = z.infer<typeof UIComponentPropertySchema>

export const UIComponentVariantSchema = z.object({
  id,
  name: z.string().min(1).max(120),
  props: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
})
export type UIComponentVariant = z.infer<typeof UIComponentVariantSchema>

export const UIComponentDefinitionSchema = z.object({
  id,
  name: z.string().min(1).max(160),
  description: z.string().max(1200),
  properties: z.array(UIComponentPropertySchema),
  variants: z.array(UIComponentVariantSchema),
  states: z.array(z.string().min(1).max(80)),
  tokenBindings: z.array(TokenBindingSchema),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type UIComponentDefinition = z.infer<typeof UIComponentDefinitionSchema>

export const PrototypeInteractionSchema = z.object({
  id,
  screenId: id,
  nodeId: id,
  trigger: z.enum(['tap', 'hover', 'focus', 'submit']),
  action: z.object({
    type: z.enum(['navigate', 'set-state', 'open-overlay', 'close-overlay']),
    targetScreenId: id.optional(),
    stateKey: z.string().max(120).optional(),
    stateValue: z.union([z.string(), z.boolean()]).optional(),
  }),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type PrototypeInteraction = z.infer<typeof PrototypeInteractionSchema>

export const PrototypeSchema = z.object({
  id,
  name: z.string().min(1).max(200),
  startScreenId: id,
  interactions: z.array(PrototypeInteractionSchema),
  states: z.record(z.string(), z.union([z.string(), z.boolean()])),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type Prototype = z.infer<typeof PrototypeSchema>

export const ValidationCheckSchema = z.object({
  id,
  ruleId: z.string().min(1).max(120),
  label: z.string().min(1).max(300),
  category: z.enum(['structural', 'semantic', 'technical', 'visual', 'interaction', 'accessibility', 'provenance', 'human_review']),
  status: z.enum(['pass', 'fail', 'warning', 'inconclusive', 'not_applicable', 'skipped', 'error']),
  message: z.string().max(1200),
  evidence: z.string().max(1200).optional(),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type ValidationCheck = z.infer<typeof ValidationCheckSchema>

export const ValidationRunSchema = z.object({
  id,
  revision: z.number().int().nonnegative(),
  contentHash: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  engineVersion: z.string().min(1).max(80).default('product-validation/legacy'),
  createdAt: z.string().datetime(),
  status: z.enum(['passed', 'passed_with_warnings', 'blocked', 'inconclusive', 'partial']),
  checks: z.array(ValidationCheckSchema),
  warnings: z.array(z.string().max(1200)).default([]),
  unverifiedCriteria: z.array(z.string().max(200)).default([]),
  provenance: z.literal('validated_result'),
  confidence: ConfidenceSchema.optional(),
})
export type ValidationRun = z.infer<typeof ValidationRunSchema>

export const HumanReviewAttestationSchema = z.object({
  id,
  revision: z.number().int().positive(),
  contentHash: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  createdAt: z.string().datetime(),
  reviewer: z.string().min(1).max(160).optional(),
  status: z.literal('attested'),
  validationRunId: id.optional(),
  provenance: z.literal('human_decision'),
})
export type HumanReviewAttestation = z.infer<typeof HumanReviewAttestationSchema>

export const DecisionRecordSchema = z.object({
  id,
  title: z.string().min(1).max(200),
  decision: text,
  rationale: text,
  status: z.enum(['proposed', 'accepted', 'superseded']),
  createdAt: z.string().datetime(),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type DecisionRecord = z.infer<typeof DecisionRecordSchema>

export const HandoffArtifactSchema = z.object({
  type: z.string().min(1).max(80),
  id,
  title: z.string().min(1).max(200),
})

export const HandoffDependencySchema = z.object({
  from: z.string().min(1).max(200),
  to: z.string().min(1).max(200),
  type: z.string().min(1).max(80),
})

export const HandoffPackageSchema = z.object({
  id,
  generatedAt: z.string().datetime(),
  revision: z.number().int().nonnegative(),
  summary: z.string().max(2000),
  artifacts: z.array(HandoffArtifactSchema),
  unverified: z.array(z.string().max(800)),
  dependencies: z.array(HandoffDependencySchema),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type HandoffPackage = z.infer<typeof HandoffPackageSchema>

export const TraceLinkSchema = z.object({
  id,
  fromType: z.string().min(1).max(80),
  fromId: id,
  toType: z.string().min(1).max(80),
  toId: id,
  relation: z.string().min(1).max(80),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type TraceLink = z.infer<typeof TraceLinkSchema>

export const ProductReviewFlagSchema = z.object({
  id,
  artifactType: z.string().min(1).max(80),
  artifactId: id,
  artifactTitle: z.string().min(1).max(200),
  status: z.literal('needs_review'),
  reason: z.string().min(1).max(1200),
  causedByType: z.string().min(1).max(80),
  causedById: id,
  sourceRevision: z.number().int().positive(),
  provenance,
  confidence: ConfidenceSchema.optional(),
})
export type ProductReviewFlag = z.infer<typeof ProductReviewFlagSchema>

export const ProductMetadataSchema = z.object({
  locale: z.enum(['fr', 'en']),
  fictional: z.literal(true),
  author: z.string().max(160).optional(),
})

export const ProductProjectV1Schema = z.object({
  schema: z.literal('miracraft.product/1'),
  id,
  title: z.string().min(1).max(200),
  revision: z.number().int().positive(),
  updatedAt: z.string().datetime(),
  brandRef: z.object({
    brandSystemId: id,
    brandReleaseId: id,
    mode: z.enum(['pinned', 'follow-latest', 'selective']),
  }),
  metadata: ProductMetadataSchema,
  brief: ProductBriefSchema.nullable(),
  problem: ProblemStatementSchema.nullable(),
  sources: z.array(ResearchSourceSchema),
  observations: z.array(ResearchObservationSchema),
  hypotheses: z.array(HypothesisSchema),
  requirements: z.array(RequirementSchema),
  acceptanceCriteria: z.array(AcceptanceCriterionSchema),
  useCases: z.array(UseCaseSchema),
  informationArchitecture: InformationArchitectureSchema.nullable(),
  flows: z.array(UserFlowSchema),
  diagrams: z.array(DiagramSchema),
  wireframes: z.array(WireframeSchema),
  screens: z.array(UIScreenSchema),
  components: z.array(UIComponentDefinitionSchema),
  designSystem: DesignSystemReferenceSchema.nullable(),
  prototype: PrototypeSchema.nullable(),
  validationRuns: z.array(ValidationRunSchema),
  humanReviews: z.array(HumanReviewAttestationSchema).default([]),
  decisions: z.array(DecisionRecordSchema),
  handoff: HandoffPackageSchema.nullable(),
  reviewFlags: z.array(ProductReviewFlagSchema).default([]),
  links: z.array(TraceLinkSchema),
})
export type ProductProjectV1 = z.infer<typeof ProductProjectV1Schema>

export type ProductModelErrorCode = 'INVALID' | 'PROVENANCE' | 'BROKEN_REFERENCE'

export class ProductModelError extends Error {
  readonly code: ProductModelErrorCode

  constructor(code: ProductModelErrorCode, message: string) {
    super(message)
    this.name = 'ProductModelError'
    this.code = code
  }
}

export function canonicalProductJson(project: ProductProjectV1): string {
  return canonicalJson(project)
}

function stripFlowLayout(flow: { nodes: FlowNode[] }): unknown {
  return {
    ...flow,
    nodes: flow.nodes.map((node) => {
      // La position et la provenance du nœud décrivent le layout, pas le contenu métier.
      const { x, y, provenance, ...rest } = node
      void x
      void y
      void provenance
      return rest
    }),
  }
}

function productContentSnapshot(project: ProductProjectV1): Record<string, unknown> {
  const snapshot = { ...project } as Record<string, unknown>
  for (const key of ['revision', 'updatedAt', 'validationRuns', 'humanReviews', 'reviewFlags', 'handoff']) delete snapshot[key]
  snapshot.flows = project.flows.map(stripFlowLayout)
  snapshot.diagrams = project.diagrams.map(stripFlowLayout)
  return snapshot
}

export function productContentHash(project: ProductProjectV1): string {
  return hashDocument(productContentSnapshot(project))
}

export function nextProductRevision(before: ProductProjectV1, after: ProductProjectV1): number {
  return productContentHash(before) === productContentHash(after) ? before.revision : before.revision + 1
}

export type ValidationDisplayState = 'none' | 'current' | 'stale'

export function latestValidationRun(project: ProductProjectV1): ValidationRun | undefined {
  return project.validationRuns.at(-1)
}

export function latestCurrentValidationRun(project: ProductProjectV1): ValidationRun | undefined {
  return [...project.validationRuns].reverse().find((run) => !validationIsStale(project, run))
}

export function validationIsStale(project: ProductProjectV1, run: ValidationRun): boolean {
  if (run.revision !== project.revision) return true
  return Boolean(run.contentHash && run.contentHash !== productContentHash(project))
}

export function validationDisplayState(project: ProductProjectV1, run = latestValidationRun(project)): ValidationDisplayState {
  if (!run) return 'none'
  return validationIsStale(project, run) ? 'stale' : 'current'
}

export function latestHumanReview(project: ProductProjectV1): HumanReviewAttestation | undefined {
  return project.humanReviews.at(-1)
}

export function humanReviewIsStale(project: ProductProjectV1, review: HumanReviewAttestation): boolean {
  if (review.revision !== project.revision) return true
  return Boolean(review.contentHash && review.contentHash !== productContentHash(project))
}

export function humanReviewDisplayState(project: ProductProjectV1, review = latestHumanReview(project)): ValidationDisplayState {
  if (!review) return 'none'
  return humanReviewIsStale(project, review) ? 'stale' : 'current'
}

function allIds(project: ProductProjectV1): Map<string, string> {
  const entries: Array<[string, string]> = []
  const push = (type: string, value: { id: string }) => entries.push([value.id, type])
  if (project.brief) push('brief', project.brief)
  if (project.problem) push('problem', project.problem)
  for (const item of project.sources) push('source', item)
  for (const item of project.observations) push('observation', item)
  for (const item of project.hypotheses) push('hypothesis', item)
  for (const item of project.requirements) push('requirement', item)
  for (const item of project.acceptanceCriteria) push('acceptanceCriterion', item)
  for (const item of project.useCases) push('useCase', item)
  if (project.informationArchitecture) {
    push('informationArchitecture', project.informationArchitecture)
    walkIA(project.informationArchitecture.items, (item) => push('iaItem', item))
  }
  for (const item of project.flows) push('flow', item)
  for (const item of project.diagrams) push('diagram', item)
  for (const item of project.wireframes) push('wireframe', item)
  for (const item of project.screens) push('screen', item)
  for (const item of project.components) push('component', item)
  if (project.designSystem) push('designSystem', project.designSystem)
  if (project.prototype) push('prototype', project.prototype)
  for (const item of project.validationRuns) push('validationRun', item)
  for (const item of project.humanReviews) push('humanReview', item)
  for (const item of project.decisions) push('decision', item)
  if (project.handoff) push('handoff', project.handoff)
  for (const item of project.links) push('link', item)
  return new Map(entries)
}

function walkIA(items: IAItem[], visit: (item: IAItem) => void) {
  for (const item of items) {
    visit(item)
    walkIA(item.children, visit)
  }
}

function walkNodes(node: UINode, visit: (node: UINode) => void) {
  visit(node)
  for (const child of node.children) walkNodes(child, visit)
}

export function validateProductProject(project: ProductProjectV1): ProductProjectV1 {
  const parsed = ProductProjectV1Schema.safeParse(project)
  if (!parsed.success) throw new ProductModelError('INVALID', parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join(' ; '))
  const value = parsed.data
  const ids = allIds(value)
  const duplicate = [...ids.keys()].filter((item, index, list) => list.indexOf(item) !== index)
  if (duplicate.length) throw new ProductModelError('INVALID', `identifiants dupliqués : ${duplicate.join(', ')}`)
  const require = (targetId: string, type: string) => {
    if (!ids.has(targetId)) throw new ProductModelError('BROKEN_REFERENCE', `${type} référence un identifiant inconnu : ${targetId}`)
  }
  const sourceIds = new Set(value.sources.map((source) => source.id))
  for (const observation of value.observations) {
    if (!sourceIds.has(observation.sourceId)) throw new ProductModelError('PROVENANCE', `observation ${observation.id} sans source réelle`)
    if (observation.provenance === 'observed' && !sourceIds.has(observation.sourceId)) throw new ProductModelError('PROVENANCE', `observation ${observation.id} déclarée observée sans source`)
  }
  for (const requirement of value.requirements) {
    for (const criterionId of requirement.acceptanceCriterionIds) require(criterionId, `requirement ${requirement.id}`)
    for (const useCaseId of requirement.useCaseIds) require(useCaseId, `requirement ${requirement.id}`)
  }
  for (const criterion of value.acceptanceCriteria) {
    require(criterion.requirementId, `acceptanceCriterion ${criterion.id}`)
    if (criterion.provenance === 'validated_result' && !criterion.evidence) throw new ProductModelError('PROVENANCE', `critère ${criterion.id} validé sans preuve`)
  }
  for (const useCase of value.useCases) {
    for (const requirementId of useCase.requirementIds) require(requirementId, `useCase ${useCase.id}`)
    for (const screenId of useCase.screenIds) require(screenId, `useCase ${useCase.id}`)
    if (useCase.flowId) require(useCase.flowId, `useCase ${useCase.id}`)
  }
  if (value.informationArchitecture) {
    walkIA(value.informationArchitecture.items, (item) => {
      if (item.parentId) require(item.parentId, `IA item ${item.id}`)
      if (item.screenId) require(item.screenId, `IA item ${item.id}`)
    })
  }
  for (const flow of [...value.flows, ...value.diagrams]) {
    const nodeIds = new Set(flow.nodes.map((node) => node.id))
    for (const node of flow.nodes) if (node.screenId) require(node.screenId, `flow node ${node.id}`)
    for (const edge of flow.edges) {
      if (!nodeIds.has(edge.from) || !nodeIds.has(edge.to)) throw new ProductModelError('BROKEN_REFERENCE', `arête ${edge.id} référence un nœud absent`)
    }
  }
  for (const wireframe of value.wireframes) if (wireframe.screenId) require(wireframe.screenId, `wireframe ${wireframe.id}`)
  for (const screen of value.screens) {
    walkNodes(screen.root, (node) => {
      if (node.componentRef) require(node.componentRef.componentId, `screen node ${node.id}`)
    })
  }
  for (const component of value.components) {
    for (const binding of component.tokenBindings) if (value.designSystem) {
      const token = value.designSystem.tokens.find((item) => item.id === binding.brandTokenId)
      if (!token) throw new ProductModelError('BROKEN_REFERENCE', `composant ${component.id} référence le token ${binding.brandTokenId}`)
    }
  }
  if (value.designSystem) {
    for (const binding of value.designSystem.tokenBindings) {
      if (!value.designSystem.tokens.some((token) => token.id === binding.brandTokenId)) {
        throw new ProductModelError('BROKEN_REFERENCE', `mapping ${binding.cssVariable} référence le token ${binding.brandTokenId}`)
      }
    }
  }
  if (value.prototype) {
    require(value.prototype.startScreenId, 'prototype')
    for (const interaction of value.prototype.interactions) {
      require(interaction.screenId, `interaction ${interaction.id}`)
      if (interaction.action.targetScreenId) require(interaction.action.targetScreenId, `interaction ${interaction.id}`)
      const screen = value.screens.find((item) => item.id === interaction.screenId)
      if (screen) {
        let found = false
        walkNodes(screen.root, (node) => { if (node.id === interaction.nodeId) found = true })
        if (!found) throw new ProductModelError('BROKEN_REFERENCE', `interaction ${interaction.id} cible le nœud ${interaction.nodeId}`)
      }
    }
  }
  for (const link of value.links) {
    require(link.fromId, `link ${link.id}`)
    require(link.toId, `link ${link.id}`)
  }
  for (const run of value.validationRuns) {
    if (run.revision > value.revision) throw new ProductModelError('INVALID', `validation ${run.id} référence une révision future`)
  }
  for (const review of value.humanReviews) {
    if (review.revision > value.revision) throw new ProductModelError('INVALID', `attestation ${review.id} référence une révision future`)
  }
  const validatedCandidates: Array<{ id: string; provenance: Provenance }> = [
    ...(value.brief ? [value.brief] : []),
    ...(value.problem ? [value.problem] : []),
    ...value.hypotheses,
    ...value.requirements,
    ...value.useCases,
    ...value.flows,
    ...value.diagrams,
    ...value.wireframes,
    ...value.screens,
    ...value.components,
    ...value.decisions,
  ]
  for (const item of validatedCandidates) {
    if (item.provenance === 'validated_result') throw new ProductModelError('PROVENANCE', `artefact ${item.id} ne peut pas être un résultat validé sans preuve`)
  }
  return value
}

export function parseProductProject(value: unknown): ProductProjectV1 {
  return validateProductProject(ProductProjectV1Schema.parse(value))
}

export function createEmptyProductProject(projectId: string, brandRef: BrandRef, now = new Date().toISOString()): ProductProjectV1 {
  return {
    schema: 'miracraft.product/1',
    id: `product-${projectId}`,
    title: 'Nouveau produit',
    revision: 1,
    updatedAt: now,
    brandRef,
    metadata: { locale: 'fr', fictional: true },
    brief: null,
    problem: null,
    sources: [],
    observations: [],
    hypotheses: [],
    requirements: [],
    acceptanceCriteria: [],
    useCases: [],
    informationArchitecture: null,
    flows: [],
    diagrams: [],
    wireframes: [],
    screens: [],
    components: [],
    designSystem: null,
    prototype: null,
    validationRuns: [],
    humanReviews: [],
    decisions: [],
    handoff: null,
    reviewFlags: [],
    links: [],
  }
}

export type ProductArtifactRef = {
  type: string
  id: string
  title: string
}

export type ProductImpact = {
  created: ProductArtifactRef[]
  updated: ProductArtifactRef[]
  needsReview: ProductArtifactRef[]
  notes: string[]
}

type ArtifactEntry = ProductArtifactRef & { value: unknown }

function artifactEntries(project: ProductProjectV1): ArtifactEntry[] {
  const entries: ArtifactEntry[] = []
  const push = (type: string, value: { id: string }, title: string) => entries.push({ type, id: value.id, title, value })
  if (project.brief) push('brief', project.brief, project.brief.title)
  if (project.problem) push('problem', project.problem, 'Problem statement')
  for (const item of project.sources) push('source', item, item.title)
  for (const item of project.observations) push('observation', item, item.statement.slice(0, 80))
  for (const item of project.hypotheses) push('hypothesis', item, item.statement.slice(0, 80))
  for (const item of project.requirements) push('requirement', item, item.title)
  for (const item of project.acceptanceCriteria) push('acceptanceCriterion', item, item.statement.slice(0, 80))
  for (const item of project.useCases) push('useCase', item, item.title)
  if (project.informationArchitecture) push('informationArchitecture', project.informationArchitecture, project.informationArchitecture.name)
  for (const item of project.flows) push('flow', item, item.name)
  for (const item of project.diagrams) push('diagram', item, item.name)
  for (const item of project.wireframes) push('wireframe', item, item.name)
  for (const item of project.screens) push('screen', item, item.name)
  for (const item of project.components) push('component', item, item.name)
  if (project.designSystem) push('designSystem', project.designSystem, project.designSystem.name)
  if (project.prototype) push('prototype', project.prototype, project.prototype.name)
  for (const item of project.validationRuns) push('validationRun', item, `Validation r${item.revision}`)
  for (const item of project.decisions) push('decision', item, item.title)
  if (project.handoff) push('handoff', project.handoff, 'Handoff package')
  for (const item of project.links) push('link', item, `${item.fromType}:${item.fromId} → ${item.toType}:${item.toId}`)
  return entries
}

export function diffProductProjects(before: ProductProjectV1 | null, after: ProductProjectV1): ProductImpact {
  const previous = new Map((before ? artifactEntries(before) : []).map((entry) => [`${entry.type}:${entry.id}`, entry]))
  const created: ProductArtifactRef[] = []
  const updated: ProductArtifactRef[] = []
  for (const entry of artifactEntries(after)) {
    const key = `${entry.type}:${entry.id}`
    const old = previous.get(key)
    if (!old) created.push({ type: entry.type, id: entry.id, title: entry.title })
    else if (canonicalJson(old.value) !== canonicalJson(entry.value)) updated.push({ type: entry.type, id: entry.id, title: entry.title })
    previous.delete(key)
  }
  const previousFlags = new Map((before?.reviewFlags ?? []).map((flag) => [`${flag.artifactType}:${flag.artifactId}`, canonicalJson(flag)]))
  const needsReview = after.reviewFlags
    .filter((flag) => previousFlags.get(`${flag.artifactType}:${flag.artifactId}`) !== canonicalJson(flag))
    .map((flag) => ({ type: flag.artifactType, id: flag.artifactId, title: flag.artifactTitle }))
  return {
    created,
    updated,
    needsReview,
    notes: previous.size ? [`${previous.size} artefact(s) supprimé(s)`] : [],
  }
}

export function reviewFlagsFor(project: ProductProjectV1, artifactType: string, artifactId: string): ProductReviewFlag[] {
  return project.reviewFlags.filter((flag) => flag.artifactType === artifactType && flag.artifactId === artifactId)
}

export function resolveReviewFlag(project: ProductProjectV1, flagId: string): ProductProjectV1 {
  if (!project.reviewFlags.some((flag) => flag.id === flagId)) return project
  return {
    ...project,
    reviewFlags: project.reviewFlags.filter((flag) => flag.id !== flagId),
  }
}
