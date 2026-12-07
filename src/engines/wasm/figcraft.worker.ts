/// <reference lib="webworker" />
import { ENGINE_GLUE_URL, type WorkerRequest, type WorkerResponse } from './protocol.ts';

interface GlueModule {
  default: () => Promise<void>;
  handle: (request: string) => string;
  describe: () => string;
  font_families: () => string;
  fonts_manifest: () => string;
}

const scope = self as unknown as DedicatedWorkerGlobalScope;
let loading: Promise<GlueModule> | null = null;

function load(): Promise<GlueModule> {
  loading ??= (async () => {
    // URL absolue : Vite ne doit pas réécrire l'import du glue (il ajouterait `?import`).
    const href = new URL(ENGINE_GLUE_URL, self.location.href).href;
    const glue = (await import(/* @vite-ignore */ href)) as GlueModule;
    await glue.default();
    return glue;
  })();
  return loading;
}

// Une seule requête à la fois : `handle` est synchrone et la Gateway n'est pas
// réentrante, la chaîne garantit l'ordre d'arrivée.
let queue: Promise<void> = Promise.resolve();

scope.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { id, operation, body } = event.data;
  queue = queue.then(async () => {
    let response: WorkerResponse;
    try {
      const glue = await load();
      const result =
        operation === 'describe'
          ? JSON.parse(glue.describe())
          : operation === 'fonts'
            ? JSON.parse(glue.font_families())
            : operation === 'fontsManifest'
              ? JSON.parse(glue.fonts_manifest())
              : JSON.parse(glue.handle(JSON.stringify(body)));
      response = { id, ok: true, body: result };
    } catch (error) {
      response = { id, ok: false, error: error instanceof Error ? error.message : String(error) };
    }
    scope.postMessage(response);
  });
};
