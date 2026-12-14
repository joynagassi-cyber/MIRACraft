import assert from 'node:assert/strict'
import test from 'node:test'
import { sha256Hex } from '../engines/container.ts'
import { memoryAssetStorage } from '../workspace/asset-store.ts'
import { canonicalJson } from '../workspace/revision-store.ts'
import { ProductProjectStore, ProductStoreError } from './product-store.ts'
import { createEmptyProductProject } from './product-model.ts'

const brandRef = { brandSystemId: 'brand-store-test', brandReleaseId: 'brand-release-draft', mode: 'pinned' as const }

test('le store produit sauvegarde, recharge et détecte les conflits de révision', async () => {
  const storage = memoryAssetStorage()
  const store = new ProductProjectStore(storage)
  const initial = await store.ensure('store-test', brandRef)
  assert.equal(initial.revision, 1)
  assert.equal((await store.load('store-test'))?.id, initial.id)
  const next = { ...initial, title: 'Titre modifié', revision: 2 }
  const result = await store.save(next, 1)
  assert.equal(result.status, 'saved')
  assert.equal((await store.load('store-test'))?.title, 'Titre modifié')
  await assert.rejects(() => store.save({ ...initial, revision: 2 }, 1), (error) => error instanceof ProductStoreError && error.code === 'REVISION_CONFLICT')
})

test('le store refuse un document corrompu au lieu de l’écraser', async () => {
  const storage = memoryAssetStorage({ 'product/corrupt': '{not-json' })
  const store = new ProductProjectStore(storage)
  await assert.rejects(() => store.load('corrupt'), (error) => error instanceof ProductStoreError && error.code === 'CORRUPT_STORAGE')
})

test('le store vérifie l’empreinte du projet stocké', async () => {
  const storage = memoryAssetStorage()
  const store = new ProductProjectStore(storage)
  const project = createEmptyProductProject('tamper', brandRef)
  await storage.set('product/tamper', JSON.stringify({ sha256: '0'.repeat(64), project }))
  await assert.rejects(() => store.load('tamper'), (error) => error instanceof ProductStoreError && error.code === 'CORRUPT_STORAGE')
})


test('le store accepte un enregistrement antérieur avant les champs de validation versionnée', async () => {
  const storage = memoryAssetStorage()
  const store = new ProductProjectStore(storage)
  const project = createEmptyProductProject('legacy-store', brandRef)
  const legacy = structuredClone(project) as unknown as Record<string, unknown>
  delete legacy.humanReviews
  legacy.validationRuns = [{
    id: 'val-legacy', revision: project.revision, createdAt: '2026-12-11T10:00:00.000Z', status: 'passed', checks: [], provenance: 'validated_result',
  }]
  const sha256 = sha256Hex(new TextEncoder().encode(canonicalJson(legacy)))
  await storage.set('product/legacy-store', JSON.stringify({ sha256, project: legacy }))

  const loaded = await store.load('legacy-store')
  assert.ok(loaded)
  assert.deepEqual(loaded.humanReviews, [])
  assert.equal(loaded.validationRuns[0].engineVersion, 'product-validation/legacy')
  assert.deepEqual(loaded.validationRuns[0].warnings, [])
})
