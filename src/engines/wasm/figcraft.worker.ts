/// <reference lib="webworker" />
import { ENGINE_GLUE_URL, type WorkerRequest, type WorkerResponse } from './protocol.ts';
import { WorkerQueue } from './worker-core.ts';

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

async function run(operation: WorkerRequest['operation'], body: unknown): Promise<unknown> {
  const glue = await load();
  if (operation === 'describe') return JSON.parse(glue.describe());
  if (operation === 'fonts') return JSON.parse(glue.font_families());
  if (operation === 'fontsManifest') return JSON.parse(glue.fonts_manifest());
  return JSON.parse(glue.handle(JSON.stringify(body)));
}

// Une seule requête à la fois : `handle` est synchrone et la Gateway n'est pas
// réentrante. `cancel` double la file pour être traité immédiatement.
const queue = new WorkerQueue();

scope.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { id, operation, body } = event.data;
  if (operation === 'cancel') {
    const target = Number((body as { target?: number } | undefined)?.target);
    const accepted = queue.cancel(target);
    scope.postMessage({ id, ok: true, body: { cancelled: accepted } } satisfies WorkerResponse);
    return;
  }
  void queue.push(id, () => run(operation, body)).then((outcome) => {
    const response: WorkerResponse =
      outcome.status === 'done'
        ? { id, ok: true, body: outcome.body }
        : {
            id,
            ok: false,
            error: outcome.status === 'cancelled' ? 'requête annulée avant exécution' : outcome.error,
          };
    scope.postMessage(response);
  });
};
