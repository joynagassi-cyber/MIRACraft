# MIRACraft — Revue technique et décision Supabase v1.7

> **Document historique.** Version antérieure conservée pour l'historique. La référence est
> [`TECHNICAL-DECISION-REVIEW-v1.7.md`](./TECHNICAL-DECISION-REVIEW-v1.7.md), alignée sur ADR-037
> et ADR-038.

**Date :** 3 décembre 2026  
**Statut :** recommandation technique documentaire ; POC non exécutés dans un dépôt MIRACraft.

## Décisions retenues par le propriétaire

- Supabase pour Auth, PostgreSQL, Edge Functions, Realtime et les services backend adaptés à leurs limites.
- Web en premier ; Capacitor uniquement iOS/Android ensuite ; Electron desktop après.
- Quatre moteurs initiaux : Graphic, Brand, Animation, Product Design.

## Architecture recommandée

1. React + TypeScript + Vite pour l'application Web, sous réserve du POC frontend.
2. Supabase Auth/PostgreSQL/RLS/Storage/Realtime/Edge Functions/Queues comme backend managé.
3. SQL migrations comme source de vérité du schéma ; `supabase-js` côté client.
4. `@supabase/server` pour les Edge Function handlers du nouveau modèle de clés.
5. Workers conteneurisés séparés pour libvips/Sharp, FFmpeg, rendu lourd, segmentation et calculs CPU/GPU.
6. Pas de NestJS/Drizzle/BullMQ/Valkey en socle initial ; ajout uniquement si une limite mesurée justifie un nouveau service.

## Correctifs de sources primaires

- Nouvelles clés Supabase : `apikey`, et `@supabase/server` avec `auth: 'user'` ou `auth: 'secret'`. `verify_jwt = false` ne valide pas un appel et doit être accompagné de validation dans le handler.
- Edge limits : 256 MB RAM, 2 s CPU, 150 s Free / 400 s paid wall clock, 150 s idle timeout ; Sharp/libvips multithreadés non pris en charge dans le runtime Edge.
- Object Versioning : Public Alpha, donc non utilisé comme versioning métier.
- Signed URLs : jetons bearer, non révocables individuellement ; expiration du token et cache CDN indépendants.
- Broadcast recommandé par Supabase pour la plupart des usages Realtime ; les messages ne remplacent pas la persistance.
- PGMQ : délai de visibilité et redelivery ; workers idempotents.
- CanvasKit : renderer de dessin, pas éditeur complet ; surface WebGL documentée, WebGPU non retenu comme prérequis.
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
