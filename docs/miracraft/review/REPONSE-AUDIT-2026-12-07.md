# Réponse à la revue adversariale du 2026-12-07

Le rapport `REVUE-ADVERSARIALE-20261207.md` (commit `5d4c2371e217430b1d53986f42ae23e764652bf2`,
branche `arena/e76caa16-aurora-official`) n'est pas fusionné : cette réponse s'appuie sur son contenu
tel que publié. Elle distingue ce qui a été **corrigé et prouvé**, ce qui reste **ouvert**, et ce que
l'audit a **mal interprété**.

## Constats acceptés et traités

| Constat | Traitement | Preuve rejouable |
|---|---|---|
| **F-02** — le crate wasm n'est pas dans la CI | Job `wasm` : toolchain 1.95 + `wasm32-unknown-unknown`, clone FigCraft épinglé, caches cargo et wasm-bindgen 0.2.130, `cargo test` du crate wasm, `build:wasm`, `check:wasm`, Chromium Playwright, les 4 smokes, artefact du module | `.github/workflows/ci.yml` (job `wasm`) |
| **A3** — taille et imports non vérifiés par un script | `npm run check:wasm` refuse tout import hors `__wbindgen_*` et tout dépassement de budget | 26 486 698 o, 9 411 377 o gzip, 20 imports, 2 modules d'import |
| **F-04** — timeout ≠ annulation | `WorkerQueue` extraite et testée ; `cancel` traité **hors file** ; le client envoie `cancel{target}` au timeout | `worker-core.test.ts` (3 tests), `client.test.ts` |
| **F-03** — import non conforme à ADR-036 | Conteneur `.miracraft` produit (`export_asset` figcraft + manifeste + `packProject`), registre d'idempotence, image PNG réelle et contour prouvés dans le smoke | `npm run smoke:import` : 8 346 o, 2 pages / 9 nœuds avant **et** après réouverture par `open_document`, second import `skipped`, SVG rouvert `stroke-width="3"` |
| **Écart doc** — 81 vs 88 tests | HANDOFF mis à jour avec la chronologie (91 aujourd'hui) | `docs/miracraft/HANDOFF.md` §4 |
| **Écart doc** — trois tailles wasm | Ce n'était pas une contradiction mais une absence de datation : 9 402 814 o (avant manifeste), 9 411 377 o (après), 9 584 010 o (transfert HTTP, encodeur du serveur). Désormais datés et déclarés non comparables | `WASM-SPIKE-2026-12-05.md`, encadré « Chronologie des tailles » |

État après traitement : **91 tests TS**, lint, build, registry et vérificateur docs verts, 4 smokes
verts en local, `check:wasm` vert.

### Job `wasm` observé vert sur GitHub

Run [47936354192](https://github.com/joynagassi-cyber/MIRACraft/actions/runs/47936354192), SHA
`7dc02fe`, 4/4 jobs `success` (23:03:26Z). Dans ce job : `cargo test` du crate wasm, `build:wasm`,
`check:wasm`, installation Chromium, puis **4 smokes verts** (`smoke:wasm`, `smoke:worker`,
`smoke:lab`, `smoke:import`, chacun `"ok": true`), et l'artefact du module est publié. Les preuves
navigateur sont donc désormais **reproductibles par un tiers**, ce qu'elles n'étaient pas.

### Ce que la CI a révélé : le binaire n'est pas reproductible bit-à-bit (A14)

| Environnement | Brut | gzip (`-9 -n`) |
|---|---:|---:|
| Local | 26 486 698 o | 9 411 377 o |
| CI (run ci-dessus) | 26 491 328 o | 9 410 987 o |

Les hash d'exports sont identiques (`85c4988ada41af5e`), donc ce n'est ni le crate ni wasm-bindgen.
La cause n'est **pas tranchée** : candidats = nondéterminisme de `wasm-opt -Oz`, ordre des sections,
métadonnées du producteur. Conséquence assumée : **le rendu est déterministe (empreinte SVG
identique Node/navigateur), le binaire ne l'est pas**. Le budget est tenu dans les deux cas. Un
`SOURCE_DATE_EPOCH` / `--deterministic` de wasm-opt reste à essayer ; l'audit A14 n'est donc que
partiellement clos.

## Constats acceptés et non traités

| Constat | Pourquoi il reste ouvert |
|---|---|
| **F-01** — G1 non prononcée | Vrai. V1 n'est pas clos : Firefox, Safari, Android milieu de gamme, mémoire WASM linéaire, export navigateur et rapport de porte manquent. Le board garde G1 « En revue » ; aucun GO n'est revendiqué |
| **A16** — `ArrayBuffer` transférable | Non fait. Le protocole reste JSON ; l'import image transporte du base64. Chantier de protocole (gateway, worker, client) |
| **F-05** — UX responsive | Non fait et hors de mes changements : l'écart rail 80 px (code et spec) vs 120 px (demande) est antérieur |
| 35 vulnérabilités npm | Non triées ; aucune conclusion de gravité n'est avancée |

## Points où la lecture de l'audit doit être nuancée

1. **« Le rapport d'import contredit ADR-036 »** : non. `v2-import-graphic-2026-12-05.md` présente
   l'import comme un **incrément** et liste l'absence de `.miracraft` et de registre d'idempotence
   dans « Ce qui reste non prouvé ». Le défaut est de l'avoir qualifié d'« import V2 » dans la
   conversation, pas dans la documentation.
2. **« A12/A13 réfutés »** : `stroke.set` et l'image réelle étaient déclarés **non prouvés** par le
   rapport d'import lui-même, pas affirmés — un constat « non prouvé » ne peut pas être « réfuté ».
   Depuis, l'exécution a tranché autrement : `stroke.set` **rejette** `width` (le moteur n'accepte que
   ids/index/paint/color/opacity/visible/blend) ; le contour passe par `node.set {stroke,
   strokeWeight}`. L'ancien plan n'avait jamais été exécuté — l'audit avait raison de ne pas le croire,
   et le smoke l'a démenti en le rejetant.
3. **Horodatage** : l'anomalie (date système 2026-11-30, API GitHub 2026-12-07) est un artefact
   d'environnement, ni explicable ni corrigeable depuis le dépôt ; elle est signalée.
4. **Node 22 vs `>=24.22.3`** : contrainte d'environnement d'audit, pas un défaut du dépôt ; la CI
   épingle 24.22.3.

## Prochaines actions, dans l'ordre

1. Observer le job `wasm` vert sur GitHub (SHA du merge `feat/v1-ci-wasm-cancel`).
2. G1 : rapport de porte versionné (Chrome, Firefox, Safari, Android), mémoire et export ; décision
   du propriétaire, pas une déduction.
3. ~~ADR-036~~ : fait le 2026-12-07 (conteneur, registre, image, contour ; voir tableau).
4. Protocole binaire : `ArrayBuffer` transférable pour les gros blobs, avec test de détachement.
5. Arbitrage UX 80/120 px, puis captures 360/600/900/930/1279/1280 et audit clavier/contraste.
