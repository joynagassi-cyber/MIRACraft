# MIRACraft — Product Design Studio & Engine

**Version :** 0.2
**Document :** `08-product-design-engine.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de studio et moteur créatif
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Spécification de domaine — Product Design Studio & Product Design Engine

### 1.1. Mission

Accompagner la conception d'un produit numérique, depuis la compréhension du problème jusqu'aux interfaces, prototypes et spécifications transmissibles à l'implémentation.

### 1.2. Périmètre fonctionnel à spécifier

- brief produit et objectifs ;
- utilisateurs, besoins et contraintes ;
- exigences et cas d'usage ;
- architecture de l'information ;
- navigation et user flows ;
- wireframes ;
- composition UI ;
- composants, variantes et design tokens ;
- états et interactions ;
- prototypes interactifs ;
- documentation et handoff ;
- liens de traçabilité entre exigences, parcours, écrans et composants.

### 1.3. Sous-systèmes proposés

| Sous-système | Responsabilité |
|---|---|
| Product Brief Model | Problème, objectifs, audience, contraintes et hypothèses |
| Requirements Model | Besoins, exigences, critères et cas d'usage |
| Information Architecture | Arborescence, contenus et structure de navigation |
| User Flow Engine | Nœuds, transitions, conditions et parcours |
| Wireframe Engine | Structure fonctionnelle des écrans |
| UI Composition Engine | Écrans, frames, composants et propriétés visuelles |
| User Design System Integration | Consommation et gestion des tokens, composants, variantes et règles du produit |
| Interaction Model | États, actions et transitions interactives |
| Prototype Runtime | Exécution des interactions de démonstration |
| Traceability & Handoff | Liens de dépendance, documentation et export |

### 1.4. Distinction entre le Design System de MIRACraft et celui du produit conçu

Le Product Design Studio permet de créer et maintenir des Design Systems propres aux produits des utilisateurs. Ces systèmes ne sont pas le Platform Design System utilisé pour construire l'interface de MIRACraft.

Le studio peut référencer des bibliothèques, créer et maintenir des tokens et composants, gérer leurs variantes, états, modes et règles, puis publier des releases. Il conserve les liens entre les exigences, composants, écrans, prototypes et ressources.

Le Product Design Studio est le principal environnement de composition et de consommation des composants d'interface. Il doit permettre de :

- sélectionner une release de bibliothèque et l'épingler à un document ou projet ;
- rechercher et prévisualiser des composants ;
- instancier un composant sans perdre sa référence à la définition source ;
- modifier uniquement les propriétés et overrides autorisés ;
- visualiser les modes et variantes ;
- détecter les instances affectées par une mise à jour ;
- examiner les différences et valider une migration ;
- relier les composants aux écrans, prototypes et exigences qui les utilisent.

Le contrat commun, les règles de versioning et les adapters sont définis dans `15-design-system-component-management.md`.

### 1.5. Modèle natif — principes

Les artefacts doivent être reliés. Une exigence peut être associée à un ou plusieurs cas d'usage, parcours, écrans et composants. Les changements doivent permettre d'identifier les artefacts potentiellement affectés.

Le moteur doit distinguer les données de conception (exigences, flux, composants) de leur représentation visuelle. Une interface ne doit pas être réduite à une image ou à du code généré non structuré.

### 1.6. Capacités à exposer aux agents

Exemples conceptuels : créer un parcours, ajouter un état, structurer une navigation, générer une première composition d'écran, instancier un composant, vérifier une cohérence ou produire une documentation. Les opérations doivent préserver les liens de traçabilité.

**À décider :** niveau de génération de code, formats d'export, compatibilité avec des outils de design externes, modèle de composants, breakpoints et moteur d'exécution des prototypes.


### 1.7. Export Profiles & Product Handoff

Le Product Design Engine peut déclarer des profils pour les aperçus d'écrans, prototypes partageables, documentation, composants, bibliothèques et packages de handoff développeur. Les sorties doivent conserver les références aux exigences, flows, écrans, composants et releases de Design System lorsque le moteur les expose. Un prototype ou une spécification exportée ne doit pas être présenté comme code fonctionnel prêt à déployer sans une capacité de génération et de validation explicitement déclarée. Voir les spécifications 20 à 22.


### 1.8. Quality Validation Adapter — Product Design

Le Product Design Engine expose les contrôles de traçabilité exigences/parcours/écrans/composants, transitions manquantes, états requis, références de composants et releases, liens interactifs, viewports déclarés, responsive et critères d'accessibilité testables dans le runtime. Les tests automatisés distinguent les critères réellement vérifiés de ceux nécessitant une revue ou des tests utilisateurs. L'absence de test sur un viewport ou un critère produit un état non vérifié, pas une réussite implicite.

Chaque exécution de validation conserve la révision exacte évaluée, une empreinte du contenu et la version des règles. Une exécution dont la révision diffère de la révision courante est présentée comme périmée ; elle reste consultable mais ne valide pas la nouvelle révision. Une attestation humaine est distincte du résultat automatique et couvre uniquement la révision examinée. Voir `23-quality-assurance-validation-foundation.md`, `24-validation-engine-runtime-evidence.md` et `25-studio-quality-profiles-conformance.md`.

## 2. Modèle natif Product Design — proposition détaillée

Le projet Product Design est un graphe traçable de décisions produit et d'artefacts UX/UI. Il peut contenir : `ProductBrief`, `ProblemStatement`, `ResearchInsight`, `Persona/Segment` (si utile), `Requirement`, `SuccessMetric`, `Journey`, `InformationArchitecture`, `UserFlow`, `Screen`, `ComponentInstance`, `DesignSystemRef`, `Prototype`, `Interaction`, `State`, `AccessibilityAnnotation`, `DecisionRecord` et `HandoffPackage`.

L'architecture doit permettre de relier un besoin à une exigence, une exigence à un parcours, un parcours à des écrans, un écran à des composants et un prototype à ses interactions. Les relations sont explicites et versionnées.

## 3. Parcours produit

Discovery/Problem → Requirements → Information Architecture → User Flows → Wireframes → UI Composition → Responsive states → Prototype → Validation → Handoff. Les étapes peuvent être itératives, parallèles ou réordonnées selon le workflow ; la plateforme ne doit pas imposer une cascade waterfall rigide.

## 4. UI Composition Engine

Gérer artboards/screens, layout constraints, grids, responsive breakpoints, auto-layout, component instances, variants, states, typography, styles, tokens, overlays et interactions. Distinguer component definition et instance override. Un changement de composant source expose l'impact sur les instances et conflits d'override.

## 5. Prototype Runtime

Exécuter un graphe d'écrans et interactions dans un sandbox. Supporter navigation, états, formulaires et transitions déclarées dans le périmètre initial. Les scripts arbitraires restent interdits par défaut ; toute extension interactive est sandboxée.

## 6. Traceability & change impact

Une modification d'une exigence peut identifier parcours, écrans, composants et tests qui en dépendent. Le système signale les liens obsolètes ou non vérifiés sans réécrire automatiquement les artefacts. Les relations possèdent auteur, justification, statut et version source.

## 7. Responsive et accessibilité

Définir breakpoints, contraintes, layouts et règles de reflow comme propriétés natives. Les prototypes peuvent simuler focus, navigation clavier, contrastes et mouvement réduit. Le validator rapporte les problèmes déterministes et distingue ceux exigeant un test utilisateur.

## 8. Capabilities candidates

`product.brief.update`, `product.requirement.create`, `product.flow.create`, `product.screen.create`, `product.component.insert`, `product.component.configure`, `product.token.bind`, `product.prototype.link`, `product.prototype.run`, `product.trace.analyze`, `product.accessibility.validate`, `product.handoff.build`.

## 9. Critères moteur supplémentaires

- `PD-001` Les exigences, parcours et écrans peuvent être reliés.
- `PD-002` Les instances conservent la référence à leurs définitions de composants.
- `PD-003` Les overrides sont visibles et comparables.
- `PD-004` Les changements sources exposent les instances impactées.
- `PD-005` Les flows et prototypes sont navigables et testables.
- `PD-006` Les breakpoints et layouts sont des propriétés natives.
- `PD-007` La navigation clavier est testable dans le prototype.
- `PD-008` Les scripts non fiables ne s'exécutent pas dans le shell.
- `PD-009` Le handoff indique les éléments non implémentés ou inconnus.
- `PD-010` Les relations de traçabilité ont provenance et statut.

## 10. Décisions spécifiques ouvertes

Research tooling, collaboration de flows, breakpoints initiaux, moteur prototype, import Figma, génération code, handoff dev, auto-layout avancé, tokens multi-modes et analytics de prototype.

## Garde-fous de portée

- Les artefacts de discovery doivent distinguer données de recherche fournies, observations, hypothèses et suggestions IA. Ne pas inventer des interviews, métriques ou personas présentés comme réels.
- Commencer par brief, exigences, user flows, wireframes, UI, composants et prototypes nécessaires au premier parcours. La gestion complète de roadmap, analytics produit et gestion de tâches d'équipe reste hors de ce moteur.
- Le prototype doit exécuter des interactions déclaratives et isolées ; le code utilisateur arbitraire n'est pas exécuté dans le contexte principal.

## Architecture technique complémentaire

Voir `55-product-design-engine-technical-design.md`. Penpot est une option d'intégration à évaluer par POC, pas une bibliothèque React à embarquer. React Flow peut gérer les diagrammes et user flows, pas remplacer l'éditeur UI. Voir ADR-026.
