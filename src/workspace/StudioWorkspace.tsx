import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
import { Icon } from '../miracraft-icons'
import messages from '../registry/studio-workspace.i18n.json'
import { clone, convertDimension, createAgentPatch, displayDimensionInPx, formatPresets, makeId } from './model'
import type { AgentEvent, AgentProposal, ArtboardPage, CanvasObject, GraphicDocument, HistoryEntry, PathCommand, PrintSpec, ProposalPatch, StudioMode, ToolId, Unit } from './model'
import { SceneArtboard } from './SceneArtboard'
import { SelectionOverlay } from './SelectionOverlay'
import { PathAnchorOverlay } from './PathAnchorOverlay'
import { pageObjects } from '../studio/scene/layers.ts'
import { paintPlan } from '../studio/scene/paint-plan.ts'
import { hasAnchors, relayoutPage } from '../studio/scene/anchors.ts'
import { cropMarkSegments, printBoxes, printSpecOf } from '../studio/print/print-spec.ts'
import { pageToPdf } from '../studio/print/pdf.ts'
import { MAX_PAGE_OBJECTS } from '../studio/graphic-document.ts'
import { moveAnchor, moveHandle } from '../studio/scene/path-editor.ts'
import { objectPathData, objectUnitPath } from '../studio/graphic-render.ts'
import { mapObject } from '../studio/scene/build-scene.ts'
import { beginGesture, applyGesture, gestureLabel } from '../studio/scene/gesture.ts'
import type { Gesture } from '../studio/scene/gesture.ts'
import type { HandleId } from '../studio/scene/handles.ts'
import { duplicateWorkspaceDocument, ensureWorkspaceDocument, findWorkspaceDocument, getWorkspaceLoadIssue, getWorkspaceRawBackup, isWorkspaceWritable, saveWorkspaceDocument } from './repository'
import { recoveryFileName } from './workspace-storage.ts'
import { graphicDocumentBrandLinkWarnings } from './brand-link.ts'
import { buildGraphicExportReport } from '../studio/graphic-export-report.ts'
import { planImageImport } from '../studio/image/import.ts'
import { linearGradientVector, objectRenderPlan } from '../studio/graphic-render.ts'
import { FigcraftWasmClient, createFigcraftWorker } from '../engines/wasm/client'
import { ImportRegistry, localStorageStore } from '../engines/import/import-registry'
import { runGraphicImport } from '../engines/import/import-service'
import { AssetStore, localStorageAssetStorage, memoryAssetStorage } from './asset-store'
import { RevisionStore } from './revision-store'
import {
  BrandSystemStore,
  applyReleaseToPage,
  brandReleaseImpact,
  createBrandSystemFromLegacy,
  resolveGraphicObjectForRelease,
  updateBrandDraft,
  type BrandImpact,
  type BrandSystemV1,
} from '../studio/brand-system.ts'
import { createCampaignPages, isCampaignRequest } from '../studio/agent-operations.ts'
import { applyBrandIntent } from '../studio/brand-agent.ts'
import { analyzeGraphicIntent, createGraphicPagesFromIntent, isGraphicCreationRequest } from '../studio/graphic-agent.ts'
import './studio-workspace.css'

type Lang = 'fr' | 'en'
type Position = 'left' | 'center' | 'right'
type ThemeChoice = 'system' | 'light' | 'dark'
type SaveState = 'saved' | 'saving' | 'failed' | 'conflict'
type ResizeEffect = 'scale' | 'crop' | 'variant'
type WorkspaceProps = {
  studio: StudioMode
  projectId: string
  onBack: () => void
  onSwitchStudio: (studio: StudioMode) => void
  themeChoice: ThemeChoice
  onThemeChange: (theme: ThemeChoice) => void
  highContrast: boolean
  onHighContrastChange: () => void
  reduceMotion: boolean
  onReduceMotionChange: () => void
  textSize: 'md' | 'lg' | 'xl'
  onTextSizeChange: (size: 'md' | 'lg' | 'xl') => void
}

type Message = { id: string; role: 'user' | 'agent'; text: string }
type MiracraftExportState =
  | { status: 'idle' }
  | { status: 'running' }
  | { status: 'skipped' }
  | { status: 'done'; fileName: string; pages: number; converted: number; losses: string[]; failures: string[]; alreadyImported: boolean }
  | { status: 'error'; message: string }
type PageMenuState = { id: string; x: number; y: number } | null
type NumberControlProps = { label: string; value: number; unit?: string; onCommit: (value: number) => void; min?: number; max?: number; step?: number }

const STORAGE_LANGUAGE = 'miracraft.workspace.language.v1'
const STORAGE_POSITION = 'miracraft.workspace.agent-position.v1'
const persistentAssetStorage = localStorageAssetStorage()
const assetStore = new AssetStore(persistentAssetStorage ?? memoryAssetStorage())
const canPersistAssets = persistentAssetStorage !== null
const revisionStorage = localStorageAssetStorage('miracraft.revisions.v1.')
const revisions = new RevisionStore(revisionStorage ?? memoryAssetStorage())
const brandStorage = localStorageAssetStorage('miracraft.brand.v1.')
const brandSystems = new BrandSystemStore(brandStorage ?? memoryAssetStorage())
const locale = messages as Record<Lang, Record<string, string>>
const units: Unit[] = ['px', 'mm', 'cm', 'in', 'pt']
const unitNames: Record<Lang, Record<Unit, string>> = {
  fr: { px: 'Pixels', mm: 'Millimètres', cm: 'Centimètres', in: 'Pouces', pt: 'Points' },
  en: { px: 'Pixels', mm: 'Millimeters', cm: 'Centimeters', in: 'Inches', pt: 'Points' },
}
const toolNames: Record<ToolId, string> = { select: 'select', text: 'textTool', shape: 'shape', image: 'image', path: 'path' }

function readLanguage(): Lang {
  try { return window.localStorage.getItem(STORAGE_LANGUAGE) === 'en' ? 'en' : 'fr' } catch { return 'fr' }
}
function readPosition(): Position {
  try {
    const value = window.localStorage.getItem(STORAGE_POSITION)
    return value === 'left' || value === 'right' ? value : 'center'
  } catch { return 'center' }
}
function readDocument(projectId: string) {
  return clone(ensureWorkspaceDocument(projectId))
}
function applyTemplate(template: string, values: Record<string, string | number>) {
  return Object.entries(values).reduce((result, [key, value]) => result.replace(new RegExp(`\\{${key}\\}`, 'g'), String(value)), template)
}
function getObject(document: GraphicDocument, pageId: string, objectId?: string) {
  return document.pages.find((page) => page.id === pageId)?.objects.find((object) => object.id === objectId)
}
function resizedContent(page: ArtboardPage, width: number, height: number, unit: Unit, dpi: number, scale: boolean) {
  const oldWidthInNextUnit = convertDimension(page.width, page.unit, unit, dpi)
  const oldHeightInNextUnit = convertDimension(page.height, page.unit, unit, dpi)
  const sx = oldWidthInNextUnit ? width / oldWidthInNextUnit : 1
  const sy = oldHeightInNextUnit ? height / oldHeightInNextUnit : 1
  const objects = page.objects.map((object) => {
    const converted = {
      ...object,
      x: convertDimension(object.x, page.unit, unit, dpi),
      y: convertDimension(object.y, page.unit, unit, dpi),
      width: convertDimension(object.width, page.unit, unit, dpi),
      height: convertDimension(object.height, page.unit, unit, dpi),
      fontSize: object.fontSize ? convertDimension(object.fontSize, page.unit, unit, dpi) : undefined,
    }
    if (!scale) return converted
    return { ...converted, x: converted.x * sx, y: converted.y * sy, width: converted.width * sx, height: converted.height * sy, fontSize: converted.fontSize ? converted.fontSize * Math.min(sx, sy) : undefined }
  })
  return objects
}
function patchedObjects(page: ArtboardPage, proposal?: AgentProposal | null): CanvasObject[] {
  if (!proposal || proposal.pageId !== page.id) return page.objects
  if (proposal.patch.kind === 'variant' || proposal.patch.kind === 'pages' || proposal.patch.kind === 'brand') return page.objects
  if (proposal.patch.kind === 'add') return [...page.objects, proposal.patch.object]
  const patch = proposal.patch
  return page.objects.map((object) => object.id === patch.objectId && !object.locked ? { ...object, ...patch.changes } : object)
}

// Deux documents qui ne diffèrent que par la révision et l'horodatage sont le même contenu :
// committer l'un pour l'autre produirait une révision fantôme et une annulation sans effet.
function contentKey(document: GraphicDocument) {
  const body: Record<string, unknown> = { ...document }
  delete body.revision
  delete body.updatedAt
  return JSON.stringify(body)
}

function NumberControl({ label, value, unit, onCommit, min = -16000, max = 16000, step = 1 }: NumberControlProps) {
  const [draft, setDraft] = useState(String(value))
  useEffect(() => setDraft(String(value)), [value])
  const commit = () => {
    const parsed = Number(draft)
    if (!Number.isFinite(parsed) || draft.trim() === '') { setDraft(String(value)); return }
    const next = Math.max(min, Math.min(max, parsed))
    if (next !== value) onCommit(next)
  }
  return <label className="mc-field mc-number-field">
    <span>{label}</span>
    <span className="mc-number-wrap"><input type="number" value={draft} min={min} max={max} step={step} onChange={(event) => setDraft(event.target.value)} onBlur={commit} onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur() }} /><small>{unit}</small></span>
  </label>
}

function PageThumbnail({ page, selected, brandSystem }: { page: ArtboardPage; selected: boolean; brandSystem?: BrandSystemV1 | null }) {
  const releaseId = page.brandRef?.brandReleaseId ?? page.releaseId
  const objects = pageObjects(page).map((object) => resolveGraphicObjectForRelease(object, brandSystem ?? null, releaseId))
  return <svg className="mc-page-thumbnail" viewBox={`0 0 ${page.width} ${page.height}`} aria-hidden="true" data-selected={selected}>
    <rect x="0" y="0" width={page.width} height={page.height} fill={page.background} />
    {objects.filter((object) => object.visible).slice(0, 14).map((object) => object.kind === 'text'
      ? <rect key={object.id} x={object.x} y={object.y} width={object.width} height={Math.max(object.fontSize ?? 20, 12)} rx="6" fill={object.fill} opacity=".82" />
      : object.kind === 'ellipse'
        ? <ellipse key={object.id} cx={object.x + object.width / 2} cy={object.y + object.height / 2} rx={object.width / 2} ry={object.height / 2} fill={object.fill} />
        : <rect key={object.id} x={object.x} y={object.y} width={object.width} height={object.height} fill={object.kind === 'image' ? 'var(--mc-s3)' : object.fill} />)}
  </svg>
}

type ObjectGeometry = { x: number; y: number; width: number; height: number; rotation: number }
type GestureSession = { id: string; gesture: Gesture; startClient: { clientX: number; clientY: number }; moved: boolean }

function editorClipId(objectId: string): string {
  return `mc-clip-${objectId.replace(/[^a-zA-Z0-9_-]/g, '')}`
}

function CanvasObjectView({ object, selected, ghost = false, dimmed = false, resolveImage, onPointerDown }: {
  object: CanvasObject
  selected: boolean
  ghost?: boolean
  dimmed?: boolean
  resolveImage?: (object: CanvasObject) => string | undefined
  onPointerDown?: (event: ReactPointerEvent<SVGElement>, id: string) => void
}) {
  const plan = objectRenderPlan(object)
  const objectStyle = { opacity: dimmed ? 0.35 : 1, cursor: object.locked ? 'not-allowed' : 'move' } as CSSProperties
  const textLines = (object.text ?? '').split('\n')
  const imageHref = object.imageData ?? (object.asset ? resolveImage?.(object) : undefined)
  const fill = object.kind === 'image' ? object.fill : plan.fill
  return <g data-object-id={object.id} className={`mc-object${selected ? ' is-selected' : ''}${ghost ? ' is-ghost' : ''}${object.locked ? ' is-locked' : ''}`} style={objectStyle} transform={plan.transform} opacity={plan.opacity} onPointerDown={onPointerDown ? (event) => onPointerDown(event, object.id) : undefined}>
    {!object.visible && !ghost ? null : object.kind === 'ellipse'
      ? <ellipse cx={object.x + object.width / 2} cy={object.y + object.height / 2} rx={object.width / 2} ry={object.height / 2} fill={fill} stroke={object.stroke === 'none' ? undefined : object.stroke} strokeWidth={object.strokeWidth} />
      : object.kind === 'text'
        ? <text x={object.x} y={object.y + (object.fontSize ?? 28)} fill={fill} fontSize={object.fontSize ?? 28} fontFamily={object.fontFamily ?? "var(--mc-font)"} fontWeight="500">{textLines.map((line, index) => <tspan key={`${index}-${line}`} x={object.x} dy={index === 0 ? 0 : (object.fontSize ?? 28) * 1.15}>{line}</tspan>)}</text>
        : object.kind === 'path'
          ? <path d={objectPathData(object)} fill={object.stroke === 'none' ? fill : 'none'} stroke={object.stroke === 'none' ? undefined : object.stroke} strokeWidth={object.stroke === 'none' ? undefined : Math.max(object.strokeWidth, 2)} />
          : object.kind === 'image' && imageHref
            ? <image href={imageHref} x={object.x} y={object.y} width={object.width} height={object.height} preserveAspectRatio="xMidYMid slice" />
            : <rect x={object.x} y={object.y} width={object.width} height={object.height} rx={object.kind === 'image' ? 12 : 0} fill={object.kind === 'image' ? 'var(--mc-s2)' : fill} stroke={object.stroke === 'none' ? undefined : object.stroke} strokeWidth={object.strokeWidth} />}

  </g>
}

function ProposalCard({ proposal, status, stale, onAccept, onAdjust, onReject, t }: {
  proposal: AgentProposal
  status: string
  stale: boolean
  onAccept: () => void
  onAdjust: () => void
  onReject: () => void
  t: (key: string, vars?: Record<string, string | number>) => string
}) {
  return <section className={`mc-proposal-card${stale ? ' is-stale' : ''}`} aria-labelledby={`proposal-${proposal.id}`}>
    <div className="mc-proposal-heading"><span className="mc-proposal-icon"><Icon name="auto" /></span><div><h3 id={`proposal-${proposal.id}`}>{t('proposalTitle')}</h3><p>{stale ? t('proposalStale') : t('proposalWaiting')}</p></div></div>
    <p className="mc-proposal-summary">{proposal.summary}</p>
    <span className="mc-proposal-state">{status}</span>
    <div className="mc-proposal-actions">
      <button type="button" className="mc-button mc-button--quiet" onClick={onReject}>{t('proposalReject')}</button>
      <button type="button" className="mc-button mc-button--secondary" onClick={onAdjust}>{t('proposalAdjust')}</button>
      <button type="button" className="mc-button mc-button--action" disabled={stale} onClick={onAccept}>{t('proposalAccept')}</button>
    </div>
  </section>
}

function BrandKitPanel({ system, readOnly, releaseLabel, onReleaseLabel, onNameChange, onBriefChange, onTokenChange, onTypographyChange, onPublish, onApply, impact, pagesOnOlder, busy, error, t }: {
  system: BrandSystemV1
  readOnly: boolean
  releaseLabel: string
  onReleaseLabel: (value: string) => void
  onNameChange: (value: string) => void
  onBriefChange: (value: string) => void
  onTokenChange: (tokenId: string, value: string) => void
  onTypographyChange: (tokenId: string, value: string) => void
  onPublish: () => void
  onApply: () => void
  impact: BrandImpact | null
  pagesOnOlder: number
  busy: boolean
  error: string
  t: (key: string, vars?: Record<string, string | number>) => string
}) {
  const current = system.releases.find((release) => release.id === system.currentReleaseId) ?? system.releases.at(-1)
  const colors = system.tokens.filter((token) => token.type === 'color')
  const typography = system.tokens.filter((token) => token.type === 'typography')
  const draftDirty = current ? JSON.stringify(system.tokens) !== JSON.stringify(current.snapshot.tokens) : false
  return <section className="mc-brand-kit" aria-label={t('brandKit')}>
    <div className="mc-brand-kit-heading"><h2>{t('brandKit')}</h2><span>{current ? `v${current.version}` : t('brandNoRelease')}</span></div>
    {current && <p>{t('brandReleaseCurrent', { label: current.label, version: current.version })}</p>}
    {!readOnly && <div className="mc-brand-identity">
      <label className="mc-field"><span>{t('brandName')}</span><input key={`name-${system.id}-${system.name}`} defaultValue={system.name} maxLength={160} onBlur={(event) => onNameChange(event.currentTarget.value)} /></label>
      <label className="mc-field"><span>{t('brandBrief')}</span><textarea key={`brief-${system.id}-${system.brief}`} defaultValue={system.brief} rows={3} maxLength={4000} onBlur={(event) => onBriefChange(event.currentTarget.value)} /></label>
    </div>}
    <div className="mc-brand-palette" aria-label={t('brandPalette')}>
      {colors.slice(0, 9).map((token) => readOnly
        ? <span key={token.id} title={`${token.name}: ${token.value}`} style={{ backgroundColor: token.value }} />
        : <label key={token.id} className="mc-brand-color" title={`${token.name}: ${token.value}`}>
            <input type="color" value={/^#[0-9A-Fa-f]{6}$/.test(token.value) ? token.value : '#000000'} aria-label={`${token.name} (${token.id})`} onChange={(event) => onTokenChange(token.id, event.target.value)} />
            <span style={{ backgroundColor: token.value }} />
          </label>)}
    </div>
    <div className="mc-brand-token-list">
      {system.tokens.slice(0, 8).map((token) => <span key={token.id}><code>{token.id}</code>{token.value}</span>)}
    </div>
    {typography.length > 0 && <div className="mc-brand-typography">
      <h3>{t('brandTypography')}</h3>
      {typography.map((token) => readOnly
        ? <span key={token.id}><code>{token.id}</code>{token.value}</span>
        : <label key={token.id} className="mc-field"><span>{token.role ?? token.id}</span><input key={`type-${token.id}-${token.value}`} defaultValue={token.value} maxLength={120} onBlur={(event) => onTypographyChange(token.id, event.currentTarget.value)} /></label>)}
    </div>}
    {draftDirty && <p className="mc-brand-draft" role="status">{t('brandDraftDirty')}</p>}
    {!readOnly && <div className="mc-brand-publish">
      <label className="mc-field"><span>{t('brandReleaseLabel')}</span><input value={releaseLabel} maxLength={120} onChange={(event) => onReleaseLabel(event.target.value)} /></label>
      <button type="button" className="mc-button mc-button--action mc-full-button" disabled={busy || !releaseLabel.trim()} onClick={onPublish}>{busy ? t('brandPublishing') : t('brandPublishRelease')}</button>
    </div>}
    {pagesOnOlder > 0 && impact && <div className="mc-brand-impact" role="status">
      <strong>{t('brandImpactTitle')}</strong>
      {impact.changed.length === 0 && impact.added.length === 0 && impact.removed.length === 0
        ? <p>{t('brandImpactNone')}</p>
        : <ul>{impact.changed.map(({ before, after }) => <li key={after.id}><code>{after.id}</code> {before.value} → {after.value}</li>)}</ul>}
      <button type="button" className="mc-button mc-button--secondary mc-full-button" onClick={onApply}>{t('brandApplyRelease', { count: pagesOnOlder })}</button>
    </div>}
    <details><summary>{t('brandReleases')} · {system.releases.length}</summary>
      <ul className="mc-brand-release-list">{system.releases.slice().reverse().map((release) => <li key={release.id}>
        <span>v{release.version} · {release.label}</span>
        <small>{release.manifestSha256.slice(0, 12)}… · {release.immutable ? t('brandPinned') : ''}</small>
      </li>)}</ul>
    </details>
    {error && <p className="mc-inline-error" role="alert">{error}</p>}
  </section>
}


export function StudioWorkspace({ studio, projectId, onBack, onSwitchStudio, themeChoice, onThemeChange, highContrast, onHighContrastChange, reduceMotion, onReduceMotionChange, textSize, onTextSizeChange }: WorkspaceProps) {
  const [document, setDocument] = useState<GraphicDocument>(() => readDocument(projectId))
  const documentRef = useRef(document)
  const [activePageId, setActivePageId] = useState(() => readDocument(projectId).pages.find((page) => page.mode === studio)?.id ?? readDocument(projectId).pages[0]?.id ?? '')
  const [activeTool, setActiveTool] = useState<ToolId>('select')
  const [selectedObjectId, setSelectedObjectId] = useState<string | undefined>()
  const [panelTab, setPanelTab] = useState<'properties' | 'objects'>('properties')
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [redoStack, setRedoStack] = useState<HistoryEntry[]>([])
  const [saveState, setSaveState] = useState<SaveState>('saved')
  const [toast, setToast] = useState('')
  const [lang, setLang] = useState<Lang>(readLanguage)
  const [agentPosition, setAgentPosition] = useState<Position>(readPosition)
  const [agentPrompt, setAgentPrompt] = useState('')
  const [runState, setRunState] = useState<'idle' | 'thinking' | 'planning' | 'ready' | 'failed'>('idle')
  const [events, setEvents] = useState<AgentEvent[]>([])
  const [proposal, setProposal] = useState<AgentProposal | null>(null)
  const [messagesInChat, setMessagesInChat] = useState<Message[]>([])
  const [zoom, setZoom] = useState(50)
  const [enginePreview, setEnginePreview] = useState(false)
  const [pageMenu, setPageMenu] = useState<PageMenuState>(null)
  const [renamePageId, setRenamePageId] = useState<string | null>(null)
  const [renamePageDraft, setRenamePageDraft] = useState('')
  const [deletePageId, setDeletePageId] = useState<string | null>(null)
  const [dimensionOpen, setDimensionOpen] = useState(false)
  const [dimensionDraft, setDimensionDraft] = useState({ width: '1080', height: '1350', unit: 'px' as Unit, dpi: '300', effect: 'scale' as ResizeEffect, lockRatio: false })
  const [resizeError, setResizeError] = useState('')
  const [historyOpen, setHistoryOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [mobilePagesOpen, setMobilePagesOpen] = useState(false)
  const [viewportWidth, setViewportWidth] = useState(() => window.innerWidth)
  const [shareOpen, setShareOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [miracraftExport, setMiracraftExport] = useState<MiracraftExportState>({ status: 'idle' })
  const [visualExportBusy, setVisualExportBusy] = useState(false)
  const [propertiesOpen, setPropertiesOpen] = useState(false)
  const [draggedPage, setDraggedPage] = useState<string | null>(null)
  const [menuPosition, setMenuPosition] = useState<{ x: number; y: number } | null>(null)
  const [agentBusy, setAgentBusy] = useState(false)
  const [showOriginal, setShowOriginal] = useState(false)
  const [lastSaveError, setLastSaveError] = useState('')
  const [assetUrls, setAssetUrls] = useState<Record<string, string>>({})
  const [revisionReady, setRevisionReady] = useState(false)
  const [conflictRevision, setConflictRevision] = useState<number | null>(null)
  const expectedShaRef = useRef<string | null>(null)
  const lastLabelRef = useRef('')
  const commitQueueRef = useRef<Promise<void>>(Promise.resolve())
  const sessionRef = useRef(0)
  const [currentProjectTitle, setCurrentProjectTitle] = useState(document.title)
  const [brandSystem, setBrandSystem] = useState<BrandSystemV1 | null>(null)
  const [brandReleaseLabel, setBrandReleaseLabel] = useState('Release 1')
  const [brandBusy, setBrandBusy] = useState(false)
  const [brandError, setBrandError] = useState('')
  const svgRef = useRef<SVGSVGElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const titleInputRef = useRef<HTMLInputElement>(null)
  const renamePageInputRef = useRef<HTMLInputElement>(null)
  const timersRef = useRef<number[]>([])
  const keyboardActionsRef = useRef<{ undo: () => void; redo: () => void; reorder: (pageId: string, direction: -1 | 1) => void }>({ undo: () => {}, redo: () => {}, reorder: () => {} })
  const gestureRef = useRef<GestureSession | null>(null)
  const dragPreviewRef = useRef<{ id: string; geometry: ObjectGeometry } | null>(null)
  const [dragPreview, setDragPreview] = useState<{ id: string; geometry: ObjectGeometry } | null>(null)
  const pathDragRef = useRef<{
    id: string
    anchorIndex: number
    mode: 'anchor' | 'in' | 'out'
    start: PathCommand[]
    origin: { x: number; y: number }
    width: number
    height: number
    startClient: { clientX: number; clientY: number }
  } | null>(null)
  const pathPreviewRef = useRef<{ id: string; path: PathCommand[] } | null>(null)
  const [pathPreview, setPathPreview] = useState<{ id: string; path: PathCommand[] } | null>(null)
  const [selectedAnchor, setSelectedAnchor] = useState<number | null>(null)

  const t = useCallback((key: string, vars?: Record<string, string | number>) => {
    const value = locale[lang][key] ?? locale.fr[key] ?? key
    return vars ? applyTemplate(value, vars) : value
  }, [lang])
  const activePage = document.pages.find((page) => page.id === activePageId) ?? document.pages[0]
  const fitPageId = activePage?.id
  const fitPageWidth = activePage?.width
  const fitPageHeight = activePage?.height
  const fitPageUnit = activePage?.unit
  const fitPageDpi = activePage?.dpi
  const selectedObject = activePage ? getObject(document, activePage.id, selectedObjectId) : undefined
  const currentBrandRelease = brandSystem?.releases.find((release) => release.id === brandSystem.currentReleaseId) ?? brandSystem?.releases.at(-1)
  const activePageReleaseId = activePage ? activePage.brandRef?.brandReleaseId ?? activePage.releaseId : undefined
  const resolvedObjects = activePage
    ? pageObjects(activePage).map((object) => resolveGraphicObjectForRelease(object, brandSystem, activePageReleaseId))
    : []
  // L'éditeur dessine objet par objet : il consomme le même plan que la scène, sinon il peint la
  // forme d'écrêtage et ne découpe pas la cible.
  const editorPaint = activePage ? paintPlan(activePage) : { objects: [], clips: new Map<string, string>(), errors: [] }
  const paintedResolved = editorPaint.objects.map((object) => resolveGraphicObjectForRelease(object, brandSystem, activePageReleaseId))
  // La scène du cadre de sélection suit le geste en cours : les poignées ne décrochent pas.
  const selectedOverlayObject = resolvedObjects.find((candidate) => candidate.id === selectedObjectId)
  const selectedNode = selectedOverlayObject
    ? mapObject(dragPreview?.id === selectedOverlayObject.id ? { ...selectedOverlayObject, ...dragPreview.geometry } : selectedOverlayObject)
    : null
  const pagesOnOlderRelease = brandSystem
    ? document.pages.filter((page) => (page.brandRef?.brandReleaseId ?? page.releaseId) !== brandSystem.currentReleaseId).length
    : 0
  const impactReleaseId = document.pages
    .map((page) => page.brandRef?.brandReleaseId ?? page.releaseId)
    .find((releaseId) => releaseId && releaseId !== currentBrandRelease?.id)
  const brandImpact = brandSystem && currentBrandRelease && impactReleaseId
    && brandSystem.releases.some((release) => release.id === impactReleaseId)
    ? brandReleaseImpact(brandSystem, impactReleaseId, currentBrandRelease.id)
    : null
  const currentPosition = viewportWidth < 1280 ? 'center' : agentPosition
  const mappedPagePresets = useMemo(() => formatPresets.map((preset) => ({ ...preset, label: t(`format${preset.id[0].toUpperCase()}${preset.id.slice(1)}`) })), [t])
  const translatedTool = (tool: ToolId) => t(toolNames[tool])

  const notify = useCallback((text: string) => {
    setToast(text)
    const timer = window.setTimeout(() => setToast(''), 3500)
    timersRef.current.push(timer)
  }, [])

  const commitDocument = useCallback((nextValue: GraphicDocument, label: string) => {
    const before = clone(documentRef.current)
    if (contentKey(before) === contentKey(nextValue)) return
    lastLabelRef.current = label
    const next = clone(nextValue)
    next.revision = before.revision + 1
    next.updatedAt = new Date().toISOString()
    documentRef.current = next
    setDocument(next)
    setCurrentProjectTitle(next.title)
    setHistory((items) => [...items.slice(-49), { label, before, after: clone(next) }])
    setRedoStack([])
    setProposal((previous) => previous && previous.state === 'awaiting_approval' ? { ...previous, state: 'stale' } : previous)
    setRunState((state) => state === 'ready' ? state : 'idle')
  }, [])

  const persistDocument = useCallback((target: GraphicDocument, label: string) => {
    const session = sessionRef.current
    try {
      saveWorkspaceDocument(target)
    } catch (error) {
      setSaveState('failed')
      setLastSaveError(error instanceof Error ? error.message : 'storage')
      return Promise.resolve()
    }
    const run = commitQueueRef.current.then(async () => {
      const result = await revisions.commit({
        projectId,
        document: target,
        expectedSha256: expectedShaRef.current,
        label,
      })
      if (sessionRef.current !== session) return
      if (result.status === 'conflict') {
        setSaveState('conflict')
        setConflictRevision(result.currentRevision)
        return
      }
      expectedShaRef.current = result.sha256
      setConflictRevision(null)
      setSaveState('saved')
      setLastSaveError('')
    }).catch((error) => {
      if (sessionRef.current !== session) return
      setSaveState('failed')
      setLastSaveError(error instanceof Error ? error.message : 'storage')
    })
    commitQueueRef.current = run.then(() => undefined, () => undefined)
    return run
  }, [projectId])

  const hydrateHistoryFromJournal = useCallback(async (targetProjectId: string, current: GraphicDocument) => {
    const entries = await revisions.history(targetProjectId)
    const pairs: HistoryEntry[] = []
    for (const entry of entries.slice(-12)) {
      if (!entry.previousSha256) continue
      try {
        const before = await revisions.restore(entry.previousSha256)
        const after = await revisions.restore(entry.sha256)
        if (before && after) pairs.push({ label: entry.label, before, after })
      } catch {
        // Une entrée de journal illisible ne doit pas empêcher d'ouvrir le projet.
      }
    }
    if (documentRef.current.id === current.id && documentRef.current.revision === current.revision) setHistory(pairs)
  }, [])

  useEffect(() => {
    if (findWorkspaceDocument(projectId)) return
    saveWorkspaceDocument(ensureWorkspaceDocument(projectId))
  }, [projectId])

  useEffect(() => {
    const session = sessionRef.current + 1
    sessionRef.current = session
    const next = readDocument(projectId)
    documentRef.current = next
    setDocument(next)
    setCurrentProjectTitle(next.title)
    setActivePageId(next.pages.find((page) => page.mode === studio)?.id ?? next.pages[0]?.id ?? '')
    setSelectedObjectId(undefined)
    setHistory([])
    setRedoStack([])
    setProposal(null)
    setRevisionReady(false)
    setConflictRevision(null)
    lastLabelRef.current = ''
    expectedShaRef.current = null
    void revisions.ensure(projectId, next)
      .then(async (seeded) => {
        if (sessionRef.current !== session) return
        expectedShaRef.current = seeded.matches ? seeded.sha256 : null
        await hydrateHistoryFromJournal(projectId, next)
        if (sessionRef.current !== session) return
        if (!seeded.matches) {
          setConflictRevision(seeded.revision)
          setSaveState('conflict')
        }
        setRevisionReady(true)
      })
      .catch((error) => {
        if (sessionRef.current !== session) return
        setRevisionReady(true)
        setSaveState('failed')
        setLastSaveError(error instanceof Error ? error.message : String(error))
      })
  }, [projectId, studio, hydrateHistoryFromJournal])

  useEffect(() => {
    let cancelled = false
    setBrandSystem(null)
    setBrandError('')
    const load = async () => {
      try {
        const current = readDocument(projectId)
        let system = await brandSystems.load(projectId)
        if (!system) {
          system = createBrandSystemFromLegacy(projectId, current.brand)
          await brandSystems.saveDraft(system)
        }
        if (cancelled) return
        setBrandSystem(system)
        setBrandReleaseLabel(`Release ${system.releases.length}`)
      } catch (error) {
        if (cancelled) return
        setBrandError(error instanceof Error ? error.message : String(error))
      }
    }
    void load()
    return () => { cancelled = true }
  }, [projectId])

  useEffect(() => {
    const flush = () => { void persistDocument(documentRef.current, lastLabelRef.current || t('autosave')) }
    const onVisibility = () => { if (window.document.visibilityState === 'hidden') flush() }
    window.addEventListener('pagehide', flush)
    window.document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('pagehide', flush)
      window.document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [persistDocument, t])

  useEffect(() => {
    const updateWidth = () => setViewportWidth(window.innerWidth)
    window.addEventListener('resize', updateWidth)
    return () => window.removeEventListener('resize', updateWidth)
  }, [])

  useEffect(() => {
    const viewport = canvasRef.current
    if (!viewport || fitPageId === undefined || fitPageWidth === undefined || fitPageHeight === undefined || !fitPageUnit || fitPageDpi === undefined) return
    const fitPage = () => {
      const width = displayDimensionInPx(fitPageWidth, fitPageUnit, fitPageDpi)
      const height = displayDimensionInPx(fitPageHeight, fitPageUnit, fitPageDpi)
      const fit = Math.min((viewport.clientWidth - 64) / width, (viewport.clientHeight - 92) / height) * 100
      setZoom(Math.max(10, Math.min(200, Math.floor(fit))))
    }
    const observer = new ResizeObserver(fitPage)
    observer.observe(viewport)
    fitPage()
    return () => observer.disconnect()
  }, [fitPageId, fitPageWidth, fitPageHeight, fitPageUnit, fitPageDpi])

  useEffect(() => {
    if (!revisionReady) return
    setSaveState('saving')
    const timer = window.setTimeout(() => {
      void persistDocument(document, lastLabelRef.current || t('autosave'))
    }, 240)
    return () => window.clearTimeout(timer)
  }, [document, revisionReady, persistDocument, t])

  useEffect(() => {
    window.document.documentElement.lang = lang
    try { window.localStorage.setItem(STORAGE_LANGUAGE, lang) } catch { /* preference remains available in this session */ }
  }, [lang])

  useEffect(() => {
    let alive = true
    const missing = new Set<string>()
    for (const page of document.pages) {
      for (const object of page.objects) {
        if (object.asset?.sha256 && !(object.asset.sha256 in assetUrls)) missing.add(object.asset.sha256)
      }
    }
    if (!missing.size) return
    void Promise.all([...missing].map(async (sha256) => [sha256, await assetStore.getDataUrl(sha256)] as const))
      .then((entries) => {
        if (!alive) return
        setAssetUrls((previous) => {
          const next = { ...previous }
          for (const [sha256, url] of entries) if (url) next[sha256] = url
          return next
        })
      })
      .catch(() => undefined)
    return () => { alive = false }
  }, [document, assetUrls])

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_POSITION, agentPosition) } catch { /* preference remains available in this session */ }
  }, [agentPosition])
  useEffect(() => {
    const focus = window.setTimeout(() => { if (renamePageId) renamePageInputRef.current?.focus() }, 0)
    return () => window.clearTimeout(focus)
  }, [renamePageId])
  useEffect(() => () => timersRef.current.forEach((timer) => window.clearTimeout(timer)), [])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const editing = target?.matches('input,textarea,select,[contenteditable="true"]')
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        if (event.shiftKey) keyboardActionsRef.current.redo(); else keyboardActionsRef.current.undo()
        return
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'y') { event.preventDefault(); keyboardActionsRef.current.redo(); return }
      if (event.key === 'Escape') {
        cancelGesture()
        setPageMenu(null); setHistoryOpen(false); setSettingsOpen(false); setDimensionOpen(false); setShareOpen(false); setExportOpen(false); setMobilePagesOpen(false)
        if (proposal?.state === 'awaiting_approval') setProposal((current) => current ? { ...current, state: 'rejected' } : null)
      }
      if (!editing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const shortcuts: Record<string, ToolId> = { v: 'select', t: 'text', r: 'shape', i: 'image', p: 'path' }
        if (shortcuts[event.key.toLowerCase()]) { setActiveTool(shortcuts[event.key.toLowerCase()]); event.preventDefault() }
        if (event.altKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown') && activePage) { keyboardActionsRef.current.reorder(activePage.id, event.key === 'ArrowUp' ? -1 : 1); event.preventDefault() }
        if (event.key === '/' && !editing) { window.document.getElementById('mc-agent-input')?.focus(); event.preventDefault() }
      }
    }
    const onDown = (event: KeyboardEvent) => { if (event.altKey) setShowOriginal(true) }
    const onUp = (event: KeyboardEvent) => { if (!event.altKey) setShowOriginal(false) }
    window.document.addEventListener('keydown', onKey)
    window.document.addEventListener('keydown', onDown)
    window.document.addEventListener('keyup', onUp)
    return () => { window.document.removeEventListener('keydown', onKey); window.document.removeEventListener('keydown', onDown); window.document.removeEventListener('keyup', onUp) }
  }, [proposal, activePage])

  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      if (pageMenu && !(event.target as HTMLElement).closest('.mc-page-menu, .mc-page-menu-trigger')) setPageMenu(null)
      if (menuPosition && !(event.target as HTMLElement).closest('.mc-agent-position-menu')) setMenuPosition(null)
    }
    window.document.addEventListener('pointerdown', onPointer)
    return () => window.document.removeEventListener('pointerdown', onPointer)
  }, [pageMenu, menuPosition])

  function undoDocument() {
    setHistory((items) => {
      const last = items[items.length - 1]
      if (!last) return items
      setRedoStack((redo) => [...redo, last])
      const next = clone(last.before)
      next.revision = documentRef.current.revision + 1
      next.updatedAt = new Date().toISOString()
      documentRef.current = next
      setDocument(next)
      setCurrentProjectTitle(next.title)
      setProposal((current) => current ? { ...current, state: 'stale' } : null)
      notify(t('undo'))
      return items.slice(0, -1)
    })
  }
  function redoDocument() {
    setRedoStack((items) => {
      const last = items[items.length - 1]
      if (!last) return items
      setHistory((historyItems) => [...historyItems, last])
      const next = clone(last.after)
      next.revision = documentRef.current.revision + 1
      next.updatedAt = new Date().toISOString()
      documentRef.current = next
      setDocument(next)
      setCurrentProjectTitle(next.title)
      setProposal((current) => current ? { ...current, state: 'stale' } : null)
      notify(t('redo'))
      return items.slice(0, -1)
    })
  }
  function restoreRevision(entry: HistoryEntry) {
    const restored = clone(entry.before)
    commitDocument(restored, t('documentRevision', { revision: restored.revision }))
    setHistoryOpen(false)
  }
  function forkDocument() {
    const fork = duplicateWorkspaceDocument(documentRef.current)
    notify(t('documentRevision', { revision: fork.revision }))
    window.location.hash = `#/studio/${studio}?project=${encodeURIComponent(fork.id)}`
  }

  function flushDocument() {
    void persistDocument(documentRef.current, lastLabelRef.current || t('autosave'))
  }
  function switchStudio(next: StudioMode) {
    flushDocument()
    onSwitchStudio(next)
  }
  function backToProjects() {
    flushDocument()
    onBack()
  }
  function editDocument(mutator: (draft: GraphicDocument) => void, label: string) {
    const next = clone(documentRef.current)
    mutator(next)
    commitDocument(next, label)
  }
  function syncBrandPage(system: BrandSystemV1) {
    const primary = system.tokens.find((token) => token.id === 'color.primary')?.value
    editDocument((draft) => {
      for (const page of draft.pages.filter((item) => item.mode === 'brand')) {
        page.releaseId = system.currentReleaseId
        page.brandRef = { brandSystemId: system.id, brandReleaseId: system.currentReleaseId, mode: 'pinned' }
        page.objects = page.objects.map((object) => {
          if (object.name === 'Nom provisoire') return { ...object, text: system.name }
          if (object.name === 'Marque temporaire' && primary) return { ...object, fill: primary, fillToken: 'color.primary' }
          if (object.name === 'Mention de démonstration') return { ...object, text: `Identité de marque · ${system.releases.find((release) => release.id === system.currentReleaseId)?.version ?? 'brouillon'}` }
          return object
        })
      }
    }, t('brandIntentApplied'))
  }
  function updatePage(mutator: (page: ArtboardPage) => void, label: string) {
    if (!activePage) return
    editDocument((draft) => { const page = draft.pages.find((item) => item.id === activePage.id); if (page) mutator(page) }, label)
  }
  function setPagePrint(patch: Partial<PrintSpec>) {
    updatePage((page) => { page.print = { ...printSpecOf(page), ...patch } }, t('printTitle'))
  }
  /** Le format refuse plus d'objets que ça : laisser grandir produirait un document illisible. */
  function pageHasRoom(page: ArtboardPage, count = 1) {
    if (page.objects.length + count <= MAX_PAGE_OBJECTS) return true
    notify(t('objectLimit', { max: MAX_PAGE_OBJECTS }))
    return false
  }
  function updateObject(objectId: string, changes: Partial<CanvasObject>, label = t('properties')) {
    if (!activePage) return
    const object = getObject(documentRef.current, activePage.id, objectId)
    if (!object || object.locked) return
    updatePage((page) => { page.objects = page.objects.map((item) => item.id === objectId ? { ...item, ...changes } : item) }, label)
  }
  function updateSelected(changes: Partial<CanvasObject>, label?: string) {
    if (selectedObject) updateObject(selectedObject.id, changes, label)
  }

  function newObject(kind: CanvasObject['kind'], x: number, y: number): CanvasObject {
    const short = kind === 'text' ? t('textTool') : kind === 'image' ? t('image') : kind === 'path' ? t('path') : t('shape')
    return { id: makeId('object'), name: `${short} ${activePage?.objects.length ? activePage.objects.length + 1 : 1}`, kind,
      x: Math.max(0, Math.round(x)), y: Math.max(0, Math.round(y)), width: Math.round(activePage!.width * (kind === 'text' ? 0.58 : 0.3)), height: Math.round(activePage!.height * (kind === 'text' ? 0.1 : 0.22)),
      fill: kind === 'text' ? 'var(--mc-text)' : '#ECF0FD', stroke: '#000000', strokeWidth: 2,
      ...(kind === 'text' ? { text: t('agentProposedText'), fontSize: Math.max(24, Math.round(activePage!.width * 0.055)) } : {}), visible: true, locked: false }
  }
  function screenToDocument(event: { clientX: number; clientY: number }) {
    const svg = svgRef.current
    const matrix = svg?.getScreenCTM()
    if (!svg || !matrix) return { x: 0, y: 0 }
    const point = svg.createSVGPoint()
    point.x = event.clientX
    point.y = event.clientY
    const transformed = point.matrixTransform(matrix.inverse())
    return { x: transformed.x, y: transformed.y }
  }
  function handleCanvasClick(event: React.MouseEvent<SVGSVGElement>) {
    if (event.target !== event.currentTarget || !activePage || activeTool === 'select' || activeTool === 'image') return
    const point = screenToDocument(event)
    const objectKind = activeTool === 'text' ? 'text' : activeTool === 'path' ? 'path' : 'rect'
    const object = newObject(objectKind, point.x, point.y)
    if (!pageHasRoom(activePage)) return
    updatePage((page) => { page.objects.push(object) }, t('objectAdded'))
    setSelectedObjectId(object.id)
    setActiveTool('select')
  }
  /**
   * Un seul chemin pour déplacer, redimensionner et tourner : une session de geste
   * (`studio/scene/gesture.ts`) démarre sur le corps de l'objet ou sur une poignée,
   * se recalcule toujours depuis le nœud d'origine, et ne touche au document qu'au
   * relâchement. Annuler = jeter la session, donc aucun état intermédiaire à défaire.
   */
  function beginObjectGesture(event: ReactPointerEvent<SVGElement>, id: string, handle: HandleId | null) {
    setSelectedAnchor(null)
    if (activeTool !== 'select' || !activePage) return
    event.stopPropagation()
    setSelectedObjectId(id)
    setPanelTab('properties')
    const object = getObject(documentRef.current, activePage.id, id)
    if (!object || object.locked) return
    gestureRef.current = {
      id,
      gesture: beginGesture(mapObject(object), screenToDocument(event), handle),
      startClient: { clientX: event.clientX, clientY: event.clientY },
      moved: false,
    }
    svgRef.current?.setPointerCapture(event.pointerId)
  }
  function beginPathPointGesture(event: ReactPointerEvent<SVGElement>, id: string, anchorIndex: number) {
    if (activeTool !== 'select' || !activePage) return
    event.stopPropagation()
    const object = getObject(documentRef.current, activePage.id, id)
    if (!object || object.locked) return
    setSelectedObjectId(id)
    setSelectedAnchor(anchorIndex)
    pathDragRef.current = {
      id,
      anchorIndex,
      mode: 'anchor',
      start: objectUnitPath(object),
      origin: { x: object.x, y: object.y },
      width: object.width || 1,
      height: object.height || 1,
      startClient: { clientX: event.clientX, clientY: event.clientY },
    }
    svgRef.current?.setPointerCapture(event.pointerId)
  }

  function beginPathHandleGesture(event: ReactPointerEvent<SVGElement>, id: string, anchorIndex: number, side: 'in' | 'out') {
    if (activeTool !== 'select' || !activePage) return
    event.stopPropagation()
    const object = getObject(documentRef.current, activePage.id, id)
    if (!object || object.locked) return
    setSelectedObjectId(id)
    setSelectedAnchor(anchorIndex)
    pathDragRef.current = {
      id,
      anchorIndex,
      mode: side,
      start: objectUnitPath(object),
      origin: { x: object.x, y: object.y },
      width: object.width || 1,
      height: object.height || 1,
      startClient: { clientX: event.clientX, clientY: event.clientY },
    }
    svgRef.current?.setPointerCapture(event.pointerId)
  }

  /**
   * Le repère de l'artboard bouge en cours de route : sélectionner ouvre le panneau
   * de propriétés, l'artboard se réajuste, et `getScreenCTM` change sous le geste.
   * Un déplacement se calcule donc sur l'écart entre deux relevés **du même instant**,
   * jamais entre un point mémorisé et un point converti plus tard.
   */
  function gesturePoint(session: GestureSession, event: { clientX: number; clientY: number }) {
    const current = screenToDocument(event)
    if (session.gesture.kind !== 'move') return current
    const start = screenToDocument(session.startClient)
    return { x: session.gesture.origin.x + (current.x - start.x), y: session.gesture.origin.y + (current.y - start.y) }
  }
  function handleCanvasPointerMove(event: ReactPointerEvent<SVGSVGElement>) {
    const pathSession = pathDragRef.current
    if (pathSession) {
      const current = screenToDocument(event)
      const start = screenToDocument(pathSession.startClient)
      // La poignée suit le pointeur en absolu ; le point d'ancrage se déplace en relatif.
      const path = pathSession.mode === 'anchor'
        ? moveAnchor(pathSession.start, pathSession.anchorIndex, {
          x: (current.x - start.x) / pathSession.width,
          y: (current.y - start.y) / pathSession.height,
        })
        : moveHandle(pathSession.start, pathSession.anchorIndex, pathSession.mode, {
          x: (current.x - pathSession.origin.x) / pathSession.width,
          y: (current.y - pathSession.origin.y) / pathSession.height,
        })
      pathPreviewRef.current = { id: pathSession.id, path }
      setPathPreview({ id: pathSession.id, path })
      return
    }
    const session = gestureRef.current
    if (!session || !activePage) return
    const next = applyGesture(session.gesture, gesturePoint(session, event), { constrain: event.shiftKey })
    const origin = session.gesture.node
    const moved = session.moved || Math.abs(next.x - origin.x) + Math.abs(next.y - origin.y) > 0.5 ||
      Math.abs(next.width - origin.width) + Math.abs(next.height - origin.height) > 0.5 || next.rotation !== origin.rotation
    if (moved) session.moved = true
    const geometry: ObjectGeometry = {
      // Le déplacement reste dans la page ; redimensionner ne se clampe pas, sinon
      // la poignée décrocherait du curseur.
      x: session.gesture.kind === 'move' ? Math.max(0, Math.min(activePage.width, next.x)) : next.x,
      y: session.gesture.kind === 'move' ? Math.max(0, Math.min(activePage.height, next.y)) : next.y,
      width: next.width,
      height: next.height,
      rotation: next.rotation,
    }
    const preview = { id: session.id, geometry }
    dragPreviewRef.current = preview
    setDragPreview(preview)
  }
  function handleCanvasPointerUp() {
    const pathSession = pathDragRef.current
    if (pathSession) {
      const preview = pathPreviewRef.current
      pathDragRef.current = null
      pathPreviewRef.current = null
      setPathPreview(null)
      if (preview) updateObject(pathSession.id, { path: preview.path }, t('pathPoint'))
      return
    }
    const session = gestureRef.current
    const preview = dragPreviewRef.current
    gestureRef.current = null
    dragPreviewRef.current = null
    setDragPreview(null)
    if (!session?.moved || !preview) return
    updateObject(
      session.id,
      { ...preview.geometry, x: Math.round(preview.geometry.x), y: Math.round(preview.geometry.y), width: Math.round(preview.geometry.width), height: Math.round(preview.geometry.height) },
      t(gestureLabel(session.gesture)),
    )
  }
  function cancelGesture() {
    gestureRef.current = null
    dragPreviewRef.current = null
    pathDragRef.current = null
    pathPreviewRef.current = null
    setDragPreview(null)
    setPathPreview(null)
  }

  function addPage(mode: StudioMode = studio) {
    const releaseId = brandSystem?.currentReleaseId ?? documentRef.current.brand.releaseId
    const page: ArtboardPage = { id: makeId('page'), name: mode === 'brand' ? `Identité ${documentRef.current.pages.length + 1}` : `Visuel ${documentRef.current.pages.length + 1}`, mode,
      width: 1080, height: mode === 'brand' ? 1080 : 1350, unit: 'px', dpi: 300, background: '#FBFCFF', releaseId,
      brandRef: brandSystem ? { brandSystemId: brandSystem.id, brandReleaseId: releaseId, mode: 'pinned' } : undefined, objects: [] }
    editDocument((draft) => { draft.pages.push(page) }, t('addPage'))
    setActivePageId(page.id)
    setSelectedObjectId(undefined)
  }
  function duplicatePage(pageId: string) {
    const source = documentRef.current.pages.find((page) => page.id === pageId)
    if (!source) return
    const copy = clone(source)
    copy.id = makeId('page')
    copy.name = `${source.name} — copie`
    if (brandSystem) {
      copy.releaseId = brandSystem.currentReleaseId
      copy.brandRef = { brandSystemId: brandSystem.id, brandReleaseId: brandSystem.currentReleaseId, mode: 'pinned' }
    }
    copy.objects = source.objects.map((object) => ({ ...clone(object), id: makeId('object') }))
    editDocument((draft) => { const index = draft.pages.findIndex((page) => page.id === pageId); draft.pages.splice(index + 1, 0, copy) }, t('duplicate'))
    setActivePageId(copy.id)
    setPageMenu(null)
  }
  function renamePage(pageId: string, name: string) {
    const value = name.trim()
    if (!value) { setRenamePageId(null); return }
    editDocument((draft) => { const page = draft.pages.find((item) => item.id === pageId); if (page) page.name = value }, t('rename'))
    setRenamePageId(null)
  }
  function reorderPage(pageId: string, direction: -1 | 1) {
    const index = documentRef.current.pages.findIndex((page) => page.id === pageId)
    const to = index + direction
    if (index < 0 || to < 0 || to >= documentRef.current.pages.length) return
    editDocument((draft) => { const [page] = draft.pages.splice(index, 1); draft.pages.splice(to, 0, page) }, t(direction < 0 ? 'moveUp' : 'moveDown'))
    setPageMenu(null)
  }
  function movePageByDrop(targetId: string) {
    if (!draggedPage || draggedPage === targetId) return
    editDocument((draft) => {
      const from = draft.pages.findIndex((page) => page.id === draggedPage)
      const to = draft.pages.findIndex((page) => page.id === targetId)
      if (from < 0 || to < 0) return
      const [page] = draft.pages.splice(from, 1)
      draft.pages.splice(to, 0, page)
    }, t('pages'))
    setDraggedPage(null)
  }
  function confirmDeletePage() {
    if (!deletePageId || documentRef.current.pages.length <= 1) { setDeletePageId(null); return }
    const removedIndex = documentRef.current.pages.findIndex((page) => page.id === deletePageId)
    editDocument((draft) => { draft.pages = draft.pages.filter((page) => page.id !== deletePageId) }, t('delete'))
    if (activePageId === deletePageId) setActivePageId(documentRef.current.pages[Math.max(0, removedIndex - 1)]?.id ?? documentRef.current.pages[0].id)
    setSelectedObjectId(undefined)
    setDeletePageId(null)
    notify(t('deletePageBody'))
  }

  function openDimensionEditor() {
    if (!activePage) return
    setDimensionDraft({ width: String(activePage.width), height: String(activePage.height), unit: activePage.unit, dpi: String(activePage.dpi), effect: 'scale', lockRatio: false })
    setResizeError('')
    setDimensionOpen(true)
  }
  function setDraftDimension(key: 'width' | 'height', value: string) {
    setDimensionDraft((current) => {
      if (!current.lockRatio || !activePage) return { ...current, [key]: value }
      const parsed = Number(value)
      if (!Number.isFinite(parsed) || parsed <= 0) return { ...current, [key]: value }
      const ratio = activePage.width / activePage.height
      return key === 'width' ? { ...current, width: value, height: String(Math.round(parsed / ratio)) } : { ...current, height: value, width: String(Math.round(parsed * ratio)) }
    })
  }
  function setDraftUnit(nextUnit: Unit) {
    setDimensionDraft((current) => {
      if (!activePage) return { ...current, unit: nextUnit }
      const dpi = Math.max(1, Number(current.dpi) || activePage.dpi)
      return { ...current, unit: nextUnit, width: String(Math.round(convertDimension(Number(current.width), current.unit, nextUnit, dpi) * 100) / 100), height: String(Math.round(convertDimension(Number(current.height), current.unit, nextUnit, dpi) * 100) / 100) }
    })
  }
  function applyDimensions() {
    if (!activePage) return
    const width = Number(dimensionDraft.width)
    const height = Number(dimensionDraft.height)
    const dpi = Number(dimensionDraft.dpi)
    if (![width, height, dpi].every(Number.isFinite) || width < 1 || height < 1 || width > 16000 || height > 16000 || dpi < 1 || dpi > 2400) { setResizeError(t('invalidSize')); return }
    const nextWidth = Math.round(width * 100) / 100
    const nextHeight = Math.round(height * 100) / 100
    if (dimensionDraft.effect === 'variant') {
      const pageCopy = clone(activePage)
      pageCopy.id = makeId('page')
      pageCopy.name = `${activePage.name} — déclinaison`
      pageCopy.width = nextWidth
      pageCopy.height = nextHeight
      pageCopy.unit = dimensionDraft.unit
      pageCopy.dpi = dimensionDraft.unit === 'px' ? activePage.dpi : dpi
      if (brandSystem) {
        pageCopy.releaseId = brandSystem.currentReleaseId
        pageCopy.brandRef = { brandSystemId: brandSystem.id, brandReleaseId: brandSystem.currentReleaseId, mode: 'pinned' }
      }
      // Une page ancrée se décline par calcul : les coordonnées absolues ne sont recopiées nulle part.
      // Une page sans ancrage garde l'ancien chemin (mise à l'échelle), pour ne rien changer à l'existant.
      const anchored = dimensionDraft.unit === activePage.unit && hasAnchors(activePage)
      const relaid = anchored
        ? relayoutPage(activePage, { width: nextWidth, height: nextHeight })
        : undefined
      if (relaid && relaid.report.problems.length > 0) {
        notify(applyTemplate(t('variantLayout'), { size: `${nextWidth}×${nextHeight}`, issues: relaid.report.problems.length }))
      }
      const objects = relaid?.page.objects ?? resizedContent(activePage, nextWidth, nextHeight, dimensionDraft.unit, pageCopy.dpi, true)
      pageCopy.objects = objects.map((object, index) => ({ ...object, id: makeId('object'), name: `${object.name} · ${index + 1}` }))
      const nextProposal: AgentProposal = { id: makeId('proposal'), request: t('newVariant'), summary: t('pageVariant'), baseRevision: documentRef.current.revision, pageId: activePage.id, patch: { kind: 'variant', page: pageCopy }, state: 'awaiting_approval' }
      setProposal(nextProposal)
      setRunState('ready')
      setEvents([{ type: 'proposal', proposal: nextProposal }])
      setDimensionOpen(false)
      notify(t('activityReady'))
      return
    }
    const oldPage = activePage
    const nextObjects = resizedContent(oldPage, nextWidth, nextHeight, dimensionDraft.unit, dimensionDraft.unit === 'px' ? activePage.dpi : dpi, dimensionDraft.effect === 'scale')
    updatePage((page) => {
      page.width = nextWidth
      page.height = nextHeight
      page.unit = dimensionDraft.unit
      page.dpi = dimensionDraft.unit === 'px' ? activePage.dpi : dpi
      page.objects = nextObjects
    }, t('dimensions'))
    setDimensionOpen(false)
    notify(t('savedLocally'))
  }
  function selectPreset(width: number, height: number) {
    setDimensionDraft((current) => ({ ...current, width: String(width), height: String(height), unit: 'px', dpi: String(activePage?.dpi ?? 300) }))
  }

  function handleAgentSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const request = agentPrompt.trim()
    if (!request || !activePage || agentBusy) return
    setAgentBusy(true)
    setProposal(null)
    setMessagesInChat((previous) => [...previous, { id: makeId('message'), role: 'user', text: request }])
    setRunState('thinking')
    setEvents([{ type: 'thinking', text: t('activityThinking') }])
    const baseRevision = documentRef.current.revision
    const pageForRequest = clone(activePage)
    const objectForRequest = selectedObject ? clone(selectedObject) : undefined
    const thinkingTimer = window.setTimeout(() => {
      setRunState('planning')
      setEvents([{ type: 'thinking', text: t('activityThinking') }, { type: 'plan', steps: [t('activityPlanning')] }])
    }, 420)
    const resultTimer = window.setTimeout(() => {
      try {
        const brandApplication = studio === 'brand'
          ? applyBrandIntent(brandSystem, projectId, request)
          : null
        const campaign = !brandApplication && brandSystem && isCampaignRequest(request)
          ? createCampaignPages({ brandSystem, releaseId: brandSystem.currentReleaseId, request })
          : null
        const graphicPages = !brandApplication && !campaign && studio === 'graphic' && isGraphicCreationRequest(request)
          ? createGraphicPagesFromIntent({ brandSystem, releaseId: brandSystem?.currentReleaseId, request })
          : null
        const patch: ProposalPatch = brandApplication
          ? { kind: 'brand', system: brandApplication.system }
          : campaign
            ? { kind: 'pages', pages: campaign }
            : graphicPages
              ? { kind: 'pages', pages: graphicPages }
              : createAgentPatch(request, pageForRequest, objectForRequest)
        const summary = patch.kind === 'brand'
          ? t('agentProposedBrand', { name: patch.system.name })
          : patch.kind === 'pages'
            ? campaign
              ? t('agentProposedCampaign', { count: patch.pages.length })
              : t('agentProposedGraphic', { title: analyzeGraphicIntent(request).title })
            : patch.kind === 'variant'
              ? t('pageVariant')
              : patch.kind === 'add'
                ? (patch.object.kind === 'text' ? t('agentProposedText') : t('agentProposedShape'))
                : patch.changes.x !== undefined || patch.changes.y !== undefined ? t('agentProposedMove') : t('agentProposedUpdate')
        const created: AgentProposal = { id: makeId('proposal'), request, summary, baseRevision, pageId: pageForRequest.id, patch, state: documentRef.current.revision === baseRevision ? 'awaiting_approval' : 'stale' }
        setProposal(created)
        setRunState('ready')
        setEvents([{ type: 'thinking', text: t('activityThinking') }, { type: 'executing', step: t('activityPlanning') }, { type: 'proposal', proposal: created }])
        setMessagesInChat((previous) => [...previous, { id: makeId('message'), role: 'agent', text: `${t('proposalTitle')} — ${summary}` }])
        setAgentPrompt('')
      } catch {
        setRunState('failed')
        setEvents([{ type: 'failed', reason: t('activityFailed') }])
      } finally { setAgentBusy(false) }
    }, 900)
    timersRef.current.push(thinkingTimer, resultTimer)
  }
  function acceptProposal() {
    if (!proposal || proposal.state !== 'awaiting_approval' || proposal.baseRevision !== documentRef.current.revision) {
      setProposal((current) => current ? { ...current, state: 'stale' } : null)
      notify(t('proposalStale'))
      return
    }
    const patch = proposal.patch
    if (patch.kind === 'brand') {
      setBrandSystem(patch.system)
      syncBrandPage(patch.system)
      setBrandReleaseLabel(`Release ${patch.system.releases.length}`)
      setBrandError('')
      void brandSystems.saveDraft(patch.system).catch((error) => setBrandError(error instanceof Error ? error.message : String(error)))
      notify(t('brandIntentApplied'))
    } else if (patch.kind === 'pages') {
      editDocument((draft) => { draft.pages.push(...clone(patch.pages)) }, t('campaignCreated'))
      setActivePageId(patch.pages[0]?.id ?? activePageId)
      setSelectedObjectId(undefined)
    } else if (patch.kind === 'variant') {
      editDocument((draft) => { draft.pages.push(clone(patch.page)) }, t('newVariant'))
      setActivePageId(patch.page.id)
      setSelectedObjectId(undefined)
    } else {
      const target = patch.kind === 'update' ? getObject(documentRef.current, proposal.pageId, patch.objectId) : undefined
      if (patch.kind === 'update' && target?.locked) { notify(t('proposalLocked')); return }
      const proposalPage = documentRef.current.pages.find((item) => item.id === proposal.pageId)
      if (patch.kind === 'add' && proposalPage && !pageHasRoom(proposalPage)) {
        setProposal({ ...proposal, state: 'rejected' })
        setRunState('ready')
        return
      }
      editDocument((draft) => {
        const page = draft.pages.find((item) => item.id === proposal.pageId)
        if (!page) return
        if (patch.kind === 'add') page.objects.push(clone(patch.object))
        else page.objects = page.objects.map((object) => object.id === patch.objectId && !object.locked ? { ...object, ...patch.changes } : object)
      }, t('proposalAccepted'))
      if (patch.kind === 'add') setSelectedObjectId(patch.object.id)
      else setSelectedObjectId(patch.objectId)
    }
    setProposal({ ...proposal, state: 'accepted' })
    setRunState('ready')
    notify(t('proposalAccepted'))
  }
  function rejectProposal() {
    if (proposal) setProposal({ ...proposal, state: 'rejected' })
    setRunState('idle')
    notify(t('proposalRejected'))
  }
  function adjustProposal() {
    if (proposal) setAgentPrompt(proposal.request)
    setProposal(null)
    setRunState('idle')
    window.document.getElementById('mc-agent-input')?.focus()
  }
  function saveBrandDraft(next: BrandSystemV1) {
    setBrandSystem(next)
    setBrandError('')
    void brandSystems.saveDraft(next).catch((error) => setBrandError(error instanceof Error ? error.message : String(error)))
  }
  function changeBrandName(value: string) {
    if (!brandSystem || !value.trim() || value.trim() === brandSystem.name) return
    try {
      const next = updateBrandDraft(brandSystem, { name: value.trim() })
      saveBrandDraft(next)
      syncBrandPage(next)
    } catch (error) { setBrandError(error instanceof Error ? error.message : String(error)) }
  }
  function changeBrandBrief(value: string) {
    if (!brandSystem || value.trim() === brandSystem.brief) return
    try { saveBrandDraft(updateBrandDraft(brandSystem, { brief: value.trim() })) }
    catch (error) { setBrandError(error instanceof Error ? error.message : String(error)) }
  }
  function changeBrandToken(tokenId: string, value: string) {
    if (!brandSystem) return
    try { saveBrandDraft(updateBrandDraft(brandSystem, { tokens: brandSystem.tokens.map((token) => token.id === tokenId ? { ...token, value } : token) })) }
    catch (error) { setBrandError(error instanceof Error ? error.message : String(error)) }
  }
  function changeBrandTypography(tokenId: string, value: string) {
    if (!brandSystem || !value.trim()) return
    try { saveBrandDraft(updateBrandDraft(brandSystem, { tokens: brandSystem.tokens.map((token) => token.id === tokenId ? { ...token, value: value.trim() } : token) })) }
    catch (error) { setBrandError(error instanceof Error ? error.message : String(error)) }
  }
  async function publishBrand() {
    if (!brandSystem || brandBusy) return
    setBrandBusy(true)
    setBrandError('')
    try {
      await brandSystems.saveDraft(brandSystem)
      const { system, release } = await brandSystems.publish(projectId, {
        label: brandReleaseLabel.trim() || `Release ${brandSystem.releases.length}`,
      })
      setBrandSystem(system)
      syncBrandPage(system)
      setBrandReleaseLabel(`Release ${system.releases.length}`)
      notify(t('brandReleasePublished', { version: release.version }))
    } catch (error) {
      setBrandError(error instanceof Error ? error.message : String(error))
    } finally {
      setBrandBusy(false)
    }
  }
  function applyBrandRelease() {
    if (!brandSystem) return
    const releaseId = brandSystem.currentReleaseId
    editDocument((draft) => {
      draft.pages = draft.pages.map((page) => applyReleaseToPage(page, brandSystem, releaseId))
    }, t('brandReleaseApplied'))
    notify(t('brandReleaseApplied'))
  }
  function proposedPage() {
    if (!activePage || !proposal || proposal.state === 'rejected' || proposal.state === 'accepted' || proposal.state === 'stale' || proposal.patch.kind === 'variant' || proposal.patch.kind === 'pages' || proposal.patch.kind === 'brand') return null
    const items = patchedObjects(activePage, proposal)
    if (proposal.patch.kind === 'add') return { objects: items, addedId: proposal.patch.object.id, changedId: undefined as string | undefined }
    return { objects: items, addedId: undefined as string | undefined, changedId: proposal.patch.objectId }
  }

  function handleImageFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file || !activePage) return
    if (file.size > 1024 * 1024) { notify(t('imageTooLarge')); event.target.value = ''; return }
    const reader = new FileReader()
    reader.onload = async () => {
      if (typeof reader.result !== 'string') { notify(t('imageReadFailed')); return }
      const dataUrl = reader.result
      // Normalisation à l'entrée : taille naturelle, orientation EXIF appliquée, refus motivé.
      const plan = planImageImport(dataUrl, { pageWidth: activePage.width, pageHeight: activePage.height, pageDpi: activePage.dpi })
      if (!plan.ok) { notify(plan.message); return }
      const object = newObject('image', plan.box.x, plan.box.y)
      object.name = file.name
      object.width = plan.box.width
      object.height = plan.box.height
      if (plan.rotation) object.rotation = plan.rotation
      if (canPersistAssets) {
        try {
          const { asset } = await assetStore.putDataUrl(dataUrl, {
            originalName: file.name,
            provenance: { origin: 'user', attribution: file.name, license: 'unknown' },
          })
          object.asset = { sha256: asset.sha256, mimeType: asset.mimeType, bytes: asset.bytes }
          setAssetUrls((previous) => ({ ...previous, [asset.sha256]: dataUrl }))
        } catch {
          object.imageData = dataUrl
        }
      } else {
        object.imageData = dataUrl
      }
      if (!pageHasRoom(activePage)) return
      updatePage((page) => page.objects.push(object), t('image'))
      setSelectedObjectId(object.id)
      notify(t('imageAdded'))
    }
    reader.onerror = () => notify(t('imageReadFailed'))
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  function renameProject() {
    const title = currentProjectTitle.trim() || t('projectUntitled')
    editDocument((draft) => { draft.title = title }, t('rename'))
    setCurrentProjectTitle(title)
  }
  async function retrySave() {
    setSaveState('saving')
    await persistDocument(documentRef.current, lastLabelRef.current || t('autosave'))
  }

  async function reloadDurable() {
    const session = sessionRef.current
    try {
      await commitQueueRef.current
      if (sessionRef.current !== session) return
      const durable = await revisions.load(projectId)
      if (sessionRef.current !== session) return
      if (!durable) { setSaveState('failed'); return }
      const currentSha = await revisions.currentSha(projectId)
      if (sessionRef.current !== session) return
      expectedShaRef.current = currentSha
      documentRef.current = durable
      setDocument(durable)
      setCurrentProjectTitle(durable.title)
      setActivePageId(durable.pages.find((page) => page.id === activePageId)?.id ?? durable.pages[0]?.id ?? '')
      setSelectedObjectId(undefined)
      setRedoStack([])
      await hydrateHistoryFromJournal(projectId, durable)
      if (sessionRef.current !== session) return
      saveWorkspaceDocument(durable)
      setConflictRevision(null)
      setSaveState('saved')
      setLastSaveError('')
      notify(t('saveConflictReloaded'))
    } catch (error) {
      if (sessionRef.current !== session) return
      setSaveState('failed')
      setLastSaveError(error instanceof Error ? error.message : String(error))
    }
  }

  function forkOnConflict() {
    const fork = duplicateWorkspaceDocument(documentRef.current)
    notify(t('saveConflictForked'))
    window.location.hash = `#/studio/${studio}?project=${encodeURIComponent(fork.id)}`
  }

  function safeExportName(extension: string): string {
    const base = documentRef.current.title.trim().replace(/[^\p{L}\p{N}-]+/gu, '-').toLowerCase() || 'miracraft-page'
    return `${base}-${activePage?.name.replace(/[^\p{L}\p{N}-]+/gu, '-').toLowerCase() || 'page'}.${extension}`
  }

  function downloadBlob(blob: Blob, fileName: string) {
    const url = URL.createObjectURL(blob)
    const anchor = window.document.createElement('a')
    anchor.href = url
    anchor.download = fileName
    anchor.click()
    URL.revokeObjectURL(url)
  }

  function buildExportSvg(options: { marks?: boolean } = {}): string | null {
    const source = svgRef.current
    if (!source || !activePage) return null
    const clone = source.cloneNode(true) as SVGSVGElement
    clone.querySelectorAll('.mc-selection-outline, .is-ghost').forEach((element) => element.remove())
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    const boxes = printBoxes(activePage)
    const bleed = -boxes.bleed.x
    clone.setAttribute('width', String(boxes.bleed.width))
    clone.setAttribute('height', String(boxes.bleed.height))
    clone.setAttribute('viewBox', `${boxes.bleed.x} ${boxes.bleed.y} ${boxes.bleed.width} ${boxes.bleed.height}`)
    if (bleed > 0) {
      const background = window.document.createElementNS('http://www.w3.org/2000/svg', 'rect')
      background.setAttribute('x', String(boxes.bleed.x))
      background.setAttribute('y', String(boxes.bleed.y))
      background.setAttribute('width', String(boxes.bleed.width))
      background.setAttribute('height', String(boxes.bleed.height))
      background.setAttribute('fill', activePage.background)
      clone.insertBefore(background, clone.firstChild)
    }
    if (options.marks) {
      const group = window.document.createElementNS('http://www.w3.org/2000/svg', 'g')
      group.setAttribute('class', 'mc-crop-marks')
      group.setAttribute('stroke', '#000000')
      group.setAttribute('stroke-width', '1')
      for (const segment of cropMarkSegments(activePage)) {
        const line = window.document.createElementNS('http://www.w3.org/2000/svg', 'line')
        line.setAttribute('x1', String(segment.x1))
        line.setAttribute('y1', String(segment.y1))
        line.setAttribute('x2', String(segment.x2))
        line.setAttribute('y2', String(segment.y2))
        group.appendChild(line)
      }
      clone.appendChild(group)
    }
    const replacements: Record<string, string> = {
      'var(--mc-font)': 'Inter, system-ui, sans-serif',
      'var(--mc-s1)': '#f9fafb',
      'var(--mc-s2)': '#f3f4f6',
      'var(--mc-s3)': '#e5e7eb',
    }
    clone.querySelectorAll('*').forEach((element) => {
      for (const attribute of ['fill', 'stroke', 'font-family', 'stop-color']) {
        const value = element.getAttribute(attribute)
        if (!value) continue
        let next = value
        for (const [token, replacement] of Object.entries(replacements)) next = next.split(token).join(replacement)
        if (next !== value) element.setAttribute(attribute, next)
      }
    })
    return new XMLSerializer().serializeToString(clone)
  }

  async function exportSvg() {
    const markup = buildExportSvg({ marks: true })
    if (!markup) return
    downloadBlob(new Blob([markup], { type: 'image/svg+xml' }), safeExportName('svg'))
    setExportOpen(false)
    notify(t('exportVisualReady'))
  }

  async function exportPng() {
    const markup = buildExportSvg({ marks: true })
    if (!markup || !activePage || visualExportBusy) return
    setVisualExportBusy(true)
    try {
      const boxes = printBoxes(activePage)
      const scale = Math.min(1, 4096 / Math.max(boxes.bleed.width, boxes.bleed.height))
      const width = Math.max(1, Math.round(boxes.bleed.width * scale))
      const height = Math.max(1, Math.round(boxes.bleed.height * scale))
      const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }))
      try {
        const image = new Image()
        await new Promise<void>((resolve, reject) => {
          image.onload = () => resolve()
          image.onerror = () => reject(new Error('SVG non chargé'))
          image.src = url
        })
        const canvas = window.document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const context = canvas.getContext('2d')
        if (!context) throw new Error('Canvas 2D indisponible')
        context.drawImage(image, 0, 0, width, height)
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
        if (!blob) throw new Error('PNG non généré')
        downloadBlob(blob, safeExportName('png'))
        setExportOpen(false)
        notify(t('exportVisualReady'))
      } finally {
        URL.revokeObjectURL(url)
      }
    } catch {
      notify(t('exportVisualError'))
    } finally {
      setVisualExportBusy(false)
    }
  }

  async function exportPdf() {
    const markup = buildExportSvg()
    if (!markup || !activePage || visualExportBusy) return
    setVisualExportBusy(true)
    try {
      const boxes = printBoxes(activePage)
      const scale = Math.min(2, 8192 / Math.max(boxes.bleed.width, boxes.bleed.height))
      const width = Math.max(1, Math.round(boxes.bleed.width * scale))
      const height = Math.max(1, Math.round(boxes.bleed.height * scale))
      const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }))
      try {
        const image = new Image()
        await new Promise<void>((resolve, reject) => {
          image.onload = () => resolve()
          image.onerror = () => reject(new Error('SVG non chargé'))
          image.src = url
        })
        const canvas = window.document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const context = canvas.getContext('2d')
        if (!context) throw new Error('Canvas 2D indisponible')
        context.drawImage(image, 0, 0, width, height)
        const raster = context.getImageData(0, 0, width, height)
        const bytes = pageToPdf(activePage, { raster: { width, height, rgba: raster.data }, title: activePage.name })
        downloadBlob(new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' }), safeExportName('pdf'))
        setExportOpen(false)
        notify(t('exportVisualReady'))
      } finally {
        URL.revokeObjectURL(url)
      }
    } catch {
      notify(t('exportVisualError'))
    } finally {
      setVisualExportBusy(false)
    }
  }

  async function exportDocument() {
    const assets: Record<string, string> = {}
    for (const page of documentRef.current.pages) {
      for (const object of page.objects) {
        const sha256 = object.asset?.sha256
        if (!sha256 || assets[sha256]) continue
        let url: string | undefined = assetUrls[sha256]
        if (!url) {
          try { url = await assetStore.getDataUrl(sha256) ?? undefined } catch { url = undefined }
        }
        if (url) assets[sha256] = url
      }
    }
    // Le rapport d'export à trois états accompagne toujours le fichier (RND-PL-06 §6.3).
    const report = buildGraphicExportReport(documentRef.current, 'json', new Date().toISOString())
    const blob = new Blob([JSON.stringify({ ...documentRef.current, assets, exportReport: report }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = window.document.createElement('a')
    anchor.href = url
    anchor.download = `${documentRef.current.title.trim().replace(/[^\p{L}\p{N}-]+/gu, '-').toLowerCase() || 'miracraft-project'}.json`
    anchor.click()
    URL.revokeObjectURL(url)
    setExportOpen(false)
    notify(t('exportReady'))
  }

  async function exportMiracraft() {
    setMiracraftExport({ status: 'running' })
    let client: FigcraftWasmClient | null = null
    try {
      client = new FigcraftWasmClient(createFigcraftWorker(), 120_000)
      const store = localStorageStore()
      const registry = store ? new ImportRegistry(store) : undefined
      const resolved: Record<string, string> = { ...assetUrls }
      for (const page of documentRef.current.pages) {
        for (const object of page.objects) {
          const sha256 = object.asset?.sha256
          if (sha256 && !resolved[sha256]) {
            try {
              const url = await assetStore.getDataUrl(sha256)
              if (url) resolved[sha256] = url
            } catch { /* asset corrompu : le planificateur rapportera IMAGE_DATA_MISSING */ }
          }
        }
      }
      const resolveImageData = (object: CanvasObject) => object.imageData ?? (object.asset ? resolved[object.asset.sha256] : undefined)
      let result = await runGraphicImport({ document: documentRef.current, client, registry, resolveImageData })
      const alreadyImported = result.status === 'skipped'
      // Le registre évite un doublon de projet, mais l'utilisateur qui exporte veut
      // son fichier : on régénère sans registre, le projectId reste identique.
      if (alreadyImported) result = await runGraphicImport({ document: documentRef.current, client, resolveImageData })
      if (result.status !== 'imported') {
        setMiracraftExport({ status: 'skipped' })
        return
      }
      const url = URL.createObjectURL(new Blob([result.project.bytes as BlobPart], { type: 'application/zip' }))
      const anchor = window.document.createElement('a')
      anchor.href = url
      anchor.download = result.project.fileName
      anchor.click()
      URL.revokeObjectURL(url)
      setMiracraftExport({
        status: 'done',
        fileName: result.project.fileName,
        pages: result.plan.stats.pages,
        converted: result.plan.stats.converted,
        losses: result.losses.map((loss) => loss.message),
        failures: result.failures.map((failure) => `${failure.commandId} : ${failure.message}`),
        alreadyImported,
      })
      notify(t('miracraftImportDone', { file: result.project.fileName, pages: result.plan.stats.pages, objects: result.plan.stats.converted }))
    } catch (error) {
      setMiracraftExport({ status: 'error', message: error instanceof Error ? error.message : String(error) })
    } finally {
      client?.dispose()
    }
  }

  keyboardActionsRef.current = { undo: undoDocument, redo: redoDocument, reorder: reorderPage }
  const ghost = proposedPage()
  const overlay = proposal?.state === 'awaiting_approval' && ghost && !showOriginal
  const displayDpi = activePage?.unit === 'px' ? activePage.dpi : activePage?.dpi ?? 300
  const displayWidth = activePage ? Math.max(1, displayDimensionInPx(activePage.width, activePage.unit, displayDpi)) : 1080
  const displayHeight = activePage ? Math.max(1, displayDimensionInPx(activePage.height, activePage.unit, displayDpi)) : 1350
  const artboardStyle = { width: `${Math.max(140, Math.round(displayWidth * zoom / 100))}px`, height: `${Math.max(140, Math.round(displayHeight * zoom / 100))}px` } as CSSProperties
  const pageToDelete = document.pages.find((page) => page.id === deletePageId)
  const statusText = saveState === 'saving' ? t('saving') : saveState === 'failed' ? t('saveFailed') : saveState === 'conflict' ? t('saveConflictStatus') : t('saved')
  const pageName = activePage?.name ?? t('pageName')
  const agentPositionNames: Position[] = ['left', 'center', 'right']
  const selectedDimension = activePage ? t('formatDimensions', { width: activePage.width, height: activePage.height, unit: activePage.unit }) : ''
  const visibleActivity = events.slice(-3)
  // Lu une fois : l'état du stockage est décidé au chargement, il ne change pas en session.
  const [workspaceWritable] = useState(() => isWorkspaceWritable())
  const [workspaceIssue] = useState(() => getWorkspaceLoadIssue())
  // Sans cette sortie, l'utilisateur sait qu'il ne doit pas fermer l'onglet mais ne peut rien sauver.
  const recoveryHref = useMemo(() => {
    const backup = workspaceWritable ? null : getWorkspaceRawBackup()
    return backup === null ? null : URL.createObjectURL(new Blob([backup], { type: 'application/json' }))
  }, [workspaceWritable])
  const [recoveryName] = useState(() => recoveryFileName())

  const resolvedTheme = themeChoice === 'system' ? (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : themeChoice
  return <section className="studio-workspace" data-theme={resolvedTheme} data-text={textSize} data-contrast={highContrast ? 'high' : 'normal'} data-motion={reduceMotion ? 'reduce' : 'normal'} data-agent-state={runState} data-agent-position={currentPosition} data-agent-choice={agentPosition} data-studio={studio} aria-label={`${t(studio)} · ${t('canvas')}`}>
    <a className="mc-skip" href="#mc-canvas">{t('skip')}</a>
    {graphicDocumentBrandLinkWarnings({ pages: document.pages }).length > 0 && <div className="mc-brand-link-warning" role="status" data-warning="BRAND_MODE_NOT_EXECUTED">
      <strong>{t('brandModeNotExecuted')}</strong>
      <ul>{graphicDocumentBrandLinkWarnings({ pages: document.pages }).map((warning) => <li key={`${warning.brandReleaseId}:${warning.mode}`}><code>{warning.mode}</code> — {t('brandModeNotExecutedHint', { release: warning.brandReleaseId })}</li>)}</ul>
    </div>}
    <header className="mc-editor-header">
      <button type="button" className="mc-icon-button" aria-label={t('backProjects')} title={t('backProjects')} onClick={backToProjects}><Icon name="x-back" /></button>
      <div className="mc-project-title-wrap">
        <label className="mc-sr-only" htmlFor="mc-project-title">{t('projectName')}</label>
        <input ref={titleInputRef} id="mc-project-title" className="mc-project-title" value={currentProjectTitle} onChange={(event) => setCurrentProjectTitle(event.target.value)} onBlur={renameProject} onKeyDown={(event) => { if (event.key === 'Enter') { renameProject(); event.currentTarget.blur() } }} />
        <span className="mc-demo-badge">{t('demoProject')}</span>
      </div>
      <div className="mc-studio-switch" role="group" aria-label={t('switchStudio')}>
        {(['brand', 'graphic'] as const).map((id) => <button key={id} type="button" aria-pressed={studio === id} onClick={() => switchStudio(id)}>{t(id)}</button>)}
      </div>
      <button type="button" className="mc-dimensions-pill" aria-label={t('pageFormat')} title={t('pageFormat')} aria-expanded={dimensionOpen} onClick={() => dimensionOpen ? setDimensionOpen(false) : openDimensionEditor()}><Icon name="x-shp" /><span>{selectedDimension}</span><Icon name="chev" /></button>
      <button type="button" className="mc-icon-button mc-mobile-pages-toggle" aria-label={t('pages')} title={t('pages')} aria-expanded={mobilePagesOpen} onClick={() => setMobilePagesOpen((open) => !open)}><Icon name="layers" /></button>
      <div className="mc-header-actions">
        <button type="button" className="mc-icon-button" aria-label={t('undo')} title={`${t('undo')} · Ctrl Z`} disabled={!history.length} onClick={undoDocument}><Icon name="x-undo" /></button>
        <button type="button" className="mc-icon-button" aria-label={t('redo')} title={`${t('redo')} · Ctrl Shift Z`} disabled={!redoStack.length} onClick={redoDocument}><Icon name="x-redo" /></button>
        <button type="button" className="mc-icon-button mc-history-trigger" aria-expanded={historyOpen} aria-label={t('objects')} title={t('objects')} onClick={() => setHistoryOpen((open) => !open)}><Icon name="layers" /></button>
        <button type="button" className="mc-icon-button mc-settings-trigger" aria-expanded={settingsOpen} aria-label={t('settings')} title={t('settings')} onClick={() => setSettingsOpen((open) => !open)}><Icon name="x-settings" /></button>
        <span className={`mc-save-state is-${saveState}`} role="status" aria-live="polite" aria-label={statusText} title={statusText}><i aria-hidden="true" />{statusText}</span>
        <button type="button" className="mc-icon-button mc-properties-toggle" aria-label={t('properties')} title={t('properties')} aria-expanded={propertiesOpen} onClick={() => setPropertiesOpen((open) => !open)}><Icon name="sliders" /><span className="mc-properties-label">{t('properties')}</span></button>
        <button type="button" className="mc-button mc-button--secondary mc-share-button" aria-label={t('share')} title={t('share')} onClick={() => setShareOpen(true)}><Icon name="x-share" /><span>{t('share')}</span></button>
        <button type="button" className="mc-button mc-button--action mc-export-button" aria-label={t('export')} title={t('export')} onClick={() => { setMiracraftExport({ status: 'idle' }); setExportOpen(true) }}><Icon name="x-dl" /><span className="mc-export-label">{t('export')}</span></button>
      </div>
      {historyOpen && <div className="mc-history-popover" role="dialog" aria-label={t('objects')}>
        <div className="mc-popover-heading"><strong>{t('objects')}</strong><button className="mc-icon-button" aria-label={t('close')} onClick={() => setHistoryOpen(false)}><Icon name="x-back" /></button></div>
        <button type="button" className="mc-menu-row" onClick={forkDocument}><Icon name="plus" />{t('duplicate')} · {t('projectLabel')}</button>
        <div className="mc-history-list">{history.slice().reverse().slice(0, 8).map((entry, index) => <button type="button" key={`${entry.after.revision}-${index}`} className="mc-history-entry" onClick={() => restoreRevision(entry)}><span>{entry.label}</span><small>{t('documentRevision', { revision: entry.after.revision })}</small></button>)}</div>
      </div>}
      {settingsOpen && <div className="mc-settings-popover" role="dialog" aria-label={t('settings')}>
        <div className="mc-popover-heading"><strong>{t('settings')}</strong><button className="mc-icon-button" aria-label={t('close')} onClick={() => setSettingsOpen(false)}><Icon name="x-back" /></button></div>
        <fieldset className="mc-setting-group"><legend>{t('theme')}</legend>{(['system', 'dark', 'light'] as const).map((value) => <button key={value} type="button" role="radio" aria-checked={themeChoice === value} onClick={() => onThemeChange(value)}>{t(value)}</button>)}</fieldset>
        <fieldset className="mc-setting-group"><legend>{t('language')}</legend>{(['fr', 'en'] as const).map((value) => <button key={value} type="button" role="radio" aria-checked={lang === value} onClick={() => setLang(value)}>{t(value === 'fr' ? 'french' : 'english')}</button>)}</fieldset>
        <fieldset className="mc-setting-group"><legend>{t('textSize')}</legend>{(['md', 'lg', 'xl'] as const).map((value) => <button key={value} type="button" role="radio" aria-checked={textSize === value} onClick={() => onTextSizeChange(value)}>{t(value === 'md' ? 'normal' : value === 'lg' ? 'large' : 'extraLarge')}</button>)}</fieldset>
        <button type="button" className="mc-switch-row" role="switch" aria-checked={highContrast} onClick={onHighContrastChange}>{t('highContrast')}<span /></button>
        <button type="button" className="mc-switch-row" role="switch" aria-checked={reduceMotion} onClick={onReduceMotionChange}>{t('reduceMotion')}<span /></button>
      </div>}
      {dimensionOpen && <div className="mc-dimension-popover" role="dialog" aria-label={t('pageFormat')}>
        <div className="mc-popover-heading"><strong>{t('pageFormat')}</strong><button className="mc-icon-button" aria-label={t('close')} onClick={() => setDimensionOpen(false)}><Icon name="x-back" /></button></div>
        <div className="mc-preset-list"><span>{t('presets')}</span>{mappedPagePresets.map((preset) => <button type="button" key={preset.id} className="mc-preset" onClick={() => selectPreset(preset.width, preset.height)}><span>{preset.label}</span><small>{preset.width} × {preset.height} px</small></button>)}</div>
        <div className="mc-dimension-grid">
          <label className="mc-field"><span>{t('width')}</span><input type="number" min="1" max="16000" value={dimensionDraft.width} onChange={(event) => setDraftDimension('width', event.target.value)} /></label>
          <label className="mc-field"><span>{t('height')}</span><input type="number" min="1" max="16000" value={dimensionDraft.height} onChange={(event) => setDraftDimension('height', event.target.value)} /></label>
          <label className="mc-field"><span>{t('unit')}</span><select value={dimensionDraft.unit} onChange={(event) => setDraftUnit(event.target.value as Unit)}>{units.map((unit) => <option key={unit} value={unit}>{unitNames[lang][unit]} ({unit})</option>)}</select></label>
          {dimensionDraft.unit !== 'px' && <label className="mc-field"><span>{t('dpi')}</span><input type="number" min="1" max="2400" value={dimensionDraft.dpi} onChange={(event) => setDimensionDraft((current) => ({ ...current, dpi: event.target.value }))} /></label>}
        </div>
        <label className="mc-check"><input type="checkbox" checked={dimensionDraft.lockRatio} onChange={(event) => setDimensionDraft((current) => ({ ...current, lockRatio: event.target.checked }))} />{t('ratioLock')}</label>
        <fieldset className="mc-resize-effects"><legend>{t('resizeEffect')}</legend>
          {(['scale', 'crop', 'variant'] as const).map((effect) => <label key={effect}><input type="radio" name="resize-effect" checked={dimensionDraft.effect === effect} onChange={() => setDimensionDraft((current) => ({ ...current, effect }))} /><span>{t(effect === 'scale' ? 'scaleContent' : effect === 'crop' ? 'cropContent' : 'newVariant')}</span></label>)}
        </fieldset>
        <p className="mc-field-hint">{t('resizeReview')}</p>
        {resizeError && <p className="mc-inline-error" role="alert">{resizeError}</p>}
        <button type="button" className="mc-button mc-button--action mc-full-button" onClick={applyDimensions}>{t('applySize')}</button>
      </div>}
    </header>

    <div className="mc-editor-grid">
      <aside className="mc-pages-panel" aria-label={t('pages')}>
        <div className="mc-rail-heading"><h2>{t('pages')}</h2><span>{t('pageCount', { count: document.pages.length })}</span></div>
        <ol className="mc-page-list" aria-label={t('pages')}>
          {document.pages.map((page, index) => <li key={page.id} className={`mc-page-item${page.id === activePageId ? ' is-active' : ''}`} draggable onDragStart={() => setDraggedPage(page.id)} onDragOver={(event) => event.preventDefault()} onDrop={() => movePageByDrop(page.id)} onDragEnd={() => setDraggedPage(null)} onKeyDown={(event) => { if (event.altKey && event.key === 'ArrowUp') { reorderPage(page.id, -1); event.preventDefault() } if (event.altKey && event.key === 'ArrowDown') { reorderPage(page.id, 1); event.preventDefault() } }}>
            {renamePageId === page.id ? <input ref={renamePageInputRef} className="mc-page-name-input" aria-label={t('pageName')} value={renamePageDraft} onChange={(event) => setRenamePageDraft(event.target.value)} onBlur={() => renamePage(page.id, renamePageDraft)} onKeyDown={(event) => { if (event.key === 'Enter') renamePage(page.id, renamePageDraft); if (event.key === 'Escape') setRenamePageId(null) }} /> : <button type="button" className="mc-page-select" aria-current={page.id === activePageId ? 'page' : undefined} aria-label={t('selectPage', { name: page.name })} onClick={() => { setActivePageId(page.id); setSelectedObjectId(undefined); setPageMenu(null) }} onDoubleClick={() => { setRenamePageId(page.id); setRenamePageDraft(page.name) }}>
              <PageThumbnail page={page} selected={page.id === activePageId} brandSystem={brandSystem} /><span className="mc-page-number">{t('pageNumber', { number: index + 1 })}</span><span className="mc-page-name">{page.name}</span><span className="mc-page-mode">{t(page.mode)}</span>
            </button>}
            <button type="button" className="mc-icon-button mc-page-menu-trigger" aria-label={`${t('settings')}: ${page.name}`} title={`${t('settings')}: ${page.name}`} aria-expanded={pageMenu?.id === page.id} onClick={(event) => { const rect = event.currentTarget.getBoundingClientRect(); setPageMenu(pageMenu?.id === page.id ? null : { id: page.id, x: rect.right, y: rect.bottom }) }}><Icon name="x-more" /></button>
          </li>)}
        </ol>
        <button type="button" className="mc-add-page" onClick={() => addPage()}><Icon name="plus" /><span>{t('addPage')}</span></button>
        {pageMenu && <div className="mc-page-menu" role="menu" style={{ left: `${Math.min(pageMenu.x, window.innerWidth - 220)}px`, top: `${Math.min(pageMenu.y, window.innerHeight - 240)}px` }}>
          <button type="button" role="menuitem" onClick={() => { const page = document.pages.find((item) => item.id === pageMenu.id); if (page) { setRenamePageId(page.id); setRenamePageDraft(page.name) } setPageMenu(null) }}>{t('rename')}</button>
          <button type="button" role="menuitem" onClick={() => duplicatePage(pageMenu.id)}>{t('duplicate')}</button>
          <button type="button" role="menuitem" onClick={() => reorderPage(pageMenu.id, -1)}>{t('moveUp')}</button>
          <button type="button" role="menuitem" onClick={() => reorderPage(pageMenu.id, 1)}>{t('moveDown')}</button>
          <button type="button" role="menuitem" onClick={() => { setDeletePageId(pageMenu.id); setPageMenu(null) }}>{t('delete')}</button>
        </div>}
        <p className="mc-panel-footnote">{t('pageListKeyboard')}</p>
      </aside>

      <div className="mc-tool-rail" role="toolbar" aria-label={t('tools')}>
        {(['select', 'text', 'shape', 'image', 'path'] as const).map((tool) => <button key={tool} type="button" className="mc-tool-button" aria-pressed={activeTool === tool} aria-label={translatedTool(tool)} title={translatedTool(tool)} onClick={() => tool === 'image' ? fileInputRef.current?.click() : setActiveTool(tool)}>
          <Icon name={tool === 'select' ? 'x-cur' : tool === 'text' ? 'x-typ' : tool === 'shape' ? 'x-shp' : tool === 'image' ? 'graphic' : 'x-pen'} /><span>{translatedTool(tool)}</span>
        </button>)}
        <input ref={fileInputRef} type="file" accept="image/*" className="mc-sr-only" aria-label={t('image')} onChange={handleImageFile} />
      </div>

      <main className="mc-canvas-column" id="mc-canvas">
        <div className="mc-canvas-topline"><div><span className="mc-canvas-label">{t('artboard')}</span><span className="mc-canvas-subtitle">{pageName} · {selectedDimension}</span>{editorPaint.errors.length > 0 && <span className="mc-canvas-subtitle" role="status">{editorPaint.errors[0]}</span>}</div><span className="mc-revision-label">{t('documentRevision', { revision: document.revision })}</span></div>
        {overlay && <div className="mc-preview-banner" role="status"><span>{t('preview')}</span><span>{ghost?.objects.find((object) => object.id === (proposal?.patch.kind === 'add' ? proposal.patch.object.id : proposal?.patch.kind === 'update' ? proposal.patch.objectId : ''))?.name ?? proposal?.summary}</span><button type="button" className="mc-button mc-button--secondary" onClick={rejectProposal}>{t('proposalReject')}</button><button type="button" className="mc-button mc-button--action" onClick={acceptProposal}>{t('proposalAccept')}</button><small>{t('original')}</small></div>}
        <div className="mc-canvas-viewport" ref={canvasRef} aria-label={t('canvas')}>
          {activePage ? <div className="mc-artboard-wrap" style={artboardStyle}>
            <div className="mc-artboard-title">{pageName} <span>{selectedDimension}</span></div>
            <svg ref={svgRef} className="mc-artboard-svg" viewBox={`0 0 ${activePage.width} ${activePage.height}`} role="img" aria-label={`${t('canvas')} — ${pageName}`} onClick={handleCanvasClick} onPointerMove={handleCanvasPointerMove} onPointerUp={handleCanvasPointerUp} onPointerCancel={cancelGesture} onDragStart={(event) => event.preventDefault()}>
              <defs>
                {[...editorPaint.clips].map(([objectId, data]) => <clipPath key={objectId} id={editorClipId(objectId)}><path d={data} /></clipPath>)}
                {resolvedObjects.filter((object) => object.visible && object.gradient && (object.gradient.stops?.length ?? 0) >= 2).map((object) => {
                  const plan = objectRenderPlan(object)
                  if (!plan.gradient || !plan.gradientId) return null
                  const vector = linearGradientVector(plan.gradient.angle)
                  return plan.gradient.type === 'linear'
                    ? <linearGradient key={plan.gradientId} id={plan.gradientId} x1={vector.x1} y1={vector.y1} x2={vector.x2} y2={vector.y2}>{plan.gradient.stops.map((stop, index) => <stop key={index} offset={stop.offset} stopColor={stop.color} />)}</linearGradient>
                    : <radialGradient key={plan.gradientId} id={plan.gradientId} cx="50%" cy="50%" r="50%">{plan.gradient.stops.map((stop, index) => <stop key={index} offset={stop.offset} stopColor={stop.color} />)}</radialGradient>
                })}
              </defs>
              <rect x="0" y="0" width={activePage.width} height={activePage.height} fill={activePage.background} pointerEvents="none" />
              {paintedResolved.filter((object) => object.visible).map((object) => {
                const clip = editorPaint.clips.get(object.id)
                const view = <CanvasObjectView key={object.id} object={pathPreview?.id === object.id ? { ...object, path: pathPreview.path } : dragPreview?.id === object.id ? { ...object, ...dragPreview.geometry } : object} selected={selectedObjectId === object.id} dimmed={Boolean(overlay && ghost?.changedId === object.id)} resolveImage={(target) => (target.asset ? assetUrls[target.asset.sha256] : undefined)} onPointerDown={(event, id) => beginObjectGesture(event, id, null)} />
                return clip ? <g key={object.id} clipPath={`url(#${editorClipId(object.id)})`}>{view}</g> : view
              })}
              {selectedNode && !overlay && <SelectionOverlay node={selectedNode} onHandlePointerDown={(event, handle) => beginObjectGesture(event, selectedNode.id, handle)} />}
              {selectedOverlayObject?.kind === 'path' && !overlay && <PathAnchorOverlay objectId={selectedOverlayObject.id} commands={pathPreview?.id === selectedOverlayObject.id ? pathPreview.path : objectUnitPath(selectedOverlayObject)} box={{ x: selectedOverlayObject.x, y: selectedOverlayObject.y, width: selectedOverlayObject.width, height: selectedOverlayObject.height }} rotation={selectedOverlayObject.rotation ?? 0} selectedAnchor={selectedAnchor} onAnchorPointerDown={beginPathPointGesture} onHandlePointerDown={beginPathHandleGesture} />}
              {overlay && ghost?.objects.filter((object) => object.id === ghost.addedId || object.id === ghost.changedId).map((object) => <CanvasObjectView key={`ghost-${object.id}`} object={object} selected={false} ghost resolveImage={(target) => (target.asset ? assetUrls[target.asset.sha256] : undefined)} />)}
            </svg>
            {enginePreview && activePage && <div className="mc-engine-layer"><SceneArtboard className="mc-engine-artboard" document={document} pageId={activePage.id} /></div>}
            {showOriginal && overlay && <span className="mc-original-hint">{t('original')}</span>}
          </div> : <div className="mc-empty-canvas"><h2>{t('emptyPage')}</h2><p>{t('emptyPageAction')}</p></div>}
        </div>
        <div className="mc-canvas-controls">
          <button type="button" className="mc-icon-button" aria-label={t('zoomOut')} onClick={() => setZoom((value) => Math.max(10, value - 10))}>−</button><output>{zoom}%</output><button type="button" className="mc-icon-button" aria-label={t('zoomIn')} onClick={() => setZoom((value) => Math.min(200, value + 10))}>+</button><button type="button" className="mc-button mc-button--quiet" aria-pressed={enginePreview} onClick={() => setEnginePreview((value) => !value)} title="Rendu du moteur (CanvasKit) ou aperçu SVG">Moteur</button><button type="button" className="mc-button mc-button--quiet" onClick={() => { const viewport = canvasRef.current; if (!viewport || !activePage) return; const fit = Math.min((viewport.clientWidth - 80) / displayWidth, (viewport.clientHeight - 80) / displayHeight) * 100; setZoom(Math.max(10, Math.min(200, Math.floor(fit)))) }}>{t('fit')}</button>
        </div>
        <p className="mc-tool-hint">{t('toolHelp')}</p>
      </main>

      <aside className={`mc-properties-panel${propertiesOpen ? ' is-open' : ''}`} aria-label={t('properties')}>
        <div className="mc-panel-tabs" role="tablist" aria-label={t('properties')}>
          <button type="button" role="tab" aria-selected={panelTab === 'properties'} onClick={() => setPanelTab('properties')}>{t('properties')}</button>
          <button type="button" role="tab" aria-selected={panelTab === 'objects'} onClick={() => setPanelTab('objects')}>{t('objects')}</button>
          <button type="button" className="mc-icon-button mc-close-properties" aria-label={t('close')} onClick={() => setPropertiesOpen(false)}><Icon name="x-back" /></button>
        </div>
        {panelTab === 'objects' ? <div className="mc-object-tree" role="tree" aria-label={t('pageObjects')}>
          {[...(activePage?.objects ?? [])].reverse().map((object) => <div key={object.id} role="treeitem" aria-selected={selectedObjectId === object.id} className={`mc-object-row${selectedObjectId === object.id ? ' is-selected' : ''}`}>
            <button type="button" className="mc-object-select" onClick={() => setSelectedObjectId(object.id)}><Icon name={object.kind === 'text' ? 'x-typ' : object.kind === 'image' ? 'graphic' : object.kind === 'ellipse' ? 'x-dot' : 'x-shp'} /><span>{object.name}</span></button>
            <button type="button" className="mc-object-action" aria-label={object.visible ? t('hide') : t('show')} onClick={() => updateObject(object.id, { visible: !object.visible }, t(object.visible ? 'hide' : 'show'))}>{object.visible ? '◉' : '○'}</button>
            <button type="button" className="mc-object-action" aria-label={object.locked ? t('unlock') : t('lock')} aria-pressed={object.locked} onClick={() => updatePage((page) => { page.objects = page.objects.map((item) => item.id === object.id ? { ...item, locked: !item.locked } : item) }, t(object.locked ? 'unlock' : 'lock'))}>{object.locked ? '▣' : '□'}</button>
          </div>)}
          {!activePage?.objects.length && <p className="mc-panel-footnote">{t('emptyPage')}</p>}
        </div> : <div className="mc-property-content">
          {brandSystem && <BrandKitPanel
            system={brandSystem}
            readOnly={studio !== 'brand'}
            releaseLabel={brandReleaseLabel}
            onReleaseLabel={setBrandReleaseLabel}
            onNameChange={changeBrandName}
            onBriefChange={changeBrandBrief}
            onTokenChange={changeBrandToken}
            onTypographyChange={changeBrandTypography}
            onPublish={() => { void publishBrand() }}
            onApply={applyBrandRelease}
            impact={brandImpact}
            pagesOnOlder={pagesOnOlderRelease}
            busy={brandBusy}
            error={brandError}
            t={t}
          />}
          {!brandSystem && brandError && <p className="mc-inline-error" role="alert">{brandError}</p>}
          {selectedObject ? <>
            <div className="mc-selected-heading"><span>{t('selectedObject')}</span><input aria-label={t('renameObject')} value={selectedObject.name} onChange={(event) => updateSelected({ name: event.target.value }, t('renameObject'))} /></div>
            <section className="mc-property-section"><h3>{t('position')}</h3><div className="mc-property-grid"><NumberControl label={t('x')} value={Math.round(selectedObject.x)} unit={activePage?.unit} onCommit={(value) => updateSelected({ x: value }, t('position'))} /><NumberControl label={t('y')} value={Math.round(selectedObject.y)} unit={activePage?.unit} onCommit={(value) => updateSelected({ y: value }, t('position'))} /></div></section>
            <section className="mc-property-section"><h3>{t('size')}</h3><div className="mc-property-grid"><NumberControl label={t('width')} value={Math.round(selectedObject.width)} unit={activePage?.unit} min={1} onCommit={(value) => updateSelected({ width: value }, t('size'))} /><NumberControl label={t('height')} value={Math.round(selectedObject.height)} unit={activePage?.unit} min={1} onCommit={(value) => updateSelected({ height: value }, t('size'))} /></div></section>
            <section className="mc-property-section"><h3>{t('appearance')}</h3><label className="mc-field mc-color-field"><span>{t('fill')}</span><input type="color" value={/^#[0-9A-Fa-f]{6}$/.test(selectedObject.fill) ? selectedObject.fill : '#000000'} onChange={(event) => updateSelected({ fill: event.target.value, fillToken: undefined }, t('fill'))} /></label><label className="mc-field mc-color-field"><span>{t('stroke')}</span><input type="color" value={/^#[0-9A-Fa-f]{6}$/.test(selectedObject.stroke) ? selectedObject.stroke : '#000000'} onChange={(event) => updateSelected({ stroke: event.target.value, strokeToken: undefined }, t('stroke'))} /></label></section>
            {selectedObject.kind === 'text' && <section className="mc-property-section"><h3>{t('textProperties')}</h3><label className="mc-field"><span>{t('textProperties')}</span><textarea value={selectedObject.text ?? ''} rows={3} onChange={(event) => updateSelected({ text: event.target.value }, t('textProperties'))} /></label><NumberControl label={t('fontSize')} value={selectedObject.fontSize ?? 28} unit={activePage?.unit} min={1} onCommit={(value) => updateSelected({ fontSize: value }, t('fontSize'))} /></section>}
            <section className="mc-comments-placeholder"><span>{t('commentsDemo')}</span></section>
          </> : <div className="mc-no-selection"><h2>{t('properties')}</h2><p>{t('emptyPageAction')}</p></div>}
        </div>}
      </aside>

      <section className="mc-agent-panel" aria-label={t('agentTitle')}>
        <div className="mc-agent-header"><div><h2>{t('agentTitle')}</h2><span>{t('demoAgent')}</span></div><button type="button" className="mc-agent-position-toggle" aria-label={t('agentPosition')} title={t('agentPosition')} aria-expanded={Boolean(menuPosition)} onClick={(event) => { const rect = event.currentTarget.getBoundingClientRect(); setMenuPosition(menuPosition ? null : { x: rect.left, y: rect.bottom }) }}><Icon name="x-position" /><span>{t('agentPosition')}</span></button></div>
        {menuPosition && <div className="mc-agent-position-menu" role="radiogroup" aria-label={t('agentPosition')} style={{ left: `${Math.min(menuPosition.x, window.innerWidth - 180)}px`, top: `${Math.min(menuPosition.y, window.innerHeight - 180)}px` }}>{agentPositionNames.map((position) => <button key={position} type="button" role="radio" aria-checked={agentPosition === position} disabled={viewportWidth < 900} onClick={() => { setAgentPosition(position); setMenuPosition(null) }}>{t(position)}</button>)}</div>}
        {currentPosition === 'center' ? <div className="mc-agent-center-content">
          <div className="mc-activity-feed" aria-live="polite" aria-relevant="additions text">
            {(visibleActivity.length ? visibleActivity : [{ type: 'thinking' as const, text: t('activityIdle') }]).map((event, index) => <div key={`${event.type}-${index}`} className={`mc-activity-line is-${event.type}`}>{event.type === 'thinking' ? <Icon name="auto" /> : event.type === 'plan' ? <Icon name="layers" /> : event.type === 'executing' ? <Icon name="spinner" /> : event.type === 'failed' ? <Icon name="help" /> : <Icon name="x-dl" />}<span>{event.type === 'thinking' ? event.text : event.type === 'plan' ? event.steps[0] : event.type === 'executing' ? event.step : event.type === 'failed' ? event.reason : t('activityReady')}</span></div>)}
          </div>
          {proposal?.state === 'awaiting_approval' || proposal?.state === 'stale' ? <ProposalCard proposal={proposal} status={proposal.state === 'stale' ? t('proposalStale') : t('proposalWaiting')} stale={proposal.state === 'stale'} onAccept={acceptProposal} onAdjust={adjustProposal} onReject={rejectProposal} t={t} /> : proposal?.state === 'accepted' || proposal?.state === 'rejected' ? <p className="mc-run-result" role="status">{proposal.state === 'accepted' ? t('proposalAccepted') : t('proposalRejected')}</p> : null}
          <AgentComposer prompt={agentPrompt} setPrompt={setAgentPrompt} onSubmit={handleAgentSubmit} busy={agentBusy} t={t} />
        </div> : <div className="mc-agent-side-content">
          <div className="mc-chat-messages" aria-live="polite">{messagesInChat.length === 0 ? <p className="mc-chat-empty">{t('activityIdle')}</p> : messagesInChat.map((message) => <article key={message.id} className={`mc-chat-message is-${message.role}`}><p>{message.text}</p></article>)}</div>
          {proposal?.state === 'awaiting_approval' || proposal?.state === 'stale' ? <ProposalCard proposal={proposal} status={proposal.state === 'stale' ? t('proposalStale') : t('proposalWaiting')} stale={proposal.state === 'stale'} onAccept={acceptProposal} onAdjust={adjustProposal} onReject={rejectProposal} t={t} /> : proposal?.state === 'accepted' || proposal?.state === 'rejected' ? <p className="mc-run-result" role="status">{proposal.state === 'accepted' ? t('proposalAccepted') : t('proposalRejected')}</p> : null}
          <AgentComposer prompt={agentPrompt} setPrompt={setAgentPrompt} onSubmit={handleAgentSubmit} busy={agentBusy} t={t} />
        </div>}
      </section>

      {deletePageId && <div className="mc-modal-scrim" role="presentation"><section className="mc-dialog" role="alertdialog" aria-modal="true" aria-labelledby="mc-delete-title" aria-describedby="mc-delete-copy"><h2 id="mc-delete-title">{t('pageDeleteConfirm')}</h2><p id="mc-delete-copy">{t('deletePageBody')}</p><div className="mc-dialog-actions"><button type="button" className="mc-button mc-button--secondary" onClick={() => setDeletePageId(null)}>{t('cancel')}</button><button type="button" className="mc-button mc-button--action" onClick={confirmDeletePage}>{t('confirmDelete')}</button></div>{pageToDelete && <small>{pageToDelete.name}</small>}</section></div>}
      {shareOpen && <div className="mc-modal-scrim" role="presentation"><section className="mc-dialog" role="dialog" aria-modal="true" aria-labelledby="mc-share-title"><h2 id="mc-share-title">{t('shareTitle')}</h2><p>{t('shareBody')}</p><button type="button" className="mc-button mc-button--secondary" onClick={() => setShareOpen(false)}>{t('close')}</button></section></div>}
      {exportOpen && <div className="mc-modal-scrim" role="presentation"><section className="mc-dialog" role="dialog" aria-modal="true" aria-labelledby="mc-export-title">
        <h2 id="mc-export-title">{t('export')}</h2>
        <div className="mc-export-option">
          <h3>{t('exportJsonTitle')}</h3>
          <p>{t('mockNotice')}</p>
          <button type="button" className="mc-button mc-button--secondary" onClick={exportDocument}>{t('exportJsonAction')}</button>
        </div>
        <div className="mc-export-option">
          <h3>{t('exportSvgTitle')}</h3>
          <p>{t('exportVisualHint')}</p>
          <button type="button" className="mc-button mc-button--secondary" onClick={() => { void exportSvg() }}>{t('exportSvgAction')}</button>
        </div>
        <div className="mc-export-option">
          <h3>{t('exportPngTitle')}</h3>
          <p>{t('exportVisualHint')}</p>
          <button type="button" className="mc-button mc-button--secondary" onClick={() => { void exportPng() }} disabled={visualExportBusy}>{visualExportBusy ? t('exportRunning') : t('exportPngAction')}</button>
        </div>
        {activePage && <div className="mc-export-option">
          <h3>{t('printTitle')}</h3>
          <p>{t('printHint')}</p>
          <div className="mc-dimension-grid">
            <NumberControl label={t('printBleed')} value={printSpecOf(activePage).bleed} unit="px" min={0} max={120} onCommit={(bleed) => setPagePrint({ bleed })} />
            <NumberControl label={t('printMargin')} value={printSpecOf(activePage).margin} unit="px" min={0} max={600} onCommit={(margin) => setPagePrint({ margin })} />
          </div>
          <label className="mc-check"><input type="checkbox" checked={printSpecOf(activePage).marks} onChange={(event) => setPagePrint({ marks: event.target.checked })} />{t('printMarks')}</label>
        </div>}
        <div className="mc-export-option">
          <h3>{t('exportPdfTitle')}</h3>
          <p>{t('exportPdfHint')}</p>
          <button type="button" className="mc-button mc-button--secondary" onClick={() => { void exportPdf() }} disabled={visualExportBusy}>{visualExportBusy ? t('exportRunning') : t('exportPdfAction')}</button>
        </div>
        <div className="mc-export-option">
          <h3>{t('exportMiracraftTitle')}</h3>
          <p>{t('exportMiracraftHint')}</p>
          <button type="button" className="mc-button mc-button--action" onClick={exportMiracraft} disabled={miracraftExport.status === 'running'}>{miracraftExport.status === 'running' ? t('miracraftImportRunning') : t('exportMiracraftAction')}</button>
          {miracraftExport.status === 'done' && <div className="mc-export-report" role="status">
            <p>{t('miracraftImportDone', { file: miracraftExport.fileName, pages: miracraftExport.pages, objects: miracraftExport.converted })}</p>
            {miracraftExport.alreadyImported && <p className="mc-field-hint">{t('miracraftImportRegenerated')}</p>}
            {miracraftExport.losses.length > 0 && <><strong>{t('miracraftImportLosses')}</strong><ul>{miracraftExport.losses.map((loss, index) => <li key={`loss-${index}`}>{loss}</li>)}</ul></>}
            {miracraftExport.failures.length > 0 && <><strong>{t('miracraftImportFailures')}</strong><ul>{miracraftExport.failures.map((failure, index) => <li key={`failure-${index}`}>{failure}</li>)}</ul></>}
          </div>}
          {miracraftExport.status === 'skipped' && <p className="mc-field-hint" role="status">{t('miracraftImportSkipped')}</p>}
          {miracraftExport.status === 'error' && <p className="mc-inline-error" role="alert">{t('miracraftImportUnavailable', { message: miracraftExport.message })}</p>}
        </div>
        <div className="mc-dialog-actions"><button type="button" className="mc-button mc-button--secondary" onClick={() => setExportOpen(false)}>{t('close')}</button></div>
      </section></div>}
      {saveState === 'failed' && <button type="button" className="mc-save-retry" onClick={() => { void retrySave() }}>{t('saveRetryAction')}</button>}
      {!workspaceWritable && <div className="mc-readonly-banner" role="alert" data-readonly-banner>
        <p><strong>{t('storageReadOnlyTitle')}</strong></p>
        <p>{t('storageReadOnlyBody')}</p>
        {workspaceIssue && <p className="mc-readonly-issue">{workspaceIssue}</p>}
        {recoveryHref && <p><a className="mc-readonly-download" data-recovery-download href={recoveryHref} download={recoveryName}>{t('storageReadOnlyDownload')}</a></p>}
      </div>}
      {saveState === 'conflict' && <div className="mc-save-conflict" role="alert">
        <p>{conflictRevision !== null ? t('saveConflict', { revision: conflictRevision }) : (lastSaveError || t('saveConflictStatus'))}</p>
        <div>
          <button type="button" onClick={() => { void reloadDurable() }}>{t('saveConflictReload')}</button>
          <button type="button" onClick={forkOnConflict}>{t('saveConflictFork')}</button>
        </div>
      </div>}
      {lastSaveError && saveState !== 'conflict' && <span className="mc-sr-only" role="alert">{lastSaveError}</span>}
      {toast && <div className="mc-toast" role="status" aria-live="polite">{toast}</div>}
      <div className={`mc-mobile-pages${mobilePagesOpen ? ' is-open' : ''}`} aria-label={t('pages')}>
        {document.pages.map((page, index) => <button type="button" key={page.id} aria-current={page.id === activePageId ? 'page' : undefined} onClick={() => { setActivePageId(page.id); setSelectedObjectId(undefined) }}><PageThumbnail page={page} selected={page.id === activePageId} brandSystem={brandSystem} /><span>{index + 1}</span></button>)}<button type="button" className="mc-mobile-add" aria-label={t('addPage')} onClick={() => addPage()}><Icon name="plus" /></button>
      </div>
      <div className="mc-mobile-toolbar" role="toolbar" aria-label={t('tools')}>{(['select', 'text', 'shape', 'image', 'path'] as const).map((tool) => <button key={tool} type="button" aria-pressed={activeTool === tool} aria-label={translatedTool(tool)} onClick={() => tool === 'image' ? fileInputRef.current?.click() : setActiveTool(tool)}><Icon name={tool === 'select' ? 'x-cur' : tool === 'text' ? 'x-typ' : tool === 'shape' ? 'x-shp' : tool === 'image' ? 'graphic' : 'x-pen'} /></button>)}</div>
    </div>
  </section>
}

function AgentComposer({ prompt, setPrompt, onSubmit, busy, t }: {
  prompt: string
  setPrompt: (value: string) => void
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
  busy: boolean
  t: (key: string, vars?: Record<string, string | number>) => string
}) {
  return <form className={`mc-agent-composer mc-ring${busy ? ' is-active' : ''}`} onSubmit={onSubmit}>
    <label className="mc-sr-only" htmlFor="mc-agent-input">{t('agentPlaceholder')}</label>
    <textarea id="mc-agent-input" rows={1} value={prompt} placeholder={t('agentPlaceholder')} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form?.requestSubmit() } }} />
    <div className="mc-composer-footer"><span>{t('mockNotice')}</span><button type="submit" className="mc-button mc-button--action mc-send-button" aria-label={t('send')} title={t('send')} disabled={!prompt.trim() || busy} aria-busy={busy}><Icon className={`i${busy ? ' is-busy' : ' mc-send-icon'}`} name={busy ? 'spinner' : 'send'} /><span className="mc-sr-only">{t('send')}</span></button></div>
  </form>
}
