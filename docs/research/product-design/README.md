# Product Design Studio — recherche

**Domaine :** `RND-PD`  
**Statut :** Priorité 1 de la mission — en cours  
**Dernière mise à jour :** 2026-12-12

## 1. Objet du domaine

Comprendre et concevoir un environnement dans lequel une personne **sans compétence professionnelle
de Product Management, d'UX ou d'UI Design** peut conduire un véritable processus de conception
produit : comprendre un problème, structurer un produit, concevoir l'expérience, produire des
interfaces, rendre le prototype testable, intégrer les retours et transmettre au développement.

Le domaine ne se réduit ni à un générateur de maquettes, ni à un générateur de HTML.

## 2. Documents du domaine

### 2.1 Synthèse du domaine

[`SYNTHESIS-v0.1.md`](SYNTHESIS-v0.1.md) — vue d'ensemble des quatorze études : pipeline de bout en
bout, cinq invariants, architecture de données et d'exécution, ce qui est prêt à être décidé, et les
cinq tensions non résolues. **À lire en premier** si l'on découvre le domaine.

### 2.2 Études approfondies publiées

| ID | Titre | Sujet | Statut |
|---|---|---|---|
| [`RND-PD-01`](studies/RND-PD-01-product-modeling-peg.md) | Product Modeling & Product Experience Graph | Unité d'artefact, couches, relations, stockage, versionnement | Publiée v0.1 |
| [`RND-PD-02`](studies/RND-PD-02-requirements-engineering.md) | Requirements Engineering, cas d'usage, user stories, règles métier | Chaîne de dérivation, EARS, Cockburn, typologie de règles | Publiée v0.1 |
| [`RND-PD-03`](studies/RND-PD-03-information-architecture-journeys-flows.md) | Information Architecture, journeys, flows | Graphe d'information, séparation des trois niveaux, contrôles | Publiée v0.1 |
| [`RND-PD-04`](studies/RND-PD-04-wireframe-generation.md) | Wireframe Generation | Wireframe comme projection, fidélités, contrôles déterministes | Publiée v0.1 |
| [`RND-PD-05`](studies/RND-PD-05-ui-design-generation.md) | UI Design Generation | Origine du langage visuel, trois opérations, accessibilité par contrainte | Publiée v0.1 |
| [`RND-PD-06`](studies/RND-PD-06-design-systems-engineering.md) | Design Systems Engineering | Cinq niveaux, releases immuables, rapport d'impact, gouvernance | Publiée v0.1 |
| [`RND-PD-07`](studies/RND-PD-07-component-systems.md) | Component Systems | Définition/instance/override/slot, contrats d'accessibilité, propagation | Publiée v0.1 |
| [`RND-PD-08`](studies/RND-PD-08-prototype-runtime.md) | Interactive Prototype Runtime | Périmètre déclaratif, trois frontières, déterminisme, télémétrie minimale | Publiée v0.1 |
| [`RND-PD-09`](studies/RND-PD-09-prototype-editing.md) | Prototype Editing & Interaction Models | Trois niveaux d'édition, vocabulaire fermé, contrôles de cohérence | Publiée v0.1 |
| [`RND-PD-10`](studies/RND-PD-10-user-testing-infrastructure.md) | User Testing Infrastructure | Cinq artefacts, instrumentation minimale, consentement, limites de l'agent | Publiée v0.1 |
| [`RND-PD-11`](studies/RND-PD-11-feedback-analysis.md) | Feedback Analysis | Chaîne de preuve, classification, gravité multidimensionnelle, limites | Publiée v0.1 |
| [`RND-PD-12`](studies/RND-PD-12-impact-synchronization.md) | Impact & Synchronization Engine | Quatre calculs, cinq classes d'impact, dix règles de cohérence, plans rejouables | Publiée v0.1 |
| [`RND-PD-13`](studies/RND-PD-13-versioning-change-management.md) | Versioning & Change Management | Quatre niveaux de version, jalons, espace d'exploration, statuts, migration | Publiée v0.1 |
| [`RND-PD-14`](studies/RND-PD-14-developer-handoff.md) | Developer Handoff | Huit sections, trois formats, déclaration de pertes, deltas | Publiée v0.1 |

### 2.3 Dossier initial v0.1 — préservé et annoté

Ces documents proviennent de l'archive livrée par le porteur le 2026-12-12. Ils conservent leur
contenu d'origine ; seules des notes de provenance et des renvois ont été ajoutés en tête et pied
de chaque fichier.

| Document | Rôle | Évolution |
|---|---|---|
| [`00-cadrage-vision.md`](00-cadrage-vision.md) | Vision produit, utilisateur cible, principes | Référence stable |
| [`01-workflow-professionnel.md`](01-workflow-professionnel.md) | Phases A à H du workflow professionnel | Approfondi par `RND-PD-02`, `RND-PD-03` |
| [`02-product-discovery-agent.md`](02-product-discovery-agent.md) | Agent de découverte et recherche | À approfondir (étude dédiée à venir) |
| [`03-product-experience-graph.md`](03-product-experience-graph.md) | Première proposition de PEG | **Supersédé** par `RND-PD-01`, conservé pour historique |
| [`04-benchmark-claude-stitch-figma.md`](04-benchmark-claude-stitch-figma.md) | Benchmark daté | À réactualiser avant toute décision concurrentielle |
| [`05-registre-decisions-hypotheses.md`](05-registre-decisions-hypotheses.md) | Registre d'origine | Migré et enrichi dans `../../registers/` |
| [`06-bibliographie.md`](06-bibliographie.md) | Bibliographie d'origine | Enrichie dans `../../registers/SOURCE-REGISTER.md` |

Les copies strictement identiques à l'archive livrée sont conservées dans
[`archive/v0.1-source/`](archive/v0.1-source/) avec leurs empreintes SHA-256. Toute vérification de
fidélité se fait sur ce dossier, jamais sur les versions de travail annotées.

### 2.4 Registres transverses

Les décisions, hypothèses, questions et sources sont suivies au niveau du programme de recherche :
[`../../registers/`](../registers/).

## 3. État d'avancement

Couverture actuelle : **14 études sur 21 identifiées**, environ 67 %.

| Bloc | Sujets | État |
|---|---|---|
| Modélisation du produit | PEG, exigences, cas d'usage, règles, IA, journeys, flows | Étudié (3 études) |
| Conception d'écrans | Wireframes, UI, design systems, composants | Étudié (4 études) |
| Exécution et validation | Prototype runtime, édition d'interactions, tests, analyse des retours | Étudié (4 études) |
| Propagation et transmission | Impact/synchronisation, versioning, handoff | Étudié (3 études) |
| Sujets découverts en cours de route | Qualité de conception IA, accessibilité, responsive, content design, data/form design, interopérabilité, UX d'agent | Identifiés, non commencés |

Le plan détaillé et l'ordre des études sont maintenus dans
[`../../registers/PROGRESS.md`](../registers/PROGRESS.md).

## 4. Ce que le domaine doit finir par répondre

À l'issue du domaine, la documentation doit permettre de répondre, avec sources et preuves, aux
questions suivantes :

1. Quels artefacts un projet produit doit-il contenir, et quelles relations ?
2. Comment un non-designer les produit-il avec un agent sans produire de contenu faux ?
3. Comment passe-t-on d'une exigence à un écran, de façon traçable ?
4. Comment un prototype devient-il un instrument de preuve, et non une démonstration ?
5. Comment un retour de test remonte-t-il correctement dans le modèle ?
6. Comment le projet reste-t-il éditable, versionné et transmissible ?
7. Quels standards et technologies peuvent servir, à quel coût et avec quelles limites ?

## 5. Règles de travail du domaine

- Ne jamais inventer de recherche utilisateur, de persona, de métrique ou de citation.
- Distinguer systématiquement : fait sourcé, pratique professionnelle, proposition, hypothèse,
  décision, question ouverte.
- Vérifier versions et dates pour toute référence logicielle ; les outils cités sont datés.
- Une étude ne modifie pas une spécification d'architecture ; elle produit des propositions.
- Toute question non résolue est versée aux registres, jamais laissée dans le texte.

## 6. Journal des changements

| Date | Version | Changement |
|---|---|---|
| 2026-12-12 | 0.1 | Création de l'index. Intégration du dossier v0.1 et publication des études `RND-PD-01` à `RND-PD-03`. |
| 2026-12-12 | 0.2 | Ajout de `RND-PD-04` (wireframes) et `RND-PD-05` (UI). |
| 2026-12-12 | 0.3 | Ajout de `RND-PD-06` (design systems) et `RND-PD-07` (composants). |
| 2026-12-12 | 0.4 | Ajout de `RND-PD-08` (prototype runtime) et `RND-PD-09` (édition d'interactions). |
| 2026-12-12 | 0.5 | Ajout de `RND-PD-10` (tests) et `RND-PD-11` (retours). |
| 2026-12-12 | 0.6 | Ajout de `RND-PD-12` (impact) et `RND-PD-13` (versioning). |
| 2026-12-12 | 0.7 | Ajout de `RND-PD-14` (handoff). Tronc principal du domaine couvert. |
| 2026-12-12 | 0.8 | Ajout de `SYNTHESIS-v0.1.md` (synthèse transversale). |
