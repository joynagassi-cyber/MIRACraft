import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openProjectContainer } from '../project-file.ts';
import { buildImportedProject, projectIdFor, sha256Hex } from './miracraft-export.ts';

const engine = { version: '0.19.0', commit: '113ad665e38b', craftLibsRev: 'd45308b704a4c60e3538c38294b911ba6fa514f0' };
const canvas = { width: 595, height: 842, unit: 'px' as const, colorProfile: 'srgb' };

test('le conteneur produit se rouvre avec la composition intacte', async () => {
  const documentBytes = new TextEncoder().encode('figcraft-binaire');
  const built = await buildImportedProject({
    title: 'Affiche importée', canvas, documentBytes, engine, sourceKey: 'doc_a@1', now: '2026-12-07T00:00:00Z',
  });

  assert.equal(built.fileName, 'affiche-importee.miracraft');
  assert.equal(built.manifest.documents[0].sha256, await sha256Hex(documentBytes));
  assert.equal(built.manifest.documents[0].bytes, documentBytes.byteLength);

  const reopened = openProjectContainer(built.bytes);
  assert.equal(reopened.ok, true);
  if (!reopened.ok) return;
  assert.deepEqual(reopened.project.files.get('composition/main.figcraft'), documentBytes);
  assert.equal(reopened.project.manifest.projectId, built.manifest.projectId);
  assert.equal(reopened.project.manifest.engines[0].commit, '113ad665e38b');
});

test('la même source donne le même projectId, une autre source non', () => {
  assert.equal(projectIdFor('doc_a@1'), projectIdFor('doc_a@1'));
  assert.notEqual(projectIdFor('doc_a@1'), projectIdFor('doc_a@2'));
  assert.match(projectIdFor('doc_a@1'), /^prj_import-[0-9a-f]{8}$/);
});

test('un aperçu est ajouté au manifeste et au conteneur', async () => {
  const preview = new Uint8Array([137, 80, 78, 71]);
  const built = await buildImportedProject({
    title: 'Avec aperçu', canvas, documentBytes: new Uint8Array([1]), engine, sourceKey: 'doc_b@1', preview: { bytes: preview, width: 64, height: 90 },
  });
  assert.equal(built.manifest.previews.length, 1);
  assert.equal(built.manifest.previews[0].width, 64);
  const reopened = openProjectContainer(built.bytes);
  assert.equal(reopened.ok, true);
  if (!reopened.ok) return;
  assert.deepEqual(reopened.project.files.get('previews/composition-001.png'), preview);
});

test('un horodatage non UTC est refusé par le manifeste', async () => {
  await assert.rejects(
    buildImportedProject({
      title: 'Date locale', canvas, documentBytes: new Uint8Array([1]), engine, sourceKey: 'doc_c@1', now: '2026-12-07 10:00:00',
    }),
  );
});
