// Import one-way GraphicDocument → FigCraft, exécuté dans le navigateur.
//
//   npm run build:wasm
//   node scripts/smoke/import-browser-smoke.mjs
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '../..');
const server = await createServer({
  root,
  server: { port: 5201, strictPort: true, host: '127.0.0.1' },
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
  await page.goto(`http://127.0.0.1:${port}/smoke/import.html`);
  await page.waitForFunction(() => window.__result !== undefined, null, { timeout: 300_000 });
  const result = await page.evaluate(() => window.__result);
  await browser.close();
  console.log(JSON.stringify(result, null, 2));

  const failures = [];
  if (!result.ok) failures.push(`import en échec : ${result.error ?? JSON.stringify(result.failures)}`);
  if (result.summary?.pageCount !== 2) failures.push(`pages : ${JSON.stringify(result.summary)}`);
  if (result.summary?.nodeCount !== 9) failures.push(`nœuds : ${JSON.stringify(result.summary)} (9 attendus)`);
  if (!result.plan?.losses?.includes('PATH_GEOMETRY_MISSING')) failures.push('perte du tracé non rapportée');
  if (!result.plan?.losses?.includes('DPI_NOT_REPRESENTED')) failures.push('perte du dpi non rapportée');
  if (failures.length) {
    console.error(failures.join('\n'));
    process.exitCode = 1;
  }
} finally {
  await server.close();
}
