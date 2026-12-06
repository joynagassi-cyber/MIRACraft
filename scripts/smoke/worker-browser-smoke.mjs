// Vérifie le worker réel : Vite sert l'app, Chromium charge smoke/engine.html,
// le client passe par le Worker et le module wasm.
//
//   scripts/build-wasm.sh
//   node scripts/smoke/worker-browser-smoke.mjs
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { parseEngineDescriptor } from '../../src/engines/contract.ts';

const root = resolve(import.meta.dirname, '../..');
const PORT = 5199;
const vite = spawn('npx', ['vite', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], {
  cwd: root,
  stdio: ['ignore', 'pipe', 'pipe'],
});
const ready = new Promise((done, fail) => {
  const timer = setTimeout(() => fail(new Error('Vite ne répond pas en 60 s')), 60_000);
  vite.stdout.on('data', (chunk) => {
    if (String(chunk).includes('ready in') || String(chunk).includes('Local:')) {
      clearTimeout(timer);
      done();
    }
  });
  vite.stderr.on('data', (chunk) => process.stderr.write(String(chunk)));
  vite.on('exit', (code) => fail(new Error(`Vite a quitté (code ${code})`)));
});

try {
  await ready;
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
    args: ['--no-sandbox'],
  });
  const page = await browser.newPage();
  page.on('pageerror', (error) => console.log('[pageerror]', error.message));
  await page.goto(`http://127.0.0.1:${PORT}/smoke/engine.html`);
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
  if (failures.length) {
    console.error(failures.join('\n'));
    process.exitCode = 1;
  }
} finally {
  vite.kill('SIGTERM');
  setTimeout(() => process.exit(process.exitCode ?? 0), 200).unref();
}
