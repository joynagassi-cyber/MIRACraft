import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from '../miracraft-icons'
import messages from '../registry/product-studio.i18n.json'
import { BrandSystemStore, createBrandSystemFromLegacy, type BrandSystemV1 } from '../studio/brand-system.ts'
import { localStorageAssetStorage, memoryAssetStorage } from '../workspace/asset-store.ts'
import { clone, createDemoDocument, makeId } from '../workspace/model.ts'
import { findWorkspaceDocument } from '../workspace/repository.ts'
import {
  ProductProposalError,
  acceptProductProposal,
  attestHumanReview,
  buildHandoffPackage,
  proposeProductResponse,
  runProductValidation,
  type ProductProposal,
} from './product-agent.ts'
import type { ProductIntent } from './product-intent.ts'
import {
  canonicalProductJson,
  nextProductRevision,
  resolveReviewFlag,
  validateProductProject,
  type FlowEdge,
  type ProductProjectV1,
  type UINode,
  type Wireframe,
} from './product-model.ts'
import { ProductProjectStore, ProductStoreError } from './product-store.ts'
import { brandLinkWarnings } from '../workspace/brand-link.ts'
import { ProductFlowEditor } from './ProductFlowEditor.tsx'
import { BriefView, ComponentsView, HandoffView, IAView, OverviewView, PrototypeView, RequirementsView, ResearchView, ScreensView, ValidationView, WireframesView } from './ProductViews.tsx'
import '../workspace/studio-workspace.css'
import './product-studio.css'
import '@xyflow/react/dist/style.css'

type Lang = 'fr' | 'en'
type ThemeChoice = 'system' | 'light' | 'dark'
type SaveState = 'saved' | 'saving' | 'failed' | 'conflict'
type ArtifactView = 'overview' | 'brief' | 'research' | 'requirements' | 'ia' | 'flows' | 'wireframes' | 'screens' | 'components' | 'prototype' | 'validation' | 'handoff'
type ChatMessage = { id: string; role: 'user' | 'agent'; text: string }
type ProductStudioProps = {
  projectId: string
  onBack: () => void
  themeChoice: ThemeChoice
  highContrast: boolean
  reduceMotion: boolean
  textSize: 'md' | 'lg' | 'xl'
}

const locale = messages as Record<Lang, Record<string, string>>
const brandStorage = localStorageAssetStorage('miracraft.brand.v1.')
const productStorage = localStorageAssetStorage('miracraft.product.v1.')
const brandSystems = new BrandSystemStore(brandStorage ?? memoryAssetStorage())
const productProjects = new ProductProjectStore(productStorage ?? memoryAssetStorage())
const STORAGE_LANGUAGE = 'miracraft.product.language.v1'

function readLanguage(): Lang {
  try { return window.localStorage.getItem(STORAGE_LANGUAGE) === 'en' ? 'en' : 'fr' } catch { return 'fr' }
}

function applyTemplate(template: string, values: Record<string, string | number>) {
  return Object.entries(values).reduce((result, [key, value]) => result.replace(new RegExp(`\\{${key}\\}`, 'g'), String(value)), template)
}

function updateNode(node: UINode, id: string, changes: { props?: Record<string, string | number | boolean>; style?: Record<string, string | number | boolean> }): UINode {
  if (node.id === id) return {
    ...node,
    props: { ...node.props, ...changes.props },
    style: { ...node.style, ...changes.style },
    provenance: 'human_decision',
  }
  return { ...node, children: node.children.map((child) => updateNode(child, id, changes)) }
}

function ProposalCard({ proposal, t, onAccept, onReject }: { proposal: ProductProposal; t: (key: string, vars?: Record<string, string | number>) => string; onAccept: () => void; onReject: () => void }) {
  const actionable = proposal.kind !== 'clarify' && proposal.kind !== 'unsupported'
  return <section className={`pd-proposal${proposal.state === 'stale' ? ' is-stale' : ''}`} aria-labelledby={`pd-proposal-${proposal.id}`}>
    <div className="pd-proposal-heading"><span><Icon name="auto" /></span><div><h3 id={`pd-proposal-${proposal.id}`}>{t('proposalTitle')}</h3><p>{proposal.state === 'stale' ? t('proposalStale') : t('proposalWaiting')}</p></div></div>
    <p>{proposal.summary}</p>
    {proposal.missing && proposal.missing.length > 0 && <div className="pd-impact"><strong>{t('proposalMissing')}</strong><ul>{proposal.missing.map((item) => <li key={item}>{item}</li>)}</ul></div>}
    {actionable && <div className="pd-impact">
      <strong>{t('impactTitle')}</strong>
      {proposal.impact.created.length > 0 && <div><span>{t('impactCreated')}</span><ul>{proposal.impact.created.map((item) => <li key={`${item.type}:${item.id}`}><code>{item.type}</code> {item.title}</li>)}</ul></div>}
      {proposal.impact.updated.length > 0 && <div><span>{t('impactUpdated')}</span><ul>{proposal.impact.updated.map((item) => <li key={`${item.type}:${item.id}`}><code>{item.type}</code> {item.title}</li>)}</ul></div>}
      {proposal.impact.needsReview.length > 0 && <div><span>{t('impactNeedsReview')}</span><ul>{proposal.impact.needsReview.map((item) => <li key={`${item.type}:${item.id}`}><code>{item.type}</code> {item.title}</li>)}</ul></div>}
      {proposal.impact.created.length === 0 && proposal.impact.updated.length === 0 && proposal.impact.needsReview.length === 0 && <p>{t('impactNone')}</p>}
    </div>}
    <div className="pd-proposal-actions"><button type="button" className="mc-button mc-button--quiet" onClick={onReject}>{actionable ? t('proposalReject') : t('proposalClose')}</button>{actionable && <button type="button" className="mc-button mc-button--action" onClick={onAccept} disabled={proposal.state !== 'awaiting_approval'}>{t('proposalAccept')}</button>}</div>
  </section>
}

export function ProductStudio({ projectId, onBack, themeChoice, highContrast, reduceMotion, textSize }: ProductStudioProps) {
  const [lang, setLang] = useState<Lang>(readLanguage)
  const [project, setProject] = useState<ProductProjectV1 | null>(null)
  const [brandSystem, setBrandSystem] = useState<BrandSystemV1 | null>(null)
  const [loadError, setLoadError] = useState('')
  const [saveState, setSaveState] = useState<SaveState>('saved')
  const [saveError, setSaveError] = useState('')
  const [conflict, setConflict] = useState(false)
  const [view, setView] = useState<ArtifactView>('overview')
  const [selectedScreenId, setSelectedScreenId] = useState('')
  const [selectedNodeId, setSelectedNodeId] = useState<string | undefined>()
  const [viewport, setViewport] = useState<'mobile' | 'tablet' | 'desktop'>('mobile')
  const [selectedWireframeBlockId, setSelectedWireframeBlockId] = useState<string | undefined>()
  const [prototypeScreenId, setPrototypeScreenId] = useState('')
  const [prototypeState, setPrototypeState] = useState<Record<string, string | boolean>>({})
  const [prompt, setPrompt] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [runState, setRunState] = useState<'idle' | 'thinking' | 'ready' | 'failed'>('idle')
  const [proposal, setProposal] = useState<ProductProposal | null>(null)
  const [pendingIntent, setPendingIntent] = useState<ProductIntent | null>(null)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState('')
  const [conversationOpen, setConversationOpen] = useState(() => window.innerWidth >= 1080)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const persistedRevisionRef = useRef<number | null>(null)
  const persistedSnapshotRef = useRef<string | null>(null)
  const timersRef = useRef<number[]>([])

  const t = useCallback((key: string, vars?: Record<string, string | number>) => {
    const value = locale[lang][key] ?? locale.fr[key] ?? key
    return vars ? applyTemplate(value, vars) : value
  }, [lang])

  useEffect(() => {
    window.document.documentElement.lang = lang
    try { window.localStorage.setItem(STORAGE_LANGUAGE, lang) } catch { /* preference remains in this session */ }
  }, [lang])

  useEffect(() => () => timersRef.current.forEach((timer) => window.clearTimeout(timer)), [])

  useEffect(() => {
    let cancelled = false
    setMessages([])
    setProposal(null)
    setPendingIntent(null)
    setPrompt('')
    setRunState('idle')
    async function load() {
      try {
        const document = findWorkspaceDocument(projectId)
        let brand = await brandSystems.load(projectId)
        if (!brand) {
          brand = createBrandSystemFromLegacy(projectId, document?.brand ?? createDemoDocument().brand, {
            releaseId: `brand-${projectId}-release-0`,
          })
          await brandSystems.saveDraft(brand)
        }
        const ref = { brandSystemId: brand.id, brandReleaseId: brand.currentReleaseId, mode: 'pinned' as const }
        const product = await productProjects.ensure(projectId, ref)
        if (cancelled) return
        setBrandSystem(brand)
        setProject(product)
        persistedRevisionRef.current = product.revision
        persistedSnapshotRef.current = canonicalProductJson(product)
        setSelectedScreenId(product.screens[0]?.id ?? '')
        setPrototypeScreenId(product.prototype?.startScreenId ?? product.screens[0]?.id ?? '')
        setPrototypeState(product.prototype?.states ?? {})
      } catch (error) {
        if (!cancelled) setLoadError(error instanceof Error ? error.message : String(error))
      }
    }
    void load()
    return () => { cancelled = true }
  }, [projectId])

  useEffect(() => {
    if (!project) return
    const snapshot = canonicalProductJson(project)
    if (persistedSnapshotRef.current === snapshot) return
    setSaveState('saving')
    const timer = window.setTimeout(() => {
      const expected = persistedRevisionRef.current
      void productProjects.save(project, expected)
        .then(() => {
          persistedRevisionRef.current = project.revision
          persistedSnapshotRef.current = snapshot
          setSaveState('saved')
          setSaveError('')
          setConflict(false)
        })
        .catch((error) => {
          if (error instanceof ProductStoreError && error.code === 'REVISION_CONFLICT') {
            setSaveState('conflict')
            setConflict(true)
            setSaveError(error.message)
          } else {
            setSaveState('failed')
            setSaveError(error instanceof Error ? error.message : String(error))
          }
        })
    }, 320)
    return () => window.clearTimeout(timer)
  }, [project])

  const notify = useCallback((text: string) => {
    setToast(text)
    const timer = window.setTimeout(() => setToast(''), 3200)
    timersRef.current.push(timer)
  }, [])

  function mutateProject(mutator: (draft: ProductProjectV1) => void, label: string) {
    if (!project) return
    const next = clone(project)
    mutator(next)
    next.revision = nextProductRevision(project, next)
    next.updatedAt = new Date().toISOString()
    if (next.handoff) next.handoff = buildHandoffPackage(next, next.updatedAt)
    try {
      const validated = validateProductProject(next)
      setProject(validated)
      setProposal((current) => current && current.state === 'awaiting_approval' && current.baseRevision !== validated.revision ? { ...current, state: 'stale' } : current)
      notify(label)
    } catch (error) {
      notify(error instanceof Error ? error.message : String(error))
    }
  }

  function updateBrief(changes: Partial<NonNullable<ProductProjectV1['brief']>>) {
    mutateProject((draft) => {
      if (!draft.brief) return
      draft.brief = { ...draft.brief, ...changes, provenance: 'human_decision' }
    }, t('saved'))
  }

  function updateWireframeBlock(wireframeId: string, blockId: string, changes: Partial<Wireframe['blocks'][number]>) {
    mutateProject((draft) => {
      const wireframe = draft.wireframes.find((item) => item.id === wireframeId)
      if (!wireframe) return
      wireframe.blocks = wireframe.blocks.map((block) => block.id === blockId ? { ...block, ...changes, provenance: 'human_decision' } : block)
    }, t('saved'))
  }

  function updateScreenNode(screenId: string, nodeId: string, changes: { props?: Record<string, string | number | boolean>; style?: Record<string, string | number | boolean> }) {
    mutateProject((draft) => {
      const screen = draft.screens.find((item) => item.id === screenId)
      if (!screen) return
      screen.root = updateNode(screen.root, nodeId, changes)
    }, t('saved'))
  }

  function moveFlowNode(nodeId: string, x: number, y: number) {
    mutateProject((draft) => {
      const flow = draft.flows[0]
      if (!flow) return
      flow.nodes = flow.nodes.map((node) => node.id === nodeId ? { ...node, x, y, provenance: 'human_decision' } : node)
    }, t('saved'))
  }

  function addFlowEdge(edge: FlowEdge) {
    mutateProject((draft) => {
      const flow = draft.flows[0]
      if (!flow) return
      flow.edges = [...flow.edges, edge]
    }, t('saved'))
  }

  function deleteFlowEdges(ids: string[]) {
    mutateProject((draft) => {
      const flow = draft.flows[0]
      if (!flow) return
      flow.edges = flow.edges.filter((edge) => !ids.includes(edge.id))
    }, t('saved'))
  }

  function resolveReview(flagId: string) {
    mutateProject((draft) => {
      draft.reviewFlags = resolveReviewFlag(draft, flagId).reviewFlags
    }, t('reviewResolved'))
  }

  function runValidation() {
    mutateProject((draft) => {
      draft.validationRuns = [...draft.validationRuns, runProductValidation(draft)]
    }, t('validationAdded'))
  }

  function attestReview() {
    mutateProject((draft) => {
      draft.humanReviews = attestHumanReview(draft, draft.metadata.author).humanReviews
    }, t('humanReviewAttested'))
  }

  function generateHandoff() {
    mutateProject((draft) => {
      draft.handoff = buildHandoffPackage(draft)
    }, t('handoffGenerated'))
  }

  function exportHandoff() {
    if (!project?.handoff) return
    const blob = new Blob([JSON.stringify(project.handoff, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = window.document.createElement('a')
    anchor.href = url
    anchor.download = `handoff-${project.title.trim().replace(/[^\p{L}\p{N}-]+/gu, '-').toLowerCase() || 'product'}.json`
    anchor.click()
    URL.revokeObjectURL(url)
    notify(t('handoffReady'))
  }

  function addTabletBreakpoint() {
    mutateProject((draft) => {
      for (const screen of draft.screens) {
        if (!screen.breakpoints.some((item) => item.id === 'bp-tablet')) screen.breakpoints.push({ id: 'bp-tablet', label: 'Tablette', width: 768, height: 1024 })
      }
    }, t('saved'))
  }

  function submitAgent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const request = prompt.trim()
    if (!request || busy || !project || !brandSystem) return
    setBusy(true)
    setProposal(null)
    setPrompt('')
    setMessages((current) => [...current, { id: makeId('message'), role: 'user', text: request }])
    setRunState('thinking')
    const timer = window.setTimeout(() => {
      try {
        const next = proposeProductResponse(project, request, brandSystem, brandSystem.currentReleaseId, new Date().toISOString(), pendingIntent ?? undefined)
        setProposal(next)
        setPendingIntent(next.kind === 'clarify' ? next.intent ?? null : null)
        setRunState('ready')
        setMessages((current) => [...current, { id: makeId('message'), role: 'agent', text: next.summary }])
      } catch (error) {
        setRunState('failed')
        setMessages((current) => [...current, { id: makeId('message'), role: 'agent', text: error instanceof Error ? error.message : String(error) }])
      } finally {
        setBusy(false)
      }
    }, 420)
    timersRef.current.push(timer)
  }

  function acceptProposal() {
    if (!project || !proposal) return
    try {
      const accepted = acceptProductProposal(project, proposal)
      setProject(accepted)
      setProposal({ ...proposal, state: 'accepted' })
      setSelectedScreenId(accepted.screens[0]?.id ?? '')
      setPrototypeScreenId(accepted.prototype?.startScreenId ?? accepted.screens[0]?.id ?? '')
      setPrototypeState(accepted.prototype?.states ?? {})
      setRunState('idle')
      setMessages((current) => [...current, { id: makeId('message'), role: 'agent', text: t('proposalAccepted') }])
      notify(t('proposalAccepted'))
    } catch (error) {
      if (error instanceof ProductProposalError && error.code === 'STALE') setProposal({ ...proposal, state: 'stale' })
      else notify(error instanceof Error ? error.message : String(error))
    }
  }

  function rejectProposal() {
    if (proposal) setProposal({ ...proposal, state: 'rejected' })
    setPendingIntent(null)
    setRunState('idle')
    notify(t('proposalRejected'))
  }

  async function reloadStored() {
    try {
      const stored = await productProjects.load(projectId)
      if (!stored) return
      setProject(stored)
      persistedRevisionRef.current = stored.revision
      persistedSnapshotRef.current = canonicalProductJson(stored)
      setSaveState('saved')
      setConflict(false)
      setSaveError('')
      notify(t('saved'))
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : String(error))
    }
  }

  async function forkProject() {
    if (!project) return
    const forkId = makeId('project')
    const fork: ProductProjectV1 = { ...clone(project), id: `product-${forkId}`, revision: 1, updatedAt: new Date().toISOString() }
    await productProjects.save(fork, null)
    window.location.hash = `#/studio/product?project=${encodeURIComponent(forkId)}`
  }

  function setProjectTitle(title: string) {
    if (!project || !title.trim() || title === project.title) return
    mutateProject((draft) => { draft.title = title.trim() }, t('saved'))
  }

  const resolvedTheme = themeChoice === 'system' ? (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : themeChoice
  const navItems: Array<{ view: ArtifactView; label: string; count?: number; phase: string }> = useMemo(() => project ? [
    { view: 'overview', label: t('overview'), phase: t('phaseDiscover') },
    { view: 'brief', label: t('brief'), count: project.brief ? 1 : 0, phase: t('phaseDiscover') },
    { view: 'research', label: t('research'), count: project.sources.length + project.observations.length, phase: t('phaseDiscover') },
    { view: 'requirements', label: t('requirements'), count: project.requirements.length, phase: t('phaseDefine') },
    { view: 'ia', label: t('informationArchitecture'), count: project.informationArchitecture?.items.length ?? 0, phase: t('phaseDefine') },
    { view: 'flows', label: t('flows'), count: project.flows.length, phase: t('phaseDefine') },
    { view: 'wireframes', label: t('wireframes'), count: project.wireframes.length, phase: t('phaseDesign') },
    { view: 'screens', label: t('screens'), count: project.screens.length, phase: t('phaseDesign') },
    { view: 'components', label: t('components'), count: project.components.length, phase: t('phaseDesign') },
    { view: 'prototype', label: t('prototype'), count: project.prototype ? 1 : 0, phase: t('phaseValidate') },
    { view: 'validation', label: t('validation'), count: project.validationRuns.length, phase: t('phaseValidate') },
    { view: 'handoff', label: t('handoff'), count: project.handoff ? 1 : 0, phase: t('phaseValidate') },
  ] : [], [project, t])

  if (loadError) return <section className="studio-workspace product-studio" data-theme={resolvedTheme} data-text={textSize} data-contrast={highContrast ? 'high' : 'normal'} data-motion={reduceMotion ? 'reduce' : 'normal'}><div className="pd-load-error"><h1>{t('loadFailed')}</h1><p>{loadError}</p><button type="button" className="mc-button mc-button--action" onClick={onBack}>{t('backProjects')}</button></div></section>
  if (!project) return <section className="studio-workspace product-studio" data-theme={resolvedTheme}><div className="pd-loading"><Icon name="spinner" /><span>{t('loading')}</span></div></section>

  const activeFlow = project.flows[0]
  const statusText = saveState === 'saving' ? t('saving') : saveState === 'failed' ? t('saveFailed') : saveState === 'conflict' ? t('saveConflictStatus') : t('saved')
  const viewTitle = navItems.find((item) => item.view === view)?.label ?? t('overview')
  const proposalStale = proposal?.state === 'awaiting_approval' && proposal.baseRevision !== project.revision

  return <section className="studio-workspace product-studio" data-theme={resolvedTheme} data-text={textSize} data-contrast={highContrast ? 'high' : 'normal'} data-motion={reduceMotion ? 'reduce' : 'normal'} data-studio="product" aria-label={`${t('productStudio')} · ${project.title}`}>
    <a className="mc-skip" href="#pd-workspace">{t('productStudio')}</a>
    {brandLinkWarnings([project.brandRef]).length > 0 && <div className="pd-brand-link-warning" role="status" data-warning="BRAND_MODE_NOT_EXECUTED">
      <strong>{t('brandModeNotExecuted')}</strong>
      <span>{t('brandModeNotExecutedHint', { release: project.brandRef.brandReleaseId })}</span>
    </div>}
    <header className="mc-editor-header pd-header">
      <button type="button" className="mc-icon-button" aria-label={t('backProjects')} title={t('backProjects')} onClick={onBack}><Icon name="x-back" /></button>
      <div className="mc-project-title-wrap"><label className="mc-sr-only" htmlFor="pd-project-title">{t('projectName')}</label><input id="pd-project-title" className="mc-project-title" defaultValue={project.title} key={project.title} onBlur={(event) => setProjectTitle(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { setProjectTitle(event.currentTarget.value); event.currentTarget.blur() } }} /><span className="mc-demo-badge">{t('demoProject')}</span></div>
      <span className="pd-revision-pill">{t('projectRevision', { revision: project.revision })}</span>
      <span className="pd-brand-pill" title={project.brandRef.brandReleaseId}><Icon name="brand" />{brandSystem?.name ?? t('brandRelease')} · {brandSystem?.releases.find((release) => release.id === project.brandRef.brandReleaseId)?.version ?? project.brandRef.brandReleaseId.slice(-12)}</span>
      <div className="mc-header-actions">
        <button type="button" className="mc-icon-button" aria-label={t('conversation')} title={t('conversation')} aria-pressed={conversationOpen} onClick={() => setConversationOpen((open) => !open)}><Icon name="auto" /></button>
        <button type="button" className="mc-icon-button" aria-label={t('runValidation')} title={t('runValidation')} onClick={runValidation}><Icon name="x-key" /></button>
        <button type="button" className="mc-button mc-button--secondary" onClick={generateHandoff}><Icon name="x-dl" /><span>{t('handoff')}</span></button>
        <span className={`mc-save-state is-${saveState}`} role="status" aria-live="polite">{statusText}</span>
      </div>
    </header>
    <div className="pd-body">
      <button type="button" className="pd-mobile-nav-toggle" aria-expanded={mobileNavOpen} onClick={() => setMobileNavOpen((open) => !open)}><Icon name="layers" />{t('artifacts')}</button>
      <nav className={`pd-artifact-nav${mobileNavOpen ? ' is-open' : ''}`} aria-label={t('artifacts')}>
        <div className="pd-nav-heading"><span>{t('productDesign')}</span><button type="button" className="mc-icon-button" aria-label={t('close')} onClick={() => setMobileNavOpen(false)}><Icon name="x-back" /></button></div>
        {navItems.map((item, index) => {
          const previous = navItems[index - 1]
          return <div key={item.view}>{!previous || previous.phase !== item.phase ? <div className="pd-phase-label">{item.phase}</div> : null}<button type="button" className="pd-nav-item" aria-current={view === item.view ? 'page' : undefined} onClick={() => { setView(item.view); setMobileNavOpen(false) }}><span>{item.label}</span>{item.count !== undefined && <small>{item.count}</small>}</button></div>
        })}
        <div className="pd-nav-footer"><button type="button" className="pd-nav-item" onClick={addTabletBreakpoint}><Icon name="x-shp" /><span>{t('tablet')}</span></button><button type="button" className="pd-nav-item" onClick={() => setLang((value) => value === 'fr' ? 'en' : 'fr')}><span>{lang === 'fr' ? 'EN' : 'FR'}</span><small>lang</small></button></div>
      </nav>
      <main className="pd-workspace" id="pd-workspace">
        <div className="pd-workspace-heading"><div><h1>{viewTitle}</h1><p>{t('projectRevision', { revision: project.revision })} · {t('demoProject')}</p></div><div className="pd-heading-actions">{view === 'validation' && <button type="button" className="mc-button mc-button--action" onClick={runValidation}>{t('runValidation')}</button>}{view === 'handoff' && <button type="button" className="mc-button mc-button--action" onClick={generateHandoff}>{t('generateHandoff')}</button>}</div></div>
        <div className="pd-view-scroll">
          {view === 'overview' && <OverviewView project={project} t={t} lang={lang} onResolveReview={resolveReview} brandLabel={brandSystem ? `${brandSystem.name} · ${brandSystem.releases.find((release) => release.id === project.brandRef.brandReleaseId)?.version ?? project.brandRef.brandReleaseId.slice(-12)}` : undefined} />}
          {view === 'brief' && <BriefView project={project} t={t} lang={lang} onUpdateBrief={updateBrief} />}
          {view === 'research' && <ResearchView project={project} t={t} lang={lang} />}
          {view === 'requirements' && <RequirementsView project={project} t={t} lang={lang} />}
          {view === 'ia' && <IAView project={project} t={t} />}
          {view === 'flows' && <div className="pd-view pd-flow-view"><p className="pd-hint">{t('flowHint')}</p>{activeFlow ? <ProductFlowEditor flow={activeFlow} onMoveNode={moveFlowNode} onAddEdge={addFlowEdge} onDeleteEdges={deleteFlowEdges} /> : <p className="pd-empty">{t('emptyBody')}</p>}</div>}
          {view === 'wireframes' && <WireframesView project={project} t={t} selectedBlockId={selectedWireframeBlockId} onSelectBlock={setSelectedWireframeBlockId} onUpdateBlock={updateWireframeBlock} />}
          {view === 'screens' && <ScreensView project={project} t={t} selectedScreenId={selectedScreenId} selectedNodeId={selectedNodeId} onSelectScreen={(id) => { setSelectedScreenId(id); setSelectedNodeId(undefined) }} onSelectNode={setSelectedNodeId} viewport={viewport} onViewport={setViewport} onUpdateNode={updateScreenNode} />}
          {view === 'components' && <ComponentsView project={project} t={t} lang={lang} />}
          {view === 'prototype' && <PrototypeView project={project} t={t} screenId={prototypeScreenId} onScreen={setPrototypeScreenId} onReset={() => setPrototypeState(project.prototype?.states ?? {})} state={prototypeState} onStateChange={(key, value) => setPrototypeState((current) => ({ ...current, [key]: value }))} />}
          {view === 'validation' && <ValidationView project={project} t={t} lang={lang} onRun={runValidation} onAttest={attestReview} />}
          {view === 'handoff' && <HandoffView project={project} t={t} lang={lang} onGenerate={generateHandoff} onExport={exportHandoff} />}
        </div>
      </main>
      <aside className={`pd-agent-panel${conversationOpen ? '' : ' is-collapsed'}`} aria-label={t('conversation')}>
        <div className="pd-agent-header"><div><h2>{t('agentTitle')}</h2><span>{t('demoAgent')}</span></div><button type="button" className="mc-icon-button" aria-label={t('close')} onClick={() => setConversationOpen(false)}><Icon name="x-back" /></button></div>
        <div className="pd-chat-messages" aria-live="polite">
          {messages.length === 0 ? <div className="pd-chat-empty"><Icon name="auto" /><h3>{t('emptyTitle')}</h3><p>{t('emptyBody')}</p><div className="pd-suggestions">{['suggestion1', 'suggestion2', 'suggestion3'].map((key) => <button key={key} type="button" onClick={() => setPrompt(t(key))}>{t(key)}</button>)}</div></div> : messages.map((message) => <article key={message.id} className={`pd-chat-message is-${message.role}`}><span>{message.role === 'agent' ? t('agentTitle') : 'Vous'}</span><p>{message.text}</p></article>)}
        </div>
        {runState === 'thinking' && <div className="pd-agent-activity"><Icon name="spinner" />{t('thinking')}</div>}
        {runState === 'failed' && <div className="pd-agent-activity is-failed"><Icon name="help" />{t('failed')}</div>}
        {proposal && (proposal.state === 'awaiting_approval' || proposal.state === 'stale') && <ProposalCard proposal={proposalStale ? { ...proposal, state: 'stale' } : proposal} t={t} onAccept={acceptProposal} onReject={rejectProposal} />}
        {proposal && (proposal.state === 'accepted' || proposal.state === 'rejected') && <p className="pd-run-result" role="status">{proposal.state === 'accepted' ? t('proposalAccepted') : t('proposalRejected')}</p>}
        <form className="pd-composer" onSubmit={submitAgent}><label className="mc-sr-only" htmlFor="pd-agent-input">{t('composerPlaceholder')}</label><textarea id="pd-agent-input" rows={3} value={prompt} placeholder={t('composerPlaceholder')} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit() } }} /><div className="pd-composer-footer"><span>{t('demoAgent')}</span><button type="submit" className="mc-button mc-button--action" disabled={busy || !prompt.trim()}>{busy ? t('thinking') : t('send')}</button></div></form>
      </aside>
    </div>
    {conflict && <div className="pd-conflict" role="alert"><p>{saveError || t('saveConflictStatus')}</p><div><button type="button" className="mc-button mc-button--secondary" onClick={() => { void reloadStored() }}>{t('saveConflictReload')}</button><button type="button" className="mc-button mc-button--quiet" onClick={() => { void forkProject() }}>{t('saveConflictFork')}</button></div></div>}
    {saveState === 'failed' && !conflict && <button type="button" className="pd-save-error" onClick={() => { void reloadStored() }}>{t('saveFailed')} · {t('retry')}</button>}
    {toast && <div className="pd-toast" role="status" aria-live="polite">{toast}</div>}
  </section>
}
