import assert from 'node:assert/strict';
import { test } from 'node:test';
import { memoryAssetStorage } from './asset-store.ts';
import type { GraphicDocument } from './model';
import {
  RevisionStore,
  RevisionStoreError,
  documentHash,
} from './revision-store.ts';

function makeDocument(revision: number, title = 'Projet'): GraphicDocument {
  return {
    id: 'doc_test',
    title,
    revision,
    updatedAt: `2026-12-10T00:00:0${revision}.000Z`,
    pages: [{
      id: 'page_1', name: 'Page', mode: 'graphic', width: 595, height: 842,
      unit: 'px', dpi: 300, background: '#FFFFFF', objects: [],
    }],
    brand: { brief: '', directions: [], palette: [], typography: [], releaseId: 'r', releaseLabel: 'Aurora' },
  };
}

test('le hash canonique ignore l’ordre des clés', () => {
  const document = makeDocument(1);
  const reordered = JSON.parse(JSON.stringify({
    brand: document.brand,
    pages: document.pages,
    updatedAt: document.updatedAt,
    revision: document.revision,
    title: document.title,
    id: document.id,
  })) as GraphicDocument;
  assert.equal(documentHash(document), documentHash(reordered));
});

test('un premier commit crée un snapshot et une entrée de journal', async () => {
  const store = new RevisionStore(memoryAssetStorage());
  const document = makeDocument(1);
  const result = await store.commit({
    projectId: 'p', document, expectedSha256: null, label: 'création', at: '2026-12-10T10:00:00Z',
  });

  assert.equal(result.status, 'committed');
  if (result.status !== 'committed') return;
  assert.equal(result.sha256, documentHash(document));
  assert.deepEqual(await store.load('p'), document);
  const history = await store.history('p');
  assert.equal(history.length, 1);
  assert.equal(history[0].label, 'création');
  assert.equal(history[0].previousSha256, null);
  assert.equal(history[0].at, '2026-12-10T10:00:00Z');
});

test('le second commit chaîne l’empreinte précédente', async () => {
  const store = new RevisionStore(memoryAssetStorage());
  const first = await store.commit({ projectId: 'p', document: makeDocument(1), expectedSha256: null, label: 'création' });
  assert.equal(first.status, 'committed');
  if (first.status !== 'committed') return;

  const second = await store.commit({
    projectId: 'p', document: makeDocument(2, 'Deux'), expectedSha256: first.sha256, label: 'édition',
  });
  assert.equal(second.status, 'committed');
  if (second.status !== 'committed') return;

  const history = await store.history('p');
  assert.equal(history.length, 2);
  assert.equal(history[1].previousSha256, first.sha256);
  assert.deepEqual(await store.load('p'), makeDocument(2, 'Deux'));
});

test('un document inchangé ne crée pas de nouvelle entrée', async () => {
  const store = new RevisionStore(memoryAssetStorage());
  const document = makeDocument(1);
  await store.commit({ projectId: 'p', document, expectedSha256: null, label: 'création' });
  const again = await store.commit({ projectId: 'p', document, expectedSha256: 'stale', label: 'inutile' });

  assert.equal(again.status, 'unchanged');
  assert.equal((await store.history('p')).length, 1);
});

test('une empreinte attendue périmée produit un conflit sans écrasement', async () => {
  const store = new RevisionStore(memoryAssetStorage());
  const first = await store.commit({ projectId: 'p', document: makeDocument(1), expectedSha256: null, label: 'création' });
  assert.equal(first.status, 'committed');
  if (first.status !== 'committed') return;

  const conflict = await store.commit({
    projectId: 'p', document: makeDocument(2, 'Autre'), expectedSha256: 'deadbeef', label: 'édition concurrente',
  });
  assert.equal(conflict.status, 'conflict');
  if (conflict.status !== 'conflict') return;
  assert.equal(conflict.currentSha256, first.sha256);
  assert.equal(conflict.currentRevision, 1);
  assert.deepEqual(await store.load('p'), makeDocument(1));
  assert.equal((await store.history('p')).length, 1);
});

test('ensure amorce l’index une fois puis renvoie l’empreinte existante', async () => {
  const store = new RevisionStore(memoryAssetStorage());
  const seeded = await store.ensure('p', makeDocument(1));
  assert.equal(seeded.seeded, true);
  assert.equal(seeded.matches, true);
  assert.equal(seeded.sha256, documentHash(makeDocument(1)));

  const again = await store.ensure('p', makeDocument(2, 'Autre'));
  assert.equal(again.seeded, false);
  assert.equal(again.matches, false);
  assert.equal(again.sha256, seeded.sha256);
});

test('restore renvoie un snapshot antérieur', async () => {
  const store = new RevisionStore(memoryAssetStorage());
  const first = await store.commit({ projectId: 'p', document: makeDocument(1), expectedSha256: null, label: 'création' });
  assert.equal(first.status, 'committed');
  if (first.status !== 'committed') return;
  await store.commit({ projectId: 'p', document: makeDocument(2, 'Deux'), expectedSha256: first.sha256, label: 'édition' });

  assert.deepEqual(await store.restore(first.sha256), makeDocument(1));
  assert.equal(await store.load('inconnu'), null);
});

test('verify accepte une chaîne saine et détecte un snapshot altéré', async () => {
  const storage = memoryAssetStorage();
  const store = new RevisionStore(storage);
  const first = await store.commit({ projectId: 'p', document: makeDocument(1), expectedSha256: null, label: 'création' });
  assert.equal(first.status, 'committed');
  if (first.status !== 'committed') return;
  assert.deepEqual(await store.verify('p'), { ok: true, issues: [] });

  await storage.set('snapshot/' + first.sha256, JSON.stringify(makeDocument(9, 'Altéré')));
  const report = await store.verify('p');
  assert.equal(report.ok, false);
  assert.ok(report.issues.some((issue) => issue.includes('empreinte invalide')));
  await assert.rejects(
    store.loadSnapshot(first.sha256),
    (error: unknown) => error instanceof RevisionStoreError && error.code === 'INTEGRITY',
  );
});

test('verify détecte une chaîne de journal rompue', async () => {
  const storage = memoryAssetStorage();
  const store = new RevisionStore(storage);
  await store.commit({ projectId: 'p', document: makeDocument(1), expectedSha256: null, label: 'création' });
  const raw = JSON.parse((await storage.get('project/p')) ?? '{}') as { entries: Array<{ previousSha256: string | null }> };
  raw.entries[0].previousSha256 = 'autre';
  await storage.set('project/p', JSON.stringify(raw));

  const report = await store.verify('p');
  assert.equal(report.ok, false);
  assert.ok(report.issues.some((issue) => issue.includes('previousSha256 incohérent')));
});

test('un index corrompu est refusé au lieu d’être écrasé', async () => {
  const storage = memoryAssetStorage();
  const store = new RevisionStore(storage);
  await storage.set('project/p', '{pas du json');
  await assert.rejects(
    store.commit({ projectId: 'p', document: makeDocument(1), expectedSha256: null, label: 'création' }),
    (error: unknown) => error instanceof RevisionStoreError && error.code === 'CORRUPT_INDEX',
  );
});

test('prune conserve les derniers snapshots et laisse une chaîne vérifiable', async () => {
  const store = new RevisionStore(memoryAssetStorage());
  const shas: string[] = [];
  let expected: string | null = null;
  for (let revision = 1; revision <= 5; revision += 1) {
    const result = await store.commit({
      projectId: 'p', document: makeDocument(revision), expectedSha256: expected, label: `édition ${revision}`,
    });
    assert.equal(result.status, 'committed');
    if (result.status !== 'committed') return;
    expected = result.sha256;
    shas.push(result.sha256);
  }

  const removed = await store.prune('p', 2);
  assert.equal(removed, 3);
  const history = await store.history('p');
  assert.equal(history.length, 2);
  assert.equal(history[0].sha256, shas[3]);
  assert.equal(history[0].previousSha256, null);
  assert.deepEqual(await store.load('p'), makeDocument(5));
  assert.deepEqual(await store.verify('p'), { ok: true, issues: [] });
});

test('prune ne supprime pas un snapshot partagé par un autre projet', async () => {
  const storage = memoryAssetStorage();
  const store = new RevisionStore(storage);
  const shared = makeDocument(1, 'Partagé');
  const first = await store.commit({ projectId: 'p', document: shared, expectedSha256: null, label: 'p1' });
  assert.equal(first.status, 'committed');
  if (first.status !== 'committed') return;
  await store.commit({ projectId: 'q', document: shared, expectedSha256: null, label: 'q1' });

  await store.commit({ projectId: 'p', document: makeDocument(2, 'Deux'), expectedSha256: first.sha256, label: 'p2' });
  const third = await store.commit({ projectId: 'p', document: makeDocument(3, 'Trois'), expectedSha256: documentHash(makeDocument(2, 'Deux')), label: 'p3' });
  assert.equal(third.status, 'committed');
  if (third.status !== 'committed') return;

  await store.prune('p', 1);
  assert.deepEqual(await store.load('p'), makeDocument(3, 'Trois'));
  assert.deepEqual(await store.load('q'), shared);
  assert.equal((await store.history('q')).length, 1);
});
