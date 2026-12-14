import type { ReactNode } from 'react'
import {
  humanReviewDisplayState,
  latestHumanReview,
  latestValidationRun,
  validationDisplayState,
  type IAItem,
  type ProductProjectV1,
  type UINode,
  type ValidationRun,
  type Wireframe,
} from './product-model.ts'
import { UIScreenView, WireframePreview } from './ProductUI.tsx'

type T = (key: string, vars?: Record<string, string | number>) => string
type Lang = 'fr' | 'en'

const provenanceNames: Record<Lang, Record<string, string>> = {
  fr: {
    user_provided: 'Fourni', imported_source: 'Importé', observed: 'Observé', hypothesis: 'Hypothèse',
    ai_suggestion: 'Suggestion IA', human_decision: 'Décision humaine', validated_result: 'Résultat validé',
  },
  en: {
    user_provided: 'Provided', imported_source: 'Imported', observed: 'Observed', hypothesis: 'Hypothesis',
    ai_suggestion: 'AI suggestion', human_decision: 'Human decision', validated_result: 'Validated result',
  },
}

function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: string }) {
  return <span className={`pd-badge is-${tone}`}>{children}</span>
}

function Provenance({ value, lang }: { value: string; lang: Lang }) {
  return <Badge tone="provenance">{provenanceNames[lang][value] ?? value}</Badge>
}

function reviewFlag(project: ProductProjectV1, artifactType: string, artifactId: string) {
  return project.reviewFlags.find((flag) => flag.artifactType === artifactType && flag.artifactId === artifactId)
}

function validationStatusLabel(run: ValidationRun, t: T): string {
  if (run.status === 'passed_with_warnings') return t('validationStatusWarnings')
  if (run.status === 'blocked') return t('validationStatusBlocked')
  if (run.status === 'inconclusive') return t('validationStatusInconclusive')
  if (run.status === 'partial') return t('validationStatusPartial')
  return t('validationStatusPassed')
}

function formatDate(value: string, lang: Lang): string {
  try {
    return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
  } catch {
    return value
  }
}

function Section({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return <section className="pd-section"><div className="pd-section-heading"><h2>{title}</h2>{action}</div>{children}</section>
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="pd-empty">{children}</p>
}

export function OverviewView({ project, t, lang, onResolveReview, brandLabel }: { project: ProductProjectV1; t: T; lang: Lang; onResolveReview: (flagId: string) => void; brandLabel?: string }) {
  const run = latestValidationRun(project)
  const runState = validationDisplayState(project, run)
  const review = latestHumanReview(project)
  const reviewState = humanReviewDisplayState(project, review)
  const counts = [
    ['requirements', project.requirements.length],
    ['useCases', project.useCases.length],
    ['flows', project.flows.length],
    ['wireframes', project.wireframes.length],
    ['screens', project.screens.length],
    ['components', project.components.length],
  ] as const
  return <div className="pd-view pd-overview">
    <div className="pd-hero-card">
      <div><Badge tone="accent">{t('demoProject')}</Badge><h1>{project.title}</h1><p>{project.brief?.problem ?? t('emptyBody')}</p></div>
      <div className="pd-hero-meta"><span>{t('projectRevision', { revision: project.revision })}</span><span>{brandLabel ?? `${t('brandRelease')} · ${project.brandRef.brandReleaseId.slice(-12)}`}</span></div>
    </div>
    <div className="pd-stat-grid">{counts.map(([label, count]) => <div key={label} className="pd-stat"><strong>{count}</strong><span>{t(label)}</span></div>)}</div>
    <div className="pd-two-col">
      <Section title={t('brief')}>
        {project.brief ? <div className="pd-stack">
          <div className="pd-meta-row"><Provenance value={project.brief.provenance} lang={lang} /><Badge>{t('brief')}</Badge></div>
          <h3>{project.brief.title}</h3>
          <p>{project.brief.problem}</p>
          <ul>{project.brief.objectives.map((item) => <li key={item}>{item}</li>)}</ul>
        </div> : <Empty>{t('emptyBody')}</Empty>}
      </Section>
      <Section title={t('validation')}>
        {run ? <div className="pd-stack">
          <div className="pd-meta-row">
            <Badge tone={runState === 'stale' ? 'warn' : 'success'}>{runState === 'stale' ? t('validationStale') : t('validationCurrent')}</Badge>
            <Badge tone={run.status === 'blocked' ? 'danger' : run.status === 'passed' ? 'success' : 'warn'}>{validationStatusLabel(run, t)}</Badge>
            <span>{t('validationEvaluatedRevision', { revision: run.revision })}</span>
          </div>
          {runState === 'stale' && <p className="pd-validation-warning">{t('validationStaleHint', { evaluated: run.revision, current: project.revision })}</p>}
          <p>{run.checks.filter((check) => check.status !== 'pass').length} contrôle(s) à examiner.</p>
        </div> : <Empty>{t('noValidation')}</Empty>}
        <div className="pd-meta-row">
          {review ? <><Badge tone={reviewState === 'stale' ? 'warn' : 'success'}>{reviewState === 'stale' ? t('humanReviewStale') : t('humanReviewCurrent')}</Badge><span>{t('humanReviewRevision', { revision: review.revision })}</span></> : <Badge>{t('humanReviewNoneShort')}</Badge>}
          {project.handoff ? <Badge tone="success">{t('handoffReady')}</Badge> : <Badge>{t('noHandoff')}</Badge>}
        </div>
      </Section>
    </div>
    {project.reviewFlags.length > 0 && <Section title={t('reviewTitle')}>
      <div className="pd-trace-list">{project.reviewFlags.map((flag) => <div key={flag.id} className="pd-trace-row"><Badge tone="warn">{t('needsReview')}</Badge><code>{flag.artifactType}:{flag.artifactId}</code><span>{flag.artifactTitle}</span><small>{t('reviewCause')} {flag.causedByType}:{flag.causedById} · r{flag.sourceRevision}</small><button type="button" className="mc-button mc-button--quiet pd-review-resolve" title={t('reviewResolveHint')} onClick={() => onResolveReview(flag.id)}>{t('markReviewed')}</button></div>)}</div>
    </Section>}
    <Section title={t('decisions')}>
      {project.decisions.length ? <div className="pd-card-grid">{project.decisions.map((decision) => <article key={decision.id} className="pd-card"><div className="pd-meta-row"><Badge>{decision.status}</Badge><Provenance value={decision.provenance} lang={lang} /></div><h3>{decision.title}</h3><p>{decision.decision}</p><small>{decision.rationale}</small></article>)}</div> : <Empty>{t('impactNone')}</Empty>}
    </Section>
  </div>
}

export function BriefView({ project, t, lang, onUpdateBrief }: { project: ProductProjectV1; t: T; lang: Lang; onUpdateBrief: (changes: Partial<NonNullable<ProductProjectV1['brief']>>) => void }) {
  const brief = project.brief
  return <div className="pd-view">
    {brief ? <Section title={t('brief')}>
      <div className="pd-meta-row"><Provenance value={brief.provenance} lang={lang} /><Badge>{t('brief')}</Badge></div>
      <label className="pd-field"><span>{t('problem')}</span><textarea defaultValue={brief.problem} rows={4} onBlur={(event) => onUpdateBrief({ problem: event.target.value })} /></label>
      <div className="pd-two-col">
        <label className="pd-field"><span>{t('audience')}</span><textarea defaultValue={brief.audience} rows={3} onBlur={(event) => onUpdateBrief({ audience: event.target.value })} /></label>
        <label className="pd-field"><span>{t('context')}</span><textarea defaultValue={brief.context} rows={3} onBlur={(event) => onUpdateBrief({ context: event.target.value })} /></label>
      </div>
      <div className="pd-two-col">
        <div><h3>{t('objectives')}</h3><ul>{brief.objectives.map((item) => <li key={item}>{item}</li>)}</ul></div>
        <div><h3>{t('successMetrics')}</h3><ul>{brief.successMetrics.map((item) => <li key={item}>{item}</li>)}</ul></div>
      </div>
      <div className="pd-two-col">
        <div><h3>{t('constraints')}</h3><ul>{brief.constraints.map((item) => <li key={item}>{item}</li>)}</ul></div>
        <div><h3>{t('problem')}</h3><p>{project.problem?.statement}</p></div>
      </div>
    </Section> : <Empty>{t('emptyBody')}</Empty>}
    <Section title={t('hypotheses')}>
      <div className="pd-card-grid">{project.hypotheses.map((hypothesis) => <article key={hypothesis.id} className="pd-card"><div className="pd-meta-row"><Badge tone={hypothesis.status === 'supported' ? 'success' : hypothesis.status === 'rejected' ? 'danger' : 'neutral'}>{hypothesis.status}</Badge><Provenance value={hypothesis.provenance} lang={lang} /></div><p>{hypothesis.statement}</p></article>)}</div>
    </Section>
    <Section title={t('decisions')}>
      <div className="pd-card-grid">{project.decisions.map((decision) => <article key={decision.id} className="pd-card"><div className="pd-meta-row"><Badge>{decision.status}</Badge><Provenance value={decision.provenance} lang={lang} /></div><h3>{decision.title}</h3><p>{decision.decision}</p><small>{decision.rationale}</small></article>)}</div>
    </Section>
  </div>
}

export function ResearchView({ project, t, lang }: { project: ProductProjectV1; t: T; lang: Lang }) {
  return <div className="pd-view">
    <Section title={t('sources')}>
      {project.sources.length ? <div className="pd-card-grid">{project.sources.map((source) => <article key={source.id} className="pd-card"><div className="pd-meta-row"><Badge>{source.kind}</Badge><Provenance value={source.provenance} lang={lang} /></div><h3>{source.title}</h3><p>{source.notes}</p>{source.url && <small>{source.url}</small>}</article>)}</div> : <Empty>{t('emptyBody')}</Empty>}
    </Section>
    <Section title={t('observations')}>
      {project.observations.length ? <div className="pd-stack">{project.observations.map((observation) => <article key={observation.id} className="pd-card"><div className="pd-meta-row"><Badge tone="info">{observation.sourceId}</Badge><Provenance value={observation.provenance} lang={lang} /></div><p>{observation.statement}</p></article>)}</div> : <Empty>{t('emptyBody')}</Empty>}
    </Section>
  </div>
}

export function RequirementsView({ project, t, lang }: { project: ProductProjectV1; t: T; lang: Lang }) {
  return <div className="pd-view">
    <Section title={t('requirements')}>
      <div className="pd-stack">{project.requirements.map((requirement) => {
        const criteria = project.acceptanceCriteria.filter((criterion) => criterion.requirementId === requirement.id)
        const useCases = project.useCases.filter((useCase) => requirement.useCaseIds.includes(useCase.id))
        const requirementReview = reviewFlag(project, 'requirement', requirement.id)
        return <article key={requirement.id} className="pd-card pd-requirement">
          <div className="pd-meta-row"><Badge tone="accent">{requirement.id}</Badge><Badge>{requirement.type === 'functional' ? t('functional') : t('nonFunctional')}</Badge><Badge>{requirement.priority}</Badge>{requirementReview && <Badge tone="warn">{t('needsReview')}</Badge>}<Provenance value={requirement.provenance} lang={lang} /></div>
          <h3>{requirement.title}</h3><p>{requirement.description}</p>
          <div className="pd-two-col">
            <div><h4>{t('acceptanceCriteria')}</h4><ul>{criteria.map((criterion) => <li key={criterion.id}><span className={`pd-status-dot is-${criterion.status}`} />{criterion.statement} <Badge tone={criterion.status === 'verified' ? 'success' : 'warn'}>{criterion.status}</Badge>{reviewFlag(project, 'acceptanceCriterion', criterion.id) && <Badge tone="warn">{t('needsReview')}</Badge>}</li>)}</ul></div>
            <div><h4>{t('useCases')}</h4><ul>{useCases.map((useCase) => <li key={useCase.id}><strong>{useCase.title}</strong>{reviewFlag(project, 'useCase', useCase.id) && <Badge tone="warn">{t('needsReview')}</Badge>}<br /><small>{useCase.steps.join(' → ')}</small></li>)}</ul></div>
          </div>
        </article>
      })}</div>
    </Section>
    <Section title={t('traceability')}>
      <div className="pd-trace-list">{project.links.map((link) => <div key={link.id} className="pd-trace-row"><code>{link.fromType}:{link.fromId}</code><span>→</span><code>{link.toType}:{link.toId}</code><Badge>{link.relation}</Badge></div>)}</div>
    </Section>
  </div>
}

function renderIA(item: IAItem, depth = 0): ReactNode {
  return <li key={item.id} className={`pd-ia-item is-${item.kind}`} style={{ marginLeft: depth * 18 }}>
    <span className="pd-ia-marker" aria-hidden="true">{item.kind === 'section' ? '▾' : item.kind === 'screen' ? '▢' : '•'}</span>
    <span>{item.label}</span>
    {item.screenId && <code>{item.screenId}</code>}
    {item.children.length > 0 && <ul>{item.children.map((child) => renderIA(child, depth + 1))}</ul>}
  </li>
}

export function IAView({ project, t }: { project: ProductProjectV1; t: T }) {
  return <div className="pd-view"><Section title={t('informationArchitecture')}>
    {project.informationArchitecture ? <ul className="pd-ia-tree">{project.informationArchitecture.items.map((item) => renderIA(item))}</ul> : <Empty>{t('emptyBody')}</Empty>}
  </Section></div>
}

export function WireframesView({ project, t, selectedBlockId, onSelectBlock, onUpdateBlock }: {
  project: ProductProjectV1
  t: T
  selectedBlockId?: string
  onSelectBlock: (id: string) => void
  onUpdateBlock: (wireframeId: string, blockId: string, changes: Partial<Wireframe['blocks'][number]>) => void
}) {
  const wireframe = project.wireframes.find((item) => item.blocks.some((block) => block.id === selectedBlockId))
  const block = wireframe?.blocks.find((item) => item.id === selectedBlockId)
  return <div className="pd-view">
    <p className="pd-hint">{t('wireframeHint')}</p>
    <div className="pd-wireframe-grid">{project.wireframes.map((item) => <article key={item.id} className="pd-wireframe-card"><div className="pd-meta-row"><h3>{item.name}</h3>{reviewFlag(project, 'wireframe', item.id) && <Badge tone="warn">{t('needsReview')}</Badge>}<Badge>{item.width} × {item.height}</Badge></div><WireframePreview wireframe={item} selectedBlockId={selectedBlockId} onSelectBlock={onSelectBlock} /></article>)}</div>
    {wireframe && block && <Section title={`${t('properties')} · ${block.id}`}>
      <div className="pd-form-grid">
        <label className="pd-field"><span>{t('textContent')}</span><input key={`${block.id}-label`} defaultValue={block.label} onBlur={(event) => onUpdateBlock(wireframe.id, block.id, { label: event.target.value })} /></label>
        <label className="pd-field"><span>{t('width')}</span><input key={`${block.id}-width`} type="number" defaultValue={block.width} onBlur={(event) => onUpdateBlock(wireframe.id, block.id, { width: Number(event.target.value) || 1 })} /></label>
        <label className="pd-field"><span>{t('height')}</span><input key={`${block.id}-height`} type="number" defaultValue={block.height} onBlur={(event) => onUpdateBlock(wireframe.id, block.id, { height: Number(event.target.value) || 1 })} /></label>
      </div>
    </Section>}
  </div>
}

function findNode(node: UINode, id: string): UINode | undefined {
  if (node.id === id) return node
  for (const child of node.children) {
    const found = findNode(child, id)
    if (found) return found
  }
  return undefined
}

export function ScreensView({ project, t, selectedScreenId, selectedNodeId, onSelectScreen, onSelectNode, viewport, onViewport, onUpdateNode }: {
  project: ProductProjectV1
  t: T
  selectedScreenId: string
  selectedNodeId?: string
  onSelectScreen: (id: string) => void
  onSelectNode: (id: string) => void
  viewport: 'mobile' | 'tablet' | 'desktop'
  onViewport: (value: 'mobile' | 'tablet' | 'desktop') => void
  onUpdateNode: (screenId: string, nodeId: string, changes: { props?: Record<string, string | number | boolean>; style?: Record<string, string | number | boolean> }) => void
}) {
  const screen = project.screens.find((item) => item.id === selectedScreenId) ?? project.screens[0]
  const selected = screen ? findNode(screen.root, selectedNodeId ?? '') : undefined
  const width = viewport === 'desktop' ? 1280 : viewport === 'tablet' ? 768 : 390
  return <div className="pd-view pd-screens-view">
    <div className="pd-screen-tabs" role="tablist" aria-label={t('screens')}>{project.screens.map((item) => <button key={item.id} type="button" role="tab" aria-selected={item.id === screen?.id} onClick={() => onSelectScreen(item.id)}>{item.name}{reviewFlag(project, 'screen', item.id) ? ` · ${t('needsReview')}` : ''}</button>)}</div>
    <div className="pd-viewport-row"><span>{t('viewport')}</span>{(['mobile', 'tablet', 'desktop'] as const).map((value) => <button key={value} type="button" aria-pressed={viewport === value} onClick={() => onViewport(value)}>{t(value)}</button>)}</div>
    {screen ? <div className="pd-screens-layout">
      <div className="pd-screen-stage" style={{ maxWidth: `${width}px` }}><UIScreenView screen={screen} system={project.designSystem} selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} editable /></div>
      <aside className="pd-node-inspector">
        <h2>{t('properties')}</h2>
        {selected ? <>
          <div className="pd-meta-row"><Badge tone="accent">{selected.id}</Badge><Badge>{selected.type}</Badge></div>
          <label className="pd-field"><span>{t('textContent')}</span><input key={`${selected.id}-text`} defaultValue={String(selected.props.text ?? selected.props.label ?? '')} onBlur={(event) => onUpdateNode(screen.id, selected.id, { props: { ...selected.props, ...(selected.type === 'text' ? { text: event.target.value } : { label: event.target.value }) } })} /></label>
          <label className="pd-field"><span>{t('variant')}</span><select value={String(selected.props.variant ?? 'primary')} onChange={(event) => onUpdateNode(screen.id, selected.id, { props: { ...selected.props, variant: event.target.value } })}><option value="primary">Primary</option><option value="secondary">Secondary</option></select></label>
          <div className="pd-form-grid">
            <label className="pd-field"><span>{t('color')}</span><input key={`${selected.id}-color`} defaultValue={String(selected.style.color ?? '')} onBlur={(event) => onUpdateNode(screen.id, selected.id, { style: { ...selected.style, color: event.target.value } })} /></label>
            <label className="pd-field"><span>{t('fontSize')}</span><input key={`${selected.id}-font`} defaultValue={String(selected.style.fontSize ?? '')} onBlur={(event) => onUpdateNode(screen.id, selected.id, { style: { ...selected.style, fontSize: event.target.value } })} /></label>
            <label className="pd-field"><span>{t('padding')}</span><input key={`${selected.id}-padding`} defaultValue={String(selected.style.padding ?? '')} onBlur={(event) => onUpdateNode(screen.id, selected.id, { style: { ...selected.style, padding: event.target.value } })} /></label>
            <label className="pd-field"><span>{t('gap')}</span><input key={`${selected.id}-gap`} defaultValue={String(selected.style.gap ?? '')} onBlur={(event) => onUpdateNode(screen.id, selected.id, { style: { ...selected.style, gap: event.target.value } })} /></label>
          </div>
        </> : <p className="pd-hint">{t('noSelection')}</p>}
      </aside>
    </div> : <Empty>{t('emptyBody')}</Empty>}
  </div>
}

export function ComponentsView({ project, t, lang }: { project: ProductProjectV1; t: T; lang: Lang }) {
  return <div className="pd-view">
    <p className="pd-hint">{t('componentsHint')}</p>
    <div className="pd-card-grid">{project.components.map((component) => <article key={component.id} className="pd-card pd-component-card">
      <div className="pd-meta-row"><Badge tone="accent">{component.id}</Badge><Provenance value={component.provenance} lang={lang} /></div>
      <h3>{component.name}</h3><p>{component.description}</p>
      <div className="pd-chip-row">{component.variants.map((variant) => <Badge key={variant.id}>{variant.name}</Badge>)}</div>
      <small>{t('states')} : {component.states.join(', ')}</small>
      <div className="pd-token-row">{component.tokenBindings.map((binding) => <code key={binding.cssVariable}>{binding.cssVariable} → {binding.brandTokenId}</code>)}</div>
    </article>)}</div>
    <Section title={t('designSystem')}>
      {project.designSystem ? <><p className="pd-hint">{t('designSystemHint')}</p><div className="pd-token-grid">{project.designSystem.tokens.map((token) => <div key={token.id} className="pd-token-card"><code>{token.id}</code><strong>{token.value}</strong><small>{token.brandTokenId ?? 'local'}</small></div>)}</div></> : <Empty>{t('emptyBody')}</Empty>}
    </Section>
  </div>
}

export function ValidationView({ project, t, lang, onRun, onAttest }: { project: ProductProjectV1; t: T; lang: Lang; onRun: () => void; onAttest: () => void }) {
  const run = latestValidationRun(project)
  const runState = validationDisplayState(project, run)
  const review = latestHumanReview(project)
  const reviewState = humanReviewDisplayState(project, review)
  return <div className="pd-view">
    <Section title={t('validation')} action={<button type="button" className="mc-button mc-button--action" onClick={onRun}>{runState === 'stale' ? t('rerunValidation') : t('runValidation')}</button>}>
      <p className="pd-hint">{t('validationNotPass')}</p>
      {run ? <div className="pd-stack">
        <div className="pd-meta-row">
          <Badge tone={runState === 'stale' ? 'warn' : 'success'}>{runState === 'stale' ? t('validationStale') : t('validationCurrent')}</Badge>
          <Badge tone={run.status === 'blocked' ? 'danger' : run.status === 'passed' ? 'success' : 'warn'}>{validationStatusLabel(run, t)}</Badge>
          <span>{t('validationEvaluatedRevision', { revision: run.revision })}</span>
          <span>{t('validationCurrentRevision', { revision: project.revision })}</span>
        </div>
        <small>{t('validationRunDate', { date: formatDate(run.createdAt, lang) })} · {run.engineVersion}</small>
        {runState === 'stale' && <p className="pd-validation-warning">{t('validationStaleHint', { evaluated: run.revision, current: project.revision })}</p>}
        <div className="pd-check-list">{run.checks.map((check) => <div key={check.id} className={`pd-check-row is-${check.status}`}><Badge tone={check.status === 'pass' ? 'success' : check.status === 'fail' ? 'danger' : check.status === 'warning' ? 'warn' : 'neutral'}>{check.status}</Badge><div><strong>{check.label}</strong><p>{check.message}</p><small>{check.ruleId} · {check.category}</small></div></div>)}</div>
      </div> : <Empty>{t('noValidation')}</Empty>}
    </Section>
    <Section title={t('validationHistory')}>
      {project.validationRuns.length ? <div className="pd-trace-list">{project.validationRuns.slice().reverse().map((item) => {
        const state = validationDisplayState(project, item)
        return <div key={item.id} className="pd-trace-row">
          <Badge tone={state === 'stale' ? 'warn' : 'success'}>{state === 'stale' ? t('validationStale') : t('validationCurrent')}</Badge>
          <span>{t('validationRun', { revision: item.revision })}</span>
          <Badge>{validationStatusLabel(item, t)}</Badge>
          <small>{t('validationRunDate', { date: formatDate(item.createdAt, lang) })}</small>
          <small>{item.engineVersion}</small>
        </div>
      })}</div> : <Empty>{t('noValidation')}</Empty>}
    </Section>
    <Section title={t('humanReview')} action={<button type="button" className="mc-button mc-button--secondary" onClick={onAttest}>{t('humanReviewAttest')}</button>}>
      <p className="pd-hint">{t('humanReviewHint')}</p>
      {review ? <div className="pd-stack">
        <div className="pd-meta-row">
          <Badge tone={reviewState === 'stale' ? 'warn' : 'success'}>{reviewState === 'stale' ? t('humanReviewStale') : t('humanReviewCurrent')}</Badge>
          <span>{t('humanReviewRevision', { revision: review.revision })}</span>
          <span>{t('humanReviewDate', { date: formatDate(review.createdAt, lang) })}</span>
          {review.reviewer && <span>{t('humanReviewReviewer', { reviewer: review.reviewer })}</span>}
        </div>
        {reviewState === 'stale' && <p className="pd-validation-warning">{t('humanReviewStaleHint', { evaluated: review.revision, current: project.revision })}</p>}
        {review.validationRunId && <small>{t('humanReviewLinkedRun', { id: review.validationRunId })}</small>}
      </div> : <Empty>{t('humanReviewNone')}</Empty>}
      {project.humanReviews.length > 0 && <div className="pd-trace-list">{project.humanReviews.slice().reverse().map((item) => {
        const state = humanReviewDisplayState(project, item)
        return <div key={item.id} className="pd-trace-row">
          <Badge tone={state === 'stale' ? 'warn' : 'success'}>{state === 'stale' ? t('humanReviewStale') : t('humanReviewCurrent')}</Badge>
          <span>{t('humanReviewRevision', { revision: item.revision })}</span>
          <small>{t('humanReviewDate', { date: formatDate(item.createdAt, lang) })}</small>
          {item.reviewer && <small>{t('humanReviewReviewer', { reviewer: item.reviewer })}</small>}
        </div>
      })}</div>}
    </Section>
  </div>
}

export function HandoffView({ project, t, lang, onGenerate, onExport }: { project: ProductProjectV1; t: T; lang: Lang; onGenerate: () => void; onExport: () => void }) {
  const handoff = project.handoff
  return <div className="pd-view">
    <Section title={t('handoff')} action={<div className="pd-meta-row"><button type="button" className="mc-button mc-button--secondary" onClick={onGenerate}>{t('generateHandoff')}</button><button type="button" className="mc-button mc-button--action" onClick={onExport} disabled={!handoff}>{t('exportHandoff')}</button></div>}>
      {handoff ? <div className="pd-stack">
        <p>{handoff.summary}</p>
        <div className="pd-meta-row"><Badge tone="success">{t('handoffReady')}</Badge><span>{t('projectRevision', { revision: handoff.revision })}</span><Provenance value={handoff.provenance} lang={lang} /></div>
        <div className="pd-two-col">
          <div><h3>{t('handoffArtifacts')}</h3><ul>{handoff.artifacts.map((artifact) => <li key={`${artifact.type}:${artifact.id}`}><code>{artifact.type}</code> {artifact.title}</li>)}</ul></div>
          <div><h3>{t('handoffUnverified')}</h3>{handoff.unverified.length ? <ul>{handoff.unverified.map((item) => <li key={item}>{item}</li>)}</ul> : <p>{t('impactNone')}</p>}</div>
        </div>
        <div><h3>{t('handoffDependencies')}</h3><div className="pd-trace-list">{handoff.dependencies.map((dependency, index) => <div key={`${dependency.from}-${dependency.to}-${dependency.type}-${index}`} className="pd-trace-row"><code>{dependency.from}</code><span>→</span><code>{dependency.to}</code><Badge>{dependency.type}</Badge></div>)}</div></div>
      </div> : <Empty>{t('noHandoff')}</Empty>}
    </Section>
  </div>
}

export function PrototypeView({ project, t, screenId, onScreen, onReset, state, onStateChange }: {
  project: ProductProjectV1
  t: T
  screenId: string
  onScreen: (id: string) => void
  onReset: () => void
  state: Record<string, string | boolean>
  onStateChange: (key: string, value: string | boolean) => void
}) {
  const screen = project.screens.find((item) => item.id === screenId) ?? project.screens[0]
  const interactions = project.prototype?.interactions ?? []
  return <div className="pd-view pd-prototype-view">
    <div className="pd-prototype-toolbar"><div className="pd-meta-row"><Badge tone="accent">{t('currentScreen')}</Badge><strong>{screen?.name}</strong></div><div className="pd-meta-row"><button type="button" className="mc-button mc-button--secondary" onClick={onReset}>{t('resetState')}</button></div></div>
    <p className="pd-hint">{t('prototypeHint')} {t('keyboardHint')}</p>
    <div className="pd-prototype-stage">
      {screen ? <div className="pd-phone-frame"><UIScreenView screen={screen} system={project.designSystem} interactions={interactions} onInteraction={(interaction) => {
        const action = interaction.action
        if (action.type === 'navigate' && action.targetScreenId) onScreen(action.targetScreenId)
        else if (action.type === 'set-state' && action.stateKey) onStateChange(action.stateKey, action.stateValue ?? true)
        else if (action.type === 'open-overlay') onStateChange('overlay', true)
        else if (action.type === 'close-overlay') onStateChange('overlay', false)
      }} /></div> : <Empty>{t('emptyBody')}</Empty>}
      {state.overlay ? <div className="pd-prototype-overlay" role="dialog" aria-modal="true"><p>Overlay déclaratif du prototype.</p><button type="button" className="mc-button mc-button--action" onClick={() => onStateChange('overlay', false)}>{t('close')}</button></div> : null}
    </div>
    <div className="pd-prototype-state"><span>{t('prototypeState')}</span>{Object.entries(state).map(([key, value]) => <code key={key}>{key}={String(value)}</code>)}</div>
  </div>
}
