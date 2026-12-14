# MIRACraft — Revue technique et décision Supabase v1.7

**Date :** 3 décembre 2026 ; révision du 11 décembre 2026  
**Statut :** recommandation technique documentaire ; stratégie active V1 = ADR-037/ADR-038 (validation formelle en attente) ; POC non exécutés dans un dépôt MIRACraft.

## Décisions retenues par le propriétaire

- Supabase pour Auth, PostgreSQL, Edge Functions, Realtime et les services backend adaptés à leurs limites.
- Web en premier ; Capacitor uniquement iOS/Android ensuite ; Electron desktop après.
- ADR-037 est la stratégie active de la V1 : agent-first, documents structurés, Graphic SVG et Product Design DOM ; FigCraft, PhotoCraft et VectorCraft sont hors chemin critique.
- ADR-038 est la décision fonctionnelle du studio visuel unifié Graphic + Brand : deux portes d'entrée, un même environnement, des modèles de document distincts.
- Studios V1 : Graphic, Brand et Product Design. Animation reste un studio futur, hors V1.

## Architecture recommandée

1. React + TypeScript + Vite pour l'application Web, sous réserve du POC frontend.
2. Supabase Auth/PostgreSQL/RLS/Storage/Realtime/Edge Functions/Queues comme backend managé.
3. SQL migrations comme source de vérité du schéma ; `supabase-js` côté client.
4. `@supabase/server` pour les Edge Function handlers du nouveau modèle de clés.
5. Workers conteneurisés séparés pour libvips/Sharp, FFmpeg, rendu lourd, segmentation et calculs CPU/GPU.
6. Pas de NestJS/Drizzle/BullMQ/Valkey en socle initial ; ajout uniquement si une limite mesurée justifie un nouveau service.

## Correctifs de sources primaires

- Nouvelles clés Supabase : `sb_publishable_…` / `sb_secret_…` dans `apikey` ; elles ne sont pas des JWT. `@supabase/server` documente `auth: 'user'` ou `auth: 'secret'`. `verify_jwt = false` ne valide pas un appel et doit être accompagné d'une authentification dans le handler. Les clés legacy restent un chemin de compatibilité/migration ; aucune date de retrait n'est présumée sans annonce officielle explicite.
- Edge limits : 256 MB RAM, 2 s CPU, 150 s Free / 400 s paid wall clock, 150 s idle timeout ; Sharp/libvips multithreadés non pris en charge dans le runtime Edge.
- Object Versioning : Public Alpha, donc non utilisé comme versioning métier.
- Signed URLs : jetons bearer, non révocables individuellement ; expiration du token et cache CDN indépendants.
- Broadcast recommandé par Supabase pour la plupart des usages Realtime ; les messages ne remplacent pas la persistance.
- PGMQ : délai de visibilité et redelivery ; workers idempotents.
- CanvasKit : renderer de dessin, pas éditeur complet ; surface WebGL documentée, WebGPU non retenu comme prérequis. Pour Graphic, ADR-037 retient un document SVG (Fabric.js en première intention) et place CanvasKit hors des candidats.
- PathOps Skia C++ : ne pas supposer son exposition dans CanvasKit JS ; vérifier le binding ciblé.
- PixiJS v8 : WebGL/WebGL2 pour le chemin production documenté ; WebGPU expérimental.
- WebCodecs : encodage/décodage, pas muxing MP4/WebM. Mediabunny : MPL-2.0.
- ML Kit Android Subject Segmentation : Beta, sans SLA, dépend de Google Play Services ; adaptateur seulement.
- Penpot : application complète (frontend ClojureScript/React, backend Clojure/JVM, PostgreSQL), pas package React.

## Non décidé

- Renderer Graphic final ; CanvasKit reste candidat prioritaire de POC.
- Binding PathOps et runtime effects exacts.
- Provider de segmentation multi-plateforme.
- Penpot intégré ou éditeur Product UI natif.
- Versions exactes de packages, codecs, modèles et workers.

## Sources primaires

- https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
- https://supabase.com/docs/guides/functions/limits
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/storage/security/access-control
- https://supabase.com/docs/guides/storage/buckets/object-versioning
- https://supabase.com/docs/guides/storage/cdn/smart-cdn
- https://supabase.com/docs/guides/realtime/subscribing-to-database-changes
- https://supabase.com/docs/guides/queues/pgmq
- https://docs.skia.org/docs/user/modules/canvaskit/
- https://skia.org/docs/user/modules/quickstart/
- https://paperjs.org/reference/pathitem/
- https://pixijs.com/8.x/guides/components/renderers
- https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API
- https://github.com/Vanilagy/mediabunny
- https://ffmpeg.org/legal.html
- https://developers.google.com/ml-kit/vision/subject-segmentation/android
- https://help.penpot.app/technical-guide/developer/architecture/
