import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ImportRegistry, localStorageStore, memoryStore } from './import-registry.ts';

test('le registre mémorise et relit le projet associé à une clé', async () => {
  const registry = new ImportRegistry(memoryStore());
  assert.equal(await registry.projectFor('doc_a@1'), null);
  await registry.remember('doc_a@1', 'prj_import-00000001');
  assert.equal(await registry.projectFor('doc_a@1'), 'prj_import-00000001');
  assert.equal(await registry.projectFor('doc_a@2'), null);
});

test('un registre préchargé évite un second import', async () => {
  const registry = new ImportRegistry(memoryStore({ 'doc_a@1': 'prj_import-00000001' }));
  assert.equal(await registry.projectFor('doc_a@1'), 'prj_import-00000001');
});

test('sans localStorage le registre retourne null au lieu de lever', () => {
  assert.equal(localStorageStore(), null);
});
