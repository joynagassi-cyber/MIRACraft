# PD-COR-01 — Fidélité à l'intention utilisateur

**Statut :** implémenté et testé, **PD-COR-01 accepté le 2026-12-11 dans son périmètre**
**Recette complémentaire :** [`pd-cor-01-final-review.md`](pd-cor-01-final-review.md) — 2 écarts corrigés par [`pd-cor-01-r1.md`](pd-cor-01-r1.md)
**Date :** 2026-12-11
**Périmètre :** Product Design uniquement, sans nouveau studio, sans nouvelle architecture d'agents
**Base conservée :** checkpoint technique `f215fe9`, recette `31bef37`

## 1. Décision appliquée

Le contenu d'un projet Product Design doit être déterminé par l'intention exprimée : domaine,
objectifs, utilisateurs cibles, fonctionnalités et contraintes. L'agent ne substitue plus
silencieusement le scénario de démonstration « Carnet d'apprentissage » à la demande.

La correction reste déterministe : **aucun fournisseur LLM n'est imposé pour M0–M2**. L'analyseur
démontre l'architecture et le contrat ; il ne prétend pas comprendre le langage naturel général.
Le passage à un modèle réel reste prévu à M3 derrière le Model Gateway.

## 2. Comportement livré

### 2.1 Comprendre avant de construire

`analyzeProductIntent` extrait une représentation structurée :

- domaine et type de produit ;
- problème et utilisateurs cibles ;
- objectifs et fonctionnalités demandées ;
- contraintes et plateformes ;
- informations manquantes ;
- hypothèses explicites.

Domaines explicitement supportés par l'agent simulé : **suivi de lecture**, **gestion de
rendez-vous** et **gestion de budget**. Une demande hors de ce périmètre est signalée, pas inventée.

### 2.2 Générer des documents cohérents avec l'intention

`createProductProjectFromIntent` construit un projet complet à partir d'un blueprint de domaine :

- brief, problème, source d'intention, observations et hypothèses ;
- exigences et critères d'acceptation ;
- cas d'usage, architecture de l'information, parcours ;
- wireframes, écrans DOM/CSS, composants et Design System produit ;
- prototype déclaratif, validation initiale et handoff.

Les identifiants, les liens de traçabilité, les parcours et les interactions sont générés ensemble.
Une demande de lecture produit des objectifs hebdomadaires, un journal de progression et une
bibliothèque. Une demande de rendez-vous produit des créneaux, un planning et des réservations. Une
demande de budget produit des dépenses, des catégories et un tableau de bord.

### 2.3 Savoir quand ne pas inventer

- Demande incomplète : proposition de type `clarify`, informations manquantes listées, aucun
  artefact créé, bouton d'acceptation masqué.
- Domaine hors périmètre : proposition de type `unsupported`, aucun projet artificiel.
- Hypothèses : conservées dans le brief et les hypothèses du projet, jamais présentées comme des
  faits observés.

### 2.4 Préserver la continuité

- Les constructions passent par une proposition acceptée, puis une révision.
- Les modifications ciblées restent des opérations sur le projet existant.
- Les éditions humaines indépendantes conservent leur provenance `human_decision`.
- Une modification de fonctionnalité met à jour l'exigence et ses cas d'usage concernés, sans
  reconstruire les écrans ni écraser le travail humain.

## 3. Matrice des critères

| Critère | Résultat |
|---|---|
| Suivi de lecture pour enfants | Domaine, utilisateurs, objectifs et fonctionnalités repris ; projet « Suivi de lecture pour enfants ». |
| Rendez-vous pour un petit commerce | Projet distinct : agenda, réservation, planning, exigences de créneaux et doubles réservations. |
| Budget familial | Projet distinct : dépenses, catégories, budget mensuel et tableau de bord. |
| Reformulation | Domaine, audience, fonctionnalités et titre stables malgré la formulation. |
| Demande incomplète | `clarify`, informations manquantes, aucun artefact, acceptation refusée. |
| Modification ultérieure | Exigence et cas d'usage ciblés ; édition humaine indépendante conservée. |
| Cohérence des documents | Chaque exigence a un cas d'usage, chaque cas d'usage des écrans, flux et prototype valides, tous les écrans atteignables. |

## 4. Tests

- `src/product-studio/product-intent.test.ts` : 5 tests d'extraction, reformulation, domaines
  distincts, demande incomplète et domaine hors périmètre.
- `src/product-studio/product-correction.test.ts` : 7 tests de génération contextualisée,
  différenciation des projets, clarification, refus hors périmètre, préservation des éditions
  humaines et cohérence documentaire.
- Suites existantes conservées : **171 tests passent**, dont les 158 tests antérieurs.

## 5. Limites assumées

- L'analyseur est déterministe et limité à trois domaines explicitement supportés. Il ne remplace
  pas un agent conversationnel général.
- Aucun fournisseur LLM n'est choisi ou branché ; le choix intervient à M3.
- La validation automatique reste `inconclusive` par construction à cause de `PD-HUMAN-001`.
- La validation historique périmée est enregistrée comme correction distincte `PD-COR-02` ; elle
  n'est pas traitée dans cette tranche.
- Aucun export HTML/PNG/PDF, aucun e2e Playwright, aucun nouveau backend.

## 6. Fichiers

```text
src/product-studio/product-intent.ts
src/product-studio/product-blueprint.ts
src/product-studio/product-agent.ts
src/product-studio/ProductStudio.tsx
src/registry/product-studio.i18n.json
src/product-studio/product-intent.test.ts
src/product-studio/product-correction.test.ts
```

## 7. Décision

**PD-COR-01 est accepté dans son périmètre actuel le 2026-12-11.** La recette complémentaire a été exécutée : les trois
domaines, le hors périmètre, la reformulation, la préservation du travail humain et le changement de
projet passent. Ses deux écarts ont été corrigés par **PD-COR-01-R1** (`3c51af7`, `e104e25`) : la clarification
reprend le contexte du tour précédent, et les dépendances d'une exigence modifiée sont signalées
`needs_review` sans réécriture ; une édition humaine ne lève plus le drapeau, seule une résolution
explicite le fait. Voir [`pd-cor-01-r1.md`](pd-cor-01-r1.md) et
[`pd-cor-01-final-review.md`](pd-cor-01-final-review.md).
