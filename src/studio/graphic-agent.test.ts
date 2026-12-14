import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveGraphicObjectForRelease } from './brand-system.ts';
import { createBrandSystemFromIntent } from './brand-agent.ts';
import { analyzeGraphicIntent, createGraphicPagesFromIntent } from './graphic-agent.ts';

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
