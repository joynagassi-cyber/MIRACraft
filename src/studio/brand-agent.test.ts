import assert from 'node:assert/strict';
import { test } from 'node:test';
import { memoryAssetStorage } from '../workspace/asset-store.ts';
import { BrandSystemStore, verifyBrandRelease } from './brand-system.ts';
import { analyzeBrandIntent, applyBrandIntent, createBrandSystemFromIntent } from './brand-agent.ts';

const request = 'Je lance une marque de produits naturels destinée aux jeunes consommateurs. Je recherche une identité moderne, accessible et inspirée de la nature.';

test('l’intention de marque extrait un nom, une palette et une typographie', () => {
  const intent = analyzeBrandIntent(request);
  assert.equal(intent.name, 'Produits Naturels');
  assert.equal(intent.palette[0].value, '#2F6B4F');
  assert.equal(intent.typography[0].name, 'Fraunces');
  assert.equal(intent.keywords.includes('nature'), true);
});

test('une marque créée depuis une intention produit une release vérifiable', () => {
  const system = createBrandSystemFromIntent('projet-1', request, '2026-12-11T10:00:00.000Z');
  assert.equal(system.schema, 'miracraft.brand/1');
  assert.equal(system.name, 'Produits Naturels');
  assert.equal(system.releases.length, 1);
  assert.equal(verifyBrandRelease(system.releases[0]), true);
  assert.equal(system.tokens.find((token) => token.id === 'color.primary')?.value, '#2F6B4F');
  assert.equal(system.tokens.find((token) => token.id === 'font.display')?.value, 'Fraunces');
});

test('appliquer une intention à une marque existante ajoute une release sans réécrire l’historique', async () => {
  const storage = memoryAssetStorage();
  const store = new BrandSystemStore(storage);
  const initial = createBrandSystemFromIntent('projet-1', request, '2026-12-11T10:00:00.000Z');
  await store.saveDraft(initial);

  const application = applyBrandIntent(initial, 'projet-1', 'Je lance une marque de cosmétiques bio pour jeunes actifs.', '2026-12-11T11:00:00.000Z');
  assert.equal(application.created, false);
  assert.equal(application.system.releases.length, 2);
  assert.deepEqual(application.system.releases[0], initial.releases[0]);
  assert.equal(verifyBrandRelease(application.system.releases[1]), true);
  assert.equal(application.system.name, 'Cosmétiques Bio');

  await store.saveDraft(application.system);
  const reloaded = await store.load('projet-1');
  assert.equal(reloaded?.releases.length, 2);
  assert.equal(reloaded?.currentReleaseId, application.system.currentReleaseId);
});

test('une marque absente est créée directement', () => {
  const application = applyBrandIntent(null, 'projet-1', request, '2026-12-11T10:00:00.000Z');
  assert.equal(application.created, true);
  assert.equal(application.system.releases.length, 1);
});
