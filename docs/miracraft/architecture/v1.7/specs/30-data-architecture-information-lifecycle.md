# MIRACraft — Data Architecture & Information Lifecycle

**Document :** `30-data-architecture-information-lifecycle.md`  
**Statut :** Architecture proposée ; modèles physiques et technologies à décider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Définir comment MIRACraft modélise, conserve, classe, fait évoluer et supprime ses données sans confondre données métier, documents natifs, fichiers, événements, index de recherche, données de facturation et télémétrie.

## 2. Domaines de données

| Domaine | Exemples | Source de vérité proposée |
|---|---|---|
| Identity & Access | users, memberships, policies | Identity/Access domain |
| Organization | orgs, teams, workspaces | Organization domain |
| Project | project metadata, ownership links | Project domain |
| Native Documents | graphic/brand/product/animation structures | Engine owning the document |
| Resource | source files, versions, representations | Resource domain + object storage |
| Operations & Revisions | operation log, revisions, snapshots | Operation/Revision domain |
| Collaboration | comments, review, handoff, sessions | Collaboration domain |
| Workflow | definitions, versions, runs, steps | Workflow domain |
| Publishing | builds, artifacts, releases, deliveries | Publishing domain |
| QA | profiles, runs, findings, evidence | Quality domain |
| AI | tasks, model metadata, usage, memory refs | Agent/Model domain |
| Billing | meters, entitlements, invoices references | Billing domain |
| Telemetry | traces, metrics, operational logs | Observability platform |

## 3. Source de vérité et duplication

Chaque domaine déclare son owner et les opérations autorisées. Les projections de lecture et index sont dérivés, reconstruisibles et identifiés comme tels. Une copie locale ou cache n'est jamais la source de vérité sans déclaration. Les moteurs gardent l'autorité sur les modèles natifs ; Platform conserve l'enveloppe et les relations externes.

## 4. Principes de modélisation

- IDs stables, non sémantiques et non recyclés.
- Tenant scope et ownership explicites.
- Temps en UTC avec précision et provenance.
- Montants financiers avec devise et unité explicites.
- Énumérations versionnées et documentées.
- Relations référencées plutôt que duplication de contenu sensible.
- `created_at`, `updated_at`, `created_by`, `updated_by` et provenance lorsque pertinents.
- Suppression logique uniquement si justifiée ; toute restauration doit être gouvernée.
- Séparer PII, secrets, contenu créatif, métadonnées, logs et données analytiques.

## 5. Classification des données

Proposition de niveaux : `public`, `internal`, `confidential`, `restricted`. La classification doit être associée au type de donnée et parfois à l'objet individuel. Les policies définissent stockage, chiffrement, logs, export, indexation, IA, région et rétention.

## 6. Cycle de vie

`created → active → archived → deletion_pending → deleted` avec états spécifiques pour ressources et livraisons. La suppression doit gérer dépendances, références, rétention légale/contractuelle, soft delete, purge et preuves de suppression. Les sauvegardes et index doivent suivre un délai de propagation défini.

## 7. Rétention et minimisation

Chaque domaine définit finalité, base opérationnelle/contractuelle applicable, durée, propriétaire, procédure d'effacement et exceptions. Ne pas conserver prompts, fichiers, commentaires et télémétrie par défaut au-delà de leur utilité. La durée doit être configurable lorsque le produit et les contrats l'exigent.

## 8. Schémas et migrations

Versionner les schémas d'API, documents natifs, ressources, événements et profils séparément. Les migrations natives sont déclarées par moteur avec préconditions, transformations, validation, réversibilité ou stratégie de backup, et rapport de perte. Une migration non réversible exige une copie ou un snapshot avant application.

## 9. Sauvegarde et restauration

Définir RPO/RTO par domaine après analyse d'impact. Tester régulièrement restauration, intégrité et cohérence relationnelle. Les snapshots de document ne remplacent pas les backups de base et de stockage ; les deux répondent à des risques différents.

## 10. Analytics et données de référence

Les données analytiques doivent être minimisées, pseudonymisées ou agrégées selon leur finalité. Le produit ne doit pas utiliser le contenu privé créatif pour entraîner des modèles sans politique et autorisation explicites. La séparation tenant est appliquée dans les extractions et exports.

## 11. Critères d'acceptation

- `DATA-001` Chaque domaine déclare sa source de vérité.
- `DATA-002` Les projections et caches sont identifiés comme dérivés.
- `DATA-003` Les objets créatifs ont des IDs stables.
- `DATA-004` La classification détermine les politiques d'accès et de traitement.
- `DATA-005` Les durées de rétention sont documentées par domaine.
- `DATA-006` Une suppression traite les dépendances et index dérivés.
- `DATA-007` Les schémas possèdent une version explicite.
- `DATA-008` Une migration risquée est précédée d'un snapshot/restauration possible.
- `DATA-009` Les backups sont restaurés dans des tests périodiques.
- `DATA-010` Les analytics ne contiennent pas de contenu privé par défaut.
- `DATA-011` Les données tenant-scoped sont isolées dans les exports.
- `DATA-012` Les données d'usage modèle distinguent mesure fournisseur et estimation interne.

## 12. Décisions ouvertes

Technologie transactionnelle, stockage objet, stratégie multi-région, chiffrement par tenant, rétention légale, RPO/RTO, data warehouse, format analytique, chiffrement applicatif et politique de conservation des prompts.

## Garde-fous de réalisation

- Définir un propriétaire/source de vérité par domaine sans exiger une base de données séparée par domaine. Les transactions qui doivent être atomiques restent dans une frontière transactionnelle commune au début.
- Les index de recherche, caches et analytics sont des copies dérivées, reconstruisibles et filtrées par permissions.
- Le journal d'opérations n'implique pas d'adopter Event Sourcing pour l'ensemble de la plateforme.


## Amendement du 2026-12-05 — le projet `.miracraft` comme source de vérité persistée (historique)

La section 3 (« source de vérité et duplication ») était précisée par ADR-031 et par le schéma
réellement appliqué sur Supabase. ADR-037 supersède ADR-031 ; la persistance V1 est local-first, et
ce conteneur reste une preuve historique.

- **Unité de persistance** : le conteneur `.miracraft` — manifeste versionné, documents natifs par
  moteur, liens, aperçus. La géométrie vit dans le document natif du nœud ; le manifeste ne la
  duplique jamais.
- **Objets adressés par contenu** : chaque état durable d'un projet est un objet immuable nommé
  `<projectId>/<sha256>.miracraft` ; la ligne de base porte l'empreinte, la taille et la révision.
  Voir [ADR-034](../adr/ADR-034.md).
- **Point de commit** : la ligne `public.miracraft_projects` est le point de commit ; l'objet de
  stockage est immuable. Une écriture concurrente est refusée par comparaison de `updated_at`
  (CAS), pas par écrasement.
- **Journal** : l'historique d'actions n'est pas un document natif ; c'est un journal append-only
  ([ADR-033](../adr/ADR-033.md)), distinct des révisions persistées.
- **Ce qui n'est pas décidé ici** : partitionnement, archivage à grande échelle, index de recherche.
  Les domaines de données de la section 2 restent la cible, non un état livré.

## Amendement du 2026-12-11 — ADR-037 : persistance V1

La persistance de la V1 agent-first est local-first (documents structurés et assets adressés par
contenu). Le conteneur `.miracraft` et le schéma Supabase restent des artefacts historiques et des
preuves ; ils ne sont plus le chemin critique. ADR-034 (assets adressés par contenu) reste
applicable.
