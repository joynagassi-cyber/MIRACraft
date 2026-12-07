// Un seul point de lancement pour les smokes : /usr/bin/chromium en local,
// ou le Chromium de Playwright (installation CI) quand CHROMIUM_PATH est absent.
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';

export async function launchChromium(options = {}) {
  const explicit = process.env.CHROMIUM_PATH;
  const systemPath = existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined;
  const executablePath = explicit ?? systemPath;
  return chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    args: ['--no-sandbox'],
    ...options,
  });
}
