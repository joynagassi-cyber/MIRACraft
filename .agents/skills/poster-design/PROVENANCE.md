# Provenance et licences

Paquet `poster-design` pour l'agent MIRACraft, construit le 2026-12-19 depuis quatre dépôts
publics lus via l'API GitHub (**aucun dépôt cloné dans MIRACraft**). Fichiers repris tels quels
sauf mention « modification ».

| Ressource | Dépôt | Commit | Licence | Repris | Exclu |
|---|---|---|---|---|---|
| layout-350 | `nevertoday/350-layout-compositions` | `d2b46f4b0c5e` | **CC-BY-4.0** (attribution) | `taxonomy.json` — **modification** : extraction des champs `id, name, category, category_slug, subcategory, subcategory_slug` depuis `v2/catalog.json` | images 1086×1448 (857 Mo), `interactive/`, `site/`, `v2/`, docs |
| poster-generator | `howardz27/poster-generator-skill` | `fe37530f9434` | MIT | `references/style-index.md`, `art-direction.md`, `prompt-recipe.md`, `reference-assets.md`, `references/styles/*.md` (30) | `examples/`, `scripts/`, `architecture.html`, READMEs |
| mono-color | `yanliudesign/mono-color-skill` | `c8ff70597dde` | MIT (code/skill/JSON) ; `examples/` : ASSET-LICENSE (tous droits réservés) | `design-system/*.json` (6), `swatches/*.svg` (17) | `examples/` (29 fichiers), scripts Python, evals |
| smart-grids | `CarlJKurtz/smart-grids` | `dd0db68bff39` | BSD-3-Clause | **modification** : portage TypeScript `references/smart-grids/grid-math.ts` + test — des formules de `grid_functions.py` | application PyQt5 (GPL-3.0), assets, build |

## Pourquoi ces exclusions

- **Images** : poids (857 Mo + 62 Mo), licence non permissive pour les exemples mono-color, aucune
  utilité pour un `GraphicDocumentV1` vectoriel.
- **App PyQt5** : GPL-3.0 — incompatible avec la distribution propriétaire de MIRACraft.
- **Scripts image-gen** (`composite_overlay.py`, `build_*.py`) : hors chaîne MIRACraft (aucun
  backend de génération d'images en M0–M2).

## Obligations d'attribution

- **CC-BY-4.0** (layout-350) : créditer l'auteur, lier la licence, indiquer la modification.
  Voir `references/layout-350/ATTRIBUTION.md`. **CC-BY-4.0 n'est pas dans la liste permissive de
  MIRACraft (`RND-PROP-139`)** : cette ressource est une donnée documentaire, pas une dépendance
  de production — décision du propriétaire requise avant toute redistribution dans le produit.
- **MIT** (poster-generator, mono-color) : conserver les textes `LICENSES/poster-generator-MIT.txt`
  et `LICENSES/mono-color-MIT.txt` avec leurs copyrights.
- **BSD-3-Clause** (smart-grids) : conserver `LICENSES/smart-grids-BSD-3-Clause.txt` ; ne pas
  utiliser le nom de l'auteur pour promouvoir un dérivé.

## Mesures

Voir `VERIFICATION.md` (bench `benchmarks/006-poster-design-resources/` du labo, non copié ici).
