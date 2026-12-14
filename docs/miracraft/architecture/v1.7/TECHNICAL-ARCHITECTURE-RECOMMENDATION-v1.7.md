# MIRACraft — Recommandation d'architecture technique v1.7

**Date :** 3 décembre 2026 ; révision du 11 décembre 2026  
**Revue documentaire :** 3 décembre 2026 ; révisée le 11 décembre 2026
**Statut :** stratégie active V1 = ADR-037/ADR-038 (validation formelle du propriétaire en attente) ; Supabase et ordre des plateformes retenus ; frameworks soumis aux ADR/POC  
**Portée :** Web-first, studios V1 Brand, Graphic et Product Design ; Animation futur, hors V1 ; traitement créatif séparé

## 1. Décisions déjà prises

- Supabase pour Auth, PostgreSQL, RLS, Storage, Realtime, Edge Functions et Queues/pgmq, dans le périmètre ADR-028.
- Web en premier ; Capacitor ensuite pour iOS et Android ; Electron plus tard pour desktop (ADR-030).
- ADR-037 est la stratégie active de la V1 : agent-first, documents structurés, Graphic SVG et Product Design DOM ; FigCraft, PhotoCraft et VectorCraft sont hors chemin critique.
- ADR-038 est la décision fonctionnelle du studio visuel unifié : deux portes d'entrée Brand et Graphic, un même environnement, des modèles de document distincts.
- Studios V1 : Brand, Graphic et Product Design. Animation reste un studio futur, hors V1.
- Brand et Graphic partagent l'environnement et les composants d'édition ; leurs modèles métier restent distincts.
- Les documents structurés et opérations restent sous le contrôle de MIRACraft.
- Les documents et studios ne sont pas fusionnés dans un format universel unique.

## 2. Recommandation générale

Construire une application Web modulaire et un backend managé Supabase. Conserver les traitements lourds dans des workers conteneurisés qui consomment des jobs Supabase. Les studios partagent le shell, l'identité, les projets, les ressources, les permissions, la collaboration et l'assistant ; chaque studio conserve son modèle métier et son expérience de création. Animation reste un studio futur, hors V1.

```text
WEB CLIENT — React + TypeScript + Vite (candidats)
  ├── Shared App Shell / Projects / Assets / Assistant
  ├── Graphic Studio
  ├── Brand Studio
  ├── Animation Studio (futur, hors V1)
  └── Product Design Studio
          │
          ├── supabase-js + publishable key
          ▼
SUPABASE BACKEND — décision acceptée dans ADR-028
  ├── Auth
  ├── PostgreSQL + RLS + SQL/RPC + migrations
  ├── Storage
  ├── Realtime: Broadcast + Presence
  ├── Edge Functions: endpoints et actions courtes
  └── Queues / pgmq
          │
          ▼
PROCESSING WORKERS — processus externes
  ├── image/media worker: libvips / Sharp
  ├── document/render worker
  ├── video worker: FFmpeg
  └── AI/ML worker ou provider adapter
```

Un premier worker peut traiter plusieurs familles de jobs avec des limites et files logiques. Ne pas créer d'emblée un microservice par moteur, format ou bibliothèque.

## 3. Stack de départ proposée

| Domaine | Candidat | Rôle | Statut |
|---|---|---|---|
| Application | React + TypeScript | UI du shell et studios | Proposition à confirmer par POC |
| Build | Vite | Dev server et build Web | Proposition à confirmer par POC |
| Backend managé | Supabase | Auth, DB, Storage, Realtime, functions, queues | Retenu par l'utilisateur |
| Base métier | PostgreSQL Supabase | Données transactionnelles et modèles natifs versionnés | Retenu par l'utilisateur |
| Migrations | SQL + Supabase CLI | Source de vérité du schéma | Recommandation d'intégration |
| Client backend | `@supabase/supabase-js` | Accès aux APIs Supabase | Candidat naturel du socle |
| Calcul média | Worker conteneurisé | Opérations natives/longues | Frontière requise ; runtime à POC |
| Stockage binaire | Supabase Storage | Sources et artifacts | Retenu dans le périmètre ADR-028 |
| File de jobs | Supabase Queues/pgmq | Dispatch durable initial | Retenu dans le périmètre ADR-028, POC requis |

NestJS, Drizzle, BullMQ et Valkey ne sont pas nécessaires comme dépendances de base. Un serveur applicatif externe peut être ajouté si un cas mesuré demande une connexion persistante spécialisée, un service CPU/GPU ou une orchestration longue qui ne relève pas de Supabase.

## 4. Supabase : utilisation correcte

### 4.1 Données et permissions

Supabase Auth identifie la personne. MIRACraft gère les organisations, workspaces, équipes, projets et permissions via ses propres tables. RLS applique les droits au niveau des lignes. Le client utilise une clé publishable et le JWT ; une clé secret ne va jamais dans le navigateur ou une application mobile.

Les mutations des documents créatifs passent par des commandes validées. Ne pas donner au client un droit d'écrasement arbitraire d'un JSON complet qui contourne l'Operation System.

### 4.2 Migrations et clés de projet

Les migrations SQL versionnées via Supabase CLI sont la source de vérité du schéma. Les changements faits dans le Dashboard doivent être reportés dans des migrations ; les types TypeScript sont générés depuis le schéma. Pour les nouvelles intégrations, utiliser `sb_publishable_…` dans les clients et `sb_secret_…` uniquement dans les environnements serveur de confiance. Les clés legacy `anon`/`service_role` sont un chemin de compatibilité/migration ; aucune date de retrait n'est inscrite ici sans annonce officielle explicite. Pour le CLI, `supabase init` crée `config.jsonc` à partir de la v3.4.0 ; les TOML existants restent pris en charge. Épingler la version CLI dans le dépôt et la CI.

La clé projet (publishable ou secret) est transmise dans l'en-tête `apikey`. Ce n'est pas un JWT et elle ne remplace pas le jeton d'identité utilisateur dans `Authorization` lorsqu'un JWT de session est requis.

### 4.3 Edge Functions

Utiliser les Edge Functions pour les webhooks, endpoints courts, contrôles de commandes, appels fournisseurs, création de jobs et génération d'URLs temporaires. Pour les nouvelles clés, utiliser `@supabase/server` : `withSupabase({ auth: 'user' }, handler)` authentifie un utilisateur et fournit un client soumis à RLS ; `withSupabase({ auth: 'secret' }, handler)` est réservé aux appels machine réellement privilégiés et fournit un contexte qui contourne RLS.

Le parcours documenté avec les nouvelles clés peut configurer `verify_jwt = false` afin que le SDK authentifie le handler. Ce drapeau seul ne valide aucun appel. Toute fonction dans cette configuration doit effectuer l'authentification dans le handler avec le wrapper recommandé ou une validation explicite équivalente. Ne jamais utiliser le contexte `secret` pour des opérations qui peuvent respecter RLS.

Limites actuellement publiées : 256 MB mémoire, 2 s CPU par isolate, 150 s de durée murale sur Free et 400 s sur les plans payants, avec un timeout d'inactivité de requête de 150 s. Le runtime Edge ne prend pas en charge certaines bibliothèques Node multithreadées telles que libvips/Sharp. Ne pas exécuter libvips/Sharp, FFmpeg, rendu print/vidéo ou inférence GPU dans une Edge Function ; les dispatcher vers un worker externe via Supabase Queues.

### 4.4 Realtime

Broadcast est le transport initial privilégié pour les événements et flux à diffuser ; Presence sert aux états temporaires, avec parcimonie. Postgres Changes reste pour les flux de tables peu fréquents et seulement si le benchmark le valide. La persistance est faite dans PostgreSQL avant diffusion. Broadcast ne remplace ni le stockage des opérations ni un protocole complet CRDT/OT.

### 4.5 Storage

Les fichiers sont dans Storage, les IDs/version/droits/provenance dans PostgreSQL. Les versions métier sont créées par MIRACraft avec des chemins immuables. Supabase Object Versioning est actuellement en Public Alpha pour les file buckets ; le protocole S3 ne prend pas en charge les sémantiques de versioning. Ne pas rendre le modèle de version métier dépendant de cette fonctionnalité alpha.

Les uploads >6 MB ou sur réseau instable utilisent TUS/resumable. Les URLs signées sont des jetons bearer et ne peuvent pas être révoquées individuellement. L'expiration du token et le TTL du cache CDN sont indépendants ; le cache peut continuer à servir une réponse jusqu'à expiration/invalidation. Prévoir un TTL adapté, cacheControl, rotation de clé/purge en cas de retrait urgent et tests de révocation.

### 4.6 Queues et workers

Supabase Queues/pgmq est le dispatch initial. La table `jobs` conserve l'état métier. Après expiration de la fenêtre de visibilité, un message non acquitté peut redevenir disponible ; aucune garantie de transaction exactement-une-fois sur un effet externe n'est présumée. Les workers utilisent une clé d'idempotence, écrivent l'artifact et l'état final avant d'acquitter/archiver le message.

## 5. Graphic Studio : moteur hybride Photoshop/Illustrator

### 5.1 Architecture proposée

- `GraphicDocument` natif avec graphe spatial typé : pages/artboards, groupes, calques, paths, formes, textes, images, symboles, masques et piles d'effets.
- Interaction Editor propre à MIRACraft : sélection, poignées, snapping, guides, outils, hit testing et raccourcis.
- Renderer interchangeable : CanvasKit/Skia candidat pour rendu WebGL2.
- Géométrie vectorielle : Paper.js candidat pour paths et opérations booléennes ; vérifier PathOps dans le binding CanvasKit avant d'en dépendre.
- Raster : pile non destructive, proxy/tuiles, masques, blending, filtres et textures ; libvips/Sharp en worker pour traitement de fichiers.
- Exports : PNG/JPEG/WebP, SVG, PDF selon profil validé ; `SlideDeckDocument` séparé pour PPTX, avec PptxGenJS candidat à l'export.

CanvasKit est un moteur de dessin, pas un éditeur complet. Le document, les outils, les calques métier, l'historique, les opérations, la sélection et le pipeline photo restent à construire dans MIRACraft.

### 5.2 Fonctions photo à couvrir dans le premier parcours utile

- détourage de sujet avec correction manuelle ;
- masques de découpe vectoriels ;
- réglages colorimétriques et filtres non destructifs ;
- modes de fusion ciblés ;
- textures procédurales.

Les pinceaux avancés, retouche locale professionnelle, RAW, ICC/CMYK et grandes images extrêmes sont des capacités distinctes à planifier et mesurer. L'ambition complète reste valable, mais ne doit pas être déclarée atteinte avant POC.

### 5.3 Répartition des bibliothèques

- CanvasKit/Skia : candidat principal de rendu Graphic.
- Paper.js : géométrie vectorielle/boolean paths, si le POC confirme précision et conversions.
- Fabric.js : comparaison de la couche d'interaction ; ne pas l'ajouter par défaut à CanvasKit.
- PixiJS : réservé au candidat de rendu/preview Animation, pas au moteur Photo/Vector Graphic par défaut.
- libvips/Sharp : traitements serveur de fichiers dans worker, pas rendu interactif.

## 6. Brand Studio : moteur de marque sur Graphic

Brand possède un `BrandDocument` métier : brief, sources, stratégie, directions, logo master/variantes, palette, typographies, langage visuel, applications, guidelines et `BrandRelease`.

Il délègue le dessin de logos et supports au Graphic Engine. Une release référence des versions exactes de documents/ressources et signale les dépendances qui doivent être révisées. Il ne duplique ni le renderer vectoriel ni le pipeline photo.

L'IA propose des directions et des concepts ; les faits, sources, hypothèses et décisions humaines restent distincts. Un rendu vectoriel final doit rester modifiable et ne doit pas être confondu avec la simple vectorisation d'une image raster.

## 7. Animation Studio : mini-studio 2D progressif

Le modèle cible supporte série/saison/épisode/séquence/scène/plan, personnages, rigs, poses, timelines, keyframes, caméra, audio, FX, compositing et rendus.

Le graphe temporel/rig d'Animation reste distinct du graphe spatial Graphic et référence ses assets par ID/version. PixiJS/WebGL2 est le candidat de preview ; FFmpeg worker est le chemin d'export vidéo contrôlé. WebCodecs peut être un chemin local facultatif mais nécessite un muxer et une validation des codecs réellement disponibles.

Première tranche : logo motion et vidéo promotionnelle courte. La suite étend le storyboard, le character rigging, les FX manga/cartoon, les épisodes et le rendu de film.

## 8. Product Design Studio : de la définition au prototype

Le studio combine :

1. Product Definition : brief, sources, observations, hypothèses, exigences, use cases, critères d'acceptation et décisions.
2. UX/UI Design : architecture de l'information, diagrammes, flows, wireframes, écrans UI, composants, responsive, interactions et prototype.

React Flow est un candidat pour les diagrammes/flows, pas pour les maquettes UI. Les écrans doivent posséder un modèle `UIScreen` avec composants, layout, tokens et variantes. Le prototype utilise DOM/CSS lorsque les interactions, l'accessibilité et le responsive Web doivent être réels.

Penpot est une application complète à intégrer éventuellement, pas un package React. Un POC doit comparer son intégration avec un éditeur UI natif.

## 9. Couche sémantique pour l'IA

Le flux recommandé est :

1. Comprendre l'intention utilisateur.
2. Lire un contexte compact du projet et des ressources autorisées.
3. Découvrir les capacités et opérations disponibles pour le studio.
4. Proposer un plan d'opérations structuré avec IDs et contraintes, pas des milliers de coordonnées brutes.
5. Valider schémas, droits, préconditions, limites, coûts et versions des ressources.
6. Prévisualiser et demander approbation lorsqu'une action le nécessite.
7. Exécuter via Operation System et moteur natif.
8. Mesurer le résultat, conserver la provenance et permettre undo/restore.

Les agents ne manipulent jamais directement les pixels, la base ou les fichiers sources sans passer par ces contrats. Une opération IA doit produire un contenu éditable autant que possible.

## 10. Ordre de livraison technique

1. POC Supabase : identité, RLS, projet, document natif, asset, queue, worker, artifact, reprise et révocation.
2. POC Graphic Document : structure native, round-trip, opérations et sauvegarde.
3. Comparer renderer/interactions : CanvasKit contre Fabric ; Paper.js pour géométrie.
4. Livrer composition vectorielle/éditoriale et exports principaux.
5. Livrer pipeline photo non destructif et détourage corrigible.
6. Livrer Brand sur Graphic.
7. Livrer Animation motion design puis étendre aux productions narratives.
8. Livrer Product Definition, puis diagrammes, éditeur UI et prototype après POC Penpot/natif.
9. Valider l'interopérabilité des quatre studios.

## 11. Références principales

- Supabase Edge limits : https://supabase.com/docs/guides/functions/limits
- Supabase security/keys : https://supabase.com/docs/guides/database/secure-data
- Supabase API key migration : https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
- Supabase Realtime : https://supabase.com/docs/guides/realtime/subscribing-to-database-changes
- Supabase Queues : https://supabase.com/docs/guides/queues/pgmq
- CanvasKit : https://docs.skia.org/docs/user/modules/canvaskit/
- Paper.js : https://paperjs.org/reference/pathitem/
- PixiJS : https://pixijs.com/8.x/guides/components/renderers
- WebCodecs : https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API/Video_processing_concepts
- FFmpeg licensing : https://ffmpeg.org/legal.html
- Penpot architecture : https://help.penpot.app/technical-guide/developer/architecture/

---

**Limite :** cette recommandation fixe les frontières architecturales et des candidats. Seuls Supabase (dans le périmètre ADR-028) et l'ordre de plateformes sont des décisions acceptées. React/Vite, renderer, helpers géométriques, worker runtime et éditeur Product UI restent à confirmer par POC/ADR.

## 12. Corrections de sécurité et d'intégration Supabase

- Ne pas utiliser `user_metadata` pour l'autorisation ; l'utilisateur peut la modifier. Les claims `app_metadata` peuvent être obsolètes jusqu'au rafraîchissement du JWT ; consulter les relations de membership pour les révocations qui doivent prendre effet rapidement.
- Distinguer les GRANT Data API des politiques RLS. Les vues exposées utilisent `security_invoker = true` lorsque requis ; `SECURITY DEFINER` doit rester dans un schéma privé avec `search_path` sûr.
- Les politiques UPDATE doivent vérifier `USING` et `WITH CHECK`. Storage upsert nécessite INSERT, SELECT et UPDATE.
- Les signed URLs ne peuvent pas être révoquées individuellement et le cache CDN peut continuer à servir le contenu après expiration du token.
- `config.jsonc` est créé par Supabase CLI 3.4.0+ ; le CLI et ses formats sont versionnés dans le projet.
- Object Versioning Storage est Public Alpha pour les file buckets ; les versions métier MIRACraft restent indépendantes.

## 13. Références et revue

Voir `TECHNICAL-RESEARCH-SOURCES-v1.7.md` et `TECHNICAL-DECISION-REVIEW-v1.7.md` pour les sources officielles et les limites. Les limites Edge sont celles publiées au 3 décembre 2026 et devront être reconsultées au verrouillage des versions déployées. Voir `TECHNICAL-POC-PLAN-v1.7.md` avant d'accepter les ADR de moteurs.

## 14. Détail critique — authentification Edge Functions avec les nouvelles clés

Utiliser `@supabase/server` : `auth: 'user'` pour les actions appelées par un utilisateur, `auth: 'secret'` pour les actions machine privilégiées. Les clés projet sont envoyées via `apikey`, pas en Bearer. Le parcours documenté met `verify_jwt = false` afin que le SDK authentifie le handler : ce drapeau seul n'authentifie personne. Les variables d'environnement `SUPABASE_PUBLISHABLE_KEYS` et `SUPABASE_SECRET_KEYS` contiennent des objets JSON indexés par nom.
