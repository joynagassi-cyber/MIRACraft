# MIRACraft — Statut de l'architecture technique v1.7

**Date :** 3 décembre 2026 ; révision du 11 décembre 2026  
**Statut :** stratégie active V1 = ADR-037 et ADR-038 (validation formelle du propriétaire en attente) ; recommandations Supabase-first ; moteurs FigCraft, PhotoCraft et VectorCraft historiques et hors chemin critique.  
**Version de base documentaire :** v1.7.

## Décisions produit et plateforme retenues

- Supabase pour Auth, PostgreSQL, RLS, Storage, Realtime, Edge Functions et Queues/pgmq, conformément à ADR-028.
- Web en premier ; Capacitor ensuite uniquement pour iOS/Android ; Electron desktop plus tard (ADR-030).
- Studios de la V1 : **Brand, Graphic et Product Design** ; Animation reste un studio futur, hors V1.
- ADR-037 est la stratégie active de la V1 : agent-first, documents structurés, Graphic SVG et Product Design DOM ; FigCraft/WASM, PhotoCraft et VectorCraft sont hors chemin critique.
- ADR-038 est la décision fonctionnelle du studio visuel unifié : Brand et Graphic partagent l'environnement de création et les composants d'édition, mais conservent des modèles métier et des documents distincts (`BrandSystemV1`, `GraphicDocumentV1`). Pas de renderer Brand séparé.
- ~~`GraphicDocument` reste indépendant des bibliothèques~~ : le document de composition V1 est `GraphicDocumentV1` (SVG) ; FigCraft n'est plus le document natif cible, ADR-037 supersède ADR-031. Le modèle temps/rig Animation reste distinct.
- Fond UI OLED `#000000`, couleurs de marque issues exclusivement du papillon ; boutons dark/light contextuels avec gradient conique du logo.

## Stack proposée — pas encore acceptée en bloc

- React + TypeScript + Vite : frontend Web candidat, à confirmer par POC.
- `@supabase/supabase-js` + Supabase services : accès backend côté client avec clé publishable.
- Edge Functions : `@supabase/server` (`auth: 'user'` / `auth: 'secret'`), `verify_jwt = false` uniquement avec authentification vérifiée dans le handler.
- Workers externes : libvips/Sharp, FFmpeg et calculs CPU/GPU lourds ; pas d'exécution média lourde dans Edge Functions.
- SQL migrations + Supabase CLI : source de vérité du schéma ; `config.jsonc` pour les nouveaux projets CLI 3.4.0+, TOML existant pris en charge.
- Workers conteneurisés externes pour libvips/Sharp, FFmpeg, rendu lourd et inférence CPU/GPU.
- Graphic V1 est un document SVG édité avec **Fabric.js en première intention**, ou SVG natif/SVG.js en repli ; CanvasKit et Paper.js ne sont plus candidats. Le renderer FigCraft est hors chemin critique.
- PixiJS WebGL/WebGL2 : candidat preview Animation ; WebGPU n'est pas le prérequis production.
- React Flow (`@xyflow/react` 13.1.0, MIT) : graphes et user flows. Penpot : option future ; Product Design V1 est un éditeur DOM natif.

## Corrections factuelles intégrées en v1.7

- Supabase Object Versioning est Public Alpha pour les file buckets ; S3 compatibility ne gère pas encore les sémantiques de versioning. Le versioning métier MIRACraft reste indépendant.
- Mediabunny est MPL-2.0, pas MIT.
- Les fonctions Edge ne doivent pas exécuter libvips/Sharp multithreadés ou du rendu média lourd.
- WebCodecs ne fait pas le muxing MP4/WebM seul.
- ML Kit Subject Segmentation Android est Beta, unbundled et sans SLA ; pas de dépendance obligatoire multi-plateforme.
- Sécurité Supabase renforcée : RLS + GRANT, pas `user_metadata` pour les droits, vues `security_invoker`, fonctions `SECURITY DEFINER` privées et signées avec tests, Storage upsert et cache des URLs signées.

## Amendement historique du 2026-12-04 — ADR-031 (supersédé le 2026-12-11)

> Cette section est conservée comme historique. ADR-037 supersède ADR-031 comme stratégie technique
> active ; les preuves POC restent valables, sans engagement de réintégration.

ADR-031 remplaçait le principe « `GraphicDocument` natif MIRACraft + renderer interchangeable » pour la composition :

- le document de composition est le document natif **FigCraft** ; PhotoCraft fournit le raster, VectorCraft le vecteur ;
- ADR-023 et ADR-029 sont remplacés pour Graphic ; le POC CanvasKit/Paper/Fabric n'est plus le chemin de sélection du renderer ;
- ADR-011 est amendé : un document natif par moteur, un conteneur `.miracraft` qui porte les identifiants et les migrations ;
- la frontière est le `MiraEngineGateway` (contrat JSON versionné, hors processus), spécifié dans `docs/miracraft/integration/` ;
- la création d'affiches est portée par D-PATER, déterministe et éditable.

Preuve disponible : POC headless FigCraft — `figcraft-engine` compile sans egui et exécute création, sauvegarde, réouverture et exports PNG/SVG/PDF (GO WITH RESERVES). Les bindings headless PhotoCraft/VectorCraft et l'export inter-moteurs restent non prouvés.

## ADR à suivre

- ADR-037 — architecture V1 agent-first : **active pour la V1**, validation formelle du propriétaire en attente.
- ADR-038 — studio visuel unifié Graphic + Brand : **actif**, validation formelle en attente.
- ADR-031 — FigCraft/PhotoCraft/VectorCraft : **supersédé** comme stratégie active ; historique et preuves POC conservés.
- ADR-028 — Supabase : accepté dans son périmètre, POC obligatoire.
- ADR-030 — ordre de plateformes : accepté.
- ADR-019 — React/TypeScript/Vite : framework proposé, POC de la surface Web encore requis.
- ADR-023/029 — remplacés pour Graphic par ADR-037 (Graphic SVG) ; historique conservé.
- ADR-032/033/035/036 — options historiques ou futures, hors chemin critique depuis ADR-037.
- ADR-034 — assets adressés par contenu : accepté et applicable à la V1.
- ADR-024 — Brand réutilise Graphic : amendé par ADR-038 (environnement et composants partagés, modèles distincts).
- ADR-025 — Animation : PixiJS/FFmpeg et modèle natif à prouver ; hors V1.
- ADR-026 — Penpot intégré contre UI native : ouvert ; Product Design V1 est DOM natif.
- ADR-027 — Model Gateway et runtime agent : proposé ; aucun fournisseur LLM imposé pour M0–M2, choix à M3.

## Règles Supabase à ne pas contourner

- Clé publishable dans le client ; clé secret exclusivement serveur. Les clés projet passent dans `apikey`, pas comme JWT Bearer.
- `@supabase/server` `auth: 'user'` pour les appels utilisateur ; `auth: 'secret'` uniquement pour une opération machine privilégiée.
- Toute Edge Function configurée avec `verify_jwt = false` doit authentifier le handler ; ce réglage seul laisse l'endpoint non authentifié.
- RLS + GRANT Data API sont testés séparément ; `user_metadata` n'est jamais une source d'autorisation.
- Edge Functions = actions courtes ; médias, rendu, vidéo et GPU = workers externes.
- PGMQ peut redélivrer un message non acquitté ; les effets métier des workers sont idempotents.

## Ordre de preuve

1. M0–M2 du plan V1 agent-first : les tranches Brand/Graphic et Product Design sont livrées techniquement (schémas `BrandSystemV1`, `GraphicDocumentV1` et `ProductProjectV1`, releases immuables, agent simulé de campagne, application explicite d'une release, agent Product Design déterministe, parcours React Flow, wireframes, écrans DOM/CSS, prototype, validation et handoff). La recette d'acceptation Product Design du 2026-12-11 est **partielle** : la demande naturelle ne pilotait pas le scénario. **PD-COR-01** corrige cette fidélité pour trois domaines déterministes (lecture, rendez-vous, budget), avec clarification et refus hors périmètre. **PD-COR-01-R1** (`3c51af7`, `e104e25`) corrige les deux écarts de la recette complémentaire : la clarification reprend le contexte du tour précédent et les dépendants sont signalés `needs_review` sans réécriture ; une édition humaine ne lève plus le drapeau, seule une résolution explicite le fait. **PD-COR-01 est accepté dans son périmètre le 2026-12-11 ; l'acceptation fonctionnelle du Jalon 2 n'est pas prononcée.** **PD-COR-02** fiabilise les validations et attestations humaines : exécutions versionnées, historique immuable, `validation_stale`, révision évaluée capturée et persistance restaurée ; il est **implémenté et testé techniquement, non accepté**. Restent à prouver : compréhension générale par un modèle réel à M3, Operation Bus, agent simulé généralisé, export PDF, exports Product HTML/PNG/PDF et e2e Playwright. Les exports Graphic SVG et PNG sont livrés ; la recette navigateur Brand + Graphic + Product Design du 2026-12-11 est consignée dans [`integration/mvp-pillars-validation-2026-12-11.md`](../../integration/mvp-pillars-validation-2026-12-11.md).
2. POC-01 Supabase backend vertical slice et tests RLS/Storage/Queues.
3. POC-02 (historique) — gateway FigCraft natif prouvé ; transport WASM hors chemin critique depuis ADR-037.
4. POC-03 photo pipeline avec détourage corrigible (futur, hors V1).
5. POC-04 Animation motion design (futur, hors V1).
6. POC-07 Capacitor mobile après maturité Web ; Electron plus tard.

## Limites actuelles

Aucun dépôt applicatif MIRACraft, projet Supabase réel, configuration du plan/région ou parc d'appareils cible n'est présent dans cette tâche. Les coûts, quotas contractuels, performances, sécurité runtime et fonctionnement des bibliothèques doivent être prouvés sur le projet et les appareils retenus. Le présent état ne déclare aucun moteur déjà implémenté ni une parité avec Photoshop/Illustrator.


## Corrections de conception v1.7

- Supabase est le backend managé principal dans le périmètre ADR-028 ; le socle ne duplique pas Auth/CRUD/API/job queue avec NestJS, Drizzle, BullMQ ou Valkey par défaut.
- Les nouvelles clés Supabase et Edge Function handlers suivent le modèle `@supabase/server`. `verify_jwt = false` seul n'est jamais considéré comme une protection.
- Graphic V1 compose sur `GraphicDocumentV1` (SVG) ; le gateway FigCraft et son document natif sont historiques, hors chemin critique depuis ADR-037.
- Graphic V1 est édité en SVG (Fabric.js en première intention, SVG natif/SVG.js en repli) ; le renderer FigCraft n'est plus le chemin critique. PixiJS reste un candidat de preview pour Animation.
- Brand et Graphic partagent l'environnement et les composants d'édition, avec des modèles distincts (`BrandSystemV1`, `GraphicDocumentV1`) ; Animation conserve un modèle temporel/rig séparé qui référence les assets Graphic ; Product Design conserve `UIScreen` DOM/CSS distinct du canvas graphique.
- Plateformes : Web d'abord ; Capacitor seulement pour iOS/Android ensuite ; Electron desktop après.

## Amendement du 2026-12-10 — ADR-037 (actif le 2026-12-11)

ADR-037 définit la stratégie active de la première version utile : FigCraft/WASM, PhotoCraft et
VectorCraft sont hors chemin critique, et la boucle agentique est validée sur deux documents
structurés :

- Graphic : `GraphicDocumentV1` rendu et édité en SVG (Fabric.js en première intention) ;
- Product Design : `ProductProjectV1` (famille de documents produit typés) rendu et édité en HTML/CSS/React DOM.

L'agent produit des opérations ciblées sur des objets à identifiants stables ; il ne réécrit pas
le document et ne génère pas du HTML/SVG brut. FigCraft, PhotoCraft et VectorCraft ne sont ni la
cible long terme ni le chemin critique ; les forks et preuves sont conservés sans engagement de
réintégration.

M0–M2 n'imposent **aucun fournisseur LLM** : l'agent est simulé et les opérations déterministes. Le
fournisseur et la clé serveur sont choisis à M3.

Le statut est **Actif pour la V1**, avec validation formelle du propriétaire en attente. Les
tranches Brand, Graphic et Product Design sont livrées **techniquement** et validées par recette,
mais aucune capacité n'est déclarée **acceptée** et la V1 complète n'est pas livrée. Le plan
d'exécution et les critères de preuve sont dans [le plan V1
agent-first](../../integration/v1-agent-first-plan.md). L'ADR est dans
[ADR-037](adr/ADR-037.md).

## Amendement du 2026-12-10 — ADR-038 (actif le 2026-12-11)

Graphic et Brand ne sont pas deux studios indépendants : ils partagent un même environnement de
création visuelle et des composants d'édition, mais conservent des **modèles métier distincts**
(`BrandSystemV1`, `GraphicDocumentV1`). Le Hub garde deux portes d'entrée, avec un mode actif
visible et des workflows distincts. Brand construit le Brand System ; Graphic produit des documents
multipages et multiformats ; le Brand System est un service de ressources transversal (tokens,
assets, composants, règles, releases) consommé par Graphic, Product Design et Animation.

Les releases Brand sont **immuables** : ressources versionnées ou figées par snapshot, manifeste
canonique et empreintes. Les documents référencent une release avec un mode `pinned`,
`follow-latest` ou `selective` ; aucune mise à jour de marque n'est silencieuse. La conception
conserve les trois modes, mais l'implémentation initiale se limite à `pinned` et à l'application
explicite d'une nouvelle release ; `follow-latest` et `selective` sont différés après la V1.

ADR-038 est la décision fonctionnelle du studio visuel unifié ; ADR-037 reste la stratégie active
de la V1 et ADR-031 est supersédé. Détails : [ADR-038](adr/ADR-038.md) et
[plan V1](../../integration/v1-agent-first-plan.md).

**Preuve de préparation bêta privée (2026-12-11).** L'audit navigateur
[`integration/private-beta/README.md`](../../integration/private-beta/README.md) couvre Brand,
Graphic et Product Design avec 15 captures et recommande un **GO conditionnel** pour une bêta
fermée, un **NO-GO** pour une bêta ouverte. Les releases Brand y sont vérifiées comme immuables
(snapshot, `manifestSha256`, empreintes de ressources, refus de réécriture). ADR-037 et ADR-038
restent actifs avec validation formelle en attente.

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
