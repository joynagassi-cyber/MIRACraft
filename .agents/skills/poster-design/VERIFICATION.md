# Vérification — mesures du 2026-12-19

Environnement : Windows 11 Pro (10.0.26200), Node 22.20.0, Python 3.12.10, Pillow 12.2.0.
Script : `benchmarks/006-poster-design-resources/bench.mjs` (+ `grid_ref.py` qui exécute
`grid_functions.py` upstream pour le calcul de référence). Résultat brut : `result.json`.

## 1. nevertoday/350-layout-compositions (CC-BY-4.0)

| Mesure | Valeur |
|---|---|
| Entrées du catalogue | 350 (IDs uniques : 350) |
| Champs de base complets (id, name, category, subcategory, image, thumbnail, 1086×1448, sha256) | 350 / 350 |
| Catégories de premier niveau | 8 (86, 45, 36, 54, 79, 14, 20, 16) |
| Sous-thèmes | 33 |
| Variantes (« seconde version ») | 11 |
| Poids du dépôt (images) | 857,85 Mo, 3 008 fichiers dans `interactive/` |

Verdict : taxonomie mesurable et propre ; images hors sujet pour le dépôt (poids, langue,
licence CC-BY).

## 2. howardz27/poster-generator-skill (MIT)

| Mesure | Valeur |
|---|---|
| Cartes de style (`references/styles/*.md`) | 30 |
| Cartes avec les 3 sections (锁定基因 / 开放变量 / 触发锚词) | 30 / 30 |
| IDs de `style-index.md` qui correspondent à un fichier | 30 |
| Documents de référence (art-direction, prompt-recipe, reference-assets, style-index) | 4 / 4 |
| `scripts/composite_overlay.py` compile (`python -m py_compile`) | oui |
| Taille du dépôt | 18,41 Mo (76 fichiers dans `examples/`, exclus) |

Verdict : structure complète et régulière ; dépend d'un backend de génération d'images pour être
utilisé tel quel.

## 3. yanliudesign/mono-color-skill (MIT ; examples/ sous ASSET-LICENSE)

| Mesure | Valeur |
|---|---|
| Catalogues JSON parsés | 6 / 6 |
| Substrats / encres / palettes | 3 / 19 / 10 |
| Rôles typographiques / compositions / supports / imperfections | 7 / 9 / 7 / 5 |
| Cas d'évaluation (`evals/evals.json`) | 16 — `validate_evals.py` : « Validated 16 mono-color evaluation cases. » |
| Swatches SVG | 17 |
| `validate_design_system.py` | Échoue sur les PNG de `examples/` (sous ASSET-LICENSE, non repris) — non exécutable sur ce paquet |
| Poids du dépôt | 61,95 Mo (29 fichiers dans `examples/`, exclus) |

## 4. CarlJKurtz/smart-grids (BSD-3 ; app PyQt5 = GPL-3.0)

Portage TS (`references/smart-grids/grid-math.ts`) comparé à l'exécution Python upstream
(`grid_functions.py`, fenêtre factice) sur 4 jeux de paramètres — **0 écart** :

| Cas | `possibleLines` | `possibleDivisions` | `correctedBottomMargin` | `linesInCell` | `gutter` | `gridStartPosition` |
|---|---|---|---|---|---|---|
| A4 défauts | 53,93 | [2, 3, 6, 9, 18, 27] | 180,771 | 8 | 16,574 | 51,619 |
| A4 + descente 2,2 | 53,93 | [2, 3, 6, 9, 18, 27] | 178,571 | 8 | 14,374 | 53,819 |
| A5, interlignage 14 | 33,851 | [2, 17] | 96,956 | 0 | 20,2 | 36,32 |
| Carré 612, interlignage 24 | 21,917 | [2, 11] | 70 | 0 | 34 | 38 |

Tests : `node --experimental-strip-types --test grid-math.test.ts` → 4 tests, 4 pass.

## Limites de cette vérification

- Les mesures portent sur les fichiers téléchargés le 2026-12-19 aux commits indiqués dans
  `PROVENANCE.md` ; pas de revue de sécurité des scripts Python upstream (non repris ici sauf
  mention contraire).
- Aucune mise en page d'affiche réelle n'a été générée avec ces ressources : le gain « qualité
  d'affiche » reste à mesurer côté MIRACraft (grille + composition d'affiche de la PR #20).
