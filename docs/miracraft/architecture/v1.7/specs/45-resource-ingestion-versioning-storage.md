# MIRACraft — Ressources : ingestion, versions et stockage

**Document :** `45-resource-ingestion-versioning-storage.md`  
**Type :** Spécification de sous-domaine  
**Statut :** Dérivée de la spécification `14-asset-resource-management.md` ; périmètre architectural proposé, décisions techniques à enregistrer séparément  
**Document parent :** [`14-asset-resource-management.md`](./14-asset-resource-management.md)  
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3


**Responsable du domaine :** rôle à désigner avant implémentation

## Objet et limites

Décrire comment MIRACraft reçoit, vérifie, traite, représente, versionne, stocke, archive et supprime les fichiers de ressources. La source importée demeure distincte des miniatures, proxies et conversions.

Cette spécification complète le document parent. Elle ne crée pas un service déployable distinct par défaut. Les responsabilités décrites peuvent être implémentées comme modules internes du monolithe modulaire initial. Les choix de technologie restent soumis aux ADR indiqués dans le registre des décisions.

## Contenu repris et règles de lecture

Le contenu ci-dessous est extrait de la spécification parent afin de réduire sa taille et de rendre les sujets autonomes. Les critères d'acceptation communs restent dans le document parent lorsqu'ils y sont déjà déclarés ; ils ne sont pas dupliqués ici.

## 3. Ingestion et traitement des ressources

### 3.1. Cycle d'ingestion

```text
Received
  -> Quarantined
  -> Validating
  -> MetadataExtraction
  -> ProcessingRepresentations
  -> Ready
```

États alternatifs : `Rejected`, `Failed`, `Restricted`, `NeedsReview`.

Une ressource ne doit pas être utilisable par les moteurs avant d'avoir franchi les contrôles nécessaires à son type et à son statut.

### 3.2. Étapes

1. Vérifier l'identité de l'émetteur, le périmètre cible et ses permissions.
2. Appliquer les limites d'ingestion définies par la politique applicable.
3. Recevoir le fichier dans une zone de quarantaine.
4. Détecter le type réel, le format et les incohérences avec les métadonnées déclarées.
5. Effectuer les contrôles de sécurité adaptés : fichiers malformés, archives, contenu actif, macros ou charges exécutables selon le format.
6. Calculer une empreinte et vérifier l'intégrité du contenu.
7. Extraire les métadonnées techniques autorisées.
8. Créer les représentations nécessaires : miniature, aperçu, proxy ou conversion.
9. Enregistrer provenance, droits déclarés et dépendances détectables.
10. Publier la ressource dans sa bibliothèque avec le statut approprié.

### 3.3. Traitements asynchrones

L'ingestion, l'extraction, la conversion, la génération d'aperçus et les analyses lourdes utilisent le `Background Execution Runtime`.

Chaque tâche doit référencer la ressource et la version source, l'outil/version de traitement, son état, ses erreurs et les représentations produites. Une tâche relancée doit être idempotente ou produire des résultats versionnés sans écraser des résultats valides.

### 3.4. Erreurs et quarantaine

Si le format est inconnu, le fichier corrompu, le contrôle de sécurité non concluant ou la conversion impossible, la ressource ne doit pas être présentée comme prête. L'utilisateur doit voir le statut et une explication exploitable. Une ressource restreinte peut être conservée en quarantaine selon la politique de conservation.

## 4. Versions, dérivés et dépendances

### 4.1. Publication d'une nouvelle version

Une modification du contenu entraîne la création d'une nouvelle `ResourceVersion`. La publication doit enregistrer l'auteur, la date, le commentaire de version et les différences détectables.

Les métadonnées descriptives peuvent être mises à jour sans créer une nouvelle version de contenu, selon un historique de métadonnées défini par la plateforme. Les métadonnées qui affectent les droits, la provenance ou l'interprétation du contenu doivent être historisées.

### 4.2. Liaison à une version

Modes proposés :

- `Pinned` : le document utilise une version exacte ; mode recommandé par défaut.
- `FollowLatest` : le document suit la version courante, avec contrôle explicite des changements et compatibilité moteur.
- `Embedded` : le contenu ou une copie de représentation est embarqué dans le document ; la provenance doit être conservée si disponible.
- `DerivedCopy` : le projet utilise une copie ou un dérivé indépendant, relié à sa source.

Une mise à jour de ressource ne doit pas altérer silencieusement un projet existant. Pour une ressource `FollowLatest`, le projet doit recevoir un événement de mise à jour et exécuter les règles de compatibilité/approbation du moteur.

### 4.3. Graph de dépendances

Le système doit pouvoir répondre à des questions telles que :

- Quels projets utilisent cette ressource ?
- Quelle version exacte chaque projet utilise-t-il ?
- Quelles ressources seraient affectées par une modification ou une suppression ?
- Quels fichiers sont nécessaires pour transférer ce projet ?
- Quelles dépendances sont manquantes, incompatibles ou restreintes ?

Le graphe doit être exploitable par le Resource Service, les studios, le Handoff System et les contrôles d'export.

### 4.4. Analyse d'impact

Avant de publier une nouvelle version incompatible, de restreindre une ressource ou de supprimer une ressource, MIRACraft doit pouvoir calculer les consommateurs connus et présenter les impacts. Un propriétaire autorisé peut ensuite notifier, migrer, détacher, remplacer ou maintenir les références selon les règles applicables.

## 5. Stockage, diffusion et cache

### 5.1. Séparation logique

Séparer au minimum :

- métadonnées et index de catalogue ;
- blobs originaux ;
- représentations dérivées ;
- caches et proxies temporaires ;
- journaux de traitement et résultats de tâches ;
- relations de dépendance et d'utilisation.

### 5.2. Accès aux blobs

Les moteurs et clients ne doivent pas construire eux-mêmes des chemins de stockage. L'accès passe par une autorisation vérifiée et un mécanisme temporaire contrôlé. Les liens d'accès temporaires ne doivent pas être conservés comme identité de ressource.

Dans le backend Supabase retenu, une URL signée est un jeton bearer : elle n'est pas révocable individuellement et l'expiration du token peut être distincte de la durée de cache CDN. Les ressources privées utilisent des TTL courts et un `cacheControl` cohérent avec leur sensibilité. Une révocation d'appartenance bloque les nouveaux accès autorisés, mais ne garantit pas à elle seule l'invalidation d'une URL déjà signée ou d'une réponse déjà mise en cache. Les retraits urgents suivent la procédure Storage dédiée et sont testés ; voir `56-supabase-backend-integration.md`.

### 5.3. Cache et invalidation

Les représentations dérivées sont identifiées par la version source, le profil de transformation et la version du processeur. Une nouvelle version de source ne doit pas réutiliser un cache obsolète comme s'il était actuel.

Le cache ne doit jamais devenir une source de vérité ni contourner la révocation d'accès.

### 5.4. Déduplication

La déduplication physique peut être envisagée pour réduire le stockage, mais elle doit respecter l'isolation des espaces et ne pas révéler l'existence d'un contenu privé d'une autre organisation. La déduplication inter-tenant et son périmètre sont **à décider** après analyse de sécurité.

## 6. Cycle de vie et suppression

### 6.1. États conceptuels

`Uploading` → `Quarantined` → `Processing` → `Ready`  
États alternatifs : `NeedsReview`, `Restricted`, `Failed`, `Archived`, `PendingDeletion`, `Deleted`.

L'état de la ressource logique est distinct de l'état de chaque représentation. Une miniature peut échouer alors que le fichier source reste valide, ou inversement.

### 6.2. Archivage et suppression

Avant la suppression définitive, vérifier :

- les références actives ;
- les dépendances ;
- les projets et handoffs en cours ;
- les obligations de conservation ou de traçabilité applicables ;
- les permissions de la personne qui demande la suppression.

Si des références existent, proposer l'archivage, le remplacement, le détachement ou une suppression différée selon les règles de la plateforme. Une ressource ne doit pas disparaître silencieusement des projets qui l'utilisent.

### 6.3. Révocation et restriction

Une ressource peut devenir restreinte si ses droits sont contestés ou si un contrôle de sécurité l'exige. Le système doit informer les propriétaires et projets consommateurs autorisés, bloquer les nouveaux usages selon la politique applicable et conserver les traces nécessaires.

## 7. Événements et opérations du domaine

### 7.1. Commandes conceptuelles

- `resource.create`
- `resource.upload`
- `resource.update-metadata`
- `resource.publish-version`
- `resource.create-derivative`
- `resource.create-representation`
- `resource.attach-reference`
- `resource.detach-reference`
- `resource.share`
- `resource.archive`
- `resource.restore`
- `resource.request-deletion`

Les commandes sont validées par le service responsable et soumises aux permissions. Elles ne sont pas toutes des opérations de document : l'Operation System du document et le Resource Service gardent leurs frontières.

### 7.2. Événements de domaine proposés

- `ResourceCreated`
- `ResourceIngestionStarted`
- `ResourceIngestionCompleted`
- `ResourceIngestionFailed`
- `ResourceVersionPublished`
- `ResourceRepresentationCreated`
- `ResourceReferenceAttached`
- `ResourceReferenceDetached`
- `ResourceDependencyChanged`
- `ResourceAccessChanged`
- `ResourceRightsStatusChanged`
- `ResourceArchived`
- `ResourceDeletionRequested`
- `ResourceDeleted`

Chaque événement doit porter un identifiant, un type/version de schéma, l'horodatage, le périmètre, l'acteur ou initiateur et les références nécessaires. Ne pas inclure des contenus binaires ou secrets dans les événements.


## Critères de validation complémentaires v1.5

- `RES-026` Une URL signée n'est jamais utilisée comme identifiant permanent ; son TTL et son cacheControl sont définis par profil de sensibilité.
- `RES-027` La révocation d'un membre et le retrait urgent d'un fichier respectent les limites de Supabase Storage : les URLs signées individuelles ne sont pas révocables ; toute procédure d'urgence indique l'impact sur les caches CDN.


## Amendement du 2026-12-05 — ressources adressées par contenu

Les sections 4 (versions) et 5 (stockage) sont précisées par [ADR-034](../adr/ADR-034.md).

- **Nommage** : un asset est nommé par son SHA-256 ; le nom d'origine devient une métadonnée. Un
  conteneur de projet est stocké en `<projectId>/<sha256>.miracraft`.
- **Intégrité** : toute lecture recalcule l'empreinte et refuse un objet qui ne correspond pas
  (`src/engines/project-store-supabase.ts`).
- **Provenance et licence** : obligatoires avant publication ; un asset sans licence déclarée est
  marqué « inconnue » et ne peut pas être publié.
- **Suppression** : logique d'abord (référence), physique ensuite (refcount). Un objet partagé par
  plusieurs projets n'est jamais supprimé sous un projet qui le référence.
- **Bucket réel** : `miracraft-projects`, privé, avec quatre politiques `storage.objects` fondées
  sur `owner = auth.uid()`.
- **Non prouvé** : le refcount, la provenance et l'import d'assets côté navigateur ne sont pas
  implémentés ; seuls l'adressage par contenu et l'intégrité en lecture sont testés.
