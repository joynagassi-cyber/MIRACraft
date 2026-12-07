// Contrôle du module wasm généré : imports bornés à wasm-bindgen, budget de taille.
//   node scripts/check-wasm.mjs [chemin] [budgetOctets]
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const file = resolve(process.argv[2] ?? 'public/engine/mira_engine_figcraft_wasm.wasm');
const budget = Number(process.argv[3] ?? process.env.BUDGET_BYTES ?? 10_000_000);
const failures = [];

if (!existsSync(file)) {
  console.error(`module absent : ${file} (lancer npm run build:wasm)`);
  process.exit(1);
}

const bytes = readFileSync(file);
const imports = WebAssembly.Module.imports(new WebAssembly.Module(bytes));
const foreign = imports.filter((entry) => !entry.module.startsWith('__wbindgen_'));
if (foreign.length) {
  failures.push(`${foreign.length} import(s) hors wasm-bindgen : ${[...new Set(foreign.map((e) => `${e.module}.${e.name}`))].join(', ')}`);
}

const gzip = execFileSync('gzip', ['-9', '-n', '-c', file], { maxBuffer: 64 * 1024 * 1024 }).length;
if (gzip > budget) failures.push(`gzip ${gzip} o > budget ${budget} o`);

console.log(JSON.stringify({
  file,
  bytes: statSync(file).size,
  gzip,
  budget,
  imports: imports.length,
  importModules: [...new Set(imports.map((entry) => entry.module))],
  exports: WebAssembly.Module.exports(new WebAssembly.Module(bytes)).map((entry) => entry.name).slice(0, 12),
}, null, 2));

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
