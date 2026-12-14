# PD-COR-02 — Validation versionnée et détection des résultats périmés

**Date :** 2026-12-14
**Studio :** Product Design
**Statut :** implémenté et testé techniquement, **non accepté**
**Prérequis :** PD-COR-01 et PD-COR-01-R1 acceptés le 2026-12-11 (`ed56455`)

## 1. Diagnostic avant modification

Le modèle `ProductProjectV1` possédait déjà une révision entière et des exécutions de validation
(`ValidationRun`). Plusieurs défauts empêchaient cependant de garantir la traçabilité :

1. `ValidationRun` ne conservait ni empreinte du contenu évalué, ni version du moteur, ni liste
   structurée des avertissements et critères non vérifiés.
2. L'identifiant `val-${revision}` n'était pas garanti unique pour deux exécutions sur la même
   révision.
3. `mutateProject` incrémentait la révision pour toute mutation, y compris l'ajout d'une validation,
   la résolution d'un `needs_review` ou le déplacement visuel d'un nœud de flux. Une validation
   pouvait donc devenir périmée immédiatement après avoir été exécutée.
4. La persistance ne se déclenchait que sur un changement de `revision`. Une validation ou une
   attestation ajoutée sans changement de contenu n'était pas sauvegardée.
5. L'interface affichait le dernier run avec sa révision, mais ne distinguait pas explicitement
   « courant » et « périmé ».
6. La revue humaine n'existait que comme contrôle `PD-HUMAN-001` non concluant. Aucune attestation
   datée et rattachée à une révision n'était conservée.

Le correctif réutilise le modèle et le store existants. Aucun nouveau studio, backend, LLM ou
système de validation n'a été introduit.

## 2. Modèle des exécutions de validation

`ValidationRun` conserve désormais :

| Champ | Rôle |
|---|---|
| `id` | identifiant unique de l'exécution (`val-1`, `val-2`, …) |
| `revision` | révision exacte évaluée, capturée au démarrage |
| `contentHash` | SHA-256 du contenu métier évalué |
| `engineVersion` | version des règles (`product-validation/1`) |
| `createdAt` | date et heure de démarrage |
| `status` | résultat global |
| `checks` | contrôles exécutés et statut individuel |
| `warnings` | avertissements structurés |
| `unverifiedCriteria` | identifiants des critères d'acceptation non vérifiés |
| `provenance` | toujours `validated_result` |

Les anciens runs restent lisibles : `engineVersion` vaut `product-validation/legacy` par défaut,
`contentHash` est optionnel, et `warnings` / `unverifiedCriteria` valent `[]` lorsqu'ils sont absents.
Aucune révision courante n'est attribuée arbitrairement à un ancien run.

Une nouvelle validation crée toujours un nouvel enregistrement. L'historique n'est jamais réécrit.

## 3. Politique de révision du projet

La révision métier progresse uniquement lorsque le **contenu métier** change. Le calcul
`productContentHash` exclut :

- `revision` et `updatedAt` ;
- `validationRuns`, `humanReviews`, `reviewFlags` et `handoff` ;
- les coordonnées `x` / `y` et la provenance des nœuds de flux et de diagrammes, considérées comme du layout visuel.

`nextProductRevision(before, after)` renvoie `before.revision + 1` si l'empreinte de contenu change,
sinon `before.revision`.

| Mutation | Révision métier |
|---|---|
| Édition du brief, d'un wireframe, d'un écran, d'un titre, d'un flux (arêtes) | progresse |
| Modification d'une exigence, d'un cas d'usage, de l'IA ou des viewports | progresse |
| Déplacement visuel d'un nœud de flux | ne progresse pas |
| Ajout d'une validation, d'un handoff ou d'une attestation | ne progresse pas |
| Résolution ciblée d'un `needs_review` | ne progresse pas |

Cette politique est appliquée par `mutateProject` dans `ProductStudio.tsx` et par
`acceptProductProposal` dans `product-agent.ts`.

## 4. Calcul de `validation_stale`

La règle est indépendante de la date :

```ts
validationIsStale(project, run) = run.revision !== project.revision
```

`validationDisplayState` renvoie `none`, `current` ou `stale`. L'interface utilise ce sélecteur pour
tous les points d'affichage du résultat.

### Modification pendant une validation

`startProductValidation` capture la révision et l'empreinte au démarrage.
`finishProductValidation` produit le run avec ces valeurs capturées, même si le projet a changé
entre-temps. Le run reste donc associé à la révision initiale et apparaît immédiatement comme
périmé si la révision courante a progressé.

## 5. Attestations humaines

Une attestation (`HumanReviewAttestation`) conserve :

- son identifiant ;
- la révision exacte examinée ;
- la date et l'heure ;
- le réviseur lorsqu'il est disponible (`metadata.author` ou valeur fournie) ;
- son statut `attested` ;
- l'identifiant du run courant associé, lorsqu'il existe.

Les attestations sont stockées dans `ProductProjectV1.humanReviews`. Elles ne sont jamais réécrites
ni supprimées lors d'une modification. `humanReviewIsStale` les compare à la révision courante.

Une attestation humaine n'est pas une certification technique ou fonctionnelle. Elle indique
uniquement qu'une personne a effectué une revue sur une révision précise. Une nouvelle validation
ne rend pas une ancienne attestation courante.

## 6. Interface

La vue Validation affiche :

- le dernier run avec badge **Courante** ou **Périmée** ;
- la révision évaluée et la révision courante ;
- la date, la version du moteur et les contrôles ;
- l'action **Relancer la validation** lorsqu'un run est périmé ;
- l'historique simple de toutes les exécutions, avec révision, résultat, date et état ;
- l'attestation humaine courante ou périmée, sa révision, sa date et son réviseur ;
- l'action **Attester la revue humaine**.

La vue Vue d'ensemble reprend le badge d'état et l'attestation humaine. Aucun ancien résultat
`PASS` n'est présenté comme validant la révision courante.

## 7. Persistance et rétrocompatibilité

Le store existant (`ProductProjectStore`) est conservé. Il sauvegarde l'historique complet et les
attestations avec le projet. Le CAS reste basé sur `revision`.

`ProductStudio` détecte désormais les changements par empreinte canonique du projet, et plus
seulement par révision. Une validation ou une attestation ajoutée sans changement de contenu est
donc persistée.

La migration est portée par les valeurs par défaut du schéma Zod : les projets existants restent
lisibles, les anciens runs sont marqués `product-validation/legacy`, et `humanReviews` démarre vide.
Le store accepte aussi une empreinte calculée avant l'ajout des nouveaux champs, ce qui préserve les
enregistrements locaux antérieurs sans réécriture silencieuse. Aucune migration Supabase n'est
nécessaire.

## 8. `needs_review` et `validation_stale`

| Mécanisme | Signification | Déclencheur | Résolution |
|---|---|---|---|
| `needs_review` | un artefact dépendant doit être réexaminé | modification d'une dépendance | action ciblée « Marquer comme revu » |
| `validation_stale` | un run ne correspond plus à la révision courante | progression de la révision métier | nouvelle validation |

Les deux mécanismes sont indépendants :

- une édition manuelle ne retire pas un `needs_review` ;
- une résolution de `needs_review` ne retire pas un `validation_stale` ;
- une nouvelle validation ne résout pas les `needs_review` ;
- une résolution de `needs_review` ne crée pas d'attestation humaine ;
- une attestation humaine ne crée pas de validation technique.

## 9. Tests A à K

Les scénarios sont couverts dans `src/product-studio/product-validation.test.ts` :

| Cas | Preuve automatisée |
|---|---|
| A — validation courante | run associé à la révision courante, `validation_stale = false` |
| B — validation périmée | progression de révision, run périmé |
| C — historique immuable | deux runs conservés, premier résultat inchangé |
| D — modification pendant la validation | révision capturée au démarrage, run périmé |
| E — attestation humaine | attestation liée à la révision, conservée puis périmée |
| F — nouvelle validation | nouveau run courant, ancien run et ancienne attestation conservés |
| G — restauration | historique et attestations restaurés après rechargement |
| G bis — legacy | ancien run sans champs versionnés toujours lisible |
| H — isolation | deux projets, seul le projet modifié devient périmé |
| I — indépendance | `needs_review` conservé après édition, résolution ciblée, stale inchangé |
| J — absence de faux succès | sélecteur d'affichage `stale`, aucun run courant sur la nouvelle révision |
| K — politique de révision | layout et métadonnées ignorés, contenu métier compté |

## 10. Recette reproductible

```bash
npm test
npm run lint
npm run build
npm run check:registry
npm run smoke:pd-cor-02
python3 docs/miracraft/architecture/v1.7/tools/verify_docs_v1_7.py
```

Recette manuelle navigateur :

1. Ouvrir un projet Product Design.
2. Lancer une validation : le run est **Courante** sur la révision affichée.
3. Attester la revue humaine : l'attestation est **Courante**.
4. Modifier le brief ou un écran : la révision progresse.
5. Revenir à Validation : le run et l'attestation sont **Périmés**, avec révisions évaluée et
   courante explicites.
6. Relancer la validation : un nouveau run **Courant** apparaît, l'ancien reste dans l'historique.
7. Recharger la page : l'historique, l'état périmé et les attestations sont restaurés.

## 11. Limites et gouvernance

- PD-COR-02 est une tranche technique. Son implémentation ne vaut pas acceptation.
- Le Jalon 2 Product Design n'est pas déclaré accepté.
- Aucun fournisseur LLM, nouvel agent autonome, nouveau studio ou backend n'a été ajouté.
- La recette navigateur est automatisée par un smoke Playwright ciblé (`npm run smoke:pd-cor-02`), pas par une suite e2e complète.
- La décision finale appartient au propriétaire du produit.

## 12. Vérifications exécutées le 2026-12-14

| Commande | Résultat |
|---|---|
| `npm test` | **192 tests, 192 pass, 0 fail** |
| `npm run lint` | exit 0 |
| `npm run build` | exit 0 ; avertissement de chunk > 500 kB déjà présent |
| `npm run check:registry` | exit 0 ; 7 contrôles PASS |
| `npm run smoke:pd-cor-02` | exit 0 ; scénario navigateur complété |
| `python3 …/verify_docs_v1_7.py` | 58 specs, 545 critères uniques, 133 liens, 0 cassé, `errors: []` |

Le smoke navigateur vérifie réellement : run initial **courant** sur r1, attestation **courante**,
édition du brief, run et attestation **périmés** sur r2, restauration après rechargement, relance
créant un run **courant** sur r2 avec l'historique r1 conservé, puis nouvelle attestation **courante**
sur r2.

Aucun push n'a été effectué.
