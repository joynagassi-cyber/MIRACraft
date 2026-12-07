/** Enveloppe worker ↔ page : un identifiant, une opération, un corps JSON. */
export const ENGINE_GLUE_URL = '/engine/pkg/mira_engine_figcraft_wasm.js';

export type WorkerOperation = 'handle' | 'describe' | 'fonts' | 'fontsManifest' | 'cancel';

/** `cancel` porte `{ target: id }` : le worker refuse d'exécuter une requête encore en file. */

export interface WorkerRequest {
  id: number;
  operation: WorkerOperation;
  body?: unknown;
}

export type WorkerResponse =
  | { id: number; ok: true; body: unknown }
  | { id: number; ok: false; error: string };
