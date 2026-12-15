import assert from 'node:assert/strict'
import test from 'node:test'
import type { CanvasObject } from '../workspace/model.ts'
import { GraphicDocumentV1Schema } from './graphic-document.ts'
import { gradientIdFor, linearGradientVector, objectFill, objectOpacity, objectRenderPlan, objectTransform } from './graphic-render.ts'

function makeObject(patch: Partial<CanvasObject> = {}): CanvasObject {
  return {
    id: 'obj-1',
    name: 'Objet',
    kind: 'rect',
    x: 20,
    y: 20,
    width: 60,
    height: 60,
    fill: '#111111',
    stroke: 'none',
    strokeWidth: 0,
    visible: true,
    locked: false,
    ...patch,
  }
}

function documentWithOpacity(opacity: number) {
  return {
    schema: 'miracraft.graphic/1',
    id: 'doc-1',
    title: 'Test',
    revision: 1,
    updatedAt: '2026-12-14T10:00:00.000Z',
    brand: { brief: '', directions: [], palette: [], typography: [], releaseId: 'rel-1', releaseLabel: 'v1' },
    pages: [
      {
        id: 'page-1',
        name: 'Page',
        mode: 'graphic',
        width: 800,
        height: 600,
        unit: 'px',
        dpi: 96,
        background: '#ffffff',
        objects: [makeObject({ opacity })],
      },
    ],
  }
}

test('rotation — un objet tourne autour de son centre, pas de l’origine', () => {
  const object = makeObject({ x: 20, y: 20, width: 60, height: 60, rotation: 90 })
  assert.equal(objectTransform(object), 'rotate(90 50 50)')
  // Sans rotation déclarée, aucun attribut n'est émis (les objets existants restent intacts).
  assert.equal(objectTransform(makeObject({ rotation: 0 })), undefined)
  assert.equal(objectTransform(makeObject({})), undefined)
})

test('opacité — bornée à 0–1 et absente quand l’objet est opaque', () => {
  assert.equal(objectOpacity(makeObject({ opacity: 0.4 })), 0.4)
  assert.equal(objectOpacity(makeObject({ opacity: 1 })), undefined)
  assert.equal(objectOpacity(makeObject({})), undefined)
  // Hors bornes : 3 est ramené à « opaque », donc aucun attribut ; -1 tombe à 0.
  assert.equal(objectOpacity(makeObject({ opacity: 3 })), undefined)
  assert.equal(objectOpacity(makeObject({ opacity: -1 })), 0)
})

test('dégradé — le vecteur linéaire suit l’angle demandé', () => {
  // 0° : gauche → droite.
  assert.deepEqual(linearGradientVector(0), { x1: 0, y1: 0.5, x2: 1, y2: 0.5 })
  // 90° : haut → bas.
  assert.deepEqual(linearGradientVector(90), { x1: 0.5, y1: 0, x2: 0.5, y2: 1 })
  // 180° : droite → gauche.
  assert.deepEqual(linearGradientVector(180), { x1: 1, y1: 0.5, x2: 0, y2: 0.5 })
})

test('dégradé — le remplissage référence une définition unique et les arrêts sont ordonnés', () => {
  const object = makeObject({
    id: 'obj/1',
    gradient: {
      type: 'linear',
      angle: 45,
      stops: [
        { offset: 1, color: '#ffffff' },
        { offset: 0, color: '#000000' },
      ],
    },
  })
  const plan = objectRenderPlan(object)
  assert.equal(plan.gradientId, 'grad-obj-1')
  assert.equal(plan.fill, `url(#${gradientIdFor('obj/1')})`)
  assert.deepEqual(plan.gradient?.stops.map((stop) => stop.offset), [0, 1])
  assert.equal(plan.gradient?.stops[0].color, '#000000')
  // Un dégradé dégénéré (moins de deux arrêts) retombe sur la couleur unie.
  const degenerate = makeObject({ fill: '#123456', gradient: { type: 'linear', angle: 0, stops: [{ offset: 0, color: '#000' }] } })
  assert.equal(objectFill(degenerate), '#123456')
})

test('le schéma de document accepte rotation, opacité et dégradé, et refuse l’opacité hors bornes', () => {
  assert.equal(GraphicDocumentV1Schema.safeParse(documentWithOpacity(0.5)).success, true)
  assert.equal(GraphicDocumentV1Schema.safeParse(documentWithOpacity(1.5)).success, false)
  assert.equal(GraphicDocumentV1Schema.safeParse(documentWithOpacity(-0.2)).success, false)
  const withRotation = documentWithOpacity(0.5)
  withRotation.pages[0].objects[0] = { ...withRotation.pages[0].objects[0], rotation: 12, gradient: { type: 'radial', angle: 0, stops: [{ offset: 0, color: '#fff' }, { offset: 1, color: '#000' }] } }
  assert.equal(GraphicDocumentV1Schema.safeParse(withRotation).success, true)
})
