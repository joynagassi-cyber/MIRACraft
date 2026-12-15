import { useEffect, useMemo, useRef, useState } from 'react'
import wasmUrl from 'canvaskit-wasm/bin/canvaskit.wasm?url'
import { buildScene } from '../studio/scene/build-scene.ts'
import type { Scene } from '../studio/scene/scene.ts'
import { SceneBuildError } from '../studio/scene/scene.ts'
import { loadCanvasKit, renderSceneToRgba } from '../studio/scene/render-canvaskit.ts'
import type { CanvasKit } from 'canvaskit-wasm'
import type { EngineState } from '../studio/scene/artboard-surface.ts'
import { resolveArtboardStrategy, sceneToSvg } from '../studio/scene/artboard-surface.ts'
import type { GraphicDocument } from './model'

/**
 * Artboard rendu par le moteur, avec repli SVG visible.
 *
 * Le repli n'est pas muet : quand le WASM ne charge pas, l'utilisateur voit un
 * message, pas une page blanche. La décision appartient à `artboard-surface.ts`,
 * testée sans navigateur ; ce composant ne fait que l'appliquer.
 */
export function SceneArtboard({
  document,
  pageId,
  className,
}: {
  document: GraphicDocument
  pageId?: string
  className?: string
}) {
  const [state, setState] = useState<EngineState>('loading')
  const [detail, setDetail] = useState<string | undefined>(undefined)
  const [engine, setEngine] = useState<CanvasKit | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  const scene: Scene | null = useMemo(() => {
    try {
      return buildScene(document, pageId ? { pageId } : {})
    } catch (error) {
      if (error instanceof SceneBuildError) return null
      throw error
    }
  }, [document, pageId])

  useEffect(() => {
    let cancelled = false
    loadCanvasKit({ locateFile: (file) => (file.endsWith('.wasm') ? wasmUrl : file) })
      .then((loaded) => {
        if (cancelled) return
        setEngine(loaded)
        setState('ready')
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setState('unavailable')
        setDetail(error instanceof Error ? error.message : String(error))
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !engine || !scene) return
    const rendered = renderSceneToRgba(engine, scene)
    canvas.width = rendered.width
    canvas.height = rendered.height
    const context = canvas.getContext('2d')
    if (!context) return
    const image = new ImageData(new Uint8ClampedArray(rendered.data), rendered.width, rendered.height)
    context.putImageData(image, 0, 0)
  }, [engine, scene])

  const strategy = resolveArtboardStrategy(state, detail)

  if (!scene) {
    return (
      <div className={className} data-artboard-empty="true">
        <p>Aucune page à afficher.</p>
      </div>
    )
  }

  if (strategy.mode === 'svg') {
    const svg = sceneToSvg(scene)
    return (
      <div className={className} data-artboard-mode="svg">
        <img
          src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`}
          alt={`${scene.page.name} — aperçu simplifié`}
          style={{ display: 'block', width: '100%', height: '100%' }}
        />
        <p role="status" data-artboard-notice="true">
          {strategy.notice}
        </p>
      </div>
    )
  }

  return (
    <div className={className} data-artboard-mode="engine">
      <canvas
        ref={canvasRef}
        aria-label={`${scene.page.name} — rendu moteur`}
        style={{ display: 'block', width: '100%', height: '100%' }}
      />
    </div>
  )
}
