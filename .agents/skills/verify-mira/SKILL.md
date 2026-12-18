---
name: verify-mira
description: Use when a change to MIRACraft must be proven, before saying done, or when a previous claim turned out wrong. Gives the cheapest command per claim and the artifact it must leave.
---

# Prouver un changement dans MIRACraft

La question de départ n'est pas « est-ce que ça a l'air bon » mais « quelle commande le montre,
et où est sa sortie ». Choisir la preuve la plus proche de l'utilisateur, pas la plus proche du code.

## Barème, du moins fort au plus fort

| Affirmation | Preuve valable |
|---|---|
| « le code compile » | `npm run verify:agent` (step `types`) |
| « rien n'est cassé » | `npm run verify:agent` (steps `types`, `lint`, `tests`) |
| « ce format se rend » | `npm run verify:artboard` → `artifacts/artboard-engine.json` |
| « ce format se produit en build » | `npm run verify:artboard:prod` → assets et statuts HTTP dans le JSON |
| « le geste fonctionne » | `npm run verify:interaction` → `artifacts/interaction-after.json` |
| « la parité tient » | `npm test` (suites `parity`) avec les seuils `GATE_GEOMETRY`, `GATE_TEXT` |

Un chiffre cité sans son artefact ne compte pas. Citer le chemin et la valeur mesurée.

## Quand la preuve échoue

Soupçonner d'abord la méthode d'observation, ensuite le produit. Cas réel : sept passages de CI
rouges sur un smoke d'interaction, dont aucun n'était un défaut du produit. Le popover de format
n'était pas ouvert, puis le bouton « Appliquer » n'était pas cliqué, puis deux `innerText`
attendaient la visibilité. Le produit allait bien ; la mesure était fausse.

Regles qui en sortent :

- Une assertion échoue : reproduire la mesure à la main avant de toucher au code produit.
- Une exception dans un script de test : l'envoyer comme annotation avec l'état du DOM
  (`presets`, `aria-expanded`, `viewBox`). Une CI bridée ne rend qu'« exit code 1 ».
- Toujours fournir une preuve négative quand c'est possible : retirer la cause et vérifier que ça
  tombe. Une preuve qui reste verte après retrait de la cause ne prouve rien.

## Ce que la CI de ce dépôt exécute

`.github/workflows/ci.yml` : job `web` (types, lint, `node --test` en TAP avec annotations) et job
`artboard` (rendu navigateur, puis build de production exercé). Le job `wasm` est sauté par défaut.
Les logs Actions ne sont pas lisibles depuis l'environnement de l'agent : les messages passent par
`::error::` et par les annotations de check-run.
