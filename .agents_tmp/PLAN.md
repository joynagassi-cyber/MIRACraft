# 1. OBJECTIVE

Fermer les trois zones de l'interface qui n'ont encore aucun scénario — pages, propriétés, export —
en écrivant un scénario falsifiable par zone, en le faisant passer sur l'application réelle, et en
corrigeant les défauts que ces scénarios révèlent.

# 2. CONTEXT SUMMARY

- Branche `arena/71621722-poster-composition`, PR #20 ouverte (HEAD `b483f75`), CI verte.
- Outillage existant : `scripts/verify/drive.mjs` (doctor, info, snapshot, shot, run), une carte des
  fonctionnalités (`docs/miracraft/verification/FEATURES.md`) où trois zones sont marquées
  « à cartographier », un scénario de référence (`composer.mjs`, 6/6).
- Sélecteurs réels relevés dans le code : `.mc-page-item`, `.mc-page-select`, `.mc-page-menu-trigger`,
  `[role=menuitem]`, `.mc-object-row`, `.mc-object-select`, `.mc-object-action`, `.mc-number-field`,
  `#mc-export-title`, `.mc-export-option`, `.mc-export-report`.
- Mécanismes à couvrir : ajout, renommage, duplication, réordonnancement (Alt+flèches et menu),
  suppression avec confirmation, persistance après rechargement ; position/taille/renommage/verrou
  d'un objet et annulation ; export JSON, SVG, PNG et `.miracraft` avec rapport de pertes.

# 3. APPROACH OVERVIEW

1. Trois scénarios, un par zone, chacun avec des étapes falsifiables et un état observable.
2. Exécution réelle, un par un ; tout écart entre le code lu et le comportement observé est un défaut
   à corriger ou un piège à documenter.
3. Les trois fiches de zone passent de « à cartographier » à « scénario existant ».
4. Portes complètes, commit, poussée, CI.

# 4. IMPLEMENTATION STEPS

1. `scripts/verify/scenarios/pages.mjs` : ajouter, renommer, réordonner, dupliquer, supprimer,
   recharger.
2. `scripts/verify/scenarios/properties.mjs` : sélectionner via l'arbre d'objets, déplacer par la
   saisie X, renommer, verrouiller, annuler.
3. `scripts/verify/scenarios/export.mjs` : quatre formats, téléchargements réels capturés, rapport
   `.miracraft` non vide.
4. Fiches `features/pages.md`, `features/properties.md`, `features/export.md` + index à jour.
5. `package.json` : `drive:pages`, `drive:properties`, `drive:export`.

# 5. TESTING AND VALIDATION

- Les trois scénarios renvoient `ok: true` sur l'application réelle, preuves archivées.
- `npm test`, `npm run lint`, `npx tsc -b`, `npm run build`, `verify:artboard`, `verify:interaction`,
  `verify:agent` avec navigateur, `audit:design`, docs.
- CI verte sur la PR #20.

## Historique — cycle 1 (fait, commit `69b5b18`)

Échelle typographique 8 → 5 pas : 22 déclarations à 11 px et 14 à 13 px fusionnées vers 12 et 14 ;
contrôle refusant une taille hors échelle, scène exclue ; copie de l'aide des pages corrigée
(« boutons de déplacement » inexistants → glisser-déposer et Alt + ↑ ↓).

# 6. ÉTAT D'EXÉCUTION (cycle 2, commit `7aeb418`)

| Scénario | Étapes | Résultat |
|---|---|---|
| `drive:pages` | 7 | 7/7 — ajout, renommage, `Alt+↑`, duplication, suppression confirmée, persistance après rechargement |
| `drive:properties` | 7 | 7/7 — sélection par l'arbre, saisie X 96→120, `Ctrl+Z` 120→96 en une pression, historique vide ensuite, renommage, verrou, persistance |
| `drive:export` | 6 | 5 mesurées + 1 non mesurée — JSON 6 848 o / 2 pages / 6 objets, SVG 1 124 o / 2 textes, PNG 72 884 o signature valide, `.miracraft` indisponible (bundle WASM absent, erreur explicite en 0,1 s) |

Défauts corrigés, trouvés par les scénarios :

1. **Double validation de `NumberControl`** (`Entrée` puis `blur`) → deux entrées d'historique pour un
   seul changement → premier `Ctrl+Z` sans effet. Corrigé : `Entrée` déclenche le blur ; `commit()`
   n'appelle plus `onCommit` sans changement ; `commitDocument` ignore un document identique hors
   révision/horodatage (plus de révision fantôme sur un simple passage dans un champ).
2. **Worker muet à l'échec de chargement** : le client n'écoutait que `message`, donc un worker dont le
   module ne charge pas laissait l'appelant attendre le délai complet. Canal `onerror` ajouté,
   deux tests dans `src/engines/wasm/client.test.ts` (rejet immédiat, message explicite).

État des portes : `npm test` 408/408, lint, `tsc -b`, build, `verify:artboard`, `verify:interaction`,
`verify:agent` navigateur (artboard/interaction/design ok), `audit:design` 0 échec, docs 0 erreur,
CI verte (run `50540370448`, 4/4 jobs + WASM suspendu).

Note d'environnement, reproduite deux fois : GitHub ne délivre pas `push`/`pull_request` pour cette
branche ; la CI est lancée par `workflow_dispatch` après chaque poussée.
