<!--
  MIRACraft — version de travail annotée.
  Contenu d'origine : dossier de recherche v0.1 livré le 2026-12-12.
  L'original non modifié est conservé dans archive/v0.1-source/ (empreintes SHA-256 dans FINGERPRINTS.md).
  Les annotations MIRACraft sont les blocs [NOTE DE TRAVAIL] en tête et en pied ; le corps n'a pas été réécrit.
-->

> **NOTE DE TRAVAIL — provenance et statut**
> Document issu du dossier `MIRACraft_Dossier_RnD_Product_Design_v0.1` (2026-12-12).
> Statut : document de travail annoté. Le corps conserve le contenu d'origine.
> **Supersédé par [`studies/RND-PD-01`](studies/RND-PD-01-product-modeling-peg.md)**, qui reprend et corrige la proposition : enveloppe d'artefact unifiée, registre d'arêtes fermé, couche Preuve, stratégie de stockage réaliste. Conservé pour l'historique de la réflexion.

# 03 — Product Experience Graph et fondations de données

## 1. Problème architectural

Dans un processus traditionnel, les exigences, diagrammes, wireframes, composants et prototypes peuvent évoluer dans des fichiers séparés. Une modification fonctionnelle peut alors laisser des représentations visuelles obsolètes, ou un changement de design peut ne pas être reporté dans les spécifications.

MIRACraft doit étudier un modèle partagé qui conserve l'identité des artefacts et les relations entre eux.

Le nom de travail proposé est **Product Experience Graph (PEG)**. Il s'agit d'un concept de recherche pour MIRACraft, pas d'un standard existant ni d'une architecture déjà approuvée.

## 2. Principe

> Les écrans et le prototype sont des représentations d'un produit dont les exigences, les règles et les parcours doivent rester explicitement modélisés.

Le prototype peut être rendu en HTML/CSS/JavaScript ou par un autre runtime. Mais le projet ne doit pas dépendre uniquement du code rendu comme source de vérité.

## 3. Quatre modèles complémentaires

| Modèle | Responsabilité | Exemples d'objets |
|---|---|---|
| Product Model | Décrit le produit, ses utilisateurs, objectifs, exigences et règles | Product, Actor, Requirement, Feature, BusinessRule |
| UX Model | Décrit l'expérience et les tâches | UserNeed, Journey, Flow, UseCase, State, Transition |
| Design Model | Décrit l'expression visuelle et les structures réutilisables | DesignToken, Component, Variant, Screen, Layout |
| Runtime Prototype | Exécute les interactions et comportements de démonstration | Route, Event, Action, MockData, StateBinding, Animation |

Ces modèles sont distincts, mais reliés par des identifiants et relations stables.

## 4. Types d'artefacts à inventorier

### Discovery

`ResearchBrief`, `ResearchQuestion`, `Source`, `Evidence`, `Observation`, `Insight`, `Opportunity`, `Hypothesis`, `Experiment`.

### Produit

`ProductGoal`, `ProblemStatement`, `Actor`, `UserNeed`, `Feature`, `Requirement`, `BusinessRule`, `UseCase`, `AcceptanceCriterion`.

### UX

`Journey`, `JourneyStage`, `Flow`, `FlowNode`, `FlowEdge`, `SitemapNode`, `Screen`, `ScreenState`, `Transition`.

### UI

`DesignSystem`, `Token`, `Component`, `ComponentVariant`, `Pattern`, `Template`, `LayoutConstraint`, `ResponsiveRule`.

### Prototype et validation

`Prototype`, `PrototypeRoute`, `Interaction`, `TestScenario`, `TestSession`, `Observation`, `Issue`, `Decision`, `Revision`.

La liste est initiale. Chaque type doit être justifié par un besoin de représentation, de validation ou de traçabilité.

## 5. Relations du graphe

Exemples de relations :

- `supports` : une preuve soutient une observation ou une hypothèse.
- `contradicts` : une preuve contredit une affirmation.
- `derived_from` : un artefact est dérivé d'un autre.
- `satisfies` : un écran ou composant répond à une exigence.
- `realizes` : un flow réalise un use case.
- `contains` : un écran contient des composants.
- `transitions_to` : un nœud mène à un autre.
- `depends_on` : un artefact dépend d'une décision ou d'une donnée.
- `tested_by` : un use case ou un flow est testé par un scénario.
- `supersedes` : une version remplace une version précédente.

Exemple de chaîne :

```text
EVD-0042 → NEED-004 → UC-014 → FLOW-012
                                  ↓
                              WF-024 → CMP-031 → PROTO-005
                                                     ↓
                                                  TEST-019
```

Une chaîne réelle sera généralement un graphe avec plusieurs relations, et non une simple ligne.

## 6. Stratégie de données proposée

### 6.1 JSON comme format d'échange et de représentation

JSON est lisible, manipulable par les LLM et pris en charge par de nombreux outils. Il peut servir de format d'artefacts, mais ne suffit pas à garantir la cohérence : il faut des contrats, des validateurs, des identifiants, un stockage et un mécanisme de relations.

### 6.2 JSON Schema

Étudier JSON Schema Draft 2020-12 pour valider les propriétés, types, structures, champs obligatoires et contraintes [13]. Le choix exact du dialecte doit être fixé dans la spécification technique.

### 6.3 Design Tokens

Le Design Tokens Community Group a publié le format 2025.10 comme première version stable de son format communautaire. Il utilise JSON pour l'échange de tokens. La communauté précise que sa spécification n'est pas sur le W3C Standards Track et ne doit pas être décrite comme une norme W3C [6][7].

### 6.4 Stockage

Une hypothèse pragmatique consiste à stocker les entités et documents structurés dans une base relationnelle, avec des tables ou structures dédiées aux relations, versions et événements. Une base graphe séparée n'est pas automatiquement nécessaire : elle doit être justifiée par les requêtes, le volume et les besoins opérationnels.

## 7. Exemple de Use Case structuré

```json
{
  "id": "UC-014",
  "type": "use_case",
  "title": "Modifier une réservation",
  "status": "approved",
  "actor_ids": ["ACT-001"],
  "preconditions": [
    "L'utilisateur possède une réservation modifiable"
  ],
  "main_flow": [
    {
      "id": "STEP-001",
      "action": "Ouvrir le détail de la réservation",
      "next": "STEP-002"
    },
    {
      "id": "STEP-002",
      "action": "Sélectionner l'action de modification",
      "next": "STEP-003"
    },
    {
      "id": "STEP-003",
      "action": "Choisir un nouveau créneau"
    }
  ],
  "related_rules": ["BR-008"],
  "related_flows": ["FLOW-012"],
  "version": 3
}
```

Ce schéma est illustratif. Il ne constitue pas encore un contrat final : il reste à définir les types, contraintes, transitions, erreurs, règles et mécanismes d'extension.

## 8. Synchronisation et analyse d'impact

Lorsqu'un artefact change, MIRACraft doit :

1. Enregistrer la modification comme une révision.
2. Identifier les relations entrantes et sortantes concernées.
3. Déterminer les artefacts potentiellement impactés.
4. Classer l'impact : informationnel, structurel, fonctionnel ou bloquant.
5. Produire un plan de mise à jour.
6. Présenter les changements et leurs raisons.
7. Obtenir une validation humaine lorsque l'impact touche une décision approuvée ou une règle importante.
8. Exécuter les modifications ciblées.
9. Valider les schémas et références.
10. Exécuter les contrôles de cohérence et les scénarios pertinents.
11. Conserver l'historique et permettre une restauration.

Il faut éviter la régénération globale par défaut. Le moteur doit préserver les contenus approuvés et limiter les changements au périmètre concerné.

## 9. Versionnement et gouvernance

Chaque artefact devrait au minimum pouvoir porter :

- `id` : identifiant stable.
- `type` : type d'artefact.
- `version` : version ou révision.
- `status` : draft, review, approved, deprecated, etc.
- `created_at`, `updated_at`.
- `created_by`, `updated_by`.
- `source_refs` : références de provenance.
- `parent_refs` et `related_refs` : liens.
- `approval_status` : état d'approbation si nécessaire.

Les conventions finales doivent être définies après étude de la collaboration, du versionnement et de l'historique.

## 10. Agent orchestration

Les agents doivent agir sur un modèle partagé au moyen d'opérations structurées et vérifiables : créer, proposer une modification, comparer, valider, relier, signaler un conflit et demander une décision.

L'architecture peut utiliser un orchestrateur et plusieurs rôles spécialisés. Les rôles logiques envisagés : Research, Product, UX, UI, Prototype, Testing, Integration et Delivery. Il reste à déterminer s'ils seront implémentés comme agents distincts, sous-agents, outils ou workflows.

## 11. Relation au HTML et au code

Le HTML peut être un excellent format de rendu et d'exécution du prototype. Le problème n'est pas le HTML lui-même ; le problème est de faire du seul HTML exporté la source de vérité d'un projet dont les exigences, la structure, les dépendances et l'éditabilité ont été perdues.

L'hypothèse à tester est une architecture dans laquelle :

- les objets structurés définissent la sémantique du projet ;
- le moteur de composition assemble les écrans et interactions ;
- le runtime exécute le prototype ;
- les références entre objets, composants et actions restent conservées ;
- l'export vers le code peut produire un résultat exploitable pour les développeurs.

## 12. Questions architecturales ouvertes

- Quel est le niveau minimal de granularité d'un artefact ?
- Comment synchroniser une édition visuelle directe avec les objets structurés ?
- Comment gérer les modifications faites simultanément par un humain et un agent ?
- Comment représenter les règles conditionnelles et états complexes ?
- Quelle partie du prototype doit être déterministe ?
- Comment gérer les assets et leur provenance ?
- Comment comparer et migrer les versions de schémas ?
- Quelles données doivent être stockées sous forme relationnelle, documentaire ou événementielle ?
- Comment assurer l'export sans perdre les liens vers les exigences et composants ?

---

> **NOTE DE TRAVAIL — suite du programme**
> La version 0.1 reste la référence historique ; toute nouvelle proposition se fait dans `RND-PD-01`.
> Registres associés : [décisions](../registers/DECISION-REGISTER.md) ·
> [hypothèses](../registers/HYPOTHESIS-REGISTER.md) · [questions](../registers/OPEN-QUESTIONS.md) ·
> [sources](../registers/SOURCE-REGISTER.md) · [avancement](../registers/PROGRESS.md).
