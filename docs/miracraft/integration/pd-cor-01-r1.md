# PD-COR-01-R1 — Continuité de l'intention et dépendances

**Date :** 2026-12-11
**Commits :** `3c51af7` (R1), `e104e25` (résolution explicite des revues)
**Statut :** implémenté et recetté ; **PD-COR-01 accepté dans son périmètre le 2026-12-11**
**Périmètre :** les deux corrections autorisées par le propriétaire, sans élargissement V1

## 1. Corrections livrées

### A. Continuité de l'intention

- `analyzeProductIntent(request, previousIntent?)` fusionne la réponse de clarification avec
  l'intention en attente.
- Le domaine, l'audience et les fonctionnalités déjà exprimés sont conservés ; seuls les champs
  encore absents sont redemandés.
- Une réponse sans mot-clé de domaine est réanalysée avec le domaine précédent.
- Un changement explicite de domaine (« finalement un budget ») repart de la nouvelle intention,
  sans fusionner l'ancien contexte.
- `ProductProposal.intent` porte le contexte ; `ProductStudio` le conserve entre les tours et le
  réinitialise après construction, refus ou changement de projet.
- Les tours sont conservés dans `ProductIntent.requestTurns` et dans la source « Intention
  utilisateur ».

### B. Dépendances après modification

- `ProductProjectV1.reviewFlags` persiste les artefacts à revoir avec `status: needs_review`.
- Le calcul part de l'exigence modifiée, puis parcourt ses critères d'acceptation, cas d'usage,
  écrans, wireframes, parcours, architecture de l'information et prototype.
- Les artefacts dépendants ne sont **pas réécrits** ; seuls leurs identifiants, titres, cause et
  révision source sont signalés.
- Une édition humaine d'un écran, d'un wireframe ou d'un parcours **ne retire pas** le drapeau :
  le contenu est conservé, mais la cohérence reste à confirmer.
- Le retrait exige l'action explicite « Marquer comme revu » sur le signalement concerné ; elle ne
  retire que ce drapeau, jamais les autres.
- L'impact de proposition expose `impact.needsReview` ; la vue d'ensemble affiche une section
  « Artefacts à revoir », et les vues Exigences, Wireframes et Écrans affichent le badge
  `à revoir`.

## 2. Tests automatisés

Huit tests dédiés dans `src/product-studio/product-r1.test.ts` :

1. clarification en deux tours : domaine conservé, intention complétée ;
2. réponse partielle : hypothèses par défaut sans redemander le domaine ;
3. changement explicite de domaine : pas de fusion avec l'ancien contexte ;
4. modification ciblée : dépendants signalés, écrans/wireframes/parcours inchangés ;
5. chaîne transitive : exigence → critère → cas d'usage → écran → wireframe → parcours →
   architecture de l'information → prototype ;
6. absence de faux positifs sur les artefacts indépendants ;
7. modification répétée : aucun doublon de signalement ;
8. édition humaine sans retrait, résolution explicite ciblée et persistance après réouverture.

Résultat de la suite : **179 tests, 0 échec**.

## 3. Recette navigateur ciblée

Scénario exécuté sur le studio Product Design :

```text
tour 1 : « Je veux une application de suivi de lecture. »
         → clarify, manquants = utilisateurs cibles, fonctionnalités principales

tour 2 : « Pour des enfants de 8 ans, avec des objectifs hebdomadaires
           et un journal de progression. »
         → build « Suivi de lecture pour enfants »
         → intention complétée par la clarification
         → aucun nouveau champ manquant
```

Après acceptation, puis modification :

```text
« Modifie les objectifs hebdomadaires pour ajouter un rappel le dimanche. »
→ impact.modifiés : requirement:req-2, useCase:uc-3
→ impact.à revoir : acceptanceCriterion, useCase, screen:screen-welcome,
  screen:screen-journal, wireframe:Accueil, wireframe:Journal
→ proposition acceptée : la vue d'ensemble affiche « Artefacts à revoir »
```

La recette navigateur confirme que les écrans et wireframes restent inchangés et que les drapeaux
sont visibles après acceptation.

### A. Propagation transitive

Le test automatisé vérifie la chaîne complète sur la modification de `req-2` :

```text
requirement:req-2
→ acceptanceCriterion:ac-3
→ useCase:uc-3
→ screen:screen-welcome, screen:screen-journal
→ wireframe:wf-screen-welcome, wireframe:wf-screen-journal
→ flow:flow-onboarding
→ informationArchitecture:ia-reading
→ prototype:proto-reading
```

Aucun signalement n'est produit sur `ac-1`, `ac-2`, `ac-4`, `uc-1`, `uc-2`, `uc-4`, `uc-5`,
`screen-discover`, `screen-signup`, `wf-screen-discover` ou `wf-screen-signup`. Une seconde
modification de la même exigence ne crée aucun doublon.

### B. Cycle complet de résolution

```text
exigence modifiée → 9 signalements :
  acceptanceCriterion:ac-3, useCase:uc-3, screen:welcome, screen:journal,
  wireframe:welcome, wireframe:journal, flow:onboarding,
  informationArchitecture:reading, prototype:reading

édition du titre de l'écran Journal → « Journal de la famille »
→ contenu conservé, drapeau screen:journal toujours présent

« Marquer comme revu » sur un signalement
→ 8 signalements restants, les autres ne sont pas retirés

rechargement du studio
→ 8 signalements persistés, Journal toujours « à revoir »
→ titre édité toujours présent
```

## 4. Limites maintenues

- L'analyse reste déterministe et limitée à trois domaines : lecture, rendez-vous, budget.
- Aucun fournisseur LLM n'est imposé pour M0–M2 ; le choix intervient à M3.
- Les drapeaux signalent une révision nécessaire ; ils ne recalculent ni ne valident
  automatiquement les artefacts dépendants.
- « Marquer comme revu » est une décision humaine explicite : elle atteste la cohérence, elle ne
  la calcule pas et ne réécrit aucun artefact.
- La validation historique périmée reste `PD-COR-02`, distincte et non démarrée ; elle peut être ouverte après cette acceptation.
- **PD-COR-01 est accepté dans son périmètre actuel** ; l'acceptation du Jalon 2 reste distincte
  et n'est pas prononcée.

## 5. Décision du propriétaire

**PD-COR-01 est accepté formellement dans son périmètre actuel le 2026-12-11.**

Cette acceptation couvre les trois domaines déterministes, la continuité de clarification, la
propagation transitive des dépendances, la préservation des éditions humaines et la résolution
explicite. Elle ne vaut ni acceptation fonctionnelle du Jalon 2, ni validation des ADR-037 et
ADR-038. **PD-COR-02 peut être ouvert séparément.**
