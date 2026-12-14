# MIRACraft — Validation Engine Runtime & Evidence

**Version :** 0.1  
**Document :** `24-validation-engine-runtime-evidence.md`  
**Statut :** Proposition d'architecture à valider  
**Dépendance :** `23-quality-assurance-validation-foundation.md`

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objet

Cette spécification définit comment découvrir les validators, préparer un plan, exécuter les contrôles, conserver les preuves et produire un Quality Report cohérent. Elle ne choisit pas de moteur de règles, de file de jobs, de base de données ou de fournisseur IA.

## 2. Sous-systèmes proposés

| Sous-système | Responsabilité |
|---|---|
| Quality Profile Registry | Enregistrer, versionner et résoudre les profils. |
| Validator Registry | Découvrir les validators approuvés et leurs manifests. |
| Validation Planner | Construire un plan compatible, ordonné et limité par les politiques. |
| Validation Coordinator | Créer les Runs, suivre les états et agréger les résultats. |
| Validator Runtime | Exécuter les contrôles dans un environnement adapté. |
| Render / Interaction Harness | Préparer les rendus et environnements nécessaires aux validations visuelles et interactives. |
| Evidence Store | Conserver les preuves et leurs références d'intégrité. |
| Finding Manager | Maintenir les problèmes, leur statut et leurs exceptions. |
| Quality Report Service | Produire, comparer et exposer les rapports. |
| Remediation Planner | Transformer certains findings en propositions d'opérations, sans les appliquer directement. |
| Policy Evaluator | Appliquer les profils et politiques au scope demandé. |
| Observability & Audit | Traces, coûts, erreurs, accès et durée d'exécution. |

## 3. Validator Manifest

Chaque validator doit déclarer un manifeste versionné :

- `validator_id`, `version`, propriétaire et statut d'approbation ;
- catégorie, méthode (`deterministic`, `heuristic`, `ai_assisted`, `human`) ;
- documents, studios, cibles et scopes compatibles ;
- schémas d'entrée et de sortie ;
- préconditions, dépendances et ressources requises ;
- classe de runtime, limites CPU/mémoire/durée et réseau autorisé ;
- déterminisme, idempotence et sensibilité au contexte ;
- règles fournies et versions ;
- format de preuve et niveau de détail ;
- permissions nécessaires ;
- erreurs typées et comportement en cas d'échec ;
- version de moteur, renderer, librairie, standard ou modèle requise.

Un validator non approuvé ou incompatible ne peut pas être exécuté par un profil d'organisation comme s'il était fiable.

## 4. Modèles conceptuels

### 4.1. Validation Run

`ValidationRun` enregistre :

- `run_id`, `project_id`, `document_id`, `studio_id` ;
- `target_scope` ;
- `source_revision_id` et hash du snapshot d'entrée ;
- `engine_version`, avertissements et critères non vérifiés ;
- `quality_profile_id` et `quality_profile_version` ;
- composition effective des règles ;
- versions des validators et dépendances ;
- `trigger_type`, `initiator`, politique, `correlation_id` ;
- état, progression disponible, timestamps et erreurs ;
- référence du rapport final ;
- attestation humaine éventuelle, rattachée à `source_revision_id`.

Un Run dont `source_revision_id` diffère de la révision courante du document est signalé comme
`stale`. Une nouvelle révision exige un nouveau Run ; l'ancien reste consultable et immuable. Une
attestation humaine ne devient jamais courante par héritage : elle couvre uniquement la révision
qu'elle a examinée.

### 4.2. Validation Check Result

Chaque résultat comprend :

- `check_result_id`, `run_id`, `rule_id`, `rule_version`, `validator_version` ;
- cible et objets concernés ;
- statut, sévérité effective et message localisé ;
- valeur mesurée, seuil et unité lorsqu'applicables ;
- référence(s) de preuve ;
- explication, limites et confiance uniquement lorsque la méthode le justifie ;
- recommandation éventuelle ;
- durée, ressources et état d'exécution.

### 4.3. Evidence Reference

Une preuve peut être :

- capture ou rendu associé à une révision ;
- extrait de structure ou chemin d'objet ;
- mesure, valeur et unité ;
- trace d'interaction ;
- comparaison visuelle ;
- log expurgé d'un validator ;
- attestation d'une personne ;
- hash d'un artifact vérifié.

Chaque preuve référence sa source, sa révision, son créateur, son validator, sa date et sa politique d'accès. Une preuve ne doit pas contenir plus de données que nécessaire.

### 4.4. Quality Finding

Un Finding peut persister entre les Runs lorsqu'une règle et une cible stables permettent de suivre le même problème. Le système doit néanmoins conserver les observations de chaque Run et ne pas fusionner deux problèmes simplement parce que leurs textes sont similaires.

## 5. Cycle de vie d'un Validation Run

```mermaid
stateDiagram-v2
    [*] --> Queued
    Queued --> ResolvingInputs
    ResolvingInputs --> Planned
    ResolvingInputs --> Failed
    Planned --> Running
    Planned --> Blocked
    Running --> AwaitingHuman
    Running --> Aggregating
    Running --> Partial
    Running --> Failed
    AwaitingHuman --> Running
    AwaitingHuman --> Cancelled
    Aggregating --> Completed
    Aggregating --> Partial
    Aggregating --> Blocked
    Queued --> Cancelled
    Running --> Cancelled
    Completed --> [*]
    Partial --> [*]
    Blocked --> [*]
    Failed --> [*]
    Cancelled --> [*]
```

Les noms d'états sont conceptuels. Les transitions doivent être persistées et idempotentes. Un Run terminé est immuable ; une nouvelle exécution crée un nouveau Run.

## 6. Construction du plan

Le Validation Planner doit :

1. résoudre la révision source et les versions de dépendances ;
2. résoudre le ou les Quality Profiles et produire leur composition effective ;
3. filtrer les règles non applicables ou incompatibles avec des raisons explicites ;
4. construire les dépendances entre validators ;
5. ordonner les contrôles et identifier les groupes parallélisables ;
6. vérifier permissions, quotas et approbations nécessaires ;
7. estimer la classe de coût, sans promettre une durée exacte ;
8. produire un plan inspectable avant l'exécution complète si le contexte le requiert.

## 7. Exécution et isolation

- Contrôles rapides et déterministes : exécution interactive possible si le coût est borné.
- Contrôles lourds, rendu et simulation : Background Execution Runtime.
- Validators utilisant des modèles externes : passerelle gouvernée, minimisation des données et policy de traitement explicite.
- Validators tiers : environnement isolé, permissions minimales, réseau désactivé par défaut, quotas et timeout.
- Fichiers, médias, polices, documents et métadonnées importés : entrées non fiables.
- Aucun code arbitraire contenu dans un projet utilisateur n'est exécuté par défaut.

Les validators ne doivent pas écrire dans les documents. Ils retournent des constats et, éventuellement, des propositions de correction. Les modifications passent par Operation System.

## 8. Déterminisme, reproductibilité et cache

### 8.1. Déterminisme

Un résultat est déterministe uniquement si le validator déclare et respecte cette propriété dans le contexte épinglé. Un rendu peut dépendre de la version du renderer, de la police, du GPU ou de l'environnement ; ces éléments doivent être consignés.

Les résultats heuristiques ou IA ne doivent pas être présentés comme parfaitement reproductibles. Leur méthode, modèle/version et contexte autorisé doivent être visibles.

### 8.2. Cache

Un résultat ne peut être réutilisé que si la clé de cache inclut les entrées pertinentes : révision/scope, hash des dépendances, version de règle et validator, paramètres, environnement et profil effectif. Toute modification d'une entrée pertinente invalide la réutilisation.

Un cache n'est pas une nouvelle exécution. Le rapport doit indiquer lorsqu'un résultat a été réutilisé.

## 9. Gestion des erreurs et reprise

Catégories proposées :

- `input_resolution_failed` ;
- `incompatible_target` ;
- `validator_unavailable` ;
- `validator_timeout` ;
- `validator_crash` ;
- `resource_limit_exceeded` ;
- `permission_denied` ;
- `evidence_unavailable` ;
- `external_model_unavailable` ;
- `policy_blocked` ;
- `source_revision_changed`.

Le système peut réessayer les erreurs transitoires lorsque le validator est déclaré sûr à réexécuter. Un retry doit conserver la corrélation avec le Run initial. Un échec de validator ne devient jamais un succès du contrôle.

## 10. Concurrence, annulation et évolution

- Un Run référence une révision immuable ; une révision nouvelle nécessite un nouveau Run ou un plan delta explicitement lié.
- Les Runs parallèles peuvent être autorisés sous quotas et scopes séparés.
- L'annulation interrompt les tâches lorsqu'elles le permettent, mais conserve le résultat `cancelled` et les preuves déjà produites avec leur statut partiel.
- Les changements de profil ou de validator créent de nouvelles versions.
- Un rapport ancien reste interprétable même après remplacement du validator.

## 11. Contrats et événements conceptuels

Capacités possibles :

- `quality.profile.resolve` ;
- `quality.plan.create` ;
- `quality.run.start` ;
- `quality.run.get` ;
- `quality.run.cancel` ;
- `quality.report.get` ;
- `quality.report.compare` ;
- `quality.finding.update` ;
- `quality.exception.request` ;
- `quality.evidence.get`.

Événements possibles :

- `quality.run.queued` ;
- `quality.run.started` ;
- `quality.check.completed` ;
- `quality.finding.created` ;
- `quality.run.awaiting_human` ;
- `quality.run.completed` ;
- `quality.run.partial` ;
- `quality.run.blocked` ;
- `quality.run.failed` ;
- `quality.exception.accepted`.

Chaque capacité déclare permissions, schémas, idempotence, effets, limites et erreurs. Les noms sont conceptuels, non des endpoints déjà implémentés.

## 12. Vérification du système de validation lui-même

Les validators et leurs règles ont besoin de tests propres :

- tests de contrat du manifest et des schémas ;
- fixtures positives, négatives, limites et cas non applicables ;
- tests de non-régression des résultats ;
- tests de sécurité sur fichiers malformés et entrées non fiables ;
- tests de timeout, crash, retry et annulation ;
- tests de reproductibilité pour les contrôles déterministes ;
- tests de cache et d'invalidation ;
- tests de permissions et d'accès aux preuves.

Une fixture de référence n'est pas une preuve que toutes les créations réelles sont correctes. Elle vérifie le comportement connu du validator.

## 13. Observabilité

Les métriques proposées portent sur :

- nombre de Runs par profil, studio et déclencheur ;
- durée par catégorie de validator ;
- proportion de `pass`, `fail`, `warning`, `inconclusive` et `error` ;
- taux de timeout et de crash ;
- taux de cache hit ;
- coût et ressources consommées ;
- âge des validators et règles ;
- findings réouverts ou fréquemment ignorés ;
- écarts entre résultats automatiques et décisions humaines, lorsque mesurables et collectés dans le respect de la vie privée.

Ces indicateurs servent à améliorer les validators. Ils ne doivent pas être utilisés pour classer les créateurs ou mesurer leur productivité sans politique distincte et transparence.

## 14. Critères d'acceptation

| ID | Critère vérifiable |
|---|---|
| QAV-021 | Le Validator Registry n'expose que les manifests approuvés et compatibles avec le scope. |
| QAV-022 | Un plan de validation est inspectable et référence profils, règles et versions. |
| QAV-023 | Un Validation Run est immuable après terminaison. |
| QAV-024 | Chaque Check Result référence sa règle, son validator et sa cible. |
| QAV-025 | Une Evidence Reference conserve source, révision, provenance et permissions. |
| QAV-026 | Les validators n'écrivent pas directement dans les documents natifs. |
| QAV-027 | Les contrôles coûteux utilisent le Background Execution Runtime. |
| QAV-028 | Un timeout ou crash produit un état d'erreur explicite. |
| QAV-029 | Un retry ne duplique pas les résultats ni les effets d'un contrôle idempotent. |
| QAV-030 | La clé de cache couvre toutes les entrées et versions qui influencent le résultat. |
| QAV-031 | Une dépendance modifiée invalide les résultats affectés. |
| QAV-032 | Les résultats IA sont identifiés et leurs limites sont conservées. |
| QAV-033 | Un validator externe ne reçoit pas de données hors de son scope autorisé. |
| QAV-034 | Le réseau et les ressources d'un validator tiers sont limités par sandbox et policy. |
| QAV-035 | L'annulation conserve un état et les preuves partielles disponibles. |
| QAV-036 | Un résultat de cache est distingué d'une nouvelle exécution. |
| QAV-037 | Les comparaisons de rapports détectent les différences de versions et de profils. |
| QAV-038 | Les accès aux rapports et preuves respectent les permissions actives. |
| QAV-039 | Un validator possède des fixtures de tests positives, négatives et non applicables. |
| QAV-040 | Le tableau de bord n'expose pas de score composite universel présenté comme vérité de qualité. |
| QAV-061 | Un Validation Run expose la révision évaluée, une empreinte du contenu et la version du moteur, et devient `stale` lorsque la révision courante diffère. |
| QAV-062 | Une nouvelle validation crée un nouveau Run sans réécrire les Runs historiques. |
| QAV-063 | Une attestation humaine est rattachée à une révision exacte, reste consultable et devient périmée après toute évolution métier. |

## 15. Décisions ouvertes

- Technologie du registre et runtime des validators.
- Modèle d'exécution dans le navigateur, sur serveur ou hybride.
- Politique de sandbox pour les validators tiers.
- Service de rendu headless et environnements de navigateur testés.
- Politique de cache, rétention et suppression des preuves.
- Modèle de signature ou d'attestation des rapports.
- Limites de CPU, mémoire, GPU, durée et concurrence.
- Catégories de validators autorisées dans les profils de base.
- Intégration éventuelle d'un système d'évaluation visuelle par modèle.

---

## Garde-fous de réalisation

- Les validators first-party peuvent être enregistrés dans un registre statique versionné au départ. Un système de plugins de validators n'est requis que lorsque l'écosystème d'extensions est approuvé.
- Ne mettre en cache un résultat que si toutes ses entrées, versions et dépendances sont couvertes par la clé ; sinon exécuter à nouveau.
