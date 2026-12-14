import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { BrandDocument } from '../workspace/model.ts';
import { createBrandSystemFromLegacy } from './brand-system.ts';
import { createCampaignPages, isCampaignRequest } from './agent-operations.ts';

const legacy: BrandDocument = {
  brief: 'Café de quartier, chaleureux et artisanal.',
  directions: [],
  palette: [{ name: 'Accent', value: '#0A7C66', role: 'Accent' }],
  typography: [{ name: 'Inter', role: 'Titres' }],
  releaseId: 'brand-release-draft',
  releaseLabel: 'Brouillon',
};

test('la demande de campagne est reconnue sans imposer de fournisseur LLM', () => {
  assert.equal(isCampaignRequest('Crée une campagne avec affiche, post et flyer'), true);
  assert.equal(isCampaignRequest('Décline ce visuel en trois formats'), true);
  assert.equal(isCampaignRequest('Déplace ce cercle de 20 px'), false);
  assert.equal(isCampaignRequest('Crée une publication sociale pour une campagne éducative'), false);
});

test('l’opération crée exactement les trois supports et les épingle à la release', () => {
  const brand = createBrandSystemFromLegacy('p', legacy, { now: '2026-12-11T10:00:00.000Z', releaseId: 'r1' });
  let counter = 0;
  const pages = createCampaignPages({
    brandSystem: brand,
    releaseId: 'r1',
    request: 'Crée une campagne',
    idFactory: (prefix) => `${prefix}-${++counter}`,
  });

  assert.equal(pages.length, 3);
  assert.deepEqual(pages.map((page) => [page.name, page.width, page.height]), [
    ['Affiche A3', 3508, 4961],
    ['Post 1080 × 1350', 1080, 1350],
    ['Flyer A5', 1748, 2480],
  ]);
  for (const page of pages) {
    assert.equal(page.releaseId, 'r1');
    assert.deepEqual(page.brandRef, { brandSystemId: 'brand-p', brandReleaseId: 'r1', mode: 'pinned' });
    assert.equal(page.objects.some((object) => object.fillToken === 'color.primary'), true);
    assert.equal(new Set(page.objects.map((object) => object.id)).size, page.objects.length);
  }
});

test('les identifiants de pages et d’objets sont uniques entre les supports', () => {
  const brand = createBrandSystemFromLegacy('p', legacy, { now: '2026-12-11T10:00:00.000Z', releaseId: 'r1' });
  let counter = 0;
  const pages = createCampaignPages({
    brandSystem: brand,
    releaseId: 'r1',
    request: 'campagne',
    idFactory: (prefix) => `${prefix}-${++counter}`,
  });
  const ids = pages.flatMap((page) => [page.id, ...page.objects.map((object) => object.id)]);
  assert.equal(new Set(ids).size, ids.length);
});

test('une release inconnue est refusée avant toute création', () => {
  const brand = createBrandSystemFromLegacy('p', legacy, { now: '2026-12-11T10:00:00.000Z', releaseId: 'r1' });
  assert.throws(() => createCampaignPages({ brandSystem: brand, releaseId: 'inconnue', request: 'campagne' }));
});
