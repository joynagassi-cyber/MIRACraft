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
