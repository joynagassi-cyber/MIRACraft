# V1 — FigCraft dans le navigateur : plan d'exécution

**Vague :** V1 — 4 semaines, 2 itérations
**Porte :** G1 (budgets WASM) — prononcée par le propriétaire produit, pas par l'agent
**Branche :** `feat/v1-wasm`
**Décisions :** [ADR-032](../../architecture/v1.7/adr/ADR-032.md) (transport), ADR-031 (socle FigCraft) — **plan historique, hors chemin critique depuis ADR-037**
**État de départ :** gateway natif prouvé (13 + 12 tests, aller-retour stdio déterministe) ;
**aucun WASM, aucune édition navigateur.**

## 1. Résultat attendu

Dans un navigateur, sans serveur de rendu : créer un document A4, ajouter un rectangle, un texte et
une image, déplacer et redimensionner, obtenir un aperçu, exporter PNG et SVG, sauvegarder le
document `.figcraft`, le rouvrir et retrouver **la même empreinte**.

## 2. Ce qui existe et ce qu'il faut ajouter

| Élément | État | Action V1 |
|---|---|---|
| `Gateway` (9 opérations, JSON) | existe, testé | réutiliser tel quel |
| `Gateway::new()` | appelle `figcraft_text::scan_system_fonts_on_demand()` | remplacer par `load_font_bytes` sous feature `wasm` |
| `figcraft_text::load_font_bytes(Vec<u8>) -> Vec<String>` | existe dans le crate amont | charger le sous-ensemble embarqué au démarrage |
| Binaire stdio | existe | conserver comme référence de contrat |
| Crate `mira-engine-figcraft-wasm` | absent | créer |
| Worker navigateur | absent | créer |
| Surface minimale | absente | créer, derrière un feature flag |
| Mesures | absentes | script + rapport |

## 3. Arborescence cible

```text
engines/mira-engine-figcraft-wasm/
  Cargo.toml            # crate-type = ["cdylib","rlib"], deps: mira-engine-figcraft, wasm-bindgen, console_error_panic_hook
  src/lib.rs            # exports wasm-bindgen : init(), handle(&str) -> String, describe() -> String
  src/fonts.rs          # include_bytes! du sous-ensemble + appel load_font_bytes
  src/protocol.rs       # file de requêtes, corrélation id, limites de taille
  tests/contract.rs     # les 12 tests de contrat rejoués côté hôte
web/
  src/engines/figcraft-worker.ts   # Web Worker, transfert ArrayBuffer
  src/engines/figcraft-client.ts   # API typée, promesses, annulation
  src/engines/__tests__/           # tests du protocole (sans WASM)
  scripts/measure-wasm.mjs         # Playwright : taille, cold start, mémoire, aperçu, export
```

## 4. Points durs identifiés (à traiter dans les 3 premiers jours)

> **Spike du 2026-12-05 : risque n°1 levé.** `cargo check` et `cargo build --release` passent pour
> `wasm32-unknown-unknown` (1 min 12 / 7 min 17), le module n'importe rien hors wasm-bindgen et un
> scénario complet s'exécute (24 capacités, aperçu, exports à empreintes stables). Taille : 10,29 Mo
> gzip. Détail et rejeu : [`poc/WASM-SPIKE-2026-12-05.md`](poc/WASM-SPIKE-2026-12-05.md).

1. **`wasm32-unknown-unknown` et `std::fs`** — `figcraft_text` contient des appels `std::fs`
   (indexation des polices). Le crate amont indique que le scan système est inopérant sur le web ;
   la compilation doit être tentée **immédiatement** : si le crate ne compile pas sans `fs`, la
   décision est de patcher une feature `wasm` en amont (fork épinglé) ou de changer de cible.
   C'est le risque n°1 de la vague.
2. **Polices** — sans `load_font_bytes`, `width = 1.0` et glyphes vides. Le sous-ensemble doit
   couvrir latin + latin étendu + chiffres + ponctuation typographique, avec un manifeste
   déterministe et une licence jointe (ADR-034).
3. **Mémoire** — `wasm32` plafonne à 4 Go théoriques ; viser < 1 Go pour une session de 10 min.
4. **Threads** — pas de `rayon` ni de threads ; vérifier que le renderer ne les exige pas.
5. **Déterminisme** — pas d'horloge ni d'aléa dans le rendu ; l'empreinte doit être stable entre
   deux exécutions, comme en natif.

## 5. Protocole worker

```text
main → worker : { "id": 42, "json": "<requête gateway>" }
worker → main : { "id": 42, "json": "<réponse gateway>" }
                | { "id": 42, "error": "..." }      // panne du module, pas une erreur métier
worker → main : { "id": 42, "blob": ArrayBuffer }   // blobs > 64 Ko, transférés
main → worker : { "cancel": 42 }                    // annulation coopérative
```

Règles :

- une seule instance WASM par onglet, créée au premier usage (warm-up mesuré séparément) ;
- file **séquentielle** : une requête à la fois, ordre garanti, aucune réentrance ;
- une réponse d'erreur métier est une réponse gateway normale (`status:"error"`), pas un `error` de
  transport ;
- toute panique du module est capturée (`console_error_panic_hook`) et transformée en `error` de
  transport, jamais en page blanche ;
- aucun type FigCraft ne traverse : le worker ne manipule que des chaînes JSON et des `ArrayBuffer`.

## 6. Surface minimale (feature flag `engine=wasm`)

- plan de travail A4, zoom/pan ;
- rectangle, texte, image (via `import_asset`), sélection, déplacement, redimensionnement ;
- inspecteur minimal (position, taille, remplissage) ;
- boutons aperçu, export PNG, export SVG, sauvegarde `.figcraft`, réouverture ;
- aucun undo multi-documents en V1 : undo/redo du moteur seulement (ADR-033).

## 7. Budgets et protocole de mesure

| Mesure | Seuil G1 | Méthode |
|---|---|---|
| Taille du module | ≤ 10 Mo gzip | taille du `.wasm` après `wasm-opt -Oz`, gzip |
| Cold start | < 3 s desktop, < 6 s mobile | `performance.now()` de `init()` à la première réponse |
| Mémoire session 10 min | < 1 Go | `performance.measureUserAgentSpecificMemory()` si disponible, sinon pages WASM |
| Aperçu A4 | < 200 ms | 30 aperçus, médiane et p95 |
| Export A4 300 DPI | < 10 s | 5 exports, médiane |
| Navigateurs | Chrome, Firefox, Safari, Android milieu de gamme | Playwright + un appareil réel |

Le rapport de mesure est un fichier versionné (`docs/miracraft/integration/v1-measures.json`) plus
un tableau lisible. Un seuil non tenu est un **NO-GO**, pas un « presque ».

## 8. Découpage en 4 semaines

| Semaine | Livrable | Preuve |
|---|---|---|
| 1 | Crate qui compile en `wasm32`, `init` + `describe` répondent | `cargo build --target wasm32-unknown-unknown` + page de test |
| 2 | `handle` couvre `create_document`, `execute_command`, `inspect_document` | aller-retour dans un worker, empreinte comparée au natif |
| 3 | `render_preview`, `export_asset` (PNG/SVG), `open_document`, polices | aperçu et exports dans le navigateur |
| 4 | Surface minimale + mesures + rapport G1 | tableau de mesures complet, revue de porte |

## 9. Checklist de sortie V1

- [ ] `cargo build --target wasm32-unknown-unknown --release` sans `std::fs` résiduel ;
- [ ] `--describe` (ou `describe()`) renvoie les 24 commandes curatées depuis le navigateur ;
- [ ] A4 : créer, éditer, déplacer, redimensionner, aperçu, export PNG, export SVG ;
- [ ] sauvegarde `.figcraft` puis réouverture à empreinte identique ;
- [ ] polices : aucun glyphe vide, aucune largeur à 1.0, licence du sous-ensemble documentée ;
- [ ] deux exécutions consécutives donnent les mêmes empreintes ;
- [ ] mesures relevées sur les quatre navigateurs ;
- [ ] aucun type interne FigCraft dans le bundle exposé ;
- [ ] tests de contrat verts côté hôte et côté worker ;
- [ ] rapport de porte G1 écrit, avec verdict GO ou NO-GO.

## 10. Commandes

```bash
rustup target add wasm32-unknown-unknown
cargo build --target wasm32-unknown-unknown --release -p mira-engine-figcraft-wasm
wasm-bindgen --target web --out-dir web/pkg target/wasm32-unknown-unknown/release/mira_engine_figcraft_wasm.wasm
wasm-opt -Oz -o web/pkg/core_bg.wasm web/pkg/core_bg.wasm
node scripts/measure-wasm.mjs
```

## 11. Risques et parades

| Risque | Probabilité | Parade |
|---|---|---|
| `figcraft_text`/`figcraft_render` ne compilent pas sans `fs`/threads | moyenne | feature `wasm` en amont sur un fork épinglé, décision écrite avant tout contournement |
| Module > 10 Mo | moyenne | `wasm-opt -Oz`, sous-ensemble de polices, découpage des exports PDF |
| Mémoire insuffisante sur mobile | moyenne | limiter la résolution d'aperçu, libérer les documents fermés, mesurer tôt |
| Polices indisponibles ou non licenciées | faible | sous-ensemble Inter/OFL + repli DejaVu documenté |
| Safari lent ou instable | moyenne | mesurer en semaine 3, pas en semaine 4 |

## 12. Hors périmètre V1

Undo multi-moteurs, collaboration, photo, vecteur, D-PATER, import du prototype (V2), auth (V3),
publication. Un item qui déborde est un item de V2, pas une extension silencieuse de V1.
