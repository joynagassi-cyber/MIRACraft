// Parcours réel de la page « Banc moteur » : création, texte, aperçu, journal.
//
//   scripts/build-wasm.sh
//   node scripts/smoke/engine-lab-smoke.mjs
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '../..');
const server = await createServer({
  root,
  server: { port: 5200, strictPort: true, host: '127.0.0.1' },
  logLevel: 'error',
});
await server.listen();
const { port } = server.httpServer.address();

try {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
    args: ['--no-sandbox'],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on('pageerror', (error) => console.log('[pageerror]', error.message));
  await page.goto(`http://127.0.0.1:${port}/#/engine`);
  await page.getByText(/état : ready/).waitFor({ timeout: 300_000 });

  await page.getByRole('button', { name: 'Nouveau document' }).click();
  const stage = page.getByRole('img', { name: /Aperçu \d+×\d+/ });
  await stage.waitFor({ timeout: 120_000 });
  const emptyPreview = await stage.getAttribute('src');

  await page.getByRole('button', { name: 'Ajouter le texte' }).click();
  await page.getByText(/révision 1/).waitFor({ timeout: 120_000 });
  await page.waitForFunction(
    (previous) => {
      const image = document.querySelector('.engine-lab__stage img');
      return image !== null && image.getAttribute('src') !== previous;
    },
    emptyPreview,
    { timeout: 120_000 },
  );
  const withText = await stage.getAttribute('src');

  const log = await page.getByLabel('Journal des requêtes').innerText();
  const meta = await page.locator('.engine-lab__meta').innerText();
  await page.screenshot({ path: '/tmp/engine-lab.png', fullPage: false });
  await browser.close();

  const result = {
    ok: emptyPreview !== withText && log.includes('text.create → ok') && meta.includes('DejaVu Sans'),
    previewChanged: emptyPreview !== withText,
    previewBytes: { empty: emptyPreview?.length ?? 0, withText: withText?.length ?? 0 },
    meta,
    log,
  };
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) process.exitCode = 1;
} finally {
  await server.close();
}
