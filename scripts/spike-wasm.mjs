// Rejeu du spike wasm32 : charge le glue wasm-bindgen et exécute un aller-retour
// create → rectangle → texte → inspect → aperçu → exports.
//
//   wasm-bindgen --target nodejs --out-dir /tmp/mira-pkg <chemin>/mira_engine_figcraft_wasm.wasm
//   node scripts/spike-wasm.mjs /tmp/mira-pkg/mira_engine_figcraft_wasm.js
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const gluePath = process.argv[2];
if (!gluePath) {
  console.error('usage : node scripts/spike-wasm.mjs <chemin vers le glue wasm-bindgen .js>');
  process.exit(2);
}
const require = createRequire(import.meta.url);
const engine = require(resolve(gluePath));

let counter = 0;
const call = (operation, documentId, payload, extra = {}) => {
  const body = {
    contractVersion: '1.0.0',
    requestId: `spike_${String(++counter).padStart(3, '0')}`,
    engine: 'figcraft',
    operation,
    payload,
    ...extra,
  };
  if (documentId) body.documentId = documentId;
  return JSON.parse(engine.handle(JSON.stringify(body)));
};

const started = performance.now();
const descriptor = JSON.parse(engine.describe());
call('create_document', 'doc_spike', { title: 'Affiche', width: 640, height: 400, unit: 'px', colorProfile: 'srgb' });
call('execute_command', 'doc_spike', {
  commandId: 'shape.rectangle',
  params: { x: 10, y: 10, width: 100, height: 60, props: { fill: '#2563EB' } },
}, { expectedRevision: 0 });
const text = call('execute_command', 'doc_spike', {
  commandId: 'text.create',
  params: { x: 20, y: 120, text: 'MIRACraft', props: { fontSize: 32, fill: '#111827' } },
}, { expectedRevision: 1 });
const summary = call('inspect_document', 'doc_spike', { view: 'summary' });
const preview = call('render_preview', 'doc_spike', { maxWidth: 320, maxHeight: 200, format: 'png', background: '#FFFFFF' });
const svg = call('export_asset', 'doc_spike', { format: 'svg' });
const native = call('export_asset', 'doc_spike', { format: 'figcraft' });
const png2x = call('export_asset', 'doc_spike', { format: 'png', scale: 2 });
const elapsed = +(performance.now() - started).toFixed(1);

const report = {
  contractVersion: descriptor.contractVersion,
  engine: descriptor.engine,
  capabilities: descriptor.capabilities.length,
  text: text.status,
  nodes: summary.result?.nodeCount,
  preview: preview.status === 'ok' ? `${preview.result.width}x${preview.result.height}` : preview.error?.message,
  sha256: {
    preview: preview.result?.blob?.sha256?.slice(0, 16),
    svg: svg.result?.blob?.sha256?.slice(0, 16),
    figcraft: native.result?.blob?.sha256?.slice(0, 16),
    png2x: png2x.result?.blob?.sha256?.slice(0, 16),
  },
  bytes: {
    svg: svg.result?.blob?.bytes,
    figcraft: native.result?.blob?.bytes,
    png2x: png2x.result?.blob?.bytes,
  },
  elapsedMs: elapsed,
};
console.log(JSON.stringify(report, null, 2));
