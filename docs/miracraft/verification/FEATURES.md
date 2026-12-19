# Carte des fonctionnalités — studio Graphic/Brand

Inventaire au niveau du comportement. Un agent s'en sert pour savoir quoi piloter et ce qui compte
comme preuve ; un humain s'en sert comme liste de régression. Une zone sans fiche n'a pas de
scénario : elle ne peut pas être déclarée vérifiée.

## Contrat d'une fiche

Chaque fiche `features/<zone>.md` contient exactement quatre sections :

1. `## Sous-fonctionnalités` — les comportements unitaires de la zone.
2. `## Comment y accéder (point de vue utilisateur)` — le chemin réel, pas le chemin théorique.
3. `## Pilotage` — les sélecteurs stables et les commandes `drive.mjs` / scénarios.
4. `## Pièges` — ce qui fait échouer une vérification correcte.

## Conventions de preuve

- Sélecteurs préférés : `#mc-agent-input`, `[aria-label]`, `.mc-*` stables. Les classes utilitaires
  changent ; les libellés d'accessibilité sont le contrat.
- Toute étape consigne un **état observable** : présence, texte, comptage, valeur d'attribut, taille.
- Un mock ne compte pas dès qu'il saute le rendu, la persistance ou le moteur.
- Un chemin inaccessible est nommé avec sa cause (compte, droit, environnement), et le chemin réel le
  plus proche est couvert à la place.
- Attendre un état final observable (`waitFor` sur un sélecteur, `settle`), jamais un délai deviné.
- Toute preuve produite est publiable : les `result.json`, captures et fichiers exportés des scénarios
  sont versionnés dans [evidence/](evidence/README.md) et republiés à chaque run par l'artefact CI
  `artboard-browser`. Une preuve qui n'existe que sur une machine n'existe pas.

## Zones

| Zone | Fiche | État |
|---|---|---|
| Champ de l'agent, proposition, acceptation | [agent-composer](features/agent-composer.md) | scénario existant |
| Sélection, poignées, transformation | [canvas-selection](features/canvas-selection.md) | scénario existant (`verify:interaction`) |
| Pages : liste, ajout, réordonnancement | [pages](features/pages.md) | scénario existant (`drive:pages`) |
| Panneau Propriétés / Objets | [properties](features/properties.md) | scénario existant (`drive:properties`) |
| Export JSON / SVG / PNG / `.miracraft` | [export](features/export.md) | scénario existant (`drive:export`) |
| Moteur CanvasKit et repli SVG | — | `verify:artboard` |
| Projets, enregistrement, conflits | — | `verify:workspace-readonly` partiel |
| Authentification et Supabase | — | `verify:supabase` |

Une ligne « à cartographier » est une dette, pas un oubli : elle dit qu'aucune preuve de
comportement n'existe encore pour cette zone.
