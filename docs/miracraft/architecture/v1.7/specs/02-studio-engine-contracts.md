# MIRACraft — Studio & Engine Contracts

**Version :** 0.3  
**Document :** `02-studio-engine-contracts.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de fondation ou contrat de plateforme
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Contrat commun des Studios et des Engines

### 1.1. Séparer Studio Manifest et Engine Manifest

Un studio décrit l'expérience métier. Un moteur décrit les capacités de création qu'il exécute. Un studio peut utiliser un moteur principal et plusieurs moteurs ou services auxiliaires.

**Studio Manifest — champs conceptuels :**

- identifiant et nom ;
- version du studio ;
- description et discipline ;
- types de projets pris en charge ;
- moteur(s) requis ;
- workflow et surfaces d'interface ;
- capacités visibles à l'utilisateur ;
- statut et dépendances.

**Engine Manifest — champs conceptuels :**

- identifiant et version du moteur ;
- types de documents natifs ;
- versions de schéma prises en charge ;
- capacités et opérations exposées ;
- formats d'import et d'export ;
- exigences de runtime ;
- règles de validation ;
- compatibilité et migrations disponibles.

### 1.2. Contrats communs d'un moteur

Chaque moteur doit exposer, selon son domaine :

1. `Document Adapter` — création, ouverture, lecture et sauvegarde du document natif.
2. `Capability Registry` — déclaration des capacités disponibles.
3. `Operation Registry` — catalogue des opérations exécutables.
4. `Validation Interface` — validation des documents et des opérations.
5. `Runtime Adapter` — accès au runtime interactif et/ou au traitement de fond.
6. `History Adapter` — révisions, annulation et rétablissement.
7. `Import / Export Adapter` — formats et conversions pris en charge.
8. `Migration Adapter` — évolution des versions de schéma.
9. `Resource Adapter` — consommation, publication, validation, dérivation et résolution des ressources partagées.
10. `Studio Collaboration Adapter` — déclaration des cibles commentables, opérations synchronisables, règles de concurrence, snapshots, diffs, contexte de revue et capacités de handoff.

### 1.3. Découverte des capacités

La plateforme et les agents ne doivent pas coder en dur la liste de toutes les actions possibles. Ils interrogent les capacités déclarées par le moteur.

Une capacité doit préciser :

- son identifiant et sa version ;
- sa description ;
- ses paramètres et leurs types ;
- ses préconditions ;
- ses effets attendus ;
- son niveau de risque ;
- ses besoins de validation ;
- sa politique d'annulation ;
- les types de documents concernés.


### 1.4. Collaboration Adapter

**Proposition d'architecture :** chaque moteur prioritaire expose un `Studio Collaboration Adapter` ou l'équivalent contractuel afin d'intégrer la Collaboration Platform sans externaliser sa sémantique native.

Le contrat doit permettre de déclarer :

- l'identité stable du document et de ses objets ;
- la résolution des ancres de commentaires ;
- les opérations qui peuvent être synchronisées ;
- les règles de validation et de résolution des conflits ;
- les capacités de snapshot et de comparaison de révisions ;
- le contexte utile à la revue ;
- les modalités de préparation et réception d'un handoff.

Les exigences détaillées sont définies dans `13-collaboration-platform.md`. Le protocole de transport et la technologie de synchronisation ne sont pas fixés par ce contrat.

### 1.5. Resource Adapter

**Proposition d'architecture :** chaque moteur expose un `Resource Adapter` permettant au Resource Management System de découvrir ses capacités sans connaître son implémentation interne.

Le contrat déclare au minimum :

- les types de ressources consommés et publiés ;
- les formats et versions acceptés ;
- les représentations préférées selon l'usage (aperçu, édition, rendu, export) ;
- les validations et normalisations prises en charge ;
- les capacités de référence, d'incorporation, de copie et de dérivation ;
- les dépendances nécessaires au rendu et à l'export ;
- les règles d'application d'une nouvelle version ;
- les limitations, aplatissements et pertes éventuelles lors des conversions ;
- la capacité à produire des aperçus, miniatures et proxies.

L'adaptateur permet de valider, importer, exporter, dériver, résoudre et comparer des ressources. Il ne doit pas exposer les chemins physiques de stockage.

Voir `14-asset-resource-management.md` pour la spécification du modèle Resource, du versioning, des représentations et du contrat détaillé.

### 1.6. Workflow Integration Contract

**Proposition d'architecture :** chaque moteur ou service qui souhaite être orchestré par un workflow déclare les capacités et événements qu'il expose via un contrat versionné.

Une entrée de catalogue de capacité doit préciser au minimum :

- identifiant et version ;
- moteur ou service propriétaire ;
- schémas d'entrée et de sortie ;
- permissions requises ;
- effets de bord et documents/ressources concernés ;
- idempotence et stratégie de déduplication ;
- durée estimée ou classe de runtime ;
- annulation, réversibilité ou compensation disponibles ;
- erreurs typées et événements produits ;
- compatibilité et politique de dépréciation.

Un événement déclarable précise son type et sa version, son scope, son sujet, son acteur, son schéma de payload et sa sémantique de livraison. Le Workflow Engine découvre ces contrats ; il ne code pas en dur les opérations internes d'un studio.

Les modifications de documents passent par l'Operation System. Les tâches longues passent par le Background Execution Runtime. Les détails sont documentés dans `17-creative-workflow-automation-engine.md`.


### 1.7. Export Profile & Artifact Output Contract

Chaque moteur déclare les profils de sortie compatibles avec ses types de documents, les paramètres, les outputs, les validateurs, les limites, les dépendances et les niveaux de fidélité. Un profil publié est versionné ; chaque build référence exactement sa version, la révision source, les ressources épinglées et les versions de moteur/renderer pertinentes.

Le moteur demeure responsable de l'export sémantique et déclare les éléments conservés, convertis, aplatis ou non pris en charge. Le système de plateforme coordonne le preflight, le build, l'enregistrement d'artifacts et le packaging.

Le moteur ne publie pas directement vers une destination externe. La publication et la livraison passent par les Destination Adapters gouvernés de la plateforme. Voir les spécifications 20 à 22.


### 1.8. Quality Validation Adapter

**Proposition d'architecture :** chaque moteur déclare un `Quality Validation Adapter` ou le contrat équivalent. Il expose les catégories de contrôles, règles et versions compatibles, documents/scopes pris en charge, préconditions, besoins de rendu ou runtime, résultats et preuves, limites, méthodes déterministes/heuristiques/IA, erreurs et dépendances.

Le Quality System orchestre les Runs et rapports ; l'Engine Adapter interprète la sémantique du document natif. Les résultats inconnus ou non exécutés ne sont pas présentés comme réussis. Voir `23-quality-assurance-validation-foundation.md` et `25-studio-quality-profiles-conformance.md`.

## 2. Runtime, quality and lifecycle declarations

Chaque Engine Manifest devrait également déclarer, lorsque applicable : `runtime_requirements`, `resource_limits`, `job_types`, `cancelability`, `snapshot_support`, `migration_support`, `quality_validators`, `accessibility_capabilities`, `searchable_fields`, `analytics_events` et `extension_points`. Une capacité non déclarée ne doit pas être supposée disponible par un agent ou Workflow Engine.

Les contrats communs restent agnostiques : le moteur est propriétaire de son modèle natif, de ses opérations métier, de son rendu sémantique et des règles de conflit propres à son domaine.

## Garde-fous de réalisation

- Pour les quatre studios internes, un registre de capacités typé et versionné dans le code suffit au départ ; la découverte dynamique par manifest n'est nécessaire que si des moteurs indépendants ou des extensions externes sont réellement exécutés.
- Le contrat doit d'abord décrire les opérations et documents indispensables aux parcours MVP. Ne pas implémenter tous les adapters avant qu'un studio en ait besoin.
- Un manifest décrit les capacités disponibles ; il ne remplace ni l'authentification ni l'autorisation sur chaque opération.

## Référentiels industriels applicables

C4 Model (vues d’architecture) ; JSON Schema 2020-12 (validation des manifestes/charges JSON).

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.


## Amendement du 2026-12-05 — contrat de moteur réalisé (ADR-031, historique)

Le contrat commun de la section 1 est désormais incarné par un artefact précis, et non plus par une
liste conceptuelle.

- **Frontière réelle** : `MiraEngineGateway` 1.0.0, JSON versionné, neuf opérations —
  `create_document`, `open_document`, `execute_command`, `inspect_document`, `render_preview`,
  `import_asset`, `export_asset`, `undo`, `redo`. Spécification :
  [`engine-gateway.md`](../../../integration/engine-gateway.md).
- **Ce qui ne traverse jamais** : aucun type Rust d'un moteur (`NodeId`, structures serde). Le
  gateway traduit en nœuds MIRACraft normalisés (GW-007).
- **Découverte des capacités** : `--describe` du binaire stdio renvoie le catalogue curaté
  (24 commandes) avec identifiant, risque, réversibilité et version. La plateforme n'énumère pas
  les 697 commandes FigCraft.
- **Engine Manifest** : la section 1.1 reste valable comme structure ; les champs « capacités » et
  « opérations » sont alimentés par `--describe`, pas écrits à la main.
- **Implémentation de référence** : `engines/mira-engine-figcraft` (lib + binaire stdio), 13 tests
  unitaires et 12 tests de contrat verts au 2026-12-05.
- **Révisions** : `execute_command` accepte une révision attendue ; une révision périmée est
  refusée par un code typé, ce qui rend le CAS testable côté moteur.

Ce qui reste non prouvé : le transport navigateur (ADR-032), l'édition dans un worker, et le
comportement des moteurs PhotoCraft et VectorCraft derrière le même contrat.

## Amendement du 2026-12-11 — ADR-037 supersède ADR-031

ADR-037 est la stratégie active de la V1. Le contrat gateway FigCraft reste un artefact historique
et une preuve technique ; il n'est plus le chemin critique. La V1 utilise des documents structurés
Graphic (SVG) et Product Design (DOM) avec des opérations ciblées sur identifiants stables. Les
exigences de contrat de cette spécification restent valables pour tout futur adaptateur de moteur,
mais aucun moteur FigCraft, PhotoCraft ou VectorCraft n'est engagé.
