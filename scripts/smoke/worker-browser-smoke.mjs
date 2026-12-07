// Vérifie le worker réel : Vite sert l'app, Chromium charge smoke/engine.html,
// le client passe par le Worker et le module wasm.
//
//   scripts/build-wasm.sh
//   node scripts/smoke/worker-browser-smoke.mjs
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { parseEngineDescriptor } from '../../src/engines/contract.ts';

const root = resolve(import.meta.dirname, '../..');
const server = await createServer({
  root,
  server: { port: 5199, strictPort: true, host: '127.0.0.1' },
  logLevel: 'error',
});
await server.listen();
const { port } = server.httpServer.address();

try {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
    args: ['--no-sandbox'],
  });
  const page = await browser.newPage();
  page.on('pageerror', (error) => console.log('[pageerror]', error.message));
  await page.goto(`http://127.0.0.1:${port}/smoke/engine.html`);
  await page.waitForFunction(() => window.__result !== undefined, null, { timeout: 300_000 });
  const result = await page.evaluate(() => window.__result);
  await browser.close();

  const descriptor = result.descriptor ? parseEngineDescriptor(result.descriptor) : null;
  delete result.descriptor;
  console.log(JSON.stringify({ ...result, descriptor: descriptor && { engine: descriptor.engine, capabilities: descriptor.capabilities.length } }, null, 2));

  const failures = [];
  if (!result.ok) failures.push(`scénario en échec : ${result.error ?? 'statut non ok'}`);
  if (!descriptor) failures.push('descripteur absent ou hors contrat TS');
  if (!result.fonts?.includes('DejaVu Sans')) failures.push(`polices : ${JSON.stringify(result.fonts)}`);
  const manifest = result.manifest?.fonts?.[0];
  if (!manifest) failures.push('manifeste de polices absent');
  else {
    const sha = manifest.sha256;
    const bytes = await readFile(new URL(`../../engines/mira-engine-figcraft-wasm/fonts/${manifest.file}`, import.meta.url));
    if (bytes.length !== manifest.bytes) failures.push(`manifeste : ${bytes.length} octets réels vs ${manifest.bytes} déclarés`);
    if (createHash('sha256').update(bytes).digest('hex') !== sha) failures.push('manifeste : empreinte SHA-256 divergente');
    if (!manifest.license || !manifest.licenseFile) failures.push('manifeste : licence manquante');
  }
  if (failures.length) {
    console.error(failures.join('\n'));
    process.exitCode = 1;
  }
} finally {
  await server.close();
}
