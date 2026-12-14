import assert from 'node:assert/strict';
import { test } from 'node:test';
import { memoryAssetStorage } from '../workspace/asset-store.ts';
import type { BrandDocument, GraphicDocument } from '../workspace/model.ts';
import {
  BrandSystemError,
  BrandSystemStore,
  applyReleaseToDocument,
  brandReleaseImpact,
  createBrandSystemFromLegacy,
  findRelease,
  publishBrandRelease,
  releaseHash,
  resolveBrandToken,
  resolveGraphicObjectForRelease,
  updateBrandDraft,
  verifyBrandRelease,
} from './brand-system.ts';

const legacy: BrandDocument = {
  brief: 'Café de quartier, chaleureux et artisanal.',
  directions: ['Chaleureux'],
  palette: [
    { name: 'Accent', value: '#ED6848', role: 'Accent principal' },
    { name: 'Encre', value: '#17181C', role: 'Texte' },
  ],
  typography: [{ name: 'Inter', role: 'Titres' }],
  releaseId: 'brand-release-draft',
  releaseLabel: 'Brouillon initial',
};

function system() {
  return createBrandSystemFromLegacy('projet-1', legacy, {
    now: '2026-12-11T10:00:00.000Z',
    releaseId: 'brand-release-draft',
  });
}

test('la migration crée une release initiale vérifiable et des tokens stables', () => {
  const brand = system();
  assert.equal(brand.schema, 'miracraft.brand/1');
  assert.equal(brand.id, 'brand-projet-1');
  assert.equal(brand.currentReleaseId, 'brand-release-draft');
  assert.equal(brand.releases.length, 1);
  assert.equal(brand.tokens[0].id, 'color.primary');
  assert.equal(brand.tokens[0].value, '#ED6848');
  assert.equal(verifyBrandRelease(brand.releases[0]), true);
  assert.equal(findRelease(brand, 'brand-release-draft').version, '0.1.0');
});

test('publier ajoute une release immuable sans réécrire la précédente', () => {
  const initial = system();
  const before = structuredClone(initial.releases[0]);
  const next = updateBrandDraft(initial, {
    tokens: initial.tokens.map((token) => token.id === 'color.primary' ? { ...token, value: '#0A7C66' } : token),
  });
  const published = publishBrandRelease(next, {
    label: 'Release 1',
    version: '1.0.0',
    releaseId: 'brand-release-1',
    createdAt: '2026-12-11T11:00:00.000Z',
  });

  assert.equal(published.system.releases.length, 2);
  assert.deepEqual(published.system.releases[0], before);
  assert.equal(published.release.snapshot.tokens[0].value, '#0A7C66');
  assert.equal(published.system.currentReleaseId, 'brand-release-1');
  assert.equal(verifyBrandRelease(published.release), true);
});

test('une release publiée ne peut pas être réécrite via le brouillon', async () => {
  const storage = memoryAssetStorage();
  const store = new BrandSystemStore(storage);
  const initial = system();
  await store.saveDraft(initial);
  const published = await store.publish('projet-1', {
    label: 'Release 1',
    version: '1.0.0',
    releaseId: 'brand-release-1',
    createdAt: '2026-12-11T11:00:00.000Z',
  });
  const tampered = {
    ...published.system,
    releases: published.system.releases.map((release, index) => {
      if (index !== 0) return release;
      const { manifestSha256, ...manifest } = release;
      void manifestSha256;
      const rewritten = { ...manifest, label: 'Réécrite' };
      return { ...rewritten, manifestSha256: releaseHash(rewritten) };
    }),
  };

  await assert.rejects(() => store.saveDraft(tampered), (error: unknown) => {
    assert.equal(error instanceof BrandSystemError, true);
    assert.equal((error as BrandSystemError).code, 'IMMUTABLE_RELEASE');
    return true;
  });
});

test('le store accepte l’ajout d’une release sans réécrire les précédentes', async () => {
  const storage = memoryAssetStorage();
  const store = new BrandSystemStore(storage);
  const initial = system();
  await store.saveDraft(initial);
  const published = publishBrandRelease(initial, {
    label: 'Release 1', version: '1.0.0', releaseId: 'brand-release-1', createdAt: '2026-12-11T11:00:00.000Z',
  });
  await store.saveDraft(published.system);
  const reloaded = await store.load('projet-1');
  assert.equal(reloaded?.releases.length, 2);
  assert.deepEqual(reloaded?.releases[0], initial.releases[0]);
});

test('la typographie est résolue à la release épinglée, pas au brouillon', () => {
  const initial = system();
  const object = {
    id: 'text', name: 'Titre', kind: 'text' as const, x: 0, y: 0, width: 100, height: 40,
    fill: '#000000', stroke: 'none', strokeWidth: 0, text: 'Titre', fontSize: 24,
    visible: true, locked: false, fontToken: 'font.display',
  };
  const next = updateBrandDraft(initial, {
    tokens: initial.tokens.map((token) => token.id === 'font.display' ? { ...token, value: 'Fraunces' } : token),
  });
  const published = publishBrandRelease(next, {
    label: 'Release typo', version: '1.0.0', releaseId: 'brand-release-typo', createdAt: '2026-12-11T11:00:00.000Z',
  });

  assert.equal(resolveGraphicObjectForRelease(object, published.system, 'brand-release-draft').fontFamily, 'Inter');
  assert.equal(resolveGraphicObjectForRelease(object, published.system, 'brand-release-typo').fontFamily, 'Fraunces');
});

test('un identifiant de release déjà publié est refusé', () => {
  const published = publishBrandRelease(system(), {
    label: 'Release 1', version: '1.0.0', releaseId: 'brand-release-1', createdAt: '2026-12-11T11:00:00.000Z',
  });
  assert.throws(() => publishBrandRelease(published.system, {
    label: 'Doublon', version: '1.1.0', releaseId: 'brand-release-1', createdAt: '2026-12-11T12:00:00.000Z',
  }), (error: unknown) => (error as BrandSystemError).code === 'DUPLICATE_RELEASE');
});

test('une page épinglée résout la release choisie et ignore le brouillon courant', () => {
  const initial = system();
  const next = updateBrandDraft(initial, {
    tokens: initial.tokens.map((token) => token.id === 'color.primary' ? { ...token, value: '#0A7C66' } : token),
  });
  const published = publishBrandRelease(next, {
    label: 'Release 1', version: '1.0.0', releaseId: 'brand-release-1', createdAt: '2026-12-11T11:00:00.000Z',
  });
  const page = {
    id: 'page', name: 'Page', mode: 'graphic' as const, width: 100, height: 100, unit: 'px' as const, dpi: 300,
    background: '#FFFFFF', releaseId: 'brand-release-draft', objects: [],
  };
  const object = {
    id: 'shape', name: 'Forme', kind: 'ellipse' as const, x: 0, y: 0, width: 10, height: 10,
    fill: '#000000', stroke: 'none', strokeWidth: 0, visible: true, locked: false, fillToken: 'color.primary',
  };

  assert.equal(resolveBrandToken(published.system, page.releaseId, 'color.primary'), '#ED6848');
  assert.equal(resolveBrandToken(published.system, 'brand-release-1', 'color.primary'), '#0A7C66');
  assert.equal(resolveGraphicObjectForRelease(object, published.system, page.releaseId).fill, '#ED6848');
  assert.equal(resolveGraphicObjectForRelease(object, published.system, 'brand-release-1').fill, '#0A7C66');
});

test('appliquer une release met à jour les pages et conserve le mode pinned', () => {
  const initial = system();
  const next = updateBrandDraft(initial, {
    tokens: initial.tokens.map((token) => token.id === 'color.primary' ? { ...token, value: '#0A7C66' } : token),
  });
  const published = publishBrandRelease(next, {
    label: 'Release 1', version: '1.0.0', releaseId: 'brand-release-1', createdAt: '2026-12-11T11:00:00.000Z',
  });
  const document: GraphicDocument = {
    schema: 'miracraft.graphic/1', id: 'doc', title: 'Projet', revision: 1, updatedAt: '2026-12-11T10:00:00.000Z',
    pages: [{
      id: 'page', name: 'Page', mode: 'graphic', width: 100, height: 100, unit: 'px', dpi: 300,
      background: '#FFFFFF', releaseId: 'brand-release-draft', objects: [],
    }],
    brand: legacy,
  };
  const applied = applyReleaseToDocument(document, published.system, 'brand-release-1');
  assert.equal(applied.pages[0].releaseId, 'brand-release-1');
  assert.deepEqual(applied.pages[0].brandRef, {
    brandSystemId: 'brand-projet-1', brandReleaseId: 'brand-release-1', mode: 'pinned',
  });
  assert.equal(applied.revision, 2);
});

test('l’impact liste uniquement les tokens modifiés', () => {
  const initial = system();
  const next = updateBrandDraft(initial, {
    tokens: initial.tokens.map((token) => token.id === 'color.primary' ? { ...token, value: '#0A7C66' } : token),
  });
  const published = publishBrandRelease(next, {
    label: 'Release 1', version: '1.0.0', releaseId: 'brand-release-1', createdAt: '2026-12-11T11:00:00.000Z',
  });
  const impact = brandReleaseImpact(published.system, 'brand-release-draft', 'brand-release-1');
  assert.equal(impact.changed.length, 1);
  assert.equal(impact.changed[0].before.value, '#ED6848');
  assert.equal(impact.changed[0].after.value, '#0A7C66');
});

test('le store persiste et recharge une release publiée', async () => {
  const storage = memoryAssetStorage();
  const store = new BrandSystemStore(storage);
  await store.saveDraft(system());
  await store.publish('projet-1', {
    label: 'Release 1', version: '1.0.0', releaseId: 'brand-release-1', createdAt: '2026-12-11T11:00:00.000Z',
  });
  const reloaded = await new BrandSystemStore(storage).load('projet-1');
  assert.equal(reloaded?.currentReleaseId, 'brand-release-1');
  assert.equal(reloaded?.releases.length, 2);
  assert.equal(reloaded ? verifyBrandRelease(reloaded.releases[1]) : false, true);
});

test('un stockage corrompu est refusé au lieu d’être accepté', async () => {
  const storage = memoryAssetStorage({ 'brand-system/projet-1': '{"schema":"miracraft.brand/1"}' });
  await assert.rejects(() => new BrandSystemStore(storage).load('projet-1'), (error: unknown) => {
    assert.equal(error instanceof BrandSystemError, true);
    assert.equal((error as BrandSystemError).code, 'CORRUPT_STORAGE');
    return true;
  });
});

test('un brand system avec une release courante inconnue est refusé', async () => {
  const store = new BrandSystemStore(memoryAssetStorage());
  await assert.rejects(
    store.saveDraft({ ...system(), currentReleaseId: 'release-inconnue' }),
    (error: unknown) => error instanceof BrandSystemError && error.code === 'INVALID',
  );
});

test('un brand system avec des releases dupliquées est refusé', async () => {
  const store = new BrandSystemStore(memoryAssetStorage());
  const brand = system();
  await assert.rejects(
    store.saveDraft({ ...brand, releases: [...brand.releases, brand.releases[0]] }),
    (error: unknown) => error instanceof BrandSystemError && error.code === 'INVALID',
  );
});

test('un stockage Brand corrompu est conservé et non écrasé par un brouillon', async () => {
  const storage = memoryAssetStorage({ 'brand-system/projet-1': '{pas du json' });
  const store = new BrandSystemStore(storage);
  await assert.rejects(
    store.saveDraft(system()),
    (error: unknown) => error instanceof BrandSystemError && error.code === 'CORRUPT_STORAGE',
  );
  assert.equal(await storage.get('brand-system/projet-1'), '{pas du json');
});
