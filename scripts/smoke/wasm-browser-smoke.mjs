// Smoke navigateur réel du module wasm : sert public/ + la page de test, lance
// Chromium et vérifie la métrique de texte, l'aperçu et l'export.
//
//   scripts/build-wasm.sh   (produit public/engine/pkg)
//   node scripts/smoke/wasm-browser-smoke.mjs [--headful]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright-core';

const root = resolve(import.meta.dirname, '../..');
const publicDir = join(root, 'public');
const smokePage = join(root, 'scripts/smoke/wasm-smoke.html');
const MIME = { '.js': 'text/javascript', '.wasm': 'application/wasm', '.html': 'text/html' };

const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  try {
    const file = path === '/smoke.html' ? smokePage : join(publicDir, path);
    let body = await readFile(file);
    const headers = { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' };
    if (/\.(wasm|js)$/.test(file) && /gzip/.test(req.headers['accept-encoding'] ?? '')) {
      body = gzipSync(body, { level: 9 });
      headers['content-encoding'] = 'gzip';
    }
    res.writeHead(200, headers);
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const { port } = server.address();

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
  args: ['--no-sandbox'],
  headless: !process.argv.includes('--headful'),
});
const page = await browser.newPage();
page.on('console', (message) => console.log('[page]', message.type(), message.text()));
page.on('pageerror', (error) => console.log('[pageerror]', error.message));
await page.goto(`http://127.0.0.1:${port}/smoke.html`);
await page.waitForFunction(() => window.__result !== undefined, null, { timeout: 300000 });
const result = await page.evaluate(() => window.__result);

await browser.close();
server.close();
console.log(JSON.stringify(result, null, 2));

const failures = [];
if (!result.ok) failures.push(`scénario en échec : ${result.error ?? 'statut non ok'}`);
if (!(result.textBounds?.width > 50)) failures.push(`largeur du texte suspecte : ${result.textBounds?.width}`);
if (!result.fontFamilies?.includes('DejaVu Sans')) failures.push(`polices : ${JSON.stringify(result.fontFamilies)}`);
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
