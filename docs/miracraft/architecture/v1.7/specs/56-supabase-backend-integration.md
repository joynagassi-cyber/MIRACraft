# MIRACraft — Intégration Supabase et traitements créatifs

**Document :** `56-supabase-backend-integration.md`  
**Statut :** Intégration Supabase retenue dans le périmètre ADR-028 ; POC obligatoire  
**Revue documentaire :** 2026-12-03 — révision technique v1.7  
**Type :** Spécification d'intégration fournisseur/backend  
**Parents :** `01-platform-foundation.md`, `28-runtime-compute-media-processing.md`, `51-platform-technical-stack.md`  
**ADR :** ADR-028

## 1. Objectif

Définir précisément ce que MIRACraft confie à Supabase, ce qui doit rester dans les moteurs et ce qui doit être exécuté par des workers séparés. Supabase est le backend managé retenu ; ce n'est ni un moteur créatif ni un service de rendu lourd.

## 2. Services retenus

| Supabase | Rôle |
|---|---|
| Auth | Identité et sessions |
| PostgreSQL | Données métier et transactions |
| RLS | Autorisation au niveau des lignes |
| Storage | Originaux, assets et artifacts |
| Realtime | Broadcast et présence |
| Edge Functions | Actions serveur courtes, webhooks, intégrations |
| Queues / pgmq | Dispatch durable des traitements asynchrones |
| CLI / Migrations | Développement local et migrations SQL versionnées |

Le choix du plan, de la région, des quotas, du backup et du coût reste à valider pour les volumes et utilisateurs visés.

## 3. Frontières entre client, Supabase et workers

### Client Web

- Utilise `@supabase/supabase-js` avec une clé publishable et le JWT de l'utilisateur.
- Peut lire les données autorisées via Data API lorsque RLS et les grants sont complets.
- N'envoie pas de mise à jour arbitraire du document natif ; il envoie des commandes du Operation System.
- Envoie et reprend les uploads vers Storage.
- Reçoit les événements privés auxquels l'utilisateur est autorisé.

### PostgreSQL et SQL/RPC

PostgreSQL porte les contraintes, transactions et mutations atomiques proches des données. Les migrations SQL sont versionnées dans le dépôt et reproduites par Supabase CLI. Les tables internes ne sont pas exposées inutilement à la Data API.

### Edge Functions

Elles coordonnent les actions courtes : autoriser une commande, appeler un fournisseur, vérifier des paramètres, créer un job, générer un lien temporaire ou traiter un webhook.

La documentation Supabase consultée indique 256 MB de mémoire, 2 secondes de CPU par isolate, un délai mural maximal de 150 s sur Free et 400 s sur les plans payants, ainsi qu'un timeout d'inactivité de requête de 150 s. Les bibliothèques Node multithreadées telles que libvips/Sharp sont signalées comme non prises en charge. Les Edge Functions servent aux contrôles et coordinations courtes ; elles ne sont pas le runtime des rendus image/print/vidéo ni de l'inférence GPU.

### Workers séparés

Un worker conteneurisé consomme les jobs et exécute les dépendances natives ou outils système. Un premier worker peut gérer plusieurs files logiques avec des limites de ressources. Séparer les processus plus tard si les charges CPU, mémoire, GPU, licences ou sécurité le demandent.

Exemples : libvips/Sharp, FFmpeg, rendu headless, génération PDF lourde, segmentation CPU/GPU et traitements d'assets par lot.

## 4. Schémas et données

Découpage logique à confirmer par POC : `app`, `creative`, `assets`, `collaboration`, `jobs` et `audit`, avec `public` limité aux vues/tables réellement exposées. Les documents sont JSON/relations versionnés selon le moteur ; les gros binaires restent dans Storage.

Les identifiants Storage ne sont pas des URLs signées. Le document natif conserve des références d'assets et versions, jamais une URL temporaire comme identité durable.

## 5. Auth, RLS et clés

- Le client utilise `sb_publishable_…`.
- `sb_secret_…` est réservé aux environnements serveur de confiance ; il contourne RLS et n'est jamais inclus dans les bundles client/mobile.
- Les clés legacy `anon` et `service_role` restent un sujet de compatibilité/migration. Les nouvelles intégrations utilisent `sb_publishable_…` et `sb_secret_…` selon la documentation actuelle ; ne pas annoncer une date de retrait sans source officielle explicite.
- RLS est activé sur toute table exposée ; les GRANT Data API sont contrôlés séparément.
- Les politiques se basent sur `auth.uid()` et les relations Membership/AccessGrant MIRACraft, pas sur `user_metadata` ou un rôle modifiable par le client.
- Les fonctions `SECURITY DEFINER`, vues, UPDATE policies, Storage upsert et révocation de session ont des tests de sécurité dédiés.
- Les politiques Storage et Realtime doivent respecter les mêmes frontières d'organisation/workspace/projet.
- Les fonctions `SECURITY DEFINER` sont minimisées, utilisent un `search_path` sûr et font l'objet de tests d'élévation de privilèges.

### 5.1.1 Authentifier correctement les Edge Functions avec les nouvelles clés

La documentation actuelle des nouvelles clés distingue la clé projet du jeton d'identité :

- `sb_publishable_…` / `sb_secret_…` passent dans l'en-tête `apikey` uniquement. Ne pas les envoyer comme `Authorization: Bearer`, car ce ne sont pas des JWT.
- Pour une fonction appelée par une personne connectée, utiliser `@supabase/server` : `withSupabase({ auth: 'user' }, handler)`. Le SDK valide le JWT de session et fournit `ctx.supabase`, soumis aux politiques RLS.
- Pour une fonction appelée par un worker ou un service de confiance, `withSupabase({ auth: 'secret' }, handler)` valide une clé secrète et fournit `ctx.supabaseAdmin`, qui contourne RLS. Cette voie est réservée aux opérations qui nécessitent réellement ce privilège.
- Le parcours de nouvelles clés documenté met `verify_jwt = false` pour laisser le SDK effectuer la validation. Cette option seule est dangereuse : aucune fonction ne doit être déployée ainsi sans wrapper `@supabase/server` ou validation équivalente dans le handler.
- `SUPABASE_PUBLISHABLE_KEYS` et `SUPABASE_SECRET_KEYS` sont des variables d'environnement contenant des objets JSON indexés par nom. Ne pas supposer qu'elles sont des chaînes simples.
- Épingler la version du SDK `@supabase/server` et conserver son lockfile ; le POC valide les versions exactes avant mise en production.

Exemple de forme, à adapter au contrat réel de la fonction :

```ts
import { withSupabase } from 'npm:@supabase/server@1';

Deno.serve(
  withSupabase({ auth: 'user' }, async (_request, ctx) => {
    // ctx.supabase est limité par la session utilisateur et RLS.
    return Response.json({ userId: ctx.userClaims?.sub });
  }),
);
```

Pour une tâche machine, utiliser le mode `secret` uniquement après avoir vérifié que le besoin d'un accès privilégié est justifié. Les workers doivent préférer des actions étroites et auditées plutôt qu'un accès global par défaut.

## 6. Mutations de documents et Operation System

1. Le client envoie `document_id`, `base_revision`, type d'opération, cible et paramètres.
2. SQL/RPC ou Edge Function vérifie les permissions et les préconditions.
3. La mutation atomique vérifie la version courante et enregistre l'opération/révision.
4. Après commit, un événement Broadcast privé informe les clients concernés.
5. Les clients réconcilient leur état local à partir de la révision confirmée.

Une opération non confirmée ne doit pas être affichée comme durable. Les conflits sont traités selon les règles du moteur ; Supabase Realtime ne remplace pas CRDT/OT ni la logique de document.

## 7. Realtime : choix de transport

- Presence sert aux états temporaires des participants ; l'utiliser avec parcimonie.
- Broadcast est le transport initial privilégié pour les curseurs, sélections et événements ciblés.
- Broadcast privé requiert des politiques d'autorisation adaptées.
- Postgres Changes est réservé aux flux de changement de lignes moins fréquents si le benchmark confirme qu'il convient.
- Les payloads contiennent IDs, révisions et commandes limitées, pas les documents complets ni des blobs.

Le POC doit mesurer les utilisateurs simultanés, la fréquence des événements, la latence, l'autorisation, la consommation et les reconnexions. Si le modèle d'édition exige un serveur spécialisé, celui-ci sera ajouté derrière le même contrat d'adapter sans déplacer la source métier de Supabase.

## 8. Storage, upload et URLs signées

Les sources et versions métier utilisent des chemins immuables par `asset_id/version_id`. PostgreSQL conserve les empreintes, tailles, types, propriétaires, permissions et dépendances. Supabase Storage propose désormais un versioning objet en Public Alpha pour les file buckets ; il peut servir de protection complémentaire après POC, mais son comportement est susceptible d'évoluer. Le protocole S3 ne prend toujours pas en charge les sémantiques de versioning ; MIRACraft conserve donc son propre registre de versions et ses chemins immuables comme source de vérité.

Utiliser TUS/resumable pour les fichiers de plus de 6 MB ou les connexions instables. L'upload standard est adapté aux petits fichiers, sans écraser une version existante.


**URLs signées :** une URL signée est un jeton bearer. Sa révocation individuelle n'est pas disponible ; elle reste utilisable jusqu'à son expiration. Les réponses mises en cache peuvent rester distribuées selon les paramètres CDN/cache. MIRACraft doit :

- utiliser un TTL le plus court compatible avec l'usage ;
- définir `cacheControl` adapté aux données privées ;
- ne jamais stocker l'URL signée dans le document natif, le journal ou les notifications durables ;
- utiliser des URLs signées distinctes pour les artefacts privés ;
- tester l'accès résiduel après révocation d'un membre ;
- documenter l'invalidation urgente (suppression/déplacement de l'objet, purge de cache ou rotation de clé de signature, selon le cas).


## 9. Queues et idempotence

Supabase Queues/pgmq est la file initiale. La table `jobs` reste la source de l'état métier ; le message contient job ID et références immuables d'entrée.

La fenêtre de visibilité empêche normalement qu'un même message soit repris simultanément par un second consumer pendant cette période. Si le message n'est pas acquitté à temps, il peut redevenir visible et être retraité. Cela ne garantit pas un effet métier exactement une fois : les workers doivent vérifier l'état, utiliser une clé d'idempotence et empêcher les doublons après une panne ou une redélivery.

Flux :

1. Créer `Job` et message dans une frontière transactionnelle lorsque possible.
2. Retourner `job_id` rapidement au client.
3. Le worker récupère les entrées autorisées et vérifie versions/checksums.
4. Exécuter le traitement.
5. Écrire les artifacts avec un identifiant de résultat déterministe ou une clé d'idempotence.
6. Enregistrer l'état final et acquitter/archiver le message.
7. Diffuser un événement d'état aux utilisateurs autorisés.

## 10. Sécurité, secrets et observabilité

- Aucun secret dans le frontend, le stockage du navigateur ou les logs.
- Valider les signatures des webhooks entrants.
- Donner aux workers les droits minimaux sur les buckets et tables nécessaires.
- Limiter la taille/type des uploads et analyser les fichiers entrants avant traitement.
- Tracer job ID, révision source, version du worker, durée, consommation mémoire, échec et artifact.
- Séparer dev, staging et production, clés et données.
- Tester backup/restore, révocation et rotation des secrets.

## 11. Critères d'acceptation

Les critères `SUP-001` à `SUP-015` sont maintenus dans `51-platform-technical-stack.md`. Le POC doit en plus démontrer :

- la reprise TUS après interruption ;
- la redelivery d'un message après interruption du worker ;
- l'idempotence de l'artifact ;
- la révocation d'un utilisateur connecté ;
- les limites d'accès d'une URL signée préexistante et de son cache ;
- l'absence de clé secret dans les bundles navigateur et mobile ;
- la synchronisation des migrations entre local et staging.

## 12. Références officielles

- Supabase secure data : https://supabase.com/docs/guides/database/secure-data
- Supabase config file formats / CLI 3.4 : https://supabase.com/docs/guides/local-development/cli/config-formats
- Storage access control (INSERT/SELECT/UPDATE pour upsert) : https://supabase.com/docs/guides/storage/security/access-control
- Storage Object Versioning (Public Alpha) : https://supabase.com/docs/guides/storage/buckets/object-versioning
- API key migration : https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
- Edge limits : https://supabase.com/docs/guides/functions/limits
- RLS : https://supabase.com/docs/guides/database/postgres/row-level-security
- Realtime Broadcast vs Postgres Changes : https://supabase.com/docs/guides/realtime/subscribing-to-database-changes
- Realtime Authorization : https://supabase.com/docs/guides/realtime/authorization
- Queues/pgmq : https://supabase.com/docs/guides/queues/pgmq
- Storage S3 compatibility : https://supabase.com/docs/guides/storage/s3/compatibility
- Resumable uploads : https://supabase.com/docs/guides/storage/uploads/resumable-uploads
- Signed downloads : https://supabase.com/docs/guides/storage/serving/downloads
- Smart CDN : https://supabase.com/docs/guides/storage/cdn/smart-cdn
- Signing keys : https://supabase.com/docs/guides/storage/security/signing-keys

---

**Limite :** le présent document définit l'intégration cible ; il ne prouve pas le comportement sur le plan Supabase, les régions, quotas et volumes réels de MIRACraft. Le POC backend est obligatoire avant les premières données privées en production.


## Amendement du 2026-12-05 — schéma appliqué et vérifié

La migration `supabase/migrations/20261205163858_miracraft_projects.sql` est appliquée sur le projet
`frhwxttcziluwwnnptnr` sous la version `20261205163858`.

- **Table** `public.miracraft_projects` : `id` (`prj_…`), `owner` (défaut `auth.uid()`), `title`,
  `updated_at` (jeton CAS), `revision`, `object_path`, `bytes`, `sha256`, `manifest` JSONB,
  `created_at`. RLS activée, quatre politiques propriétaire (`select`, `insert`, `update`,
  `delete`).
- **Bucket** `miracraft-projects` privé, quatre politiques `storage.objects` fondées sur `owner`.
- **Preuve réelle** (2026-12-05, session authentifiée, `@supabase/supabase-js` 2.120.0) : 18 contrôles
  verts — sauvegarde, relecture à empreinte identique, seconde révision, CAS périmé refusé par la
  base avec ligne inchangée, liste, suppression, RLS anonyme (lecture vide, écriture refusée). Base
  laissée vide : 0 ligne, 0 objet. Rejeu : `npm run verify:supabase`.
- **Ce qui n'est pas prouvé** : isolation entre deux comptes authentifiés (seul l'écart
  anonyme/authentifié a été mesuré) ; authentification et stockage cloud dans l'interface
  (`VITE_SUPABASE_*` n'est pas branché) ; quotas et comportement à l'échelle.
- Les schémas logiques `app`, `creative`, `assets`, `collaboration`, `jobs`, `audit` restent une
  cible ; seul `public.miracraft_projects` existe.
