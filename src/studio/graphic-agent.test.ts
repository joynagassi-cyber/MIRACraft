import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveGraphicObjectForRelease, updateBrandDraft } from './brand-system.ts';
import { createBrandSystemFromIntent } from './brand-agent.ts';
import { analyzeGraphicIntent, createGraphicPagesFromIntent, isGraphicCreationRequest } from './graphic-agent.ts';

const request = "Crée une affiche professionnelle pour annoncer une conférence sur l'entrepreneuriat des jeunes. Style moderne et chaleureux, public cible : étudiants et jeunes entrepreneurs.";

function brand() {
  return createBrandSystemFromIntent('projet-1', 'Je lance une marque de produits naturels moderne et accessible.', '2026-12-11T10:00:00.000Z');
}

test('l’intention Graphic extrait le titre, le public et le format', () => {
  const intent = analyzeGraphicIntent(request);
  assert.equal(intent.kind, 'poster');
  assert.equal(intent.width, 2480);
  assert.equal(intent.height, 3508);
  assert.equal(intent.title, "Conférence sur l'entrepreneuriat des jeunes");
  assert.equal(intent.audience, 'Étudiants et jeunes entrepreneurs');
  assert.equal(intent.style, 'warm');
});

test('une affiche générée reste un document structuré, épinglé et éditable', () => {
  const system = brand();
  let counter = 0;
  const pages = createGraphicPagesFromIntent({
    brandSystem: system,
    releaseId: system.currentReleaseId,
    request,
    idFactory: (prefix) => `${prefix}-${++counter}`,
  });

  assert.equal(pages.length, 1);
  const page = pages[0];
  assert.equal(page.width, 2480);
  assert.equal(page.height, 3508);
  assert.deepEqual(page.brandRef, { brandSystemId: system.id, brandReleaseId: system.currentReleaseId, mode: 'pinned' });
  assert.equal(page.objects.length >= 5, true);

  const title = page.objects.find((object) => object.name === 'Titre');
  const accent = page.objects.find((object) => object.name === 'Accent de marque');
  assert.ok(title && accent);
  assert.match(title.text ?? '', /Conférence sur/);
  assert.equal(title.fontToken, 'font.display');
  assert.equal(title.x + title.width <= accent.x, true);

  const resolved = resolveGraphicObjectForRelease(title, system, page.brandRef?.brandReleaseId);
  assert.equal(resolved.fontFamily, 'Fraunces');
});

test('un format social est produit sans Brand lorsque la demande le précise', () => {
  let counter = 0;
  const pages = createGraphicPagesFromIntent({
    brandSystem: null,
    request: 'Crée un post Instagram chaleureux pour annoncer un atelier.',
    idFactory: (prefix) => `${prefix}-${++counter}`,
  });
  assert.equal(pages[0].width, 1080);
  assert.equal(pages[0].height, 1350);
  assert.equal(pages[0].brandRef, undefined);
  assert.equal(pages[0].objects.find((object) => object.name === 'Titre')?.fontToken, undefined);
});

test('une affiche épinglée ignore les tokens du brouillon non publiés', () => {
  const system = brand();
  const primary = system.tokens.find((token) => token.id === 'color.primary');
  assert.ok(primary);
  const modified = updateBrandDraft(system, {
    tokens: system.tokens.map((token) => token.id === 'color.primary' ? { ...token, value: '#ABCDEF' } : token),
  });
  let counter = 0;
  const pages = createGraphicPagesFromIntent({
    brandSystem: modified,
    releaseId: modified.currentReleaseId,
    request,
    idFactory: (prefix) => `${prefix}-${++counter}`,
  });
  const accent = pages[0].objects.find((object) => object.name === 'Accent de marque');
  assert.ok(accent);
  assert.equal(accent.fill, primary.value);
  assert.notEqual(accent.fill, '#ABCDEF');
});

test('une release inconnue ne retombe pas silencieusement sur la plus récente', () => {
  const system = brand();
  let counter = 0;
  const pages = createGraphicPagesFromIntent({
    brandSystem: system,
    releaseId: system.currentReleaseId,
    request,
    idFactory: (prefix) => `${prefix}-${++counter}`,
  });
  const accent = pages[0].objects.find((object) => object.name === 'Accent de marque');
  assert.ok(accent);
  const unresolved = resolveGraphicObjectForRelease(accent, system, 'release-inconnue');
  assert.equal(unresolved.fill, accent.fill);
  assert.equal(unresolved.fillToken, 'color.primary');
});

test('les demandes génériques produisent un titre de sujet plutôt qu’une instruction', () => {
  assert.equal(analyzeGraphicIntent('Crée une affiche pour une conférence entrepreneuriale.').title, 'Conférence entrepreneuriale');
  assert.equal(analyzeGraphicIntent('Crée une publication sociale pour une campagne éducative.').title, 'Campagne éducative');
  assert.equal(analyzeGraphicIntent('Crée une affiche promotionnelle pour un événement culturel.').title, 'Événement culturel');
});

test('une publication sociale est reconnue comme création Graphic', () => {
  const request = 'Crée une publication sociale pour une campagne éducative sur les sciences.'
  assert.equal(isGraphicCreationRequest(request), true)
  assert.equal(analyzeGraphicIntent(request).kind, 'social')
});

test('le titre ne conserve pas la clause de public destinée à', () => {
  assert.equal(analyzeGraphicIntent('Crée une affiche pour une conférence entrepreneuriale destinée aux jeunes diplômés.').title, 'Conférence entrepreneuriale');
});
