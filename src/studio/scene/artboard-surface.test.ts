import assert from 'node:assert/strict'
import test from 'node:test'
import { createDemoDocument } from '../../workspace/model.ts'
import type { CanvasObject } from '../../workspace/model.ts'
import { buildScene } from './build-scene.ts'
import {
  escapeXml,
  pageToScreen,
  resolveArtboardStrategy,
  sceneToSvg,
  screenToPage,
  viewportTransform,
} from './artboard-surface.ts'

function sceneWith(objects: CanvasObject[], width = 400, height = 300) {
  const document = createDemoDocument()
  return buildScene({
    ...document,
    pages: [{ ...document.pages[1], id: 'artboard', mode: 'graphic', width, height, dpi: 96, background: '#ffffff', objects }],
  })
}

function base(patch: Partial<CanvasObject>): CanvasObject {
  return { id: 'o', name: 'Objet', kind: 'rect', x: 10, y: 20, width: 100, height: 50, fill: '#3366ff', stroke: 'none', strokeWidth: 0, visible: true, locked: false, ...patch }
}

test('le repli SVG est choisi quand le moteur n’est pas prêt — et il le dit', () => {
  assert.deepEqual(resolveArtboardStrategy('ready'), {
    mode: 'engine',
    notice: null,
    reason: 'Moteur prêt : aperçu rendu par CanvasKit.',
  })
  const loading = resolveArtboardStrategy('loading')
  assert.equal(loading.mode, 'svg')
  assert.match(loading.notice ?? '', /chargement/)
  const missing = resolveArtboardStrategy('unavailable', 'réseau bloqué')
  assert.equal(missing.mode, 'svg')
  assert.match(missing.notice ?? '', /indisponible/)
  assert.match(missing.notice ?? '', /réseau bloqué/)
})

test('aucun état ne produit un repli silencieux', () => {
  for (const state of ['loading', 'unavailable'] as const) {
    const strategy = resolveArtboardStrategy(state)
    assert.equal(strategy.mode, 'svg')
    assert.ok(strategy.notice && strategy.notice.length > 10, `état ${state} sans message`)
  }
})

test('le SVG sort de la même scène et contient ce qu’elle contient', () => {
  const svg = sceneToSvg(sceneWith([
    base({ id: 'r', x: 10, y: 20, width: 100, height: 50, fill: '#112233' }),
    base({ id: 'e', kind: 'ellipse', x: 200, y: 20, width: 80, height: 80, fill: '#ff0000' }),
    base({ id: 't', kind: 'text', x: 20, y: 200, width: 300, height: 60, text: 'A < B & "C"', fontSize: 32 }),
  ]))
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 400 300"/)
  assert.match(svg, /<rect x="0" y="0" width="400" height="300" fill="#ffffff"\/>/)
  assert.match(svg, /<rect x="10" y="20" width="100" height="50" fill="#112233"\/>/)
  assert.match(svg, /<ellipse cx="240" cy="60" rx="40" ry="40" fill="#ff0000"\/>/)
  // Le texte est échappé : un titre ne peut pas casser le document.
  assert.match(svg, /A &lt; B &amp; &quot;C&quot;/)
  assert.ok(!svg.includes('A < B'), 'le texte n’est pas échappé')
})

test('rotation, opacité, dégradé et objets masqués sont respectés', () => {
  const svg = sceneToSvg(sceneWith([
    base({ id: 'rot', x: 100, y: 100, width: 50, height: 50, rotation: 30, opacity: 0.5 }),
    base({
      id: 'grad',
      x: 0,
      y: 0,
      width: 200,
      height: 100,
      gradient: { type: 'linear', angle: 0, stops: [{ offset: 0, color: '#000000' }, { offset: 1, color: '#ffffff' }] },
    }),
    base({ id: 'hidden', visible: false, fill: '#00ff00' }),
  ]))
  assert.match(svg, /transform="rotate\(30 125 125\)"/)
  assert.match(svg, /opacity="0\.5"/)
  assert.match(svg, /<linearGradient id="grad-grad" x1="0%" y1="50%" x2="100%" y2="50%">/)
  assert.match(svg, /fill="url\(#grad-grad\)"/)
  assert.ok(!svg.includes('#00ff00'), 'un objet masqué a été rendu')
})

test('le SVG porte un filtre par étape, dans l’ordre de la pile', () => {
  const svg = sceneToSvg(sceneWith([
    base({
      id: 'regle',
      adjust: [
        { kind: 'saturation', amount: -1 },
        { kind: 'levels', black: 0.1, white: 0.9, gamma: 1 },
        { kind: 'contrast', amount: 0.3 },
      ],
    }),
  ]))
  assert.match(
    svg,
    /<filter id="adjust-regle" filterUnits="userSpaceOnUse" x="0" y="0" width="400" height="300" color-interpolation-filters="sRGB">/,
  )
  assert.match(svg, /<g filter="url\(#adjust-regle\)">/)
  const body = svg.match(/<filter id="adjust-regle"[^>]*>(.*?)<\/filter>/)?.[1] ?? ''
  assert.match(body, /<feColorMatrix type="saturate" values="0"\/>/)
  assert.equal(body.match(/<feComponentTransfer>/g)?.length, 2)
  // L'ordre de la pile est l'ordre des primitives : saturation, niveaux, contraste.
  assert.ok(body.indexOf('feColorMatrix') < body.indexOf('feComponentTransfer'))
})

test('un calque sans réglage ne porte pas de filtre', () => {
  const svg = sceneToSvg(sceneWith([base({ id: 'nu' })]))
  assert.ok(!svg.includes('<filter'), 'un filtre est émis sans réglage')
})

test('une scène vide produit quand même un SVG valide', () => {
  const svg = sceneToSvg(sceneWith([]))
  assert.match(svg, /^<svg /)
  assert.match(svg, /<\/svg>$/)
  assert.ok(!svg.includes('<defs>'), 'des defs vides sont émis')
})

test('écran et page se convertissent dans les deux sens', () => {
  const transform = viewportTransform(150, 40, -25)
  assert.equal(transform.scale, 1.5)
  for (const point of [{ x: 0, y: 0 }, { x: 137, y: 89 }, { x: 400, y: 300 }]) {
    const round = pageToScreen(screenToPage(point, transform), transform)
    assert.ok(Math.abs(round.x - point.x) < 1e-9 && Math.abs(round.y - point.y) < 1e-9)
  }
  // Zoom borné : ni 0 ni l'infini, sinon l'artboard disparaît.
  assert.equal(viewportTransform(0).scale, 0.05)
  assert.equal(viewportTransform(99999).scale, 8)
})

test('escapeXml neutralise les cinq caractères qui cassent un attribut', () => {
  assert.equal(escapeXml('<&>"\''), '&lt;&amp;&gt;&quot;&apos;')
})
