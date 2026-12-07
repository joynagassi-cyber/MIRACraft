# Spike wasm32 — faisabilité du transport navigateur

**Date :** 2026-12-05
**Branche :** `feat/v1-wasm`
**Objet :** lever le risque n°1 de V1 — la chaîne `mira-engine-figcraft` et ses dépendances
compilent-elles pour `wasm32-unknown-unknown`, et à quel coût en taille ?

## 1. Environnement

| Élément | Valeur |
|---|---|
| Rust | 1.95.0, cible `wasm32-unknown-unknown` ajoutée |
| FigCraft | commit `113ad665e38b` |
| Options | `CARGO_PROFILE_DEV_DEBUG=0`, `-j 2`, `CARGO_TARGET_DIR=engines/figcraft/target` |
| Machine | conteneur 25 Go, 18 Go libres avant build |

## 2. Commandes et résultats

| # | Commande | Résultat |
|---|---|---|
| 1 | `cargo check --target wasm32-unknown-unknown` dans `engines/mira-engine-figcraft` | **succès**, 1 min 12 s, 3 warnings `dead_code` dans `figcraft-engine`, 0 erreur |
| 2 | idem dans `engines/mira-engine-figcraft-wasm` (crate créé ce jour) | **succès**, 21,45 s |
| 3 | `cargo build --release --target wasm32-unknown-unknown` | **succès**, 7 min 17 s |
| 4 | taille du `.wasm` | **35 019 260 octets** brut (33,40 Mio) |
| 5 | `gzip -9` | **10 287 508 octets** (10,29 Mo décimaux, 9,81 Mio) |
| 6 | `wasm-bindgen --target nodejs` | glue généré, `.wasm` réduit à 32 750 713 octets |
| 7 | `node scripts/spike-wasm.mjs` | **exécution réelle** : `describe()` → 1,3 ms, 24 capacités ; scénario complet en 26,6 ms |

Scénario exécuté dans Node (V8, hors navigateur) :

```text
create_document → shape.rectangle → text.create → inspect_document(summary)
→ render_preview(320×200) → export_asset(svg) → export_asset(figcraft) → export_asset(png, ×2)
```

| Sortie | Empreinte SHA-256 (16 premiers caractères) | Taille |
|---|---|---|
| aperçu PNG 320×200 | `14d30bfa3f756f31` | — |
| export SVG | `7860896a8f60d953` | 357 o |
| document `.figcraft` | `dc5c83a2c6d9127d` | 1 108 o |
| export PNG ×2 | `6ee49e7885a48824` | 5 931 o |

Quatre nœuds produits, `text.create` accepté (les paramètres passent par `props`, pas à la racine :
`fontSize` à la racine est refusé — information de contrat utile pour l'interface).

**Déterminisme** : trois exécutions successives donnent les quatre mêmes empreintes ; seules les
mesures de temps et de mémoire varient (`elapsedMs` 26,6 / 26,7 / 78,3 ; RSS 134–135 Mo).

## 3. Imports du module

20 imports, tous fournis par le glue wasm-bindgen :

- `__wbindgen_placeholder__` : 17
- `__wbindgen_externref_xform__` : 3

**Aucun import WASI, `env`, système de fichiers, socket ou thread.** Le module est donc
chargeable dans un navigateur sans hôte supplémentaire ; les dépendances de `figcraft-engine`,
`figcraft-render`, `figcraft-text` et du PDF ne tirent pas d'appel système au link.

## 4. Interprétation

1. **Faisabilité levée.** Le risque « les crates amont ne compilent pas en wasm » est écarté pour
   la cible `wasm32-unknown-unknown`. Aucun patch amont n'est nécessaire à ce stade.
2. **Budget à la limite.** Le seuil G1 de 10 Mo est tenu à 98 % si l'on compte en Mio, mais
   dépassé à 103 % en Mo décimaux. Il faut trancher l'unité dans la porte et passer `wasm-opt -Oz`
   avant de conclure.
3. **Le poids est fonctionnel, pas du gras.** 33 Mio brut couvrent le renderer CPU, le PDF
   (`krilla`), les décodeurs image (dont JPEG XL) et le shaping (`harfrust`, `skrifa`).
4. **Polices non résolues.** `Gateway::new()` appelle `scan_system_fonts_on_demand()`, qui ne fait
   que poser un drapeau ; en navigateur il faudra appeler `figcraft_text::load_font_bytes` avec le
   sous-ensemble embarqué, sinon la mise en page garde `width = 1.0` et les glyphes sont vides.

## 5. Ce que ce spike ne prouve pas

- le cold start, la mémoire d'une session, l'aperçu et l'export **dans un navigateur** (les mesures
  ci-dessus sont Node, pas un navigateur) ;
- le rendu du texte avec des polices embarquées ;
- le comportement sur Safari et sur mobile.

Ces points restent des tâches de V1, pas des acquis.

## 6. Rejeu

```bash
cargo build --release --target wasm32-unknown-unknown -p mira-engine-figcraft-wasm
wasm-bindgen --target nodejs --out-dir /tmp/mira-pkg \
  engines/figcraft/target/wasm32-unknown-unknown/release/mira_engine_figcraft_wasm.wasm
node scripts/spike-wasm.mjs /tmp/mira-pkg/mira_engine_figcraft_wasm.js
```

## 7. Suite immédiate

1. mesurer l'effet de `wasm-opt -Oz` sur la taille gzip ;
2. brancher `load_font_bytes` et vérifier une métrique de texte (largeur non nulle, glyphes) ;
3. porter le même scénario dans un Web Worker et un navigateur réel ;
4. seulement ensuite, ouvrir les mesures navigateur de la porte G1.

## 8. Verdict

**GO technique, budget sous surveillance.** La chaîne compile et ne dépend d'aucun hôte ; la taille
est le seul point qui pourrait faire échouer G1, et `wasm-opt` n'a pas encore été appliqué.

## 9. Complément : optimisation de taille et polices embarquées

### 9.1 `wasm-opt -Oz` (binaryen 132, via npm)

| État | Brut | gzip -9 |
|---|---|---|
| sortie `cargo build --release` | 35 019 260 o | 10 287 508 o (10,29 Mo) |
| après `wasm-opt -Oz` | **26 436 076 o** (−24,5 %) | **9 383 188 o** (−8,8 %) = **9,38 Mo** |

Le budget de 10 Mo est tenu **en décimal** après optimisation (9,38 Mo, 6 % de marge). Le module
optimisé a été ré-instancié et a rejoué le scénario complet : `wasm-opt` ne casse rien.

### 9.2 Polices embarquées

Le scan système est inopérant en wasm. Sous-ensemble produit avec `fontTools` :

```bash
python3 -m fontTools.subset DejaVuSans.ttf \
  --unicodes="U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+0160-0161,U+0178,U+017D-017E,U+2010-2027,U+2030,U+20AC,U+2122" \
  --layout-features="kern,liga" --no-hinting --desubroutinize \
  --output-file=engines/mira-engine-figcraft-wasm/fonts/DejaVuSans-subset.ttf
```

**34 780 octets** (contre 759 720 pour la police complète), licence Bitstream Vera jointe dans
`fonts/LICENSE-DejaVu.txt`. Chargé par `figcraft_text::load_font_bytes` avant la première `Gateway`.

### 9.3 Effet mesuré sur le texte

| Mesure | Sans police | Avec le sous-ensemble |
|---|---|---|
| `font_families()` | `[]` | `["DejaVu Sans"]` |
| bounds de « MIRACraft » à 32 px | `width: 1, height: 38` | **`width: 158, height: 37`** |
| export SVG | 357 o | **3 400 o** (glyphes vectorisés en `<path>`) |
| export PNG ×2 | 5 931 o | **10 358 o** |

Le passage de 357 à 3 400 octets de SVG montre que les contours des glyphes sont réellement
produits : sans police, le texte n'était qu'un rectangle vide.

### 9.4 Taille finale du module

35 054 535 o brut (police incluse), 26 468 502 o après `wasm-opt`, **9402814 o gzip** (mesure `gzip -9 -n`, sans en-tête de date) — soit 9,40 Mo, sous le budget de 10 Mo.

> Reproductibilité du binaire (mesurée le 2026-12-07) : build local 26 486 698 o / 9 411 377 o gzip,
> build CI 26 491 328 o / 9 410 987 o gzip, exports identiques. Le module n'est donc **pas**
> reproductible bit-à-bit ; le rendu l'est. Cause non tranchée (wasm-opt, ordre des sections,
> métadonnées du producteur).

> Chronologie des tailles, pour lever une ambiguïté relevée en revue : 9 402 814 o = état **avant**
> manifeste de polices ; 9 411 377 o = état **après** (§13, vérifié par `npm run check:wasm`) ;
> 9 584 010 o (§10) = octets réellement transférés par le serveur de dev, avec l'encodeur du serveur
> et non `gzip -9 -n` : les trois chiffres ne sont pas comparables entre eux.

### 9.5 Tests ajoutés

`engines/mira-engine-figcraft-wasm/tests/fonts.rs` — deux tests exécutés sur la cible native, donc
sans aucun scan système :

- `embedded_subset_loads_as_dejavu_sans` : le sous-ensemble se charge sous le nom « DejaVu Sans » ;
- `embedded_subset_measures_text` : `width > 50` pour « MIRACraft » à 32 px.

**Toujours non prouvé** : le rendu dans un navigateur, le cold start et la mémoire d'une session
réelle. Les chiffres ci-dessus sont Node/V8.

## 10. Navigateur réel (Chromium 156, headless)

Rejeu : `scripts/build-wasm.sh` puis `node scripts/smoke/wasm-browser-smoke.mjs`. Le script sert
`public/` avec compression gzip, lance Chromium (`/usr/bin/chromium`), exécute le scénario complet
dans la page et échoue si la métrique de texte, les polices ou l'aperçu sont faux.

| Mesure | Valeur |
|---|---|
| import du glue | 27,1 ms |
| instanciation du wasm | 202,6 ms sans compression / **908,2 ms avec gzip** |
| `describe()` | 9,3 ms |
| scénario create → texte → inspect → aperçu → SVG | 118,6 ms |
| **cold start total** (localhost, gzip) | **1 030 ms** |
| octets `.wasm` transférés (gzip, encodeur du serveur de dev) | 9 584 010 (9,58 Mo) |
| largeur du texte | **158 px** (identique à Node) |
| empreinte SVG | `87d0539ae7367405` (identique à Node) |
| `usedJSHeapSize` | 2,2 Mo |

Deux enseignements :

1. **Le rendu navigateur reproduit exactement Node**, empreinte SVG comprise : le renderer CPU ne
   dépend ni de l'hôte ni de la plateforme.
2. **Le coût est dans l'instanciation**, pas dans le scénario : 908 ms pour compiler 26 Mo de wasm
   compressé, contre 119 ms pour tout le travail utile. C'est le levier de la porte G1 (streaming
   compilation, module plus petit, worker préchauffé).

Ce que ces chiffres ne disent pas : la mémoire du module (`usedJSHeapSize` ne compte pas la mémoire
linéaire wasm), le cold start sur un vrai réseau, ni Safari/Firefox.

## 11. Worker et client typés

Le module est désormais atteint depuis l'application par un Web Worker, jamais depuis le fil
principal.

| Fichier | Rôle |
|---|---|
| `src/engines/wasm/protocol.ts` | enveloppe `{id, operation, body}` ; opérations `handle`, `describe`, `fonts` |
| `src/engines/wasm/figcraft.worker.ts` | charge le glue, sérialise les requêtes dans une chaîne de promesses (Gateway non réentrante), renvoie `{id, ok, body}` |
| `src/engines/wasm/client.ts` | `FigcraftWasmClient` : corrélation d'identifiants, délai configurable (30 s), validation Zod des réponses, `dispose()` |

**Piège résolu** : Vite réécrit un `import()` dynamique de chemin absolu en `/engine/pkg/…?import`
et le chargement échoue dans le worker (`net::ERR_ABORTED`). Passer par
`new URL(ENGINE_GLUE_URL, self.location.href).href` produit une URL complète que Vite ne réécrit
plus.

Preuve réelle (`npm run smoke:worker`, Vite + Chromium, `smoke/engine.html`) :

```
ok: true | 24 capacités | engineVersion 0.19.0 | polices ["DejaVu Sans"]
aperçu 320x200 | describe 244,7 ms | scénario 100,1 ms | total 344,8 ms
```

Le descripteur renvoyé par le worker est validé par `parseEngineDescriptor` du contrat TypeScript :
le schéma TS et le moteur Rust s'accordent sur `formats`, `limits` et les 24 capacités.

Les 5 tests unitaires du client utilisent un double de `Worker` — l'API n'existe pas sous Node ;
le chemin réel est couvert par le smoke Chromium ci-dessus.

## 12. Banc moteur dans l'application

Route `#/engine` (lien « Banc moteur » depuis Studios) : `src/pages/EngineLab.tsx`.

- Au montage, un `FigcraftWasmClient` sur worker réel appelle `describe()` ; si `public/engine`
  manque, la page affiche « Moteur wasm absent : lancez `npm run build:wasm` » au lieu de planter.
- Actions : nouveau document, ajout de texte, ajout de rectangle, export SVG téléchargé, aperçu
  PNG re-rendu après chaque commande, journal des réponses et révision courante.
- Toutes les requêtes passent par `parseGatewayRequest` / `parseGatewayResponse` : la page ne peut
  pas envoyer un corps hors contrat.

Parcours vérifié en navigateur (`npm run smoke:lab`, `scripts/smoke/engine-lab-smoke.mjs`) :

```
état : ready | moteur 0.19.0 (24 capacités) | polices DejaVu Sans
aperçu vide 2 626 car. → après text.create 5 750 car. (révision 1)
journal : create_document → ok, render_preview → ok, text.create → ok, render_preview → ok
```

Les scripts de smoke lancent Vite par son API JS (`createServer`), ce qui évite le verrou
`vite:command-lock` laissé par un serveur tué brutalement.

## 13. Manifeste de polices (ADR-034)

Le sous-ensemble n'était qu'un fichier : il devient un **asset adressé par contenu**, avec
provenance et licence, comme l'exige l'ADR-034.

- `engines/mira-engine-figcraft-wasm/fonts/manifest.json` : `schemaVersion: 1`, une entrée
  `DejaVu Sans` (poids 400, style normal, `bytes`, `sha256`, licence + fichier de licence,
  plages Unicode couvertes, recette de sous-ensemble `fontTools.subset`).
- Le crate l'embarque (`include_str!`) et le re-sérialise de façon canonique :
  `fonts_manifest()` → JSON sans mise en forme, ordre de champs fixe, identique à chaque appel.
- Deux tests Rust : l'empreinte déclarée est recalculée sur les octets embarqués (sha2), et la
  sérialisation canonique se relit à l'identique. Deux tests TS : le schéma Zod accepte le
  manifeste versionné et refuse un manifeste hors contrat.
- Côté navigateur, le worker expose `fontsManifest` ; le client le valide par Zod
  (`src/engines/wasm/font-manifest.ts`). `npm run smoke:worker` recalcule le SHA-256 du fichier
  réel et refuse un écart ; la page `#/engine` affiche famille, poids, taille, empreinte et licence.

Preuve : `npm run smoke:worker` → `polices : DejaVu Sans`, manifeste conforme ; `npm run smoke:lab`
→ `DejaVu Sans 400 · 34 780 o · 28ad03c1… · Bitstream Vera Fonts License (DejaVu)`.
Taille du module après ajout : 26 486 698 o brut, **9 411 377 o gzip** (budget 10 Mo tenu).
