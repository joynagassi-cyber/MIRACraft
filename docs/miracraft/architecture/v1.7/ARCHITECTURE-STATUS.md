# MIRACraft — Statut de l'architecture technique v1.7

**Date :** 3 décembre 2026  
**Statut :** recommandations techniques Supabase-first ; moteurs créatifs et frameworks de rendu à prouver par POC.  
**Version de base documentaire :** v1.7.

## Décisions produit et plateforme retenues

- Supabase pour Auth, PostgreSQL, RLS, Storage, Realtime, Edge Functions et Queues/pgmq, conformément à ADR-028.
- Web en premier ; Capacitor ensuite uniquement pour iOS/Android ; Electron desktop plus tard (ADR-030).
- Quatre studios prioritaires : Graphic, Brand, Animation, Product Design.
- Brand réutilise le Graphic Engine pour dessin/rendu ; pas de renderer Brand séparé.
- ~~`GraphicDocument` reste indépendant des bibliothèques~~ : remplacé par ADR-031 — le document de composition est le document natif FigCraft, rendu par son renderer CPU unique. Le modèle temps/rig Animation reste distinct.
- Fond UI OLED `#000000`, couleurs de marque issues exclusivement du papillon ; boutons dark/light contextuels avec gradient conique du logo.

## Stack proposée — pas encore acceptée en bloc

- React + TypeScript + Vite : frontend Web candidat, à confirmer par POC.
- `@supabase/supabase-js` + Supabase services : accès backend côté client avec clé publishable.
- Edge Functions : `@supabase/server` (`auth: 'user'` / `auth: 'secret'`), `verify_jwt = false` uniquement avec authentification vérifiée dans le handler.
- Workers externes : libvips/Sharp, FFmpeg et calculs CPU/GPU lourds ; pas d'exécution média lourde dans Edge Functions.
- SQL migrations + Supabase CLI : source de vérité du schéma ; `config.jsonc` pour les nouveaux projets CLI 3.4.0+, TOML existant pris en charge.
- Workers conteneurisés externes pour libvips/Sharp, FFmpeg, rendu lourd et inférence CPU/GPU.
- ~~CanvasKit/Skia, Paper.js, Fabric.js : rôles à comparer dans le POC Graphic~~ : sans objet pour Graphic depuis ADR-031 (renderer FigCraft). Paper.js/Fabric.js ne sont plus candidats.
- PixiJS WebGL/WebGL2 : candidat preview Animation ; WebGPU n'est pas le prérequis production.
- React Flow : graphes et user flows. Penpot : application complète à intégrer ou comparer avec un UI editor natif.

## Corrections factuelles intégrées en v1.7

- Supabase Object Versioning est Public Alpha pour les file buckets ; S3 compatibility ne gère pas encore les sémantiques de versioning. Le versioning métier MIRACraft reste indépendant.
- Mediabunny est MPL-2.0, pas MIT.
- Les fonctions Edge ne doivent pas exécuter libvips/Sharp multithreadés ou du rendu média lourd.
- WebCodecs ne fait pas le muxing MP4/WebM seul.
- ML Kit Subject Segmentation Android est Beta, unbundled et sans SLA ; pas de dépendance obligatoire multi-plateforme.
- Sécurité Supabase renforcée : RLS + GRANT, pas `user_metadata` pour les droits, vues `security_invoker`, fonctions `SECURITY DEFINER` privées et signées avec tests, Storage upsert et cache des URLs signées.

## Amendement du 2026-12-04 — ADR-031

ADR-031 remplace le principe « `GraphicDocument` natif MIRACraft + renderer interchangeable » pour la composition :

- le document de composition est le document natif **FigCraft** ; PhotoCraft fournit le raster, VectorCraft le vecteur ;
- ADR-023 et ADR-029 sont remplacés pour Graphic ; le POC CanvasKit/Paper/Fabric n'est plus le chemin de sélection du renderer ;
- ADR-011 est amendé : un document natif par moteur, un conteneur `.miracraft` qui porte les identifiants et les migrations ;
- la frontière est le `MiraEngineGateway` (contrat JSON versionné, hors processus), spécifié dans `docs/miracraft/integration/` ;
- la création d'affiches est portée par D-PATER, déterministe et éditable.

Preuve disponible : POC headless FigCraft — `figcraft-engine` compile sans egui et exécute création, sauvegarde, réouverture et exports PNG/SVG/PDF (GO WITH RESERVES). Les bindings headless PhotoCraft/VectorCraft et l'export inter-moteurs restent non prouvés.

## ADR à suivre

- ADR-028 — Supabase : accepté dans son périmètre, POC obligatoire.
- ADR-030 — ordre de plateformes : accepté.
- ADR-019 — React/TypeScript/Vite : framework proposé, POC de la surface Web encore requis.
- ADR-023/029 — remplacés pour Graphic par ADR-031 ; plus de POC comparatif de renderer.
- ADR-032 — transport WASM FigCraft : proposé, à confirmer par G1.
- ADR-033 — journal append-only et undo par moteur : proposé.
- ADR-034 — assets adressés par contenu : accepté.
- ADR-035 — cache d'aperçus : proposé.
- ADR-036 — gel du prototype et import one-way : accepté.
- ADR-024 — Brand réutilise Graphic : proposition à confirmer par POC vertical.
- ADR-025 — Animation : PixiJS/FFmpeg et modèle natif à prouver.
- ADR-026 — Penpot intégré contre UI native : ouvert.
- ADR-027 — Model Gateway et runtime agent : proposé, coûts et garde-fous à prouver.

## Règles Supabase à ne pas contourner

- Clé publishable dans le client ; clé secret exclusivement serveur. Les clés projet passent dans `apikey`, pas comme JWT Bearer.
- `@supabase/server` `auth: 'user'` pour les appels utilisateur ; `auth: 'secret'` uniquement pour une opération machine privilégiée.
- Toute Edge Function configurée avec `verify_jwt = false` doit authentifier le handler ; ce réglage seul laisse l'endpoint non authentifié.
- RLS + GRANT Data API sont testés séparément ; `user_metadata` n'est jamais une source d'autorisation.
- Edge Functions = actions courtes ; médias, rendu, vidéo et GPU = workers externes.
- PGMQ peut redélivrer un message non acquitté ; les effets métier des workers sont idempotents.

## Ordre de preuve

1. POC-01 Supabase backend vertical slice et tests RLS/Storage/Queues.
2. POC-02 (remplacé) — gateway FigCraft natif prouvé ; transport WASM et surface navigateur à prouver (G1).
3. POC-03 photo pipeline avec détourage corrigible.
4. POC-05 Brand sur Graphic.
5. POC-04 Animation motion design.
6. POC-06 Product Design brief→prototype et choix Penpot/native.
7. POC-07 Capacitor mobile après maturité Web ; Electron plus tard.

## Limites actuelles

Aucun dépôt applicatif MIRACraft, projet Supabase réel, configuration du plan/région ou parc d'appareils cible n'est présent dans cette tâche. Les coûts, quotas contractuels, performances, sécurité runtime et fonctionnement des bibliothèques doivent être prouvés sur le projet et les appareils retenus. Le présent état ne déclare aucun moteur déjà implémenté ni une parité avec Photoshop/Illustrator.


## Corrections de conception v1.7

- Supabase est le backend managé principal dans le périmètre ADR-028 ; le socle ne duplique pas Auth/CRUD/API/job queue avec NestJS, Drizzle, BullMQ ou Valkey par défaut.
- Les nouvelles clés Supabase et Edge Function handlers suivent le modèle `@supabase/server`. `verify_jwt = false` seul n'est jamais considéré comme une protection.
- Graphic compose sur le document natif FigCraft derrière le `MiraEngineGateway` ; MIRACraft ne désérialise jamais ce document. Le prototype `GraphicDocument` est gelé et destiné à un import one-way (ADR-036).
- Le renderer Graphic est celui de FigCraft ; CanvasKit/Paper.js/Fabric.js ne sont plus candidats pour Graphic. PixiJS reste un candidat de preview pour Animation.
- Brand délègue toute édition visuelle à Graphic ; Animation conserve modèle temporel/rig séparé qui référence les assets Graphic ; Product Design conserve `UIScreen` DOM/CSS distinct du canvas graphique.
- Plateformes : Web d'abord ; Capacitor seulement pour iOS/Android ensuite ; Electron desktop après.

## Amendement du 2026-12-10 — ADR-037 (proposé)

ADR-037 propose de suspendre l'intégration FigCraft/WASM pour la première version utile et de
valider d'abord la boucle agentique sur deux documents structurés :

- Graphic : `GraphicDocumentV1` rendu et édité en SVG (Fabric.js en première intention) ;
- Product Design : `ProductDocumentV1` rendu et édité en HTML/CSS/React DOM.

L'agent produit des opérations ciblées sur des objets à identifiants stables ; il ne réécrit pas
le document et ne génère pas du HTML/SVG brut. FigCraft, PhotoCraft et VectorCraft restent des
options futures ; les forks et preuves sont conservés.

Le statut est **Proposé** : aucune capacité V1 n'est déclarée livrée. Le plan d'exécution et les
critères de preuve sont dans [le plan V1 agent-first](../../integration/v1-agent-first-plan.md).
L'ADR est dans [ADR-037](adr/ADR-037.md).

## Amendement du 2026-12-10 — ADR-038 (proposé)

Graphic et Brand ne sont pas deux studios indépendants : ils partagent un même environnement de
création visuelle. Brand construit le Brand System ; Graphic produit des documents multipages et
multiformats ; le Brand System est un service de ressources transversal (tokens, assets, composants,
règles, releases) consommé par Graphic, Product Design et Animation.

Les documents référencent une release avec un mode `pinned`, `follow-latest` ou `selective` ;
aucune mise à jour de marque n'est silencieuse. ADR-038 ne change pas le moteur : ADR-031 reste la
cible long terme, ADR-037 la séquence V1. Détails : [ADR-038](adr/ADR-038.md) et
[plan V1](../../integration/v1-agent-first-plan.md).

## Amendement du 2026-12-05 — V0, ADR-032 à ADR-036

- CI GitHub Actions versionnée (`.github/workflows/ci.yml`) : TS (install, tests, lint, build,
  registry, docs, SBOM), reproduction du build Render sous `NODE_ENV=production`, Rust (rustup 1.95,
  clone FigCraft épinglé, 13 tests unitaires + 12 de contrat, binaire stdio).
- `render.yaml` corrigé : `npm ci --include=dev`, `NODE_VERSION` épinglé. Cause racine reproduite :
  `NODE_ENV=production` faisait omettre les devDependencies, `tsc` et `vite` manquaient (exit 127).
- Décisions écrites : ADR-032 (transport WASM), ADR-033 (journal/undo), ADR-034 (assets),
  ADR-035 (cache d'aperçus), ADR-036 (gel/import du prototype).
- Spécifications 02, 06, 30, 45, 52, 56 et 57 amendées pour ADR-031 et pour l'état réel du dépôt.
- État affiché des studios aligné : Animation et Music passent en « maquette » explicite.
- Ce qui n'est pas prouvé reste : transport WASM, édition navigateur, auth dans l'interface,
  bindings PhotoCraft/VectorCraft, export inter-moteurs, undo atomique multi-moteurs, polices WASM,
  profil release.
