import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Icon, MiracraftSprite } from './miracraft-icons'
import { StudioWorkspace } from './workspace/StudioWorkspace'
import { ProductStudio } from './product-studio/ProductStudio'
import { countLocalProductProjects, listLocalProductProjects } from './product-studio/product-store'
import { ProjectContainerPanel } from './components/ui/ProjectContainerPanel'
import { EngineLab } from './pages/EngineLab'
import { createWorkspaceDocument, getWorkspaceDocuments, getWorkspaceLoadIssue, subscribeWorkspaceDocuments } from './workspace/repository'
import { makeId } from './workspace/model'
import './miracraft.css'

type StudioId = 'graphic' | 'brand' | 'animation' | 'music' | '3d' | 'product' | 'code'
type Studio = { id: StudioId; label: string; icon: string; status: 'ready' | 'demo' | 'planned'; desc: string; surface: string }
type Prefs = { theme: 'system' | 'light' | 'dark'; text: 'md' | 'lg' | 'xl'; contrast: 'normal' | 'high'; motion: 'normal' | 'reduce' }
type TodoProps = { label: string; children: React.ReactNode; className?: string; onTodo: (label: string) => void }

const studios: Studio[] = [
  { id: 'graphic', label: 'Graphic', icon: 'graphic', status: 'ready', desc: 'Affiches, visuels et illustrations.', surface: 'Canvas · pages · calques' },
  { id: 'brand', label: 'Brand', icon: 'brand', status: 'ready', desc: 'Identités, logos et chartes.', surface: 'Canvas partagé · kit de marque' },
  { id: 'animation', label: 'Animation', icon: 'animation', status: 'demo', desc: 'Motion et séquences animées — maquette, aucun moteur branché.', surface: 'Timeline · scène · images clés' },
  { id: 'music', label: 'Music', icon: 'music', status: 'demo', desc: 'Composition, pistes et mixage — maquette, aucun moteur branché.', surface: 'Timeline audio · pistes · console' },
  { id: '3d', label: 'Invention & 3D', icon: 'cube', status: 'planned', desc: 'Objets, scènes et prototypes.', surface: 'Scène 3D · hiérarchie · inspecteur' },
  { id: 'product', label: 'Product Design', icon: 'product', status: 'ready', desc: 'Du brief au prototype interactif et au handoff.', surface: 'Conversation · artefacts · prototype DOM' },
  { id: 'code', label: 'Code', icon: 'code', status: 'planned', desc: 'Applications et scripts.', surface: 'Éditeur · arborescence · terminal' },
]
const starts = [
  { studio: 'graphic' as const, text: "Affiche d'exposition 3:4" },
  { studio: 'brand' as const, text: 'Créer une identité de marque' },
  { studio: 'animation' as const, text: 'Animation de logo, 6 secondes' },
  { studio: 'music' as const, text: 'Jingle de 15 secondes' },
  { studio: 'graphic' as const, text: 'Post carré pour un lancement' },
]
const defaults: Prefs = { theme: 'dark', text: 'md', contrast: 'normal', motion: 'normal' }
const studioTools: Record<string, { tools: [string, string][]; panel: string; rows: string[]; chips: string[]; plan: string }> = {
  graphic: { tools: [['cur', 'Sélection'], ['pen', 'Plume'], ['shp', 'Forme'], ['typ', 'Texte']], panel: 'Calques', rows: ['Titre', 'Cercle', 'Carré'], chips: ['Ajouter un élément graphique', 'Équilibrer la composition'], plan: 'Ajouter un calque graphique à l’affiche.' },
  brand: { tools: [['cur', 'Sélection'], ['dot', 'Couleurs'], ['typ', 'Typographie'], ['shp', 'Formes']], panel: 'Système de marque', rows: ['Logo', 'Palette', 'Typographie'], chips: ['Ajouter une couleur à la palette', 'Décliner le logo'], plan: 'Ajouter une couleur à la palette, avec son rôle.' },
  product: { tools: [['cur', 'Sélection'], ['layers', 'Artefacts'], ['play', 'Prototype'], ['key', 'Validation']], panel: 'Artefacts produit', rows: ['Brief', 'Exigences', 'Parcours', 'Écrans', 'Prototype', 'Handoff'], chips: ['Construis une application d’organisation de l’apprentissage', 'Lance la validation', 'Prépare le handoff'], plan: 'Créer ou modifier les artefacts du ProductProject courant.' },
  animation: { tools: [['cur', 'Sélection'], ['key', 'Image clé'], ['shp', 'Forme'], ['play', 'Lecture']], panel: 'Scène', rows: ['Logo', 'Fond'], chips: ['Ajouter une image clé', 'Adoucir le mouvement'], plan: 'Ajouter une image clé sur la piste du logo.' },
  music: { tools: [['cur', 'Sélection'], ['wave', 'Enregistrer'], ['play', 'Lecture'], ['key', 'Marqueur']], panel: 'Pistes', rows: ['Piano', 'Basse', 'Percussions'], chips: ['Ajouter une phrase mélodique', 'Ralentir le tempo'], plan: 'Ajouter un clip sur une nouvelle piste.' },
}

function Todo({ label, children, className, onTodo }: TodoProps) {
  return <button type="button" className={className} onClick={() => onTodo(`${label} — écran non prototypé`)}>{children}</button>
}
function Proposal({ title, list, onAccept, onRefuse, id }: { title: string; list: string[]; onAccept: () => void; onRefuse: () => void; id: string }) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => { headingRef.current?.focus() }, [])
  return <section className="proposal" role="region" aria-labelledby={id}>
    <h2 id={id} tabIndex={-1} ref={headingRef}>{title}</h2><ul>{list.map((item, i) => <li key={`${i}-${item}`}>{item}</li>)}</ul>
    <div className="proposal-actions"><button type="button" className="btn" onClick={onRefuse}>Refuser</button><button type="button" className="btn primary" onClick={onAccept}>Accepter</button></div>
  </section>
}

export function App() {
  const [route, setRoute] = useState(() => window.location.hash || '#/')
  const [selectedStudio, setSelectedStudio] = useState('auto')
  const [prompt, setPrompt] = useState('')
  const [proposal, setProposal] = useState(false)
  const [studioProposal, setStudioProposal] = useState(false)
  const [studioPrompt, setStudioPrompt] = useState('')
  const [studioOperations, setStudioOperations] = useState<string[]>([])
  const [activeTool, setActiveTool] = useState(0)
  const [openMenu, setOpenMenu] = useState<'create' | 'prefs' | null>(null)
  const [prefs, setPrefs] = useState<Prefs>(() => {
    try { return { ...defaults, ...JSON.parse(localStorage.getItem('miracraft-prefs') || '{}') } }
    catch { return defaults }
  })
  const [toast, setToast] = useState('')
  const [toastVersion, setToastVersion] = useState(0)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const promptRef = useRef<HTMLTextAreaElement>(null)
  const createButtonRef = useRef<HTMLButtonElement>(null)
  const prefsButtonRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const navigableStudios = studios.filter((item) => item.status !== 'planned')
  const workspaceProjects = useSyncExternalStore(subscribeWorkspaceDocuments, getWorkspaceDocuments, getWorkspaceDocuments)
  const studioId = route.match(/^#\/studio\/([\w-]+)/)?.[1] ?? ''
  const projectParam = new URLSearchParams(route.split('?')[1] ?? '').get('project')
  const projectId = projectParam ?? 'miracraft-demo-project'
  const activeStudio = studios.find((item) => item.id === studioId)
  const studioConfig = activeStudio ? studioTools[activeStudio.id] : undefined
  const projectScopedStudio = activeStudio?.id === 'brand' || activeStudio?.id === 'graphic' || activeStudio?.id === 'product'
  const currentView = studioId && activeStudio && studioConfig ? 'studio' : route === '#/projects' ? 'projects' : route === '#/engine' ? 'engine' : route.startsWith('#/studios') ? 'studios' : 'home'
  const recentByStudio = useMemo(() => workspaceProjects.reduce<Record<string, number>>((acc, item) => {
    for (const mode of new Set(item.pages.map((page) => page.mode))) acc[mode] = (acc[mode] ?? 0) + 1
    return acc
  }, {}), [workspaceProjects])
  const productProjectCount = countLocalProductProjects()
  const productProjects = listLocalProductProjects()
  const workspaceLoadIssue = getWorkspaceLoadIssue()

  const notify = useCallback((message: string) => { setToast(message); setToastVersion((v) => v + 1) }, [])
  useEffect(() => {
    const sync = () => setRoute(window.location.hash || '#/')
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => {
    if (studioId && projectScopedStudio && !projectParam) {
      window.location.hash = `#/studio/${studioId}?project=${encodeURIComponent(makeId('project'))}`
    }
  }, [studioId, projectScopedStudio, projectParam])
  useEffect(() => {
    const root = document.documentElement
    const systemLight = window.matchMedia('(prefers-color-scheme: light)')
    const apply = () => {
      root.dataset.theme = prefs.theme === 'system' ? (systemLight.matches ? 'light' : 'dark') : prefs.theme
      root.dataset.text = prefs.text
      root.dataset.contrast = prefs.contrast
      root.dataset.motion = prefs.motion
    }
    apply()
    try { localStorage.setItem('miracraft-prefs', JSON.stringify(prefs)) } catch { /* storage can be disabled */ }
    const onSystemChange = () => { if (prefs.theme === 'system') apply() }
    systemLight.addEventListener('change', onSystemChange)
    return () => systemLight.removeEventListener('change', onSystemChange)
  }, [prefs])
  useEffect(() => {
    document.title = currentView === 'home' ? 'MIRACraft — Accueil' : currentView === 'studios' ? 'MIRACraft — Studios' : currentView === 'projects' ? 'MIRACraft — Projets' : currentView === 'engine' ? 'MIRACraft — Banc moteur' : `MIRACraft — ${activeStudio?.label ?? 'Studio'}`
    if (route !== '#/' && route !== '') {
      titleRef.current?.focus()
      window.scrollTo({ top: 0 })
    }
  }, [route, currentView, activeStudio?.label])
  useEffect(() => {
    const timer = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timer)
  }, [toastVersion])
  useEffect(() => {
    if (studioId && (!activeStudio || activeStudio.status === 'planned' || !studioConfig)) window.location.hash = '#/studios'
  }, [studioId, activeStudio, studioConfig])
  useEffect(() => {
    if (openMenu) popoverRef.current?.querySelector<HTMLElement>('[role="menuitem"], [aria-checked="true"], button')?.focus()
  }, [openMenu])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && openMenu) {
        setOpenMenu(null)
        ;(openMenu === 'create' ? createButtonRef.current : prefsButtonRef.current)?.focus()
      }
      if (event.key === '/' && currentView === 'studio' && !/INPUT|TEXTAREA/.test((document.activeElement as HTMLElement)?.tagName ?? '')) {
        event.preventDefault(); document.getElementById('dockPrompt')?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [currentView, openMenu])

  const setPref = (key: keyof Prefs, value: string) => setPrefs((old) => ({ ...old, [key]: value } as Prefs))
  const openStudio = (id: string) => { window.location.hash = `#/studio/${id}`; setOpenMenu(null) }
  const createLocalProject = () => { const project = createWorkspaceDocument('Nouveau projet'); window.location.hash = `#/studio/brand?project=${encodeURIComponent(project.id)}` }
  const createProductProject = () => { window.location.hash = `#/studio/product?project=${encodeURIComponent(makeId('project'))}` }
  const chooseStudio = (id: string) => { setSelectedStudio(id); setOpenMenu(null); if (route !== '#/' && route !== '') window.location.hash = '#/'; window.setTimeout(() => promptRef.current?.focus(), 0) }
  const acceptHomeProposal = () => { setProposal(false); setPrompt(''); openStudio(selectedStudio === 'auto' ? 'graphic' : selectedStudio) }
  const submitHome = (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); if (prompt.trim()) setProposal(true) }
  const submitStudio = (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); if (studioPrompt.trim()) setStudioProposal(true) }
  const acceptStudioProposal = () => { if (studioConfig) setStudioOperations((old) => [`${studioConfig.panel.slice(0, -1)} ${old.length + 1}`, ...old]); setStudioPrompt(''); setStudioProposal(false); notify(`Appliqué : modification ${studioOperations.length + 1}`) }
  const chooseStart = (studio: StudioId, text: string) => { setSelectedStudio(studio); setPrompt(text); promptRef.current?.focus() }
  const currentProposal = [
    `Créer un projet éditable dans ${selectedStudio === 'auto' ? 'le studio choisi par l’assistant' : `le studio ${studios.find((item) => item.id === selectedStudio)?.label ?? ''}`}.`,
    'Préparer une structure de départ à partir de votre description.',
    'Rien n’est appliqué sans votre accord, et chaque modification reste réversible.',
  ]
  const configProposal = studioConfig ? [`Demande : « ${studioPrompt.replace(/</g, '&lt;').slice(0, 90)} »`, studioConfig.plan, 'Réversible : bouton Annuler dans la barre du studio.'] : []
  const chipsKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const delta = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[event.key]
    if (!delta) return
    const list = ['auto', ...navigableStudios.map((item) => item.id)]
    const next = (list.indexOf(selectedStudio) + delta + list.length) % list.length
    setSelectedStudio(list[next]); (event.currentTarget.querySelector(`[data-studio="${list[next]}"]`) as HTMLButtonElement | null)?.focus(); event.preventDefault()
  }
  const toggleMenu = (menu: 'create' | 'prefs') => setOpenMenu((old) => old === menu ? null : menu)
  const themeOptions: [string, string][] = [['system', 'Système'], ['light', 'Clair'], ['dark', 'Sombre']]
  const textOptions: [string, string][] = [['md', 'Normal'], ['lg', 'Grand'], ['xl', 'Très grand']]
  const settingGroup = (label: string, key: 'theme' | 'text', options: [string, string][]) => <>
    <div className="menu-label">{label}</div><div className="field"><div className="seg" role="radiogroup" aria-label={label} onKeyDown={(event) => {
      const step = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[event.key]
      if (!step) return
      const options = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button'))
      const next = (options.indexOf(document.activeElement as HTMLButtonElement) + step + options.length) % options.length
      options[next].focus(); options[next].click(); event.preventDefault()
    }}>
      {options.map(([value, caption]) => <button key={value} type="button" role="radio" aria-checked={prefs[key] === value} tabIndex={prefs[key] === value ? 0 : -1} onClick={() => setPref(key, value)}>{caption}</button>)}
    </div></div>
  </>
  const switchSetting = (label: string, key: 'contrast' | 'motion', on: string, off: string) => <button type="button" className="switch" role="switch" aria-checked={prefs[key] === on} onClick={() => setPref(key, prefs[key] === on ? off : on)}>{label}<i /></button>

  return <>
    <MiracraftSprite />
    <a className="skip" href="#main">Aller au contenu</a>
    <div className="app">
      <nav className="rail" aria-label="Navigation principale" data-c="RailNav">
        <a href="#/" aria-label="MIRACraft, accueil"><img className="mark" src="/assets/brand/miracraft-mark.webp" alt="" /></a>
        <button ref={createButtonRef} className="rail-btn create ring" id="createBtn" data-c="CreateButton" aria-haspopup="menu" aria-expanded={openMenu === 'create'} aria-controls="createMenu" aria-label="Créer" onClick={() => toggleMenu('create')}><Icon name="plus" /></button>
        <a className="rail-btn" href="#/" data-route="home" aria-current={currentView === 'home' ? 'page' : undefined}><Icon name="home" />Accueil</a>
        <a className="rail-btn" href="#/studios" data-route="studios" aria-current={currentView === 'studios' || currentView === 'studio' ? 'page' : undefined}><Icon name="grid" />Studios</a>
        <a className="rail-btn" href="#/projects" aria-current={currentView === 'projects' ? 'page' : undefined}><Icon name="folder" />Projets</a>
        <Todo label="Ressources" className="rail-btn" onTodo={notify}><Icon name="layers" />Ressources</Todo>
      </nav>
      <div className="main">
        <header className="topbar">
          <Todo label="Espace de travail" className="ws" onTodo={notify}>Atelier Kora<Icon name="chev" /></Todo>
          <span className="grow" />
          <Todo label="Recherche" className="search" onTodo={notify}><Icon name="search" /><span>Rechercher</span><kbd>⌘K</kbd></Todo>
          <Todo label="Recherche" className="icon-btn" onTodo={notify}><Icon name="search" /></Todo>
          <button ref={prefsButtonRef} className="avatar" id="prefsBtn" aria-haspopup="dialog" aria-expanded={openMenu === 'prefs'} aria-controls="prefs" aria-label="AK, compte et affichage" onClick={() => toggleMenu('prefs')}>AK</button>
        </header>
        <main className={`content${currentView === 'studio' ? ' full' : ''}`} id="main">
          {currentView === 'home' && <div data-view="home">
            <section className="hero" aria-labelledby="h-home">
              <img src="/assets/brand/miracraft-mark.webp" alt="" />
              <h1 className="brand" id="h-home" tabIndex={-1} ref={titleRef}>MIRACraft</h1>
              <p className="lead">Un environnement unique pour imaginer, concevoir et réaliser.</p>
              <form className="prompt ring" id="promptForm" data-c="MIRACraftPrompt" autoComplete="off" onSubmit={submitHome}>
                <label className="sr" htmlFor="prompt">Que voulez-vous créer ?</label>
                <textarea id="prompt" rows={2} placeholder="Décrivez ce que vous voulez créer…" ref={promptRef} value={prompt} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form?.requestSubmit() } }} />
                <div className="prompt-row">
                  <Todo label="Ajout de contexte ou de média" className="attach" onTodo={notify}><Icon name="plus" /></Todo>
                  <div className="chips" role="radiogroup" aria-label="Studio" id="chips" data-c="StudioChips" onKeyDown={chipsKeyDown}>
                    <button type="button" className="chip" role="radio" data-studio="auto" aria-checked={selectedStudio === 'auto'} tabIndex={selectedStudio === 'auto' ? 0 : -1} onClick={() => setSelectedStudio('auto')}>Auto</button>
                    {navigableStudios.map((item) => <button key={item.id} type="button" className="chip" role="radio" data-studio={item.id} aria-checked={selectedStudio === item.id} tabIndex={selectedStudio === item.id ? 0 : -1} onClick={() => setSelectedStudio(item.id)}>{item.label}</button>)}
                  </div>
                  <button type="submit" className="send" id="send" aria-label="Lancer la création" aria-disabled={!prompt.trim()}><Icon name="send" className="i i-send" /><Icon name="spinner" className="i spin" /></button>
                </div>
              </form>
              {proposal && <Proposal title="Proposition de l'assistant" id="h-proposal" list={currentProposal} onRefuse={() => setProposal(false)} onAccept={acceptHomeProposal} />}
            </section>
            <section className="section" aria-labelledby="h-start"><h2 className="sr" id="h-start">Points de départ</h2><div className="starts" id="starts">
              {starts.filter((item) => navigableStudios.some((studio) => studio.id === item.studio)).map((item, index) => <button key={`${item.studio}-${index}`} type="button" className="start" data-c="StartChip" onClick={() => chooseStart(item.studio, item.text)}>{item.text}</button>)}
            </div></section>
            <section className="section" aria-labelledby="h-recent"><h2 id="h-recent">Continuez à créer</h2><div className="grid" id="recent">
              {workspaceProjects.slice(0, 4).map((project) => <a key={project.id} className="card" href={`#/studio/graphic?project=${encodeURIComponent(project.id)}`} data-c="ProjectCard">
                <div className="thumb"><span className="badge">Graphic · Brand</span><Icon name="graphic" /></div><div className="card-body"><div className="card-title">{project.title}</div><div className="card-meta">Projet enregistré sur cet appareil</div></div>
              </a>)}
            </div></section>
          </div>}
          {currentView === 'engine' && <EngineLab />}
          {currentView === 'projects' && <div data-view="projects">
            <div className="page-head"><h1 id="h-projects" tabIndex={-1} ref={titleRef}>Projets</h1><p>Vos créations Brand et Graphic restent réunies dans un même projet.</p><button type="button" className="btn primary" onClick={createLocalProject}><Icon name="plus" />Créer un projet</button></div>
            {workspaceLoadIssue && <p className="page-head" role="alert">{workspaceLoadIssue}</p>}
            <div className="grid">{workspaceProjects.map((project) => <a key={project.id} className="card" href={`#/studio/brand?project=${encodeURIComponent(project.id)}`}><div className="thumb"><span className="badge">Démonstration locale</span><Icon name="brand" /></div><div className="card-body"><div className="card-title">{project.title}</div><div className="card-meta">Enregistré sur cet appareil · {project.pages.length} pages</div></div></a>)}</div>
            <section className="section" aria-labelledby="h-product-projects">
              <div className="page-head"><h2 id="h-product-projects">Product Design</h2><p>Les projets produit ont leurs propres artefacts, validations et handoff.</p><button type="button" className="btn primary" onClick={createProductProject}><Icon name="plus" />Nouveau projet Product Design</button></div>
              {productProjects.length ? <div className="grid">{productProjects.map((project) => <a key={project.projectId} className="card" href={`#/studio/product?project=${encodeURIComponent(project.projectId)}`}><div className="thumb"><span className="badge">Product Design</span><Icon name="product" /></div><div className="card-body"><div className="card-title">{project.title}</div><div className="card-meta">Révision {project.revision} · enregistré sur cet appareil</div></div></a>)}</div> : <p>Aucun projet Product Design pour l’instant.</p>}
            </section>
            <ProjectContainerPanel />
          </div>}
          {currentView === 'studios' && <div data-view="studios"><div className="page-head"><h1 id="h-studios" tabIndex={-1} ref={titleRef}>Studios</h1><p>Chaque studio a ses propres outils. Brand et Graphic partagent le même espace d’édition.</p><a className="btn" href="#/engine">Banc moteur</a></div>
            <div className="studio-grid" id="studioGrid">{studios.map((item) => { const count = item.id === 'product' ? productProjectCount : recentByStudio[item.id] ?? 0; return <a key={item.id} className="studio" href={item.status !== 'planned' ? `#/studio/${item.id}` : '#'} data-c="StudioCard" data-status={item.status} onClick={(event) => { if (item.status === 'planned') { event.preventDefault(); notify(`Espace de création ${item.label} — écran non prototypé`); return } if (item.id === 'product') { event.preventDefault(); createProductProject() } }}>
              <div className="studio-head"><span className="tile"><Icon name={item.icon} /></span><h2>{item.label}</h2>{item.status === 'planned' && <span className="pill">Bientôt</span>}{item.status === 'demo' && <span className="pill" title="Surface de démonstration : aucun moteur branché">Maquette</span>}</div><p>{item.desc}</p>
              <dl><dt>Espace de création</dt><dd>{item.surface}</dd><dt>Vos projets</dt><dd>{count ? `${count} projet${count > 1 ? 's' : ''}` : "Aucun pour l'instant"}</dd></dl>
            </a> })}</div>
          </div>}
          {currentView === 'studio' && projectScopedStudio && !projectParam && <div data-view="studio"><div className="page-head"><h1 tabIndex={-1}>Ouverture du projet…</h1><p>Préparation d’un espace de travail isolé.</p></div></div>}
          {currentView === 'studio' && activeStudio && studioConfig && (!projectScopedStudio || projectParam) && ((activeStudio.id === 'brand' || activeStudio.id === 'graphic')
            ? <StudioWorkspace studio={activeStudio.id} projectId={projectId} onBack={() => { window.location.hash = '#/projects' }} onSwitchStudio={(id) => { window.location.hash = `#/studio/${id}?project=${encodeURIComponent(projectId)}` }} themeChoice={prefs.theme} onThemeChange={(value) => setPref('theme', value)} highContrast={prefs.contrast === 'high'} onHighContrastChange={() => setPref('contrast', prefs.contrast === 'high' ? 'normal' : 'high')} reduceMotion={prefs.motion === 'reduce'} onReduceMotionChange={() => setPref('motion', prefs.motion === 'reduce' ? 'normal' : 'reduce')} textSize={prefs.text} onTextSizeChange={(value) => setPref('text', value)} />
            : activeStudio.id === 'product'
              ? <ProductStudio projectId={projectId} onBack={() => { window.location.hash = '#/projects' }} themeChoice={prefs.theme} highContrast={prefs.contrast === 'high'} reduceMotion={prefs.motion === 'reduce'} textSize={prefs.text} />
            : <div data-view="studio"><div className="sv">
            <header className="sv-bar"><a className="ibtn" href="#/studios" aria-label="Retour aux studios"><Icon name="x-back" /></a><h1 id="h-studio" tabIndex={-1} ref={titleRef}>{activeStudio.label}</h1><span className="sub">— Nouveau projet</span>
              <button className="ibtn" id="undo" aria-label="Annuler la dernière modification" disabled={!studioOperations.length} onClick={() => setStudioOperations((old) => old.slice(1))}><Icon name="x-undo" /></button>
              <Todo label="Export" className="btn" onTodo={notify}><span className="sr">Exporter</span><span aria-hidden="true">Exporter</span></Todo>
            </header>
            <div className="sv-work"><div className="sv-tools" id="svTools" role="toolbar" aria-label="Outils">{studioConfig.tools.map(([tool, label], index) => <button key={tool} type="button" className="tool" aria-pressed={activeTool === index} aria-label={label} title={label} onClick={() => setActiveTool(index)}><Icon name={`x-${tool}`} /></button>)}</div>
              <div className="sv-canvas" id="svCanvas" role="region" aria-label="Surface de création"><div className="surf">
                {activeStudio.id === 'animation' && <><div className="stage"><b className="ball" /></div><div className="tl"><div className="tr"><span>Logo</span><div className="kf">{[5, 60, ...studioOperations.map((_, i) => 12 + i * 17 % 75)].map((left, i) => <i className="kd" key={i} style={{ left: `${left}%` }} />)}</div></div><div className="tr"><span>Fond</span><div className="kf" /></div><i className="ph" /></div></>}
                {activeStudio.id === 'music' && <div className="tl">{['Piano', 'Basse', 'Percussions'].map((track, i) => <div className="tr" key={track}><span>{track}</span><div className="kf">{(i === 0 ? [4, 44] : i === 1 ? [12, 58] : [23]).map((left) => <i className="clip" key={left} style={{ left: `${left}%`, width: '24%' }} />)}{studioOperations.map((_, index) => <i className="clip" key={`new-${index}`} style={{ left: `${index * 19 % 60}%`, width: '18%' }} />)}</div></div>)}</div>}
                {studioOperations.map((item, index) => <span className="sr" key={`${item}-${index}`}>{item}</span>)}
              </div></div>
              <aside className="sv-panel" aria-label="Historique et éléments"><h2 id="svPanelT">{studioConfig.panel}</h2><div id="svRows">{[...studioOperations, ...studioConfig.rows].map((row, index) => <div className={`row${index < studioOperations.length ? ' new' : ''}`} key={`${row}-${index}`}>{row}</div>)}</div></aside>
            </div>
            <div className="dock" data-c="AgentDock">{studioProposal && <Proposal title="Proposition de l'agent" id="h-dockp" list={configProposal} onRefuse={() => setStudioProposal(false)} onAccept={acceptStudioProposal} />}
              <div className="dock-chips" id="dockChips">{studioConfig.chips.map((chip) => <button key={chip} type="button" className="start" onClick={() => setStudioPrompt(chip)}>{chip}</button>)}</div>
              <form className="prompt ring" id="dock" autoComplete="off" onSubmit={submitStudio}><label className="sr" htmlFor="dockPrompt">Demander à l'agent</label>
                <textarea id="dockPrompt" rows={1} placeholder={`Demandez à l'agent ${activeStudio.label}…`} value={studioPrompt} onChange={(event) => setStudioPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit() } }} />
                <div className="prompt-row"><Todo label="Ajout de contexte ou de média" className="attach" onTodo={notify}><Icon name="plus" /></Todo><span className="chips" aria-hidden="true" /><button type="submit" className="send ring" id="dockSend" aria-label="Envoyer à l'agent" aria-disabled={!studioPrompt.trim()}><Icon name="send" className="i i-send" /><Icon name="spinner" className="i spin" /></button></div>
              </form>
            </div>
          </div></div>)}
        </main>
      </div>
    </div>

    {openMenu === 'create' && <><button className="popover-scrim" aria-label="Fermer le menu" onClick={() => setOpenMenu(null)} /><div ref={popoverRef} className="menu" id="createMenu" role="menu" aria-label="Créer" data-c="CreateMenu" onKeyDown={(event) => {
      const direction = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
      if (!direction) return
      const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'))
      const index = items.indexOf(document.activeElement as HTMLElement)
      items[(index + direction + items.length) % items.length]?.focus(); event.preventDefault()
    }}>
      <button className="menu-item" role="menuitem" onClick={() => chooseStudio('auto')}><Icon name="auto" />Laisser l'assistant choisir</button><div className="menu-sep" role="separator" />
      {navigableStudios.map((item) => <button key={item.id} className="menu-item" role="menuitem" onClick={() => chooseStudio(item.id)}><Icon name={item.icon} />{item.label}</button>)}
    </div></>}
    {openMenu === 'prefs' && <><button className="popover-scrim" aria-label="Fermer les préférences" onClick={() => setOpenMenu(null)} /><div className="menu" id="prefs" role="dialog" aria-label="Affichage et accessibilité" data-c="PrefsPopover">
      {settingGroup('Thème', 'theme', themeOptions)}{settingGroup('Taille du texte', 'text', textOptions)}
      {switchSetting('Contraste élevé', 'contrast', 'high', 'normal')}{switchSetting('Réduire les animations', 'motion', 'reduce', 'normal')}
      <div className="menu-sep" /><Todo label="Aide" className="menu-item" onTodo={notify}><Icon name="help" />Aide</Todo>
    </div></>}
    <div className={`toast${toast ? ' on' : ''}`} id="toast" role="status" aria-live="polite" data-c="Toast">{toast}</div>
  </>
}
