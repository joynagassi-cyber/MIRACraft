# PD-COR-01 — Recette complémentaire

**Date :** 2026-12-11
**Commit évalué :** `8c3d98e`
**Statut :** recette exécutée ; **acceptation non prononcée**
**Périmètre :** vérification seule, aucune modification fonctionnelle dans cette passe

## 1. Objet

Compléter la recette navigateur initiale, trop étroite, par les comportements annoncés dans
PD-COR-01 :

- trois domaines contextualisés ;
- domaine non supporté ;
- demande incomplète puis réponse à la clarification ;
- reformulation ;
- modification ciblée et préservation du travail humain ;
- changement de projet.

Deux points ont été vérifiés séparément : la cohérence des dépendances après modification et la
reprise du contexte après clarification.

## 2. Matrice de recette

| Vérification | Résultat | Preuve |
|---|---|---|
| Suivi de lecture | **PASS** | Navigateur : « Suivi de lecture pour enfants », 4 écrans, 4 exigences, journal et objectifs visibles. |
| Gestion de rendez-vous | **PASS** | Navigateur : « Gestion des rendez-vous pour petits commerces », 3 écrans, 4 exigences, parcours agenda → réservation → planning. |
| Gestion du budget | **PASS** | Navigateur : « Budget familial », 3 écrans, 4 exigences, dépenses, catégories et tableau de bord. |
| Domaine non supporté | **PASS** | Navigateur : proposition `unsupported`, aucun artefact, seul le bouton « Fermer » est proposé. |
| Demande incomplète | **PASS** | « Je veux une application de suivi de lecture. » → `clarify`, utilisateurs et fonctionnalités manquants, aucun artefact. |
| Réponse à la clarification | **ÉCHEC** | La réponse « Pour des enfants de 8 ans, avec des objectifs hebdomadaires et un journal de progression. » déclenche une seconde clarification : le domaine « lecture » du premier tour n'est pas conservé. Une reformulation complète fonctionne, mais le contexte initial n'est pas repris. |
| Reformulation | **PASS** | « Une app pour suivre les lectures de mes enfants… » produit le même titre, 4 exigences, 4 écrans, 4 wireframes et 5 cas d'usage. |
| Modification ciblée | **PASS pour la préservation** | Une édition `human_decision` du journal reste intacte après modification des objectifs. |
| Cohérence des dépendances | **ÉCART** | La modification met à jour l'exigence et le cas d'usage, mais l'écran d'accueil dépendant n'est ni listé ni signalé comme à revoir. |
| Changement de projet | **PASS** | Budget conservé avec 4 exigences / 3 écrans ; projet vide conservé à 0 ; conversation réinitialisée. |

## 3. Preuves fonctionnelles

Scénario exécuté sur `proposeProductResponse` / `acceptProductProposal` :

```text
reading       kind=build   screens=screen-welcome,screen-discover,screen-journal,screen-signup
appointments  kind=build   screens=appt-home,appt-booking,appt-planning
budget        kind=build   screens=budget-home,budget-expenses,budget-dashboard
unsupported   kind=unsupported  created=0  updated=0
```

Clarification :

```text
tour 1 : clarify [utilisateurs cibles, fonctionnalités principales]
tour 2 : clarify [domaine ou type de produit, utilisateurs cibles, fonctionnalités principales]
tour 2 avec demande complète : build « Suivi de lecture pour enfants »
```

Modification ciblée :

```text
updated = requirement:req-2, useCase:uc-3
created = decision:dec-1
écran d'accueil : carte « Objectif de la semaine » inchangée, sans marqueur de révision
```

## 4. Écarts ouverts

### A. Reprise du contexte après clarification

Le premier tour identifie correctement le domaine « lecture » et demande seulement les
utilisateurs et les fonctionnalités. Le second tour est analysé isolément : « Pour des enfants de
8 ans, avec des objectifs hebdomadaires et un journal de progression. » ne contient plus le mot
« lecture », donc le domaine est perdu et l'agent redemande une clarification complète.

**Attendu :** conserver l'intention en attente, fusionner la réponse avec les champs déjà connus, puis
construire le projet sans redemander les informations déjà fournies.

### B. Dépendances après modification

La modification ciblée préserve correctement les écrans et les éditions humaines. En revanche,
`impact.updated` ne contient que l'exigence et le cas d'usage. Les écrans et wireframes dépendants ne
sont pas identifiés comme « à revoir ». Le principe « préserver n'est pas garantir la validité » n'est
donc pas encore outillé.

**Attendu :** calculer les dépendants via les liens de traçabilité et les signaler comme nécessitant
une révision, sans les réécrire automatiquement.

## 5. Conclusion

La recette complémentaire confirme les trois domaines, le refus hors périmètre, la reformulation, la
préservation du travail humain et la réinitialisation de la conversation au changement de projet.

Elle met toutefois en évidence deux écarts qui empêchent de prononcer l'acceptation en l'état :

1. la clarification ne reprend pas le contexte du tour précédent ;
2. les dépendances d'une exigence modifiée ne sont pas signalées comme à réviser.

**PD-COR-01 reste un candidat sérieux, mais l'acceptation n'est pas prononcée.** Aucune correction
fonctionnelle n'a été appliquée dans cette passe. Les deux écarts doivent être arbitrés avant la
décision du propriétaire.

## 6. Addendum R1 — corrections et recette ciblée

Les deux écarts de cette recette ont été corrigés dans **PD-COR-01-R1** (`3c51af7`, `e104e25`) :

- la clarification fusionne désormais la réponse avec l'intention en attente et ne redemande plus
  le domaine déjà connu ;
- une modification ciblée persiste des drapeaux `needs_review` sur les artefacts dépendants, sans
  réécriture ni perte des éditions humaines ;
- une édition humaine ne retire plus le drapeau : la résolution exige l'action explicite
  « Marquer comme revu », qui ne retire que le signalement choisi.

La recette ciblée navigateur, la chaîne transitive et les huit tests dédiés sont consignés dans
[`pd-cor-01-r1.md`](pd-cor-01-r1.md). **PD-COR-01 reste non accepté** : la décision appartient au
propriétaire du produit.
