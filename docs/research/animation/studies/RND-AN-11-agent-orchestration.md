# RND-AN-11 — Orchestration d'agents de production et validation artistique

**Document :** `RND-AN-11`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude conceptuelle  
**Domaine :** Animation Studio (`RND-AN`)  
**Études liées :** `RND-AN-01` (rôles), `RND-AN-10` (portes), `RND-PD-09` (édition par agent), `RND-PD-13` (refus)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **quels rôles de production un agent peut-il réellement tenir dans un studio d'animation, où
est la limite, et comment organiser plusieurs agents sans produire une usine à illusions ?**

La mission mentionne explicitement « orchestration d'agents de production ». Cette étude dit ce qui est
défendable et ce qui ne l'est pas.

Hors périmètre : l'architecture technique des agents (→ `RND-PL`), la qualité artistique (humaine).

## 2. Ce qu'un agent peut faire sans mentir

[PROPOSITION] Trois niveaux, du plus sûr au plus risqué :

| Niveau | Nature | Exemple dans l'animation | Risque |
|---|---|---|---|
| **Préparer** | Produire de la matière à décider | Proposer trois découpages d'un plan, générer un animatique à partir des durées déclarées | Faible |
| **Vérifier** | Contrôler des règles déclarées | Détecter une incohérence de tenue entre épisodes, une porte de contrôle sautée | Faible, mais dépend des déclarations |
| **Produire** | Générer un livrable | Générer des intercalaires, un décor, une animation de logo | Élevé : le livrable doit être validé |

[PROPOSITION] Le niveau « produire » n'est pas interdit : il est **conditionné**. Un livrable généré doit
être marqué comme tel, avec sa provenance, et passer par une porte de validation humaine avant d'entrer
dans la production. C'est le même principe que dans `RND-GB-02` pour un signe.

Ce qui est **interdit** :
- présenter un livrable généré comme produit par un humain ;
- valider un livrable généré sans trace de la porte de validation ;
- faire entrer un livrable généré dans un crédit de production sans le déclarer.

## 3. Les rôles d'agent proposés

[PROPOSITION] Cinq rôles, alignés sur les rôles humains de `RND-AN-01`, mais **jamais substitués** :

| Agent | Ce qu'il fait | Ce qu'il ne fait pas |
|---|---|---|
| **Agent de préparation** | Assemble les matériaux d'un plan (storyboard, layout, références, portes) | Ne dessine pas le plan |
| **Agent de contrôle** | Vérifie les raccords, la continuité, la complétude des portes | Ne corrige pas, il signale |
| **Agent d'estimation** | Estime la charge et le coût d'un changement (`RND-AN-01` §4.2) | N'engage pas le planning |
| **Agent de variantes** | Propose des alternatives (durée, cadrage, courbe) | Ne choisit pas |
| **Agent de documentation** | Rédige la fiche de plan, le rapport de production | Ne signe pas |

[PROPOSITION] La règle est la même qu'en Product Design (`RND-PD-01`) : **l'agent propose, l'humain
décide, le système vérifie**. Ce qui change ici, c'est qui « décide » : dans une production animée, c'est
le réalisateur d'épisode (`enshutsu`) puis le directeur d'animation (`sakkan`) — deux décisions
distinctes, pas une.

## 4. Le problème de l'orchestration

[PROPOSITION] Orchestrer plusieurs agents pose quatre problèmes qui n'existent pas avec un seul :

| Problème | Description | Garde-fou |
|---|---|---|
| **Boucle** | Un agent de contrôle signale, un agent de correction corrige, le contrôle ressignale | Limite d'itérations et remontée à l'humain |
| **Responsabilité** | Qui a produit quoi ? | Provenance par artefact, jamais agrégée |
| **Coût** | N agents × M plans = coût non borné | Budget déclaré par plan et par production |
| **Conflit** | Deux agents modifient le même artefact | Verrou optimiste (`RND-PD-01`) et conservation des deux versions |

[PROPOSITION] Le problème de **boucle** est le plus dangereux, parce qu'il produit une illusion
d'activité : un système qui « travaille » sans progresser. Il doit être détecté par un compteur
d'itérations par artefact, avec un seuil au-delà duquel l'agent **doit** remonter à l'humain.

## 5. La validation artistique

[PROPOSITION] La validation artistique n'est pas automatisable, mais elle peut être **outillée** :

| Ce qui est automatisable | Ce qui ne l'est pas |
|---|---|
| Vérifier qu'une validation a eu lieu | Décider si c'est bon |
| Rappeler les portes en attente | Juger une intention |
| Détecter une incohérence déclarée | Détecter une faiblesse de jeu |
| Comparer deux versions sur des critères déclarés | Dire laquelle est meilleure |

[PROPOSITION] Une **revue** outillée doit donc présenter, côte à côte : la version, la version précédente,
les différences, les contrôles passés et échoués, les commentaires. Pas de note, pas de score. C'est la
même position que `RND-PD-11` pour l'analyse de retours : la preuve, pas la note.

## 6. Ce que l'orchestration ne doit pas devenir

[PROPOSITION] Trois dérives à nommer explicitement :

| Dérive | Description | Pourquoi c'est grave |
|---|---|---|
| **L'usine à plans** | Générer 400 plans sans direction | Détruit la cohérence qu'un studio met des mois à bâtir |
| **Le contrôle qui juge** | Confondre conformité et qualité | Un plan conforme peut être artistiquement nul |
| **La dette invisible** | N agents produisent des artefacts que personne n'a validés | La production semble avancer, puis s'effondre à la livraison |

La troisième est la plus insidieuse : elle n'est visible qu'au moment où il est trop tard. Le seul
remède connu est la **porte de validation obligatoire** et la **trace de provenance** — d'où les
propositions des sections 2 et 4.

## 7. Le coût comme contrainte de conception

[PROPOSITION] Un système d'agents en production animée peut coûter plus qu'il ne rapporte si :
- il est appelé sur chaque plan pour des tâches triviales ;
- il recommence un travail déjà validé ;
- il produit des variantes que personne ne regarde.

[PROPOSITION] Trois règles :
1. **Pilotage par exception** : l'agent intervient sur ce qui est anormal, pas sur tout ;
2. **Budget par production**, pas par requête : le coût est suivi globalement ;
3. **Mesure de l'utilité** : une variante non regardée dans les N jours est déclarée inutile et l'agent
   est reconfiguré.

C'est une proposition inconfortable mais honnête : un système qui ne mesure pas sa propre utilité finit
par produire de la dette.

## 8. Ce que cette étude ne prouve pas

- Aucun système d'agents n'a été construit ni éprouvé sur une production.
- Les cinq rôles sont proposés à partir des rôles humains, non validés.
- L'affirmation sur les boucles d'agents est argumentée, pas observée.
- Les règles de coût sont des principes, pas des mesures.
- Aucune évaluation de l'acceptation par des professionnels de la production.
- La frontière « automatisable / non automatisable » de la section 5 est un jugement.

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-AN-11-C01` | Tout livrable généré est marqué et traçable jusqu'à sa validation | Inspection de données |
| `RND-AN-11-C02` | Aucun livrable généré n'entre dans un crédit sans déclaration | Test fonctionnel |
| `RND-AN-11-C03` | Une boucle agentique est détectée par compteur et remonte à l'humain | Test fonctionnel |
| `RND-AN-11-C04` | Chaque agent a un budget déclaré et un coût suivi par production | Test fonctionnel |
| `RND-AN-11-C05` | Une revue compare des versions sans produire de note ni de score | Revue de l'interface |
| `RND-AN-11-C06` | Une variante non examinée est signalée comme inutile | Test fonctionnel |

## 10. Questions ouvertes

- `RND-Q-116` : quel seuil d'itération déclenche la remontée à l'humain, et qui le fixe ?
- `RND-Q-117` : faut-il un rôle d'agent « directeur artistique » qui arbitre entre variantes, ou est-ce
  une dérive à refuser ?

## 11. Recommandation

[PROPOSITION] Aligner les agents sur les rôles humains sans les substituer ; conditionner le niveau
« produire » à une porte de validation tracée ; détecter les boucles par compteur ; budgéter par
production ; outiller la revue sans noter ; mesurer l'utilité et reconfigurer ce qui ne sert pas.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Trois niveaux d'intervention, cinq rôles, quatre problèmes d'orchestration, limites de la validation artistique, trois dérives, règles de coût. |
