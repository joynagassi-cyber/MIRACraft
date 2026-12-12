<!--
  MIRACraft — version de travail annotée.
  Contenu d'origine : dossier de recherche v0.1 livré le 2026-12-12.
  L'original non modifié est conservé dans archive/v0.1-source/ (empreintes SHA-256 dans FINGERPRINTS.md).
  Les annotations MIRACraft sont les blocs [NOTE DE TRAVAIL] en tête et en pied ; le corps n'a pas été réécrit.
-->

> **NOTE DE TRAVAIL — provenance et statut**
> Document issu du dossier `MIRACraft_Dossier_RnD_Product_Design_v0.1` (2026-12-12).
> Statut : document de travail annoté. Le corps conserve le contenu d'origine.
> Registre d'origine. Migré et enrichi dans [`../../registers/`](../registers/) : décisions, hypothèses et questions y sont désormais suivies.

# 05 — Registre des décisions, hypothèses et recherches ouvertes

## 1. Statut

Ce registre évite de transformer trop tôt des idées de recherche en décisions techniques. Les éléments sont classés en quatre catégories :

- **Vision confirmée par le porteur du projet** : objectif produit explicitement exprimé.
- **Orientation proposée** : direction recommandée par la synthèse, encore à valider.
- **Hypothèse à tester** : proposition qui exige preuve, expérience ou comparaison.
- **Question ouverte** : arbitrage non effectué.

## 2. Vision confirmée

| ID | Énoncé | Statut |
|---|---|---|
| VSN-001 | MIRACraft doit permettre à un non-designer de mener un processus professionnel de conception produit. | Confirmé |
| VSN-002 | Le processus commence par la compréhension et la recherche, et non par la génération immédiate d'écrans. | Confirmé |
| VSN-003 | L'agent doit étudier le marché, les concurrents, les systèmes, les méthodes UX et les pratiques d'interface avant de proposer des directions. | Confirmé |
| VSN-004 | L'utilisateur doit pouvoir examiner et valider les options proposées avant que le travail ne progresse. | Confirmé |
| VSN-005 | Le processus couvre cadrage, user flows, use cases, diagrammes, wireframes, UI et prototypage. | Confirmé |
| VSN-006 | Le prototype final doit pouvoir être partagé avec des personnes qui le testent. | Confirmé |
| VSN-007 | Les retours doivent pouvoir être renvoyés à l'agent et conduire à la mise à jour des artefacts amont et aval. | Confirmé |
| VSN-008 | Les modifications doivent préserver une continuité et une cohérence entre les différents livrables. | Confirmé |
| VSN-009 | Une simple exportation HTML ne suffit pas si le projet devient difficile à modifier et à maintenir. | Confirmé comme exigence de conception |
| VSN-010 | Le travail actuel porte sur la recherche et l'architecture ; il ne faut pas démarrer prématurément un prototype frontend. | Confirmé |

## 3. Orientations proposées

| ID | Orientation | Motif | Décision future |
|---|---|---|---|
| ORI-001 | Processus itératif inspiré du Double Diamond et de la conception centrée sur l'humain. | Permet d'explorer, converger, tester et revenir en arrière. | À confirmer dans la méthode MIRACraft |
| ORI-002 | Product Discovery Agent comme première spécialité étudiée. | Les décisions de design doivent s'appuyer sur la compréhension du problème. | À intégrer au périmètre produit |
| ORI-003 | Evidence Ledger pour tracer les affirmations et leurs sources. | Réduit les hallucinations et rend les conclusions auditables. | À spécifier |
| ORI-004 | Product Experience Graph comme modèle conceptuel partagé. | Maintient les relations entre les artefacts. | À approfondir et valider |
| ORI-005 | JSON et JSON Schema pour représenter et valider les artefacts. | Interopérabilité, lisibilité et contrats structurés. | À prototyper techniquement plus tard |
| ORI-006 | Graphe de dépendances et moteur d'analyse d'impact. | Permet des mises à jour sélectives. | À spécifier |
| ORI-007 | Orchestrateur central avec responsabilités spécialisées. | Coordination et parallélisation des tâches. | À comparer avec workflows plus simples |
| ORI-008 | HTML/CSS/JS comme runtime possible, mais pas comme unique source de vérité. | Préserve le sens produit et l'éditabilité. | À étudier dans l'architecture de prototype |
| ORI-009 | Validation séparée UX, valeur, viabilité et faisabilité. | Évite de surinterpréter un prototype réussi. | À intégrer aux statuts de validation |
| ORI-010 | Recherche et prototype organisés pour un scénario cible d'une semaine sur un périmètre limité. | Mesure concrète de productivité. | À valider par expérimentation |

## 4. Hypothèses à tester

| ID | Hypothèse | Test possible |
|---|---|---|
| HYP-001 | Un modèle structuré partagé réduit les incohérences entre exigences, flows, wireframes et prototype. | Comparer un cycle avec et sans modèle partagé. |
| HYP-002 | La traçabilité des preuves améliore la fiabilité des rapports de discovery. | Audit d'un corpus de rapports et vérification des claims. |
| HYP-003 | La propagation sélective est plus sûre et moins coûteuse que la régénération globale. | Scénarios de modification avec mesure des artefacts touchés et régressions. |
| HYP-004 | Les utilisateurs non-designers peuvent prendre de meilleures décisions grâce à des options expliquées et comparables. | Tests avec utilisateurs cibles et observation de décisions. |
| HYP-005 | Un prototype lié aux use cases facilite la collecte de retours exploitables. | Comparer retours libres et tâches guidées. |
| HYP-006 | Les tâches de recherche peuvent être distribuées à des rôles agentiques spécialisés sans perte excessive de cohérence. | Comparer un agent unique, un orchestrateur et des rôles spécialisés sur un corpus de référence. |
| HYP-007 | Un format d'artefacts JSON versionné peut rester éditable et interopérable à travers plusieurs moteurs. | Test de migration et d'import/export. |
| HYP-008 | Un projet de périmètre restreint peut atteindre un prototype testable en une semaine avec un degré de supervision humaine acceptable. | Étude chronométrée sur plusieurs briefs représentatifs. |

## 5. Questions ouvertes prioritaires

### Produit et méthode

- Quels types de projets sont adaptés au premier périmètre : SaaS B2B, application mobile, service web, outil interne ?
- Quel niveau de recherche est nécessaire avant de passer à la conception ?
- Comment l'agent doit-il présenter des options sans submerger l'utilisateur ?
- Quels jalons requièrent une validation explicite ?
- Comment traiter les projets pour lesquels aucune recherche primaire n'est disponible ?

### Recherche et données

- Quels fournisseurs de recherche seront accessibles à coût raisonnable ?
- Quelles sources sont disponibles pour les marchés africains et francophones ?
- Comment gérer les limites d'accès, robots, conditions d'utilisation et données personnelles ?
- Comment estimer la fraîcheur et la fiabilité d'une source ?
- Comment mesurer la qualité d'une synthèse générée par LLM ?

### Product Experience Graph

- Quelle granularité d'artefact est nécessaire ?
- Comment représenter les états, conditions et transitions complexes ?
- Comment gérer les conflits de modifications humaines et agentiques ?
- Quelle stratégie de versionnement et de migration adopter ?
- Quelle part du modèle doit être relationnelle, documentaire ou événementielle ?

### Prototype et synchronisation

- Comment synchroniser une édition directe sur le canevas avec les objets JSON ?
- Quel moteur de rendu est le plus adapté aux prototypes interactifs éditables ?
- Comment préserver les interactions et la logique lors de l'export ?
- Comment collecter les tests sans collecter plus de données personnelles que nécessaire ?
- Quels contrôles de régression doivent être exécutés après chaque changement ?

## 6. Études suivantes

Ordre de recherche proposé :

1. **Product Modeling & Product Experience Graph** — objets, schémas, relations, identifiants et versions.
2. **UX Architecture Engineering** — use cases, information architecture, flows, états et wireframes.
3. **UI Generation & Design Systems** — tokens, composants, patterns, contraintes et édition.
4. **Prototype Runtime** — moteur interactif, données de démonstration, états et partage.
5. **User Testing Infrastructure** — scénarios, télémétrie minimale, retours et synthèse.
6. **Impact & Synchronization Engine** — diff, dépendances, propagation, conflits et régression.
7. **Developer Handoff** — livrables, contrats et continuité vers les agents de développement.

## 7. Critères de réussite du futur système

- Un brief initial peut être converti en plan de recherche explicite.
- Les conclusions importantes sont traçables vers les sources.
- Les faits, observations, interprétations, hypothèses et recommandations sont distincts.
- Les artefacts fonctionnels, UX et UI sont identifiables et versionnés.
- Un changement peut être relié à ses artefacts dépendants.
- Les modifications préservent les éléments approuvés et fournissent une trace.
- Un prototype permet d'exécuter des tâches et de partager des résultats.
- Les retours de test peuvent déclencher une révision structurée.
- Le handoff contient plus que du HTML ou des captures : il conserve les exigences, les états, les composants et les règles utiles.
- Le niveau de validation annoncé correspond aux preuves effectivement obtenues.

---

> **NOTE DE TRAVAIL — suite du programme**
> Ce fichier reste la trace de l'état initial ; ne plus le mettre à jour.
> Registres associés : [décisions](../registers/DECISION-REGISTER.md) ·
> [hypothèses](../registers/HYPOTHESIS-REGISTER.md) · [questions](../registers/OPEN-QUESTIONS.md) ·
> [sources](../registers/SOURCE-REGISTER.md) · [avancement](../registers/PROGRESS.md).
