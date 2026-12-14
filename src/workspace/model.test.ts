import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createAgentPatch, createDemoDocument } from './model.ts';

test('une modification ciblée du titre produit un patch de texte éditable', () => {
  const page = createDemoDocument().pages[0];
  const patch = createAgentPatch('Change le titre en « Nouveau titre »', page, undefined);
  assert.equal(patch.kind, 'update');
  if (patch.kind !== 'update') return;
  assert.equal(patch.changes.text, 'Nouveau titre');
  assert.equal(page.objects.find((object) => object.id === patch.objectId)?.kind, 'text');
});
