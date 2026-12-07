import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseFontManifest } from './font-manifest.ts';

const manifestPath = new URL(
  '../../../engines/mira-engine-figcraft-wasm/fonts/manifest.json',
  import.meta.url,
);
const fontPath = new URL(
  '../../../engines/mira-engine-figcraft-wasm/fonts/DejaVuSans-subset.ttf',
  import.meta.url,
);

test('le manifeste versionné respecte le schéma et couvre le fichier embarqué', async () => {
  const manifest = parseFontManifest(JSON.parse(readFileSync(manifestPath, 'utf8')));
  const font = manifest.fonts[0];
  const bytes = readFileSync(fontPath);
  assert.equal(font.bytes, bytes.length);
  const { createHash } = await import('node:crypto');
  assert.equal(font.sha256, createHash('sha256').update(bytes).digest('hex'));
  assert.equal(font.family, 'DejaVu Sans');
});

test('le schéma refuse un manifeste hors contrat', () => {
  assert.throws(() => parseFontManifest({ schemaVersion: 2, fonts: [] }));
  assert.throws(() => parseFontManifest({ schemaVersion: 1, fonts: [{ family: 'X' }] }));
});
