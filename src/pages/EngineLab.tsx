import { useCallback, useEffect, useRef, useState } from 'react'
import { createFigcraftWorker, FigcraftWasmClient } from '../engines/wasm/client'
import { parseGatewayRequest, type GatewayResponse } from '../engines/contract'
import type { FontManifest } from '../engines/wasm/font-manifest'
import './engine-lab.css'

type Status = 'idle' | 'loading' | 'ready' | 'unavailable'

export function EngineLab() {
  const clientRef = useRef<FigcraftWasmClient | null>(null)
  const requestId = useRef(0)
  const [status, setStatus] = useState<Status>('idle')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [documentId, setDocumentId] = useState<string | null>(null)
  const [revision, setRevision] = useState<number | null>(null)
  const [preview, setPreview] = useState<{ src: string; width: number; height: number } | null>(null)
  const [log, setLog] = useState<string[]>([])
  const [text, setText] = useState('MIRACraft')
  const [manifest, setManifest] = useState<FontManifest | null>(null)
  const [engineVersion, setEngineVersion] = useState<string | null>(null)

  useEffect(() => {
    const client = new FigcraftWasmClient(createFigcraftWorker(), 120_000)
    clientRef.current = client
    setStatus('loading')
    Promise.all([client.describe(), client.fontManifest()]).then(
      ([descriptor, fonts]) => {
        setEngineVersion(`${descriptor.engineVersion} (${descriptor.capabilities.length} capacités)`)
        setManifest(fonts)
        setStatus('ready')
      },
      (cause: unknown) => {
        setStatus('unavailable')
        setError(`Module wasm indisponible : ${cause instanceof Error ? cause.message : String(cause)}`)
      },
    )
    return () => client.dispose()
  }, [])

  const send = useCallback(async (operation: string, payload: Record<string, unknown>, docId?: string | null, label?: string) => {
    const client = clientRef.current
    if (!client) return null
    requestId.current += 1
    const body = {
      contractVersion: '1.0.0',
      requestId: `lab_${String(requestId.current).padStart(4, '0')}`,
      engine: 'figcraft',
      operation,
      payload,
      ...(docId ? { documentId: docId } : {}),
    }
    const response: GatewayResponse = await client.request(parseGatewayRequest(body))
    const entry = `${label ?? operation} → ${response.status}${response.status === 'error' ? ` (${response.error.code})` : ''}`
    setLog((lines) => [entry, ...lines].slice(0, 12))
    if (response.status === 'error') setError(response.error.message)
    else setError(null)
    return response
  }, [])

  const refreshPreview = useCallback(async (docId: string) => {
    const response = await send('render_preview', { maxWidth: 640, maxHeight: 400, format: 'png', background: '#FFFFFF' }, docId)
    if (response?.status === 'ok') {
      const result = response.result as { blob: { data: string; mimeType: string }; width: number; height: number }
      setPreview({ src: `data:${result.blob.mimeType};base64,${result.blob.data}`, width: result.width, height: result.height })
    }
  }, [send])

  const createDocument = useCallback(async () => {
    setBusy(true)
    try {
      const id = `doc_lab_${Date.now().toString(36)}`
      const response = await send('create_document', { title: 'Banc moteur', width: 960, height: 600, unit: 'px', colorProfile: 'srgb' }, id)
      if (response?.status !== 'ok') return
      setDocumentId(id)
      setRevision(0)
      setPreview(null)
      await refreshPreview(id)
    } finally {
      setBusy(false)
    }
  }, [send, refreshPreview])

  const addText = useCallback(async () => {
    if (!documentId || !text.trim()) return
    setBusy(true)
    try {
      const response = await send('execute_command', {
        commandId: 'text.create',
        params: { x: 48, y: 120, text: text.trim(), props: { fontSize: 48, fill: '#111827' } },
      }, documentId, 'text.create')
      if (response?.status === 'ok') {
        const result = response.result as { documentRevision?: number }
        setRevision(result.documentRevision ?? null)
        await refreshPreview(documentId)
      }
    } finally {
      setBusy(false)
    }
  }, [documentId, text, send, refreshPreview])

  const addRectangle = useCallback(async () => {
    if (!documentId) return
    setBusy(true)
    try {
      const response = await send('execute_command', {
        commandId: 'shape.rectangle',
        params: { x: 48, y: 40, width: 240, height: 56, props: { fill: '#2563EB' } },
      }, documentId, 'shape.rectangle')
      if (response?.status === 'ok') {
        const result = response.result as { documentRevision?: number }
        setRevision(result.documentRevision ?? null)
        await refreshPreview(documentId)
      }
    } finally {
      setBusy(false)
    }
  }, [documentId, send, refreshPreview])

  const exportSvg = useCallback(async () => {
    if (!documentId) return
    const response = await send('export_asset', { format: 'svg' }, documentId)
    if (response?.status !== 'ok') return
    const result = response.result as { blob: { data: string; mimeType: string } }
    const href = `data:${result.blob.mimeType};base64,${result.blob.data}`
    const link = document.createElement('a')
    link.href = href
    link.download = `${documentId}.svg`
    link.click()
  }, [documentId, send])

  const disabled = busy || status !== 'ready'

  return (
    <div className="page-wrap">
      <header className="page-head">
        <h1>Banc moteur</h1>
        <p>FigCraft en WebAssembly, exécuté dans un worker. Les aperçus viennent du renderer CPU du moteur.</p>
      </header>

      <div className="engine-lab">
        <section className="engine-lab__stage" aria-label="Aperçu du document">
          {preview
            ? <img src={preview.src} alt={`Aperçu ${preview.width}×${preview.height}`} width={preview.width} height={preview.height} />
            : <p className="engine-lab__placeholder">
                {status === 'unavailable' ? 'Moteur wasm absent : lancez `npm run build:wasm`.' : 'Aucun document. Créez-en un pour voir l’aperçu.'}
              </p>}
        </section>

        <aside className="engine-lab__panel">
          <div className="engine-lab__meta">
            <span>état : {status}{busy ? ' · requête en cours' : ''}</span>
            <span>moteur : {engineVersion ?? '—'}</span>
            <span>document : {documentId ?? '—'} · révision {revision ?? '—'}</span>
            <span>polices : {manifest
              ? manifest.fonts.map((font) => `${font.family} ${font.weight} · ${font.bytes.toLocaleString('fr-FR')} o · ${font.sha256.slice(0, 8)}… · ${font.license}`).join(' | ')
              : '—'}</span>
          </div>

          <div className="engine-lab__row">
            <button type="button" className="btn" onClick={createDocument} disabled={disabled}>Nouveau document</button>
            <button type="button" className="btn" onClick={exportSvg} disabled={disabled || !documentId}>Exporter SVG</button>
          </div>

          <div className="engine-lab__row">
            <input value={text} onChange={(event) => setText(event.target.value)} aria-label="Texte à insérer" />
            <button type="button" className="btn" onClick={addText} disabled={disabled || !documentId}>Ajouter le texte</button>
          </div>

          <div className="engine-lab__row">
            <button type="button" className="btn" onClick={addRectangle} disabled={disabled || !documentId}>Ajouter un rectangle</button>
          </div>

          {error && <p className="engine-lab__error" role="alert">{error}</p>}
          {log.length > 0 && <pre className="engine-lab__log" aria-label="Journal des requêtes">{log.join('\n')}</pre>}
        </aside>
      </div>
    </div>
  )
}
