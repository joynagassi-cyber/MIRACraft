import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sha256Hex } from '../engines/container.ts';
import type { CanvasObject, GraphicDocument } from './model';
import {
  AssetStore,
  AssetStoreError,
  dataUrlFor,
  memoryAssetStorage,
  parseDataUrl,
  referencesIn,
} from './asset-store.ts';

const PNG = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
const PNG_SHA = sha256Hex(PNG);
const PNG_DATA_URL = `data:image/png;base64,${btoa(String.fromCharCode(...PNG))}`;

function image(sha256?: string): CanvasObject {
  return {
    id: 'img', name: 'Photo', kind: 'image', x: 0, y: 0, width: 10, height: 10,
    fill: '', stroke: '', strokeWidth: 0, visible: true, locked: false,
    ...(sha256 ? { asset: { sha256, mimeType: 'image/png', bytes: PNG.length } } : {}),
  };
}

function documentWith(sha256?: string): GraphicDocument {
  return {
    id: 'doc_assets', title: 'Assets', revision: 1, updatedAt: '2026-12-10T00:00:00.000Z',
    pages: [{ id: 'p1', name: 'Page', mode: 'graphic', width: 100, height: 100, unit: 'px', dpi: 96, background: '#fff', objects: [image(sha256)] }],
    brand: { brief: '', directions: [], palette: [], typography: [], releaseId: 'r', releaseLabel: 'r' },
  };
}

test('deux octets identiques donnent un seul asset', async () => {
  const store = new AssetStore(memoryAssetStorage());
  const first = await store.put({ bytes: PNG, mimeType: 'image/png', originalName: 'a.png' });
  const second = await store.put({ bytes: PNG, mimeType: 'image/png', originalName: 'b.png' });

  assert.equal(first.created, true);
  assert.equal(second.created, false);
  assert.equal(first.asset.sha256, PNG_SHA);
  assert.equal(second.asset.sha256, PNG_SHA);
  assert.equal((await store.list()).length, 1);
});

test('une lecture vérifie l’empreinte et refuse un asset corrompu', async () => {
  const storage = memoryAssetStorage();
  const store = new AssetStore(storage);
  const { asset } = await store.put({ bytes: PNG, mimeType: 'image/png' });

  const tampered = { ...asset, data: btoa('corrompu') };
  await storage.set(`asset/${PNG_SHA}`, JSON.stringify(tampered));

  await assert.rejects(store.get(PNG_SHA), (error: unknown) =>
    error instanceof AssetStoreError && error.code === 'INTEGRITY');
});

test('la provenance par défaut est inconnue et bloque la publication', async () => {
  const store = new AssetStore(memoryAssetStorage());
  const { asset } = await store.put({ bytes: PNG, mimeType: 'image/png', originalName: 'photo.png' });

  assert.equal(asset.provenance.origin, 'user');
  assert.equal(asset.provenance.attribution, 'photo.png');
  assert.equal(asset.provenance.license, 'unknown');
  assert.equal(store.canPublish(asset), false);

  const licensed = await store.put({
    bytes: new Uint8Array([1, 2, 3]), mimeType: 'image/png',
    provenance: { origin: 'imported', license: 'CC-BY-4.0' },
  });
  assert.equal(store.canPublish(licensed.asset), true);
});

test('un asset référencé ne peut pas être supprimé, un asset libre oui', async () => {
  const storage = memoryAssetStorage();
  const store = new AssetStore(storage);
  await store.put({ bytes: PNG, mimeType: 'image/png' });

  await assert.rejects(store.remove(PNG_SHA, [documentWith(PNG_SHA)]), (error: unknown) =>
    error instanceof AssetStoreError && error.code === 'IN_USE');
  assert.equal((await store.list()).length, 1);

  await store.remove(PNG_SHA, [documentWith()]);
  assert.equal((await store.list()).length, 0);
});

test('un asset vide est refusé', async () => {
  const store = new AssetStore(memoryAssetStorage());
  await assert.rejects(
    store.put({ bytes: new Uint8Array(), mimeType: 'image/png' }),
    (error: unknown) => error instanceof AssetStoreError && error.code === 'INVALID',
  );
});

test('les data URLs font l’aller-retour et les références sont collectées', async () => {
  const parsed = parseDataUrl(PNG_DATA_URL);
  assert.ok(parsed);
  assert.equal(parsed.mimeType, 'image/png');
  assert.deepEqual(parsed.bytes, PNG);

  const store = new AssetStore(memoryAssetStorage());
  const { asset } = await store.putDataUrl(PNG_DATA_URL, { originalName: 'p.png' });
  assert.equal(dataUrlFor(asset), PNG_DATA_URL);
  assert.equal(await store.getDataUrl(PNG_SHA), PNG_DATA_URL);
  assert.deepEqual([...referencesIn([documentWith(PNG_SHA), documentWith()])], [PNG_SHA]);
});
