# MIRACraft — Architecture Foundation v1.7

Document consolidé généré à partir des sources modulaires. Les fichiers séparés restent les sources canoniques à modifier.

> **Instantané antérieur au 2026-12-11.** Ce consolidé n'a pas été régénéré après ADR-037 et
> ADR-038. En cas de divergence, les sources canoniques — ADR, `DECISION-REGISTER.md`,
> `ARCHITECTURE-STATUS.md` et specs — font foi.


# Index et gouvernance


---

## Source : `README.md`

# MIRACraft — Architecture, produit et exécution

**Version documentaire :** 1.7  
**Date :** 3 décembre 2026  
**Statut :** baseline architecturale et technique ; intégration et performance non déclarées en production.  
**Studios prioritaires :** Graphic, Brand, Animation, Product Design.  
**Backend retenu :** Supabase dans le périmètre ADR-028.  
**Ordre plateforme retenu :** Web → Capacitor iOS/Android → Electron desktop.

## Commencer par ces documents

1. [`ARCHITECTURE-STATUS.md`](./ARCHITECTURE-STATUS.md) — décisions confirmées, propositions et questions ouvertes.
2. [`TECHNICAL-ARCHITECTURE-RECOMMENDATION-v1.7.md`](./TECHNICAL-ARCHITECTURE-RECOMMENDATION-v1.7.md) — architecture technique Supabase-first.
3. [`OPEN-SOURCE-COMPONENT-CATALOG-v1.7.md`](./OPEN-SOURCE-COMPONENT-CATALOG-v1.7.md) — composants candidats, rôles, licences et limites.
4. [`TECHNICAL-POC-PLAN-v1.7.md`](./TECHNICAL-POC-PLAN-v1.7.md) — preuves techniques avant acceptation des moteurs.
5. [`ENGINE-IMPLEMENTATION-ROADMAP-v1.7.md`](./ENGINE-IMPLEMENTATION-ROADMAP-v1.7.md) — ordre de réalisation des quatre moteurs.
6. [`TECHNICAL-RESEARCH-SOURCES-v1.7.md`](./TECHNICAL-RESEARCH-SOURCES-v1.7.md) — sources primaires consultées.
7. [`TECHNICAL-DECISION-REVIEW-v1.7.md`](./TECHNICAL-DECISION-REVIEW-v1.7.md) — corrections et arbitrages techniques documentés.
8. [`DECISION-REGISTER.md`](./DECISION-REGISTER.md) — ADR-001 à ADR-030.
9. [`DOCUMENTATION-STANDARD.md`](./DOCUMENTATION-STANDARD.md) — règles pour écrire et maintenir les documents.
10. [`INDUSTRY-STANDARDS-REGISTER.md`](./INDUSTRY-STANDARDS-REGISTER.md) — référentiels, portée et limites.
11. [`GLOSSARY.md`](./GLOSSARY.md) — vocabulaire du produit et des moteurs.

## Supabase — règles d'intégration essentielles

- Les nouvelles intégrations utilisent une clé publishable côté client et une clé secret uniquement dans un environnement serveur de confiance. La clé projet est transmise par `apikey` ; le JWT de session représente l'utilisateur.
- Les Edge Functions utilisateur utilisent `@supabase/server` en mode `auth: 'user'`. Le mode `auth: 'secret'` est réservé aux traitements machine qui ont réellement besoin d'un contexte privilégié.
- `verify_jwt = false` ne constitue jamais une authentification ; le handler doit valider l'appel avec le SDK documenté ou une validation équivalente.
- RLS et GRANT Data API sont deux contrôles différents. Les permissions métier sont fondées sur les memberships et ressources MIRACraft, pas sur `user_metadata` modifiable par le client.
- Les Edge Functions exécutent des tâches courtes. Les traitements image/vidéo/rendu/GPU tournent dans des workers externes déclenchés via Supabase Queues.
- Les versions métier des assets sont gérées par MIRACraft avec des chemins immuables. Le versioning Storage en Public Alpha reste facultatif et ne remplace pas ce modèle.
- Le playbook [`supabase-first-backend-setup.md`](./playbooks/supabase-first-backend-setup.md) donne la procédure de mise en place et les preuves à conserver.

## Spécifications canoniques

Les documents 00–57 sont des domaines et approfondissements documentaires. Ils ne correspondent pas à autant de services à déployer. Les documents enfants 43–50 et les documents techniques 51–57 approfondissent des responsabilités déjà présentes.

| ID | Fichier | Sujet |
|---:|---|---|
| 00 | [`00-product-foundation.md`](./specs/00-product-foundation.md) | MIRACraft — Product Foundation |
| 01 | [`01-platform-foundation.md`](./specs/01-platform-foundation.md) | MIRACraft — Platform Foundation |
| 02 | [`02-studio-engine-contracts.md`](./specs/02-studio-engine-contracts.md) | MIRACraft — Studio & Engine Contracts |
| 03 | [`03-operation-system.md`](./specs/03-operation-system.md) | MIRACraft — Operation System |
| 04 | [`04-agent-intelligence.md`](./specs/04-agent-intelligence.md) | MIRACraft — Agent Intelligence |
| 05 | [`05-creative-infrastructure.md`](./specs/05-creative-infrastructure.md) | MIRACraft — Creative Infrastructure |
| 06 | [`06-graphic-engine.md`](./specs/06-graphic-engine.md) | MIRACraft — Graphic Studio & Engine |
| 07 | [`07-brand-engine.md`](./specs/07-brand-engine.md) | MIRACraft — Brand Studio & Engine |
| 08 | [`08-product-design-engine.md`](./specs/08-product-design-engine.md) | MIRACraft — Product Design Studio & Engine |
| 09 | [`09-animation-engine.md`](./specs/09-animation-engine.md) | MIRACraft — Animation Studio & Engine |
| 10 | [`10-studio-interoperability.md`](./specs/10-studio-interoperability.md) | MIRACraft — Studio Interoperability |
| 11 | [`11-technical-security-validation.md`](./specs/11-technical-security-validation.md) | MIRACraft — Technical Architecture, Security & Validation |
| 12 | [`12-decisions-and-roadmap.md`](./specs/12-decisions-and-roadmap.md) | MIRACraft — Open Decisions & Roadmap |
| 13 | [`13-collaboration-platform.md`](./specs/13-collaboration-platform.md) | MIRACraft — Collaboration Platform |
| 14 | [`14-asset-resource-management.md`](./specs/14-asset-resource-management.md) | MIRACraft — Asset & Resource Management System |
| 15 | [`15-design-system-component-management.md`](./specs/15-design-system-component-management.md) | MIRACraft — Design System & Component Management |
| 16 | [`16-miracraft-visual-foundation.md`](./specs/16-miracraft-visual-foundation.md) | MIRACraft — Visual Foundation & Platform Design System |
| 17 | [`17-creative-workflow-automation-engine.md`](./specs/17-creative-workflow-automation-engine.md) | MIRACraft — Creative Workflow & Automation Engine |
| 18 | [`18-creative-workflow-runtime-governance.md`](./specs/18-creative-workflow-runtime-governance.md) | MIRACraft — Workflow Runtime & Governance |
| 19 | [`19-creative-workflow-studio-integration.md`](./specs/19-creative-workflow-studio-integration.md) | MIRACraft — Workflow Studio Integration & Validation |
| 20 | [`20-publishing-delivery-foundation.md`](./specs/20-publishing-delivery-foundation.md) | MIRACraft — Publishing & Delivery System Foundation |
| 21 | [`21-export-profiles-artifact-build.md`](./specs/21-export-profiles-artifact-build.md) | MIRACraft — Export Profiles & Artifact Build Runtime |
| 22 | [`22-publishing-destinations-delivery-governance.md`](./specs/22-publishing-destinations-delivery-governance.md) | MIRACraft — Publishing Destinations, Delivery & Governance |
| 23 | [`23-quality-assurance-validation-foundation.md`](./specs/23-quality-assurance-validation-foundation.md) | MIRACraft — Quality Assurance & Validation Foundation |
| 24 | [`24-validation-engine-runtime-evidence.md`](./specs/24-validation-engine-runtime-evidence.md) | MIRACraft — Validation Engine Runtime & Evidence |
| 25 | [`25-studio-quality-profiles-conformance.md`](./specs/25-studio-quality-profiles-conformance.md) | MIRACraft — Studio Quality Profiles & Engine Conformance |
| 26 | [`26-agent-intelligence-multi-agent-orchestration.md`](./specs/26-agent-intelligence-multi-agent-orchestration.md) | MIRACraft — Agent Intelligence & Multi-Agent Orchestration |
| 27 | [`27-model-gateway-ai-governance.md`](./specs/27-model-gateway-ai-governance.md) | MIRACraft — Model Gateway & AI Governance |
| 28 | [`28-runtime-compute-media-processing.md`](./specs/28-runtime-compute-media-processing.md) | MIRACraft — Runtime, Compute & Media Processing |
| 29 | [`29-api-event-integration-architecture.md`](./specs/29-api-event-integration-architecture.md) | MIRACraft — API, Event & Integration Architecture |
| 30 | [`30-data-architecture-information-lifecycle.md`](./specs/30-data-architecture-information-lifecycle.md) | MIRACraft — Data Architecture & Information Lifecycle |
| 31 | [`31-security-privacy-trust-architecture.md`](./specs/31-security-privacy-trust-architecture.md) | MIRACraft — Security, Privacy & Trust Architecture |
| 32 | [`32-observability-reliability-operations.md`](./specs/32-observability-reliability-operations.md) | MIRACraft — Observability, Reliability & Operations |
| 33 | [`33-usage-metering-entitlements-billing.md`](./specs/33-usage-metering-entitlements-billing.md) | MIRACraft — Usage Metering, Entitlements & Billing |
| 34 | [`34-search-discovery-indexing.md`](./specs/34-search-discovery-indexing.md) | MIRACraft — Search, Discovery & Indexing |
| 35 | [`35-notifications-communication.md`](./specs/35-notifications-communication.md) | MIRACraft — Notifications & Communication |
| 36 | [`36-accessibility-localization-experience-standards.md`](./specs/36-accessibility-localization-experience-standards.md) | MIRACraft — Accessibility, Localization & Experience Standards |
| 37 | [`37-extension-connector-developer-ecosystem.md`](./specs/37-extension-connector-developer-ecosystem.md) | MIRACraft — Extension, Connector & Developer Ecosystem |
| 38 | [`38-deployment-environments-release-engineering.md`](./specs/38-deployment-environments-release-engineering.md) | MIRACraft — Deployment, Environments & Release Engineering |
| 39 | [`39-product-analytics-feedback-learning.md`](./specs/39-product-analytics-feedback-learning.md) | MIRACraft — Product Analytics, Feedback & Learning |
| 40 | [`40-architecture-closure-implementation-readiness.md`](./specs/40-architecture-closure-implementation-readiness.md) | MIRACraft — Architecture Closure & Implementation Readiness |
| 41 | [`41-ip-rights-licensing-creative-provenance.md`](./specs/41-ip-rights-licensing-creative-provenance.md) | MIRACraft — Intellectual Property, Rights, Licensing & Creative Provenance |
| 42 | [`42-platform-admin-support-trust-operations.md`](./specs/42-platform-admin-support-trust-operations.md) | MIRACraft — Platform Administration, Support & Trust Operations |
| 43 | [`43-collaboration-presence-realtime-sync.md`](./specs/43-collaboration-presence-realtime-sync.md) | MIRACraft — Collaboration : présence et édition en temps réel |
| 44 | [`44-collaboration-comments-review-handoff-history.md`](./specs/44-collaboration-comments-review-handoff-history.md) | MIRACraft — Collaboration : commentaires, validation et transmission |
| 45 | [`45-resource-ingestion-versioning-storage.md`](./specs/45-resource-ingestion-versioning-storage.md) | MIRACraft — Ressources : ingestion, versions et stockage |
| 46 | [`46-resource-interoperability-rights-adapters.md`](./specs/46-resource-interoperability-rights-adapters.md) | MIRACraft — Ressources : interopérabilité, droits et adapters |
| 47 | [`47-design-system-component-authoring.md`](./specs/47-design-system-component-authoring.md) | MIRACraft — Design Systems : modèle et création de composants |
| 48 | [`48-design-system-library-release-integration.md`](./specs/48-design-system-library-release-integration.md) | MIRACraft — Design Systems : bibliothèques, versions et intégrations |
| 49 | [`49-workflow-designer-and-authoring.md`](./specs/49-workflow-designer-and-authoring.md) | MIRACraft — Workflow Designer et création assistée |
| 50 | [`50-publishing-data-lifecycle-governance.md`](./specs/50-publishing-data-lifecycle-governance.md) | MIRACraft — Publishing : données, cycle de vie et gouvernance |
| 51 | [`51-platform-technical-stack.md`](./specs/51-platform-technical-stack.md) | MIRACraft — Socle technique et frontières d'exécution |
| 52 | [`52-graphic-engine-technical-design.md`](./specs/52-graphic-engine-technical-design.md) | MIRACraft — Architecture technique du Graphic Engine |
| 53 | [`53-brand-engine-technical-design.md`](./specs/53-brand-engine-technical-design.md) | MIRACraft — Architecture technique du Brand Engine |
| 54 | [`54-animation-engine-technical-design.md`](./specs/54-animation-engine-technical-design.md) | MIRACraft — Architecture technique de l'Animation Engine |
| 55 | [`55-product-design-engine-technical-design.md`](./specs/55-product-design-engine-technical-design.md) | MIRACraft — Architecture technique du Product Design Engine |
| 56 | [`56-supabase-backend-integration.md`](./specs/56-supabase-backend-integration.md) | MIRACraft — Intégration Supabase et responsabilités backend |
| 57 | [`57-graphic-scene-rendering-and-photo-pipeline.md`](./specs/57-graphic-scene-rendering-and-photo-pipeline.md) | MIRACraft — Graphe de scène, rendu GPU et pipeline photo |

## Architecture technique v1.7

- `specs/51-platform-technical-stack.md` : socle Web-first et frontières Supabase/workers.
- `specs/52-graphic-engine-technical-design.md` et `specs/57-graphic-scene-rendering-and-photo-pipeline.md` : document natif, rendu, géométrie et photo non destructive.
- `specs/53-brand-engine-technical-design.md` : Brand réutilise Graphic.
- `specs/54-animation-engine-technical-design.md` : motion design, timeline et modèle long format.
- `specs/55-product-design-engine-technical-design.md` : brief, flows, wireframes, UI et prototype.
- `specs/56-supabase-backend-integration.md` : Auth, Postgres/RLS, Storage, Realtime, Edge Functions, Queues et workers.

## Décisions retenues

- Supabase pour Auth, PostgreSQL/RLS, Storage, Realtime, Edge Functions et Queues/pgmq dans le périmètre ADR-028.
- Web en premier ; Capacitor pour iOS/Android après validation Web ; Electron pour desktop ultérieurement (ADR-030).
- Les documents natifs, opérations et modèles des moteurs restent sous contrôle de MIRACraft.
- Graphic est le noyau visuel réutilisé par Brand ; les modèles métier et documentaires restent distincts.
- Les traitements médias/vidéo/IA lourds s'exécutent hors des Edge Functions.
- L'identité visuelle interne de MIRACraft conserve le fond OLED `#000000` et utilise exclusivement les couleurs du papillon fourni ; les boutons utilisent le gradient conique de ce logo et des surfaces dark/light selon le contexte.

## Décisions techniques encore proposées

- React/TypeScript/Vite comme frontend de départ (POC build, lazy-load et éditeurs).
- CanvasKit/Skia, Paper.js et Fabric.js selon des rôles à comparer pour Graphic ; aucun choix renderer final avant POC.
- PixiJS/WebGL2 pour preview Animation ; FFmpeg worker comme chemin d'export de référence à valider.
- Penpot intégré contre éditeur Product Design natif DOM/CSS.
- Supabase Queues comme file initiale ; le besoin d'une queue externe reste conditionné par mesures.

## Playbooks

- [`playbooks/specification-value-gate.md`](./playbooks/specification-value-gate.md) — décider si une capacité/document apporte une valeur réelle.
- [`playbooks/standards-review.md`](./playbooks/standards-review.md) — examiner une référence primaire et sa portée.
- [`playbooks/architecture-document-review.md`](./playbooks/architecture-document-review.md) — contrôler frontières, doublons et faisabilité.
- [`playbooks/open-source-component-selection.md`](./playbooks/open-source-component-selection.md) — sélectionner une brique et vérifier sa licence.
- [`playbooks/supabase-first-backend-setup.md`](./playbooks/supabase-first-backend-setup.md) — démarrer et vérifier le backend managé.
- [`playbooks/agent-spec-to-implementation.md`](./playbooks/agent-spec-to-implementation.md) et [`playbooks/vertical-slice-delivery.md`](./playbooks/vertical-slice-delivery.md) — transformer une exigence en tranche codée et vérifiée.
- [`playbooks/studio-engine-mvp-slice.md`](./playbooks/studio-engine-mvp-slice.md) — réduire un moteur à une tranche utile.
- [`playbooks/release-readiness-review.md`](./playbooks/release-readiness-review.md) — décider si une livraison est prête.

## ADR

Les ADR 028 et 030 sont acceptés dans leur périmètre. ADR-029 reste proposé et attend les résultats du POC renderer. ADR-020 à ADR-022 sont supersédés par ADR-028 et conservés comme historique. Les autres ADR restent ouverts ou différés selon leur statut. Aucun ADR proposé n'est une autorisation implicite de construire.

## Vérifier le dossier

Exécuter à partir de cette racine : `python tools/verify_docs.py`. Le script contrôle la numérotation, les métadonnées, les liens Markdown locaux, les identifiants de critères, les blocs de code et la longueur des spécifications. Il ne valide pas la qualité d'un moteur ni la sécurité en production.

Le résultat courant est conservé dans [`VERIFICATION-REPORT-v1.7.json`](./VERIFICATION-REPORT-v1.7.json).


## Architecture technique v1.7 — Supabase et quatre moteurs

- `TECHNICAL-ARCHITECTURE-RECOMMENDATION-v1.7.md` is the current technical recommendation.
- `TECHNICAL-DECISION-REVIEW-v1.7.md` records facts checked against official sources, corrections and unresolved choices.
- `OPEN-SOURCE-COMPONENT-CATALOG-v1.7.md` records responsibilities, licences and limitations; Mediabunny is MPL-2.0.
- `TECHNICAL-POC-PLAN-v1.7.md` defines reproducible evidence before accepting renderer/engine ADRs.
- `TECHNICAL-RESEARCH-SOURCES-v1.7.md` records primary documentation.
- `ENGINE-IMPLEMENTATION-ROADMAP-v1.7.md` sequences the four engine vertical slices.
- `specs/51`–`57` contain updated stack, studio and Supabase integration details.
- Frameworks and renderer libraries remain proposals pending POC; Supabase and platform order are user decisions (ADR-028/030).


---

## Source : `ARCHITECTURE-STATUS.md`

# MIRACraft — Statut de l'architecture technique v1.7

**Date :** 3 décembre 2026  
**Statut :** recommandations techniques Supabase-first ; moteurs créatifs et frameworks de rendu à prouver par POC.  
**Version de base documentaire :** v1.7.

## Décisions produit et plateforme retenues

- Supabase pour Auth, PostgreSQL, RLS, Storage, Realtime, Edge Functions et Queues/pgmq, conformément à ADR-028.
- Web en premier ; Capacitor ensuite uniquement pour iOS/Android ; Electron desktop plus tard (ADR-030).
- Quatre studios prioritaires : Graphic, Brand, Animation, Product Design.
- Brand réutilise le Graphic Engine pour dessin/rendu ; pas de renderer Brand séparé.
- `GraphicDocument` reste indépendant des bibliothèques ; graphe spatial Graphic distinct du modèle temps/rig Animation.
- Fond UI OLED `#000000`, couleurs de marque issues exclusivement du papillon ; boutons dark/light contextuels avec gradient conique du logo.

## Stack proposée — pas encore acceptée en bloc

- React + TypeScript + Vite : frontend Web candidat, à confirmer par POC.
- `@supabase/supabase-js` + Supabase services : accès backend côté client avec clé publishable.
- Edge Functions : `@supabase/server` (`auth: 'user'` / `auth: 'secret'`), `verify_jwt = false` uniquement avec authentification vérifiée dans le handler.
- Workers externes : libvips/Sharp, FFmpeg et calculs CPU/GPU lourds ; pas d'exécution média lourde dans Edge Functions.
- SQL migrations + Supabase CLI : source de vérité du schéma ; `config.jsonc` pour les nouveaux projets CLI 3.4.0+, TOML existant pris en charge.
- Workers conteneurisés externes pour libvips/Sharp, FFmpeg, rendu lourd et inférence CPU/GPU.
- CanvasKit/Skia, Paper.js, Fabric.js : rôles à comparer dans le POC Graphic ; aucune pile combinée n'est acceptée.
- PixiJS WebGL/WebGL2 : candidat preview Animation ; WebGPU n'est pas le prérequis production.
- React Flow : graphes et user flows. Penpot : application complète à intégrer ou comparer avec un UI editor natif.

## Corrections factuelles intégrées en v1.7

- Supabase Object Versioning est Public Alpha pour les file buckets ; S3 compatibility ne gère pas encore les sémantiques de versioning. Le versioning métier MIRACraft reste indépendant.
- Mediabunny est MPL-2.0, pas MIT.
- Les fonctions Edge ne doivent pas exécuter libvips/Sharp multithreadés ou du rendu média lourd.
- WebCodecs ne fait pas le muxing MP4/WebM seul.
- ML Kit Subject Segmentation Android est Beta, unbundled et sans SLA ; pas de dépendance obligatoire multi-plateforme.
- Sécurité Supabase renforcée : RLS + GRANT, pas `user_metadata` pour les droits, vues `security_invoker`, fonctions `SECURITY DEFINER` privées et signées avec tests, Storage upsert et cache des URLs signées.

## ADR à suivre

- ADR-028 — Supabase : accepté dans son périmètre, POC obligatoire.
- ADR-030 — ordre de plateformes : accepté.
- ADR-019 — React/TypeScript/Vite : framework proposé, POC de la surface Web encore requis.
- ADR-023/029 — renderer et graphe de scène Graphic : proposés, POC comparatif obligatoire.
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
2. POC-02 renderer Graphic + interaction + document round-trip.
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
- Graphic utilise un `GraphicDocument` spatial unifié ; renderer, éditeur, géométrie, effets et système d'opérations restent des responsabilités distinctes.
- CanvasKit/Skia reste le candidat de rendu ; Paper.js évalue la géométrie ; Fabric.js est un comparatif interaction ; PixiJS sert le preview Animation. Ne pas empiler les quatre sans preuve.
- Brand délègue toute édition visuelle à Graphic ; Animation conserve modèle temporel/rig séparé qui référence les assets Graphic ; Product Design conserve `UIScreen` DOM/CSS distinct du canvas graphique.
- Plateformes : Web d'abord ; Capacitor seulement pour iOS/Android ensuite ; Electron desktop après.


---

## Source : `DECISION-REGISTER.md`

# MIRACraft — Registre des décisions d’architecture (ADR)

**Statut global :** les ADR 028 et 030 sont acceptés dans leur périmètre explicite ; ADR-029 et les autres propositions restent à instruire. Les ADR-020 à ADR-022 sont supersédés par ADR-028 et conservés pour l'historique.  
**Format ADR :** `templates/ADR-TEMPLATE.md`.

| ADR | Décision à prendre | Quand devient-elle bloquante ? | Statut | Documents concernés |
|---|---|---|---|---|
| ADR-001 | Limites du monolithe modulaire et règles de dépendance | Avant le squelette backend et les premières intégrations de modules | À décider | 01, 02, 11, 38 |
| ADR-002 | Architecture frontend et isolation des éditeurs | Avant le choix du framework et la construction du premier éditeur | À décider | 00, 06–09, 16 |
| ADR-003 | Persistance, transactions et isolation des organisations | Avant les projets, ressources et documents multi-tenant | À décider | 01, 13, 30, 31 |
| ADR-004 | Stockage objet, pipeline média et CDN | Avant l'ingestion de fichiers volumineux | À décider | 05, 14, 45, 46, 28 |
| ADR-005 | Synchronisation temps réel et résolution des conflits | Avant l'édition simultanée persistante | À décider | 13, 43, 44, 03 |
| ADR-006 | Historique d'opérations, révisions, snapshots et restauration | Avant undo collaboratif et restauration de document | À décider | 03, 13, 44, 30 |
| ADR-007 | Runtime agent, sandbox et accès aux modèles | Avant l'exécution d'actions IA sur documents | À décider | 04, 26, 27, 31 |
| ADR-008 | Jobs, files et durabilité des workflows | Avant les rendus/exports longs et workflows persistants | À décider | 05, 17–19, 28 |
| ADR-009 | Contrats API, événements et versioning | Avant API publique ou consommateurs indépendants | À décider | 02, 29 |
| ADR-010 | Fournisseur d'identité et modèle d'autorisation | Avant invitations, multi-organisation et partage | À décider | 01, 13, 31 |
| ADR-011 | Modèle natif et migrations propres à chaque moteur | Avant la sauvegarde durable du premier moteur | À décider | 02, 06–09, 30 |
| ADR-012 | Observabilité, audit sécurité et rétention | Avant une bêta avec utilisateurs externes | À décider | 31, 32, 42 |
| ADR-013 | Régions, secrets, CI/CD, sauvegardes et reprise | Avant le déploiement staging/production | À décider | 30, 31, 38 |
| ADR-014 | Mesure d’usage, droits d’accès et facturation | Avant activation d'une offre payante | À décider | 33, 27, 28 |
| ADR-015 | Recherche et stratégie d'indexation | Avant recherche globale avancée | À décider | 14, 30, 34 |
| ADR-016 | Runtime d'extensions et modèle de confiance | Avant ouverture à des extensions tierces | Différé | 37, 28, 31 |
| ADR-017 | Application des droits et provenance | Avant marketplace, publication externe et contenus tiers | À décider | 14, 20–22, 41 |
| ADR-018 | Accès support privilégié et diagnostic | Avant ouverture d'une console de support interne | À décider | 31, 32, 42 |
| ADR-019 | Frontend React / TypeScript / Vite et isolation des studios | Avant le premier éditeur interactif | Partiellement accepté : Web-first ; framework soumis au POC | 51, 52–55 |
| ADR-020 | Backend NestJS et frontières du monolithe modulaire | Historique uniquement | Supersédé par ADR-028 | 01, 05, 51 |
| ADR-021 | PostgreSQL 18.7, Drizzle et isolation multi-organisation | Historique uniquement | Supersédé par ADR-028 (PostgreSQL Supabase, migrations SQL) | 01, 30, 31, 51 |
| ADR-022 | Stockage objet, BullMQ/Valkey et contrats de workers | Historique uniquement | Supersédé par ADR-028 (Storage + Queues/pgmq, workers séparés) | 05, 14, 28, 51 |
| ADR-023 | Canvas, géométrie et rendu du Graphic Engine | Avant le choix du renderer Graphic | Proposé | 06, 52 |
| ADR-024 | Réutilisation du Graphic Engine dans Brand | Avant l'implémentation des surfaces graphiques Brand | Proposé | 06, 07, 53 |
| ADR-025 | Preview, timeline, rendu et encodage Animation | Avant le premier moteur d'animation | Proposé | 09, 28, 54 |
| ADR-026 | Penpot intégré ou éditeur Product Design natif | Avant l'éditeur UI Product Design | Proposé | 08, 15, 55 |
| ADR-027 | Model Gateway, génération et runtime IA | Avant appels IA en production | Proposé | 26, 27, 28, 52–55 |
| ADR-028 | Supabase backend managé | Avant POC backend et première donnée privée | Accepté dans le périmètre explicite ; POC obligatoire | 01, 28–31, 43, 45, 51, 56 |
| ADR-029 | Renderer Graphic et graphe de scène | Avant le choix du renderer Graphic | Proposé ; POC comparatif obligatoire | 06, 52, 57 |
| ADR-030 | Ordre de livraison des plateformes | Avant l'architecture multi-plateforme | Accepté : Web → Capacitor iOS/Android → Electron desktop | 00, 36, 38, 51 |

## ADR techniques v1.4

Les ADR 019–027 sont proposés, pas acceptés. Les documents de proposition technique décrivent les options et critères ; les ADR conservent les preuves et l'approbation finale.

## Ordre conseillé

1. Avant premier socle de code : ADR-001, 002, 003, 010, 011.
2. Avant premier moteur éditable : ADR-004 et 006 selon les fonctions utilisées.
3. Avant agents et jobs lourds : ADR-007 et 008.
4. Avant collaboration simultanée : ADR-005.
5. Avant bêta, production et paiements : ADR-012, 013, 014, 017, 018 selon le périmètre.
6. ADR-009 et 015 deviennent nécessaires au moment où leurs interfaces sont réellement exposées. ADR-016 reste différé jusqu'à une décision explicite d'ouvrir l'écosystème.

Un ADR ne doit pas être marqué `accepted` sans options comparées, critères de décision, conséquences, approbateur et date.

7. Avant le premier éditeur : instruire ADR-019 à ADR-024 en priorité, mais n'accepter ADR-023 qu'après le POC canvas.
8. Avant le rendu Animation : accepter ADR-022 et ADR-025 après tests du worker et du pipeline FFmpeg.
9. Avant Product Design UI : conclure le POC et l'ADR-026.
10. Avant d'activer des modèles IA en production : conclure ADR-027 et le contrôle des droits des modèles/checkpoints.

## Décisions techniques v1.6

| ADR | Sujet | Statut | Décision |
|---|---|---|---|
| ADR-028 | Supabase backend managé | Accepté dans le périmètre défini | Auth, PostgreSQL/RLS, Storage, Realtime, Edge Functions et Queues/pgmq ; workers lourds séparés |
| ADR-029 | Renderer Graphic et graphe de scène | Proposé | CanvasKit/Skia, Paper.js, Fabric.js et PixiJS comparés par rôle ; POC requis |
| ADR-030 | Ordre des plateformes | Accepté | Web d'abord, Capacitor iOS/Android ensuite, Electron desktop après |

ADR-020 à ADR-022 sont conservés pour historique et supersédés par ADR-028. NestJS, Drizzle, BullMQ et Valkey ne sont pas des dépendances du socle initial.


## Révision v1.6 — Supabase et moteurs

- ADR-028 reste accepté dans son périmètre ; exigences RLS/Data API grants, user_metadata, SECURITY DEFINER, signed URL/cache, object versioning alpha et CLI config.jsonc précisées.
- ADR-029 reste proposé : CanvasKit renderer candidat, Paper.js géométrie, Fabric.js comparatif d'interaction, PixiJS preview Animation ; aucun assemblage n'est accepté sans POC.
- ADR-030 reste accepté : Web, puis Capacitor iOS/Android, puis Electron desktop.
- Mediabunny est corrigé en MPL-2.0 dans le catalogue actuel.
- ADR-019 React/TypeScript/Vite demeure proposé jusqu'au POC frontend ; ADR-024 à ADR-027 demeurent ouverts selon le registre.


## Révision technique v1.7 — précisions de l'ADR-028

La décision Supabase comprend aussi les frontières d'authentification suivantes : `@supabase/server` avec `auth: 'user'` pour les fonctions exécutées au nom d'un membre ; `auth: 'secret'` uniquement pour les fonctions machine privilégiées ; project keys dans `apikey`, JWT utilisateur distinct ; aucun `verify_jwt = false` sans validation explicite du handler. Les workers média restent hors Edge Functions.

Les détails et preuves attendues sont dans `specs/56-supabase-backend-integration.md`, `playbooks/supabase-first-backend-setup.md` et `TECHNICAL-POC-PLAN-v1.7.md`.


---

## Source : `DOCUMENTATION-STANDARD.md`

# MIRACraft — Standard de documentation produit et architecture

**Version :** 1.3  
**Statut :** Règle documentaire proposée pour toute évolution de MIRACraft  
**Public :** Product owners, designers, architectes, développeurs et agents de codage  
**Dernière revue des références :** 2 décembre 2026

## 1. Objectif

Les documents doivent permettre à une personne qui n'a pas participé aux discussions de comprendre le problème, identifier les comportements attendus, voir les limites, construire la solution et prouver que le résultat respecte les exigences. Un document qui répète la vision sans aider à prendre une décision, écrire du code ou exécuter un contrôle doit être raccourci, fusionné ou supprimé.

## 2. Règles obligatoires pour chaque document

Chaque document doit indiquer :

1. **But et lecteur** — qui l'utilise et pour accomplir quoi.
2. **Portée** — inclus et explicitement hors périmètre.
3. **Statut** — `Retenu`, `Proposé`, `À décider`, `Implémenté avec preuve`, `Remplacé`.
4. **Termes** — définir les mots métier et techniques non évidents à la première occurrence ; éviter les acronymes non expliqués.
5. **Responsabilité** — ce que le domaine possède et ce qu'il ne possède pas.
6. **Comportements** — flux nominal, variantes et erreurs.
7. **Données et contrats** — identifiants, entrées/sorties, versions et propriétaire de la donnée.
8. **Sécurité et confidentialité** — acteur, permissions, données sensibles, effets externes.
9. **Critères vérifiables** — résultats observables et méthode de vérification.
10. **Dépendances** — documents, décisions et contrats liés.
11. **Questions ouvertes** — décisions nécessaires, responsable et moment où elles deviennent bloquantes.
12. **Références** — norme/version précise et raison de son application.

Un document court peut fusionner les sections si cela reste lisible. Une section sans contenu utile doit être omise plutôt que remplie de texte générique. Un document ne doit pas répéter une règle dont un autre fichier est la source de vérité : il la référence.

## 3. Types de documents et structure à appliquer

### 3.1 Product Foundation / exigences produit

- Problème et résultat utilisateur.
- Utilisateurs et contextes.
- Parcours et scénarios.
- Périmètre MVP / hors périmètre.
- Contraintes et principes retenus.
- Exigences fonctionnelles identifiées.
- Exigences de qualité et mesure.
- Hypothèses, risques et décisions ouvertes.

Référence principale : ISO/IEC/IEEE 29148:2018 pour organiser les exigences et leurs informations. Cette référence n'oblige pas à produire un dossier lourd pour chaque fonctionnalité.

### 3.2 Architecture / domaine (arc42 adapté)

- Introduction et objectifs.
- Contraintes et hypothèses.
- Contexte et frontières.
- Stratégie de solution.
- Blocs et responsabilités.
- Flux d'exécution représentatifs.
- Déploiement uniquement lorsqu'il est connu.
- Concepts transversaux (données, sécurité, erreurs, versioning).
- ADR liés.
- Exigences de qualité.
- Risques et dette.
- Glossaire.

Utiliser arc42 comme structure de rangement pratique ; ne pas remplir les douze sections artificiellement. Les vues C4 décrivent la structure statique du système : contexte, conteneurs, composants et éventuellement code. Un diagramme de séquence, d'état ou de données complète C4 pour raconter un comportement précis.

### 3.3 Spécification d'un studio/moteur

- But métier et utilisateurs.
- Cas d'usage prioritaires.
- Document natif et cycle de vie.
- Surface de travail et interactions propres au studio.
- Sous-systèmes et responsabilités.
- Opérations natives exposées.
- Ressources et dépendances.
- Import/export et limites de fidélité.
- Collaboration et workflow adaptés.
- Validation qualité.
- MVP, différé, hors périmètre.
- Critères et fixtures de test.

Ne pas déclarer un format, outil ou rendu compatible tant qu'un prototype et des tests représentatifs ne le démontrent pas.

### 3.4 API, événement et schéma

- Cas d'usage et consommateurs.
- Contrat versionné et schéma machine-readable.
- Authentification/permissions.
- Erreurs, limites, pagination et idempotence.
- Compatibilité, dépréciation et migration.
- Exemples valides/invalides et tests de contrat.

Utiliser OpenAPI pour HTTP, AsyncAPI pour les messages, CloudEvents pour une enveloppe commune d'événement si utile et JSON Schema pour valider les données JSON. Ne pas transformer un appel interne de fonction en API réseau sans besoin.

### 3.5 ADR — décision d'architecture

Utiliser le modèle court de Michael Nygard : titre, statut, contexte, décision, conséquences. Ajouter options considérées, critères, risques, date, décideur et documents affectés. Un ADR en `Proposé` n'est pas une décision acceptée.

### 3.6 Playbook — procédure exécutable

- Déclencheur et résultat opérationnel attendu.
- Responsable, participants et droits requis.
- Préconditions, outils, données et sauvegardes nécessaires.
- Entrées et sortie attendue.
- Étapes numérotées avec action, résultat observable et preuve.
- Vérification finale et critères de réussite/échec.
- Retour arrière, reprise ou procédure de récupération.
- Conditions d'arrêt et chemin d'escalade.

Un playbook doit pouvoir être suivi sans deviner les étapes. Quand une commande dépend de la stack non choisie, l'indiquer au lieu d'inventer une commande. Les étapes doivent produire un artefact, un état ou une preuve vérifiable ; une liste de conseils généraux n'est pas un playbook.

### 3.7 Plan de test

- Exigence source.
- Préconditions et données de test.
- Étapes.
- Résultat attendu.
- Résultat réel, date et environnement.
- Pièce de preuve (log, capture, test report).
- Statut : pass/fail/blocked/not-tested/not-applicable.

## 4. Rédiger des exigences vérifiables

- Une exigence décrit un seul comportement observable.
- Préférer « quand X, le système fait Y et l'utilisateur peut observer Z » à « le système doit être robuste, intuitif et performant ».
- Un critère d'acceptation de spécification possède au minimum un identifiant stable et un résultat observable. Le plan de test associé doit relier cet identifiant à une méthode, des données/fixtures, un résultat attendu et une preuve.
- Lorsqu'une exigence entre dans le backlog de réalisation, sa fiche ajoute priorité, source, responsable, dépendances, méthode de vérification et preuve attendue. Ne pas surcharger les spécifications conceptuelles avec des champs sans décision de priorité encore possible.
- Les seuils chiffrés viennent d'un besoin, d'un standard applicable ou d'une mesure ; aucun seuil n'est inventé pour compléter la fiche.
- Les exigences qualité décrivent le contexte, le stimulus, la réponse attendue et la mesure. ISO/IEC 25010:2023 sert de grille de qualité produit, pas de score universel.
- Les critères d'acceptation sont distincts des tests exécutés. Une ligne écrite n'est pas une preuve de réussite.

## 5. Statuts et mots normatifs

- **Retenu** : décision explicitement approuvée par l'utilisateur.
- **Proposé** : recommandation à évaluer.
- **À décider** : donnée ou arbitrage manquant.
- **Implémenté avec preuve** : le code existe et une preuve exécutable est référencée.
- **Remplacé** : décision ou spécification remplacée par une version indiquée.

Les termes normatifs anglais `MUST`, `MUST NOT`, `SHOULD`, `SHOULD NOT`, `MAY` ne sont employés que si leur sens BCP 14 (RFC 2119/RFC 8174) est voulu. Dans ce cas, leur signification est expliquée au début du document. Sinon, employer des formulations françaises claires : obligatoire, recommandé, facultatif.

## 6. Langage et lisibilité

- Rédiger en français clair ; conserver le nom anglais d'un standard, d'une API ou d'un concept courant lorsqu'il facilite la recherche.
- Développer l'acronyme à sa première apparition.
- Utiliser un même terme pour un même concept dans tous les fichiers.
- Distinguer un objet métier, un service logiciel, un moteur de rendu, un agent et un processus d'exploitation.
- Préférer un exemple réel et borné à une taxonomie exhaustive fictive.
- Viser 150 à 350 lignes par document ; au-delà de 400 lignes, examiner une séparation par responsabilité. Ne pas scinder uniquement pour respecter un nombre.
- Mettre les détails de domaine dans leur fichier source ; les registres et README ne font que référencer, pas recopier.

## 7. Test d'utilité avant de créer ou conserver un document

Un nouveau fichier ou sous-domaine n'est justifié que si les réponses ci-dessous permettent de le distinguer de ses voisins :

1. Quel utilisateur, développeur ou opérateur s'en sert, et pour accomplir quelle action ?
2. Quelle décision, quel comportement ou quel test devient plus clair grâce à ce document ?
3. Possède-t-il une responsabilité, des données, un cycle de vie ou un contrat qui ne sont pas déjà décrits ailleurs ?
4. Le besoin peut-il être documenté dans le parent sans le rendre difficile à lire ? Si oui, ne pas créer de fichier distinct.
5. Quelle est la version minimale à construire et qu'est-ce qui est explicitement différé ?
6. Comment vérifier le résultat avec un test, une source ou une preuve ?
7. Quel est le coût de mise en œuvre et d'exploitation du mécanisme proposé ? Quelle option plus simple a été examinée ?

**Règle de décision :** conserver, raccourcir, fusionner, déplacer ou supprimer. Le fait qu'un document existe ne signifie pas que le module, service, écran ou mécanisme décrit doit être construit. Un sous-document créé pour la lisibilité n'est pas un nouveau bounded context ni un service déployable.

## 8. Diagrammes

- C4 pour la structure statique du logiciel et le zoom entre niveaux.
- Diagramme de séquence pour un échange dans le temps.
- Diagramme d'état pour un cycle de vie.
- Modèle entité-relation pour les données.
- BPMN ou graphe de workflow lorsque le processus métier doit être compris par les métiers.
- Chaque diagramme précise le niveau, le périmètre, les acteurs et les relations. Les flèches doivent être nommées.
- Ne pas créer de diagramme de déploiement avant que le déploiement réel ou la proposition retenue soit connue.

## 9. Contrôle avant publication

Utiliser `playbooks/architecture-document-review.md` et `tools/verify_docs.py`. Toute nouvelle exigence doit apparaître dans la traçabilité. Tout changement de frontière, donnée, protocole, contrat public, sécurité ou coût récurrent exige un ADR ou la mise à jour d'un ADR existant.

### 9.1. Maintenir les documents parents et enfants

- Le document parent reste la source de vérité pour l'objectif, les frontières, les responsabilités et les décisions de son domaine.
- Un document enfant est conservé seulement s'il apporte des comportements, contrats, états ou tests détaillés qu'il serait difficile de maintenir dans le parent.
- Le parent pointe vers ses enfants ; l'enfant pointe vers son parent. Une information ne doit pas être maintenue en double : si elle change, le document propriétaire est mis à jour et l'autre ne fait que référencer.
- Un document enfant ne crée pas à lui seul un module, un package, un processus ou un service déployable.
- Après une séparation, retirer ou résumer dans le parent le détail déplacé ; ne pas conserver deux descriptions concurrentes.

## 10. Limites

Cette règle documentaire s'inspire de standards et pratiques identifiés ; elle ne certifie pas MIRACraft conforme à ISO, C4, WCAG, OWASP ou à un autre référentiel. La conformité doit être mesurée sur l'implémentation et le périmètre réellement livré.


---

## Source : `INDUSTRY-STANDARDS-REGISTER.md`

# MIRACraft — Registre des standards, spécifications et pratiques industrielles

**Revue des sources officielles :** 2 décembre 2026  
**Règle :** chaque référence est appliquée à son domaine précis. Une norme, un modèle ou une pratique ne certifie pas l'application par sa seule citation.

| Référence | Nature et état consulté | Usage concret pour MIRACraft | Limite d'application | Source primaire |
|---|---|---|---|---|
| ISO/IEC/IEEE 29148:2018 | Norme internationale, édition 2 publiée. Le portail ISO indique qu'elle a été confirmée en 2024, mais qu'elle doit être révisée (étape 90.92 du 16 février 2026) ; le DIS de remplacement est en développement. | Organiser les exigences, leurs informations, leur traçabilité et leur vérification. | Utiliser l'édition publiée disponible comme référence de rédaction ; surveiller le remplacement. Ne pas prétendre à une conformité complète au cycle de vie. | https://www.iso.org/standard/72089.html |
| ISO/IEC 25010:2023 | Norme internationale, édition 2 publiée ; modèle de qualité produit avec neuf caractéristiques. | Choisir les attributs de qualité pertinents et transformer chacun en scénario mesurable. | Pas de score global à attribuer à une création ni de seuil automatique sans contexte. | https://www.iso.org/standard/78176.html |
| ISO 9241-210:2019 | Norme internationale, édition 2 ; confirmée en 2025. | Organiser la conception centrée sur l'humain, les activités de compréhension, conception et évaluation de l'usage. | Référence au processus de conception ; elle ne remplace pas les tests utilisateurs réels. | https://www.iso.org/standard/77520.html |
| arc42 | Modèle libre et pratique de documentation d'architecture, 12 sections adaptables. | Structurer objectifs, contraintes, contexte, solution, vues, décisions, qualité, risques et glossaire. | Ce n'est pas une norme ISO ; ne pas remplir chaque section artificiellement. | https://arc42.org/overview/ |
| C4 Model | Modèle de représentation de l'architecture logicielle. | Vues de contexte, conteneurs, composants et code ; vues dynamiques et déploiement en complément. | Ce n'est pas une notation pour décrire seul un workflow ou un modèle de données. Les boîtes ne présument pas de services distincts. | https://c4model.com/introduction |
| ADR — format Nygard | Pratique communautaire d'enregistrement de décisions d'architecture. | Conserver contexte, décision, options, conséquences, preuves et statut des choix coûteux ou difficiles à inverser. | Pas une norme formelle ; un ADR proposé n'est pas une décision acceptée. | https://github.com/joelparkerhenderson/architecture-decision-record |
| Domain-Driven Design (DDD) | Ensemble de pratiques de modélisation du domaine, pas une norme. | Définir langage partagé et frontières métier là où plusieurs équipes ou modèles le nécessitent. | Ne pas transformer chaque sous-domaine documentaire en bounded context ou microservice. | https://martinfowler.com/bliki/DomainDrivenDesign.html |
| Ports & Adapters (Hexagonal Architecture) | Pattern architectural, pas une norme. | Séparer règles métier et dépendances techniques dans les modules qui en bénéficient. | Ne pas multiplier les interfaces/abstractions sans besoin de substitution ou de test. | https://alistair.cockburn.us/hexagonal-architecture/ |
| RFC 2119 + RFC 8174 (BCP 14) | Convention normative IETF pour les mots MUST/SHOULD/MAY en majuscules. | Donner un sens précis aux exigences obligatoires, recommandées ou facultatives. | N'utiliser ces mots avec leur sens spécial que si le document annonce BCP 14. | https://www.rfc-editor.org/rfc/rfc8174.html |
| BPMN 2.0.2 | Spécification formelle OMG, version 2.0.2 répertoriée comme formelle. | Représenter un processus métier complexe pour des lecteurs métier/techniques lorsque cette notation apporte de la clarté. | Facultatif pour les diagrammes. Ne pas imposer le format BPMN comme modèle d'exécution du Workflow Engine. | https://www.omg.org/spec/BPMN/ |
| OpenAPI 3.2.1 | Spécification ouverte des API HTTP ; version publiée le 10 septembre 2026. | Décrire les APIs HTTP réellement exposées, leurs entrées, sorties et erreurs. | Ne décrit pas à elle seule les messages asynchrones ni les appels internes du monolithe. | https://spec.openapis.org/oas/v3.2.1.html |
| AsyncAPI 3.1.0 | Spécification ouverte des APIs orientées messages. | Décrire les canaux, messages et opérations lorsque l'architecture utilise réellement un transport message-driven. | À ne pas utiliser pour des événements internes qui restent des appels typés en mémoire. | https://www.asyncapi.com/docs/reference/specification/v3.1.0 |
| CloudEvents 1.0.2 | Spécification d'enveloppe d'événement. | Uniformiser les métadonnées des événements diffusés entre systèmes. | Ne remplace pas le schéma métier du payload ni la garantie de livraison. | https://github.com/cloudevents/spec/tree/v1.0.2 |
| JSON Schema 2020-12 | Spécification de validation de données JSON. | Valider schémas d'API, manifestes et documents de configuration JSON. | Vérifier le dialecte pris en charge par l'outil ; ne valide pas automatiquement les règles métier. | https://json-schema.org/specification |
| DTCG Design Tokens 2025.10 | Rapport technique stable du Design Tokens Community Group, publié le 28 octobre 2025. | Échanger des tokens de design entre outils lorsque le modèle le permet. | Ce n'est pas un standard W3C complet et il ne définit pas le modèle de composants. | https://www.designtokens.org/TR/2025.10/ |
| WCAG 2.2 | Recommandation W3C du 12 décembre 2024. | Définir et vérifier les exigences d'accessibilité Web ; AA est la cible proposée pour les parcours concernés. | Pas de revendication de conformité avant audits automatisés et manuels, y compris clavier et lecteur d'écran. | https://www.w3.org/TR/WCAG22/ |
| OWASP ASVS 5.0.0 | Standard communautaire de vérification de sécurité applicative, stable depuis le 30 mai 2025. | Mapper les contrôles de sécurité et tests aux exigences ASVS pertinentes. | Sélectionner le niveau et les contrôles selon le risque ; ne pas annoncer de conformité sans preuve complète et périmètre déclaré. | https://asvs.owasp.org/ |
| NIST SSDF SP 800-218 v1.1 | Cadre de pratiques de développement logiciel sécurisé du NIST. | Intégrer revue, gestion de vulnérabilités, provenance, sécurité des dépendances et release dans le cycle de développement. | Pratiques de référence, pas certification de produit. | https://csrc.nist.gov/pubs/sp/800/218/final |
| OWASP Top 10 for LLM Applications 2026 | Guide de risques OWASP pour les applications utilisant des modèles de langage. | Examiner prompt injection, divulgation, agence excessive, consommation non bornée et sorties non fiables. | Guide de risques, pas norme de conformité ni liste exhaustive. | https://genai.owasp.org/top-10-for-llm-applications-2026/ |
| RFC 9700 | Best Current Practice IETF pour la sécurité OAuth 2.0, publiée en janvier 2025. | Protéger les flux OAuth, limiter les privilèges des tokens et éviter les modes déconseillés. | À appliquer uniquement si MIRACraft adopte OAuth 2.0 pour des clients ou connecteurs. | https://www.rfc-editor.org/rfc/rfc9700.html |
| RFC 10017 | Best Current Practice IETF pour OAuth 2.0 dans les applications navigateur, publiée en août 2026. | Choisir un modèle navigateur adapté (par exemple BFF ou autre pattern analysé) et réduire l'exposition des tokens. | Ne décide pas à lui seul du modèle d'identité de MIRACraft ; ce choix reste ADR. | https://www.rfc-editor.org/rfc/rfc10017.html |
| OpenTelemetry 1.63.0 | Spécification d'instrumentation pour traces, métriques et journaux. | Corréler les parcours critiques, jobs, erreurs et appels externes. | Ne choisit pas le fournisseur de stockage ; exclure prompts, secrets et contenus privés des attributs de télémétrie par défaut. | https://opentelemetry.io/docs/specs/otel/ |
| SLSA 1.2 | Cadre de provenance et de sécurité de la chaîne de construction logicielle, version 1.2 Approved. | Renforcer progressivement la provenance des builds et l'intégrité des artefacts logiciels. | Ne revendiquer aucun niveau SLSA sans satisfaire ses exigences et conserver les attestations. | https://slsa.dev/spec/v1.2/ |
| CycloneDX ECMA-424, édition 2 | Standard ECMA pour les inventaires BOM ; le schéma BOM 1.7 fait partie de la famille. | Inventorier composants logiciels et dépendances, selon le périmètre retenu. | Un SBOM logiciel n'est pas un registre de droits des images, sons ou créations. | https://ecma-international.org/publications-and-standards/standards/ecma-424/ |
| SPDX / ISO/IEC 5962:2026 | Standard de format d'échange pour informations de composants et licences logicielles ; état de publication à recontrôler selon les portails ISO/IEC. | Décrire les composants, licences et provenance de la chaîne logicielle si nécessaire. | Pas un système de gestion des droits des médias créatifs ; les portails de statut peuvent différer. | https://webstore.iec.ch/en/publication/118344 |
| W3C PROV-O | Recommandation W3C de vocabulaire de provenance, publiée le 30 avril 2013. | Échanger des relations d'origine, d'activité et d'agent lorsque l'interopérabilité le justifie. | Ne pas imposer RDF/OWL à la base de données interne. | https://www.w3.org/TR/prov-o/ |
| C2PA Content Credentials 2.5 | Spécification de provenance signée pour les médias. | Embarquer et vérifier des assertions de provenance sur les exports qui en ont besoin. | Ne prouve pas la vérité du contenu ni la propriété juridique des droits. | https://spec.c2pa.org/specifications/specifications/2.5/specs/ContentCredentials.html |

## Règles d'application

1. Choisir une référence seulement si elle répond à une exigence identifiée.
2. Enregistrer sa version et sa date de vérification ; surveiller les éditions en préparation.
3. Mapper chaque contrôle retenu à une exigence et à une méthode de vérification.
4. Ne pas confondre standard, recommandation, spécification technique, modèle, patron d'architecture et pratique communautaire.
5. Ne pas revendiquer conformité ou certification sur la seule présence d'un lien dans une spécification.
6. Préférer le plus petit sous-ensemble utile ; écarter toute référence qui n'apporte ni interopérabilité, ni sécurité, ni vérification, ni clarté.



## Références techniques open source vérifiées le 2 décembre 2026

Ces projets ne sont pas des standards formels. Ils sont évalués comme implémentations possibles ; leur présence ici ne signifie pas qu'ils sont adoptés. Voir `OPEN-SOURCE-COMPONENT-CATALOG.md`.

| Projet | Rôle | Licence consultée | Point d'attention | Source |
|---|---|---|---|---|
| Fabric.js | Canvas et objets 2D | MIT | Bibliothèque de manipulation, pas moteur graphique complet | https://github.com/fabricjs/fabric.js |
| Paper.js | Géométrie vectorielle | MIT | Évaluer les interactions et performances par POC | https://paperjs.org/about/ |
| PixiJS | Rendu GPU 2D | MIT | WebGL recommandé ; WebGPU encore expérimental dans la doc consultée | https://pixijs.com/guides/components/renderers/ |
| libvips | Traitement raster | LGPL-2.1-or-later | Worker média ; pas éditeur interactif | https://github.com/libvips/libvips |
| FFmpeg | Encodage/transcodage | LGPL par défaut, options GPL | Contrôler les options, codecs et binaires exacts | https://www.ffmpeg.org/legal.html |
| Penpot | UI design et prototype | MPL-2.0 | Application complète ClojureScript/Clojure/PostgreSQL | https://github.com/penpot/penpot |
| OpenToonz | Référence animation 2D | Modified BSD hors composants tiers listés | Vérifier sous-répertoires et assets tiers individuellement | https://github.com/opentoonz/opentoonz |
| LiteLLM | Gateway IA | MIT pour le noyau ; Enterprise sous licence | Vérifier les fonctions et répertoires payants | https://www.litellm.ai/about |
| MinIO Community historique | Stockage objet | AGPL-3.0 | Dépôt archivé le 25 avril 2026 | https://github.com/minio/minio |

La revue juridique doit porter sur la version précise, les dépendances transitives, les plugins, les poids IA, codecs, polices et assets. Une licence de bibliothèque ne confère aucun droit sur les modèles ou médias utilisés avec elle.


---

## Source : `GLOSSARY.md`

# MIRACraft — Glossaire commun

Les définitions ci-dessous servent de vocabulaire commun. Les noms anglais sont conservés lorsqu’ils correspondent à une pratique ou un standard courant ; leur sens est expliqué en français.

| Terme | Définition simple dans MIRACraft | À ne pas confondre avec |
|---|---|---|
| Studio | Espace métier dans lequel l’utilisateur réalise un type de création. | Moteur logiciel. |
| Engine / moteur | Logiciel qui crée, modifie, affiche ou rend le document natif d’un studio. | Agent IA ou interface seule. |
| Document natif | Structure éditable propre à un moteur (objets, calques, pistes, scènes, composants). | Fichier exporté aplati. |
| Project / projet | Conteneur de travail qui relie documents, ressources, membres, versions et livrables. | Document natif lui-même. |
| Resource / ressource | Élément réutilisable ou fichier géré par la plateforme, avec versions et droits connus. | Document natif complet. |
| Asset | Média ou élément créatif utilisé dans un projet (image, police, son, modèle, illustration…). | Toutes les données du produit. |
| Representation / dérivé | Aperçu, miniature, proxy ou conversion produite depuis une ressource source. | Source originale. |
| Token de design | Valeur nommée réutilisable (couleur, espace, typo, rayon, etc.). | Composant d’interface. |
| Component / composant | Élément d’interface réutilisable avec propriétés, variantes et états. | Token simple. |
| Design System | Ensemble structuré de tokens, composants et règles cohérentes pour concevoir un produit. | Identité de marque seule ou système visuel de MIRACraft. |
| Operation / opération | Modification métier validée et enregistrable sur un document natif. | Mouvement de curseur ou sélection temporaire. |
| Revision / révision | État identifié d’un document à un moment donné. | Chaque frappe ou événement UI. |
| Snapshot | Copie d’un état à un instant donné, utile pour ouvrir/restaurer sans rejouer tout l’historique. | Sauvegarde de toute la base. |
| Event / événement | Fait qui s’est déjà produit et est annoncé aux abonnés. | Commande qui demande une action. |
| Command / commande | Demande de réaliser une action. | Événement. |
| Job / tâche de fond | Travail exécuté en arrière-plan (rendu, conversion, export, validation lourde). | Workflow complet. |
| Workflow | Enchaînement d’étapes, conditions et validations qui contrôlent un processus. | Agent IA ou job unique. |
| Agent IA | Logiciel utilisant un modèle et des outils pour comprendre, planifier ou proposer des actions sous permissions. | Moteur créatif. |
| Orchestrateur | Composant qui organise les tâches et délégations d’agents. | Ensemble de modèles indépendants nécessairement. |
| Model Gateway | Adaptateur contrôlé vers un ou plusieurs fournisseurs de modèles IA. | Moteur de création. |
| Capability / capacité | Action déclarée qu’un moteur ou service sait réaliser avec un contrat d’entrée/sortie. | Autorisation d’exécuter l’action. |
| Adapter / adaptateur | Couche qui traduit un contrat commun vers les données ou fonctions d’un moteur/service. | Conversion universelle sans perte. |
| Manifest | Fichier décrivant identité, version, capacités et dépendances d’un composant. | Code exécutable ou contrôle d’accès. |
| Artifact / livrable | Fichier ou paquet généré à partir d’une révision et de dépendances précises. | Document de travail vivant. |
| Export | Production d’un fichier ou d’un paquet. | Publication ou transfert de propriété. |
| Publication | Mise à disposition d’un résultat sur une destination. | Export local. |
| Delivery / livraison | Remise contrôlée d’un livrable à un destinataire. | Handoff interne de responsabilité. |
| Handoff | Transmission de responsabilité ou du contexte de travail à une personne, équipe ou studio. | Livraison contractuelle au client. |
| RBAC | Attribution des permissions à travers des rôles. | Identité / appartenance. |
| Tenant | Périmètre de données isolé d’une organisation ou d’un compte selon le modèle retenu. | Un simple identifiant opaque. |
| Idempotence | Répéter une même demande sans créer deux fois le même effet métier. | Livraison exactly-once garantie par magie. |
| Transactional Outbox | Méthode pour enregistrer un changement et l’événement à publier dans une même transaction, puis publier de façon fiable. | Bus d’événements complet. |
| CRDT | Structures de données conçues pour fusionner certaines modifications concurrentes. | Solution universelle pour tout document. |
| OT | Transformation d’opérations pour gérer des éditions concurrentes, notamment textuelles. | Synchronisation universelle. |
| ADR | Registre concis d’une décision d’architecture et de ses conséquences. | Document de conception complet. |
| C4 | Modèle de vues pour représenter l’architecture à plusieurs niveaux de zoom. | Diagramme de workflow. |
| arc42 | Modèle pratique de documentation d’architecture en sections. | Norme de conformité ISO. |
| DTCG | Groupe communautaire qui publie un format d’échange de design tokens. | Standard W3C complet des composants. |
| C2PA | Spécification de Content Credentials pour associer à des médias des assertions de provenance signées. | Preuve absolue de vérité ou de droits. |
| PROV-O | Ontologie W3C pour représenter et échanger des informations de provenance. | Base de données imposée. |
| SBOM / BOM | Inventaire structuré des composants logiciels ou matériels d’un produit. | Inventaire complet des droits médias. |
| SLO | Objectif de niveau de service mesurable sur un parcours ou une capacité. | Engagement marketing non mesuré. |
| RPO / RTO | Perte de données maximale visée / délai visé pour restaurer un service après incident. | Valeurs à inventer avant analyse. |
| Preflight | Vérifications exécutées avant export, publication ou livraison. | Certification globale du contenu. |
| Sandbox | Environnement isolé et limité pour exécuter du code ou traiter un contenu non fiable. | Simple dossier temporaire. |
| Vertical slice / tranche verticale | Petite capacité de bout en bout incluant interface, logique, données, moteur et tests. | Développement d’une couche entière seule. |


## Termes techniques complémentaires

| Terme | Définition simple dans MIRACraft | À ne pas confondre avec |
|---|---|---|
| API (Application Programming Interface) | Interface documentée permettant à un logiciel ou module d'appeler une capacité d'un autre. | Une fonction interne qui n'a pas besoin d'être exposée sur le réseau. |
| BFF (Backend for Frontend) | Petit backend adapté aux besoins d'une interface cliente, notamment pour protéger les secrets et agréger les appels. | Une règle obligatoire pour toutes les architectures web. |
| BPMN | Notation standard pour représenter un processus métier avec activités, événements et décisions. | Le format d'exécution interne obligatoire des workflows MIRACraft. |
| Build | Étape qui assemble des entrées versionnées pour produire un livrable reproductible. | Le document natif en cours d'édition. |
| CDN (Content Delivery Network) | Réseau de serveurs qui distribue des fichiers depuis un emplacement proche de l'utilisateur. | Le stockage de référence ou la source de vérité. |
| CI/CD | Pratiques d'intégration continue et de livraison/déploiement automatisées du logiciel. | Une garantie que chaque release est sûre sans tests. |
| CSRF | Attaque qui tente de faire exécuter une action par le navigateur d'un utilisateur déjà authentifié. | XSS ou vol direct de mot de passe. |
| DAG (Directed Acyclic Graph) | Graphe de tâches dont les dépendances ne forment pas de boucle. | Un workflow qui autorise automatiquement des boucles. |
| DTCG | Design Tokens Community Group ; groupe qui publie un format d'échange de tokens de design. | Un standard complet pour tous les composants. |
| ETag | Identifiant de version d'une ressource HTTP pouvant aider à détecter une modification concurrente. | Une autorisation d'accès. |
| Feature flag | Interrupteur de configuration permettant d'activer progressivement une fonction. | Un contrôle de permission ou un mécanisme de sécurité. |
| GPU | Processeur spécialisé utile pour certains calculs graphiques ou parallèles. | Une exigence automatique pour chaque studio. |
| HTTP | Protocole de communication couramment utilisé entre navigateur, API et services. | Un modèle de données. |
| IdP (Identity Provider) | Service qui authentifie un utilisateur et fournit des informations d'identité. | Le système d'autorisation de chaque projet. |
| MFA | Authentification multifacteur : utilisation de plusieurs facteurs de vérification. | Une garantie absolue contre la compromission. |
| OAuth 2.0 | Cadre d'autorisation permettant à une application d'obtenir un accès délégué limité. | Un protocole d'authentification à utiliser seul ; OpenID Connect complète ce besoin. |
| OIDC (OpenID Connect) | Couche d'identité construite au-dessus d'OAuth 2.0 pour authentifier un utilisateur. | OAuth 2.0 seul. |
| PKCE | Mécanisme OAuth qui protège l'échange du code d'autorisation, particulièrement pour les clients publics. | Un secret client stocké dans le navigateur. |
| Rate limit / limite de débit | Règle qui limite la fréquence des requêtes ou actions. | Un quota de stockage ou de facturation. |
| Renderer / moteur de rendu | Composant qui affiche un document ou calcule son rendu visuel. | Le modèle natif qui conserve la structure éditable. |
| Retry / nouvelle tentative | Relance contrôlée d'une opération après une erreur réessayable. | Une garantie que toute opération peut être répétée sans risque ; l'idempotence doit être prévue. |
| SSRF | Vulnérabilité où un serveur est amené à faire des requêtes réseau vers des destinations non autorisées. | Une attaque uniquement côté navigateur. |
| Worker | Processus qui exécute des tâches en arrière-plan. | Un microservice obligatoirement indépendant. |
| Webhook | Requête HTTP envoyée à une URL déclarée pour signaler un événement. | Une livraison garantie une seule fois ou une preuve d'acceptation. |
| XSS | Injection de script dans un contexte affiché par une application Web. | CSRF. |

Les préfixes tels que `COL`, `RES`, `GFX`, `ANI`, `QAV` ou `ADR` sont des identifiants documentaires internes. Leur sens est défini par le document qui les introduit ; ils ne sont ni des standards ni des composants logiciels.


## Termes techniques des quatre moteurs

| Terme | Définition simple dans MIRACraft | À ne pas confondre avec |
|---|---|---|
| Renderer / moteur de rendu | Composant qui dessine le document à l'écran ou produit des images/frames. | Document natif ou moteur métier complet. |
| Canvas | Surface sur laquelle l'utilisateur voit et manipule des objets. | Modèle de données du document. |
| Scene graph | Arbre d'objets avec relations parent/enfant, transforms et ordre d'affichage. | Timeline ou liste de fichiers. |
| Path / tracé | Forme vectorielle définie par points et courbes. | Image bitmap. |
| Raster | Image composée de pixels. | Document vectoriel. |
| Vectoriel | Formes décrites par géométrie, tracés, textes et styles. | Simple export SVG. |
| Shaping typographique | Calcul de glyphes et positions à partir de texte, police et règles d'écriture. | Choix de police ou dessin des pixels uniquement. |
| Keyframe / image clé | Valeur d'une propriété à un instant précis de l'animation. | Image de film exportée. |
| Timebase | Unité et cadence utilisées pour représenter le temps d'une timeline. | Fréquence de rafraîchissement de l'écran. |
| Animatic | Prévisualisation chronométrée du storyboard avec durée et audio provisoire. | Film d'animation final. |
| Rigging | Mise en place des articulations et contrôleurs d'un personnage. | Dessin du personnage. |
| POC | Prototype court conçu pour vérifier une hypothèse technique ou produit. | Fonctionnalité de production. |
| SBOM | Inventaire des composants logiciels et de leurs licences/dépendances. | Inventaire des images et médias d'un projet. |
| Idempotent worker | Traitement qui peut être relancé sans créer plusieurs fois le même effet métier. | Job qui n'échoue jamais. |
| S3-compatible | Interface de stockage objet qui suit tout ou partie de l'API S3. | Garantie que toutes les fonctions de deux fournisseurs sont identiques. |
| OIDC | Protocole d'identité construit sur OAuth 2.0 pour authentifier un utilisateur. | Système d'autorisation interne complet. |

## Termes techniques ajoutés v1.5

- **Supabase :** plateforme backend managée utilisée pour Auth, PostgreSQL, Storage, Realtime, Edge Functions et Queues.
- **Edge Function :** petite fonction serveur appelée à la demande ; adaptée aux validations courtes, webhooks et intégrations, pas aux gros rendus.
- **RLS (Row Level Security) :** règles PostgreSQL qui décident quelles lignes un utilisateur peut lire ou modifier.
- **pgmq / Supabase Queues :** file de messages stockée dans PostgreSQL ; un worker consomme les messages.
- **Worker / processus de traitement :** programme séparé qui exécute un travail long (image, vidéo, export) hors de l'interface et des fonctions Edge.
- **CanvasKit :** interface WebAssembly de Skia pour dessiner sur un canvas, avec backend WebGL décrit par sa documentation ; ce n'est pas un éditeur complet.
- **Scene Graph / graphe de scène :** organisation hiérarchique d'objets visuels ; ne pas le confondre avec la timeline ou le rig d'animation.
- **WASM / WebAssembly :** format permettant d'exécuter du code compilé dans le navigateur.
- **Muxing :** assemblage des pistes audio/vidéo encodées dans un fichier conteneur comme MP4 ou WebM.


---

## Source : `CHANGELOG.md`

# Changelog — MIRACraft Architecture Foundation

## v1.5 — Supabase-first backend et architecture moteur

- Supabase retenu dans le périmètre Auth, PostgreSQL/RLS, Storage, Realtime, Edge Functions et Queues/pgmq (ADR-028).
- Workers conteneurisés séparés pour les traitements lourds ; pas de rendu média/vidéo dans Edge Functions.
- Ordre des plateformes confirmé : Web → Capacitor iOS/Android → Electron desktop (ADR-030).
- CanvasKit/Skia reste candidat renderer Graphic ; Paper.js géométrie ; Fabric.js comparatif ; PixiJS preview Animation ; POC requis (ADR-029).
- Ajout des spécifications 56 et 57, de trois ADR (028–030), d'un catalogue open source Supabase-first, d'un plan POC et d'un playbook Supabase.
- Les recommandations v1.4 basées NestJS/Drizzle/BullMQ/Valkey sont conservées comme historiques et explicitement supersédées.

# Changelog — MIRACraft Architecture Foundation

## v1.3 — Audit d'utilité, normalisation et contrôle des pratiques industrielles (2026-12-02)
- Revue individuelle des 43 spécifications initiales et revue de frontière/utilité des 8 spécifications de détail.
- Ajout de l'audit des 51 documents, avec décisions `conserver`, `simplifier`, `phaser`, `différer`, `fusionner` ou `retirer`.
- Uniformisation des métadonnées documentaires et des dates de revue.
- Clarification du lien entre critères d'acceptation et plans de test : un critère n'est pas un test exécuté.
- Ajout des playbooks de valeur documentaire et de vérification des standards.
- Vérification des standards auprès de leurs sources officielles, avec portée et limites ; correction du statut ISO/IEC/IEEE 29148:2018 (90.92 « à réviser », DIS en développement).
- Mise à jour des contrôles documentaires et du glossaire ; aucune décision technique ou de conformité n'est considérée approuvée par la seule revue.
- Revue des 43 spécifications initiales (00–42) et des 8 documents de détail (43–50) ; clarification que ces 8 fichiers sont des découpages documentaires, non de nouveaux services.
- Ajout d'un test d'utilité documentaire : chaque document doit aider à décider, construire ou vérifier ; fusionner ou différer ce qui n'apporte pas de gain distinct.
- Renforcement des playbooks : responsable, entrées/sorties, étapes observables, preuves, récupération et arrêt sûr.
- Ajout des playbooks `specification-value-gate.md` et `standards-review.md`.
- Mise à jour des références officielles : ISO 29148:2018 correctement signalée comme édition publiée à réviser ; ajout d'ISO 9241-210:2019, BPMN 2.0.2, RFC 9700 et RFC 10017.
- Distinction explicite entre normes formelles, spécifications techniques, recommandations, modèles et pratiques architecturales.
- Extension du glossaire pour rendre les termes d'ingénierie courants compréhensibles sans créer de nouveaux modules.
- Correction de l'annexe de glossaire du document 14 : le glossaire commun devient la source de vérité ; le document 14 est sous le seuil de 400 lignes.
- Le rapport de contrôle v1.2 comptera les critères listés dans les spécifications, séparément des ADR, gates de fermeture et décisions visuelles.
- Aucun choix de stack, de fournisseur, de moteur de rendu, de mécanisme avancé ou de niveau de conformité n'est approuvé par cet audit.

## v1.1 — Audit d'utilité, standards, structure documentaire et complexité (2026-12-02)
- Revue exhaustive des spécifications 00–42 : disposition KEEP/SIMPLIFY/PHASE/DEFER/REWRITE et garde-fous d'implémentation ajoutés.
- Ajout de `DOCUMENTATION-STANDARD.md`, `INDUSTRY-STANDARDS-REGISTER.md`, `ARCHITECTURE-AUDIT-v1.1.md`, `GLOSSARY.md` et `DECISION-REGISTER.md`.
- Ajout de modèles ADR, exigences, architecture, playbook et plan de test.
- Ajout de playbooks pour transformer une spécification en tranche de développement, revoir une architecture, livrer une tranche verticale et préparer une release.
- Découpage des spécifications longues collaboration (43–44), ressources (45–46) et Design Systems (47–48), sans dupliquer les critères.
- Normalisation des titres de section des documents hérités et références locales.
- Correction de la portée : la baseline est une couverture documentaire et non une architecture technique terminée ou une readiness de production.
- Standards enregistrés avec leur portée et leurs limites ; aucune conformité globale n'est revendiquée.
- Examen individuel des 43 spécifications sources v1.0 ; verdict et garde-fous ajoutés dans `ARCHITECTURE-AUDIT-v1.1.md`.
- Vérification des standards/pratiques officiels et de leur version ; registre avec limites, périmètre et sources primaires.
- Ajout du standard documentaire, du glossaire, du registre ADR, de templates et de playbooks.
- Ajout de vues C4 logiques pour le contexte, les conteneurs, les composants et un scénario dynamique ; aucun déploiement cloud n’est inventé.
- Découpage des documents longs Collaboration, Assets, Design Systems, Workflow et Publishing pour isoler les responsabilités.
- Simplification explicitée : pas de microservices par défaut, pas d’Event Sourcing global, pas de CRDT/OT universel, pas de flotte multi-agent sans benchmark, pas de marketplace de plugins initiale.
- Critères d’acceptation distingués des tests réellement exécutés ; vérification documentaire automatisée fournie.
- La v1.1 ne déclare aucune conformité ISO/OWASP/WCAG/SLSA/C2PA ni readiness de production.

## v1.0 — Architecture foundation complète
- Ajout des spécifications 26–42 : multi-agent, Model Gateway, runtime/compute, APIs/events, données, sécurité/privacy, observabilité, metering, search, notifications, accessibilité/localisation, extensions, release engineering, analytics, droits/licences/provenance et administration/support.
- Approfondissement des contrats Agent Intelligence et Creative Infrastructure.
- Approfondissement des modèles natifs, sous-systèmes, capacités, collaboration et critères supplémentaires des quatre moteurs prioritaires.
- Mise à jour des fondations produit, plateforme, contrats, sécurité, registre des décisions, README et architecture consolidée.
- Ajout de 18 ADR et de 7 validation gates à résoudre avant la readiness de production.
- La v1.0 ferme la couverture architecturale de haut niveau ; elle ne valide pas les choix techniques, les politiques juridiques, la sécurité en production ni les critères de performance.

## v0.9 — Quality Assurance & Validation System
- `specs/23-quality-assurance-validation-foundation.md` : mission QA, frontières avec Review & Approval, Publishing Preflight et Engineering Quality, Quality Profiles, règles, résultats, findings, exceptions, preuves et limites de l'IA.
- `specs/24-validation-engine-runtime-evidence.md` : Validator Registry, manifests, Validation Planner, Runs, Check Results, Evidence Store, cache, isolation, erreurs et observabilité.
- `specs/25-studio-quality-profiles-conformance.md` : contrôles candidats pour Graphic, Brand, Product Design et Animation ; Engine Conformance Packs et scénarios de validation.
- Product Foundation et Platform Foundation : ajout du domaine Quality Assurance & Validation.
- Studio & Engine Contracts : ajout du Quality Validation Adapter.
- Operation System : les corrections de findings passent par des opérations autorisées et traçables.
- Agent Intelligence : explication et proposition de corrections sans certification IA.
- Creative Infrastructure : exécution des contrôles lourds dans Background Execution Runtime.
- Les quatre moteurs : contrôles spécialisés et limites d'automatisation explicites.
- Collaboration : findings, tâches de revue, rapports et approbations restent distincts.
- Assets et Design Systems : validation de provenance, versions, références et règles explicites.
- Workflow : ajout conceptuel de Quality Gates durables.
- Publishing & Delivery : séparation entre Quality Report et Preflight Report.
- Technical Security : isolation des validators, confidentialité, permissions et audit.
- 3 nouveaux documents, 60 critères `QAV-001` à `QAV-060` et scénarios de validation documentés.
- Les profils, règles obligatoires, seuils, standards, validators IA, rétention et technologies restent des propositions à valider.

## v0.8 — Publishing & Delivery System
- `specs/20-publishing-delivery-foundation.md` : domaine transversal, distinction Export / Publication / Delivery / Handoff, modèles et cycle de vie.
- `specs/21-export-profiles-artifact-build.md` : profils de sortie, preflight, builds, artifacts, packaging et critères PDL-001 à PDL-020.
- `specs/22-publishing-destinations-delivery-governance.md` : destinations, Publication Releases, Delivery Manager, destinataires, accès, révocation, gouvernance et critères PDL-021 à PDL-040.
- Product Foundation et Platform Foundation : Publishing & Delivery ajouté aux domaines transversaux.
- Studio & Engine Contracts : déclaration des profils d'export, outputs, validateurs et fidélité.
- Operation System et Creative Infrastructure : corrélation des builds, packaging et transferts de fond.
- Studio Interoperability : sorties inter-studios et packaging gouverné.
- Technical Security : credentials, destinations autorisées, droits, accès et révocation.
- Collaboration Platform : distinction Handoff / Delivery.
- Asset & Resource Management : provenance et droits des ressources dans les livrables.
- Design System : releases et dépendances dans les packages.
- Workflow Engine : capacités de preflight, build, publication et delivery avec effets externes non atomiques.
- Le besoin de distinguer Export, Publication et Delivery est documenté comme fondation d'architecture proposée.
- Les trois domaines restent séparés de Handoff et de Workflow.
- Les formats concrets, connecteurs, politique d'accès externe, propriété et transfert de droits, planification, quotas et rétention restent à décider.
- Aucun format, fournisseur ou réseau social n'est déclaré pris en charge sans confirmation par un Engine Manifest ou Destination Adapter.

## v0.7 — Creative Workflow & Automation Engine
- `specs/17-creative-workflow-automation-engine.md` : workflow definitions, versions, graphe, nœuds, triggers, bindings, artifacts, Workflow Designer, templates et assistance IA.
- `specs/18-creative-workflow-runtime-governance.md` : état durable des Runs, Human Tasks, sécurité, retries, reprise, compensation, observabilité et critères WF-001 à WF-032.
- `specs/19-creative-workflow-studio-integration.md` : contrats d'intégration, responsabilités des quatre studios et scénarios de validation.
- `00-product-foundation.md` : Workflow & Automation ajouté comme domaine transversal.
- `01-platform-foundation.md` : responsabilités du Workflow Service.
- `02-studio-engine-contracts.md` : Workflow Integration Contract pour capacités et événements déclarés.
- `03-operation-system.md` : corrélation des opérations initiées par un workflow.
- `04-agent-intelligence.md` : assistance IA à la conception sans publication ni privilège implicites.
- `05-creative-infrastructure.md` : distinction Workflow Runtime / Background Execution Runtime.
- `10-studio-interoperability.md` : orchestration inter-studios sans accès aux formats natifs privés.
- `11-technical-security-validation.md` : sécurité, secrets, quotas et contrôles des workflows.
- `12-decisions-and-roadmap.md` : orientation, propositions et décisions ouvertes.
- `13-collaboration-platform.md`, `14-asset-resource-management.md` et `15-design-system-component-management.md` : intégration des workflows aux domaines existants.
- L'approfondissement du Workflow Engine est l'orientation de conception actuelle.
- Les propositions de graphe, nœuds, triggers, runtime et gouvernance restent à valider ; aucun moteur d'orchestration ni choix de stack n'est figé.

## v0.6 — Design System & Component Management approfondi
- `specs/15-design-system-component-management.md` passe en version 0.2.
- Ajout du Design System Manager, Token Editor, Component Editor et Library Browser.
- Ajout des modèles détaillés de tokens, modes, composants, parties, propriétés, variantes, états, slots et instances.
- Ajout des contraintes responsive, règles d'accessibilité, Preview Runtime et validations.
- Ajout du versioning des releases, de l'analyse d'impact et des plans de migration.
- Clarification du contrat d'intégration des adapters Graphic, Brand, Product Design et Animation.
- Critères d'acceptation étendus jusqu'à DSM-035.
- Les couleurs propres à MIRACraft et issues du logo ne s'imposent pas aux Design Systems créés par les utilisateurs.
- Brand publie explicitement les éléments d'identité sélectionnés ; Product Design les mappe vers ses tokens et composants.
- Le code exporté n'est pas la source de vérité du Design System.
- Les propositions d'architecture restent à valider ; aucun format natif ou stack n'est figé.
- `specs/00-product-foundation.md`
- `specs/07-brand-engine.md`
- `specs/08-product-design-engine.md`
- `specs/12-decisions-and-roadmap.md`
- `README.md` et document consolidé.

## v0.5 — Correction de la direction visuelle à partir du logo fourni
- Fond sombre principal OLED pur `#000000`.
- Palette chromatique de MIRACraft limitée exclusivement aux couleurs visibles dans le papillon fourni par l'utilisateur.
- Retrait de la palette candidate précédente, qui comportait des couleurs non dérivées du logo.
- Boutons dark/light sélectionnés selon la fonction, le contexte et le contraste.
- Gradient conique du logo utilisé sur les boutons, avec finesse et précision réglables.
- Aucun halo diffus omniprésent et aucune couleur d'accent arbitraire.
- `specs/16-miracraft-visual-foundation.md` réécrit : échantillons représentatifs extraits des pixels opaques du logo, règles OLED, boutons, gradient, surfaces et critères VIS-001 à VIS-013.
- `specs/00-product-foundation.md` : principes visuels corrigés et distingués des paramètres encore ouverts.
- `specs/12-decisions-and-roadmap.md` : retrait de la proposition chromatique précédente et inscription des décisions utilisateur.
- `specs/15-design-system-component-management.md` : référence visuelle interne corrigée.
- README et document consolidé actualisés.
- Ordre et positions exacts des stops issus du logo.
- Épaisseur et arc du gradient selon les variantes de boutons.
- Animation ou gradient statique par défaut.
- Opacités des surfaces dérivées du reflet clair.
- Existence d'un thème clair global.
- Typographies et règles de contraste finales.

## v0.4 — Design System & Visual Foundation
- `specs/15-design-system-component-management.md` : architecture des Design Systems créés par les utilisateurs, tokens, composants, variantes, releases, bibliothèques, dépendances et critères d'acceptation.
- `specs/16-miracraft-visual-foundation.md` : proposition de palette et de système visuel propre à MIRACraft, explicitement soumise à validation utilisateur.
- Distinction formelle entre Platform Design System de MIRACraft, User-Created Design Systems et Brand Identity Systems.
- Clarification de la relation Brand → Design System → Product Design.
- Rappel des contraintes visuelles déjà communiquées : pas d'indigo imposé comme couleur d'action, boutons dark/light selon le contexte, gradient conique sur les boutons, réglage de finesse/précision, pas de halo omniprésent.
- La palette turquoise/azur/orchidée/rose/corail/ambre est une proposition et non une décision validée.
- Les neutres des thèmes clair et sombre sont également soumis à validation.
- Aucun choix de police ni d'accent dédié aux studios n'est figé.
- `00-product-foundation.md` : principes visuels séparés des valeurs non validées ; distinction des Design Systems ajoutée.
- `07-brand-engine.md` : frontière entre identité de marque et Design Systems clarifiée.
- `08-product-design-engine.md` : intégration du User Design System précisée.
- `12-decisions-and-roadmap.md` : propositions visuelles et décisions ouvertes ajoutées.
- README et document consolidé actualisés.
- Palette finale, gradient exact, boutons concernés, animation, typos, couleurs des studios et tokens visuels finaux.

## v0.3 — Asset & Resource Management
- Ajout de la spécification `14-asset-resource-management.md`.
- Définition des ressources, versions, représentations, dépendances, provenance, droits et adapters.

## v0.2 — Collaboration Platform
- Ajout de la spécification `13-collaboration-platform.md`.
- Définition du modèle individuel, équipe et organisation, collaboration temps réel, commentaires, review, handoff et historique.

## v0.1 — Architecture Foundation initiale
- Première organisation modulaire des fondations produit et des quatre moteurs prioritaires.


## v1.4 — Architecture technique et briques open source

- Ajout d'une proposition de stack React/TypeScript/Vite, NestJS, PostgreSQL/Drizzle, S3-compatible, BullMQ/Valkey et OIDC, avec statut proposé.
- Ajout du catalogue de composants open source, de leurs rôles, licences et limites.
- Ajout des architectures techniques Graphic, Brand, Animation et Product Design.
- Ajout des ADR proposés 019–027 et du plan POC.
- Mise à jour du README, glossaire et statut.
- Les ADR restent non acceptés ; les choix de canvas et de Penpot nécessitent encore des POC.

## v1.4 — précision des briques graphiques et animation

- Ajout de CanvasKit/Skia et Little CMS comme candidats différés, sans les accepter comme stack.
- Ajout de Motion Canvas comme piste code-first et clarification de la licence différente entre Theatre.js core (Apache-2.0) et Studio (AGPL-3.0).
- Clarification du rôle de React Flow, des limites de Penpot comme application séparée et de l'intégration Brand→Graphic.
- Extension des POC Brand et Product Design et séparation de la première tranche motion design du pipeline film complet.

## v1.5 — 3 décembre 2026

- Choix Supabase intégré : Auth, PostgreSQL/RLS, Storage, Realtime, Edge Functions et Queues/pgmq.
- NestJS, Drizzle, BullMQ et Valkey retirés du socle initial par défaut ; conservés comme options conditionnelles.
- Ajout de `specs/56-supabase-backend-integration.md`.
- Ajout de `specs/57-graphic-scene-rendering-and-photo-pipeline.md`.
- Architecture du Graphic Engine clarifiée : graphe spatial typé, effets/masques dédiés, rigs et timeline séparés.
- CanvasKit/Skia précisé comme candidat WebGL2/WASM, pas un éditeur complet ni un WebGPU garanti.
- Correction WebCodecs : encodage/décodage ne fournit pas seul le muxing MP4/WebM.
- Ordre plateformes enregistré : Web → Capacitor iOS/Android → Electron desktop.
- Ajout ADR-028, ADR-029 et ADR-030 ; playbook de mise en place Supabase ajouté.


## v1.6 — Supabase et architecture technique des quatre moteurs (2026-12-03)

- Supabase retenu dans le périmètre Auth, PostgreSQL/RLS, Storage, Realtime, Edge Functions et Queues/pgmq ; worker média/rendu séparé.
- Précisions Supabase ajoutées : RLS vs GRANT, `user_metadata` non fiable pour l'autorisation, JWT `app_metadata` potentiellement obsolète, vues `security_invoker`, fonctions `SECURITY DEFINER`, politiques UPDATE et Storage upsert.
- Supabase CLI 3.4.0+ utilise `config.jsonc` par défaut à l'initialisation ; TOML existant reste supporté.
- Object Versioning Storage est Public Alpha sur file buckets ; S3 ne supporte pas le versioning ; le versioning métier MIRACraft reste indépendant.
- URLs signées et CDN : pas de révocation individuelle, cache TTL séparé, stratégie de retrait urgent à prévoir.
- Graphic : `GraphicDocument` spatial indépendant du renderer ; CanvasKit candidat rendu WebGL2, Paper.js géométrie candidate, Fabric comparatif, Pixi réservé au candidat preview Animation.
- Animation : WebCodecs exige un muxer ; Mediabunny corrigé à MPL-2.0 ; FFmpeg license build audit.
- ML Kit Subject Segmentation Android déclaré beta sans SLA ; aucune dépendance multi-plateforme obligatoire.
- Product Design : React Flow réservé aux graphes ; Penpot confirmé comme application complète, comparée à un éditeur natif DOM/CSS.
- Création des docs TECHNICAL-DECISION-REVIEW, POC PLAN, SOURCES, OPEN SOURCE CATALOG et ROADMAP v1.6.


## v1.7 — Supabase-first et consolidation des quatre moteurs (3 décembre 2026)

- Intégration Supabase précisée : `@supabase/server` pour l'authentification des Edge Function handlers avec les nouvelles clés (`user`/`secret`).
- Ajout de garde-fous : project key dans `apikey`, `verify_jwt = false` uniquement avec validation du handler, variables de clés JSON, privilège `secret` minimisé.
- Limites Edge actualisées : mémoire, CPU, durée murale et absence de bibliothèques Node multithreadées telles que Sharp/libvips.
- Graphic : précision de l'interface sémantique de commandes et du moteur de règles déterministes de composition.
- Brand : délégation explicite du dessin et du rendu au Graphic Engine.
- Animation : séparation spatiale/temporelle, preview PixiJS et pipeline worker FFmpeg/WebCodecs/muxer.
- Product Design : traçabilité brief→sources→exigences→flows→écrans→prototype et provenance des preuves.
- Mise à jour catalogue OSS, recommandation technique, plan POC, roadmap, registre de décisions et sources officielles.


# Architecture technique et preuves


---

## Source : `TECHNICAL-ARCHITECTURE-RECOMMENDATION-v1.7.md`

# MIRACraft — Recommandation d'architecture technique v1.7

**Date :** 3 décembre 2026  
**Revue documentaire :** 3 décembre 2026
**Statut :** Supabase et ordre des plateformes retenus ; frameworks et moteurs créatifs soumis aux ADR/POC  
**Portée :** Web-first, quatre premiers studios, traitement créatif séparé

## 1. Décisions déjà prises

- Supabase pour Auth, PostgreSQL, RLS, Storage, Realtime, Edge Functions et Queues/pgmq, dans le périmètre ADR-028.
- Web en premier ; Capacitor ensuite pour iOS et Android ; Electron plus tard pour desktop (ADR-030).
- Les quatre moteurs initiaux sont Graphic, Brand, Animation et Product Design.
- Brand réutilise le Graphic Engine pour le dessin et le rendu.
- Les documents natifs et opérations restent sous le contrôle de MIRACraft.
- Les documents et moteurs ne sont pas fusionnés dans un format universel unique.

## 2. Recommandation générale

Construire une application Web modulaire et un backend managé Supabase. Conserver les traitements lourds dans des workers conteneurisés qui consomment des jobs Supabase. Les quatre studios partagent le shell, l'identité, les projets, les ressources, les permissions, la collaboration et l'assistant ; chaque studio conserve son modèle natif et son expérience de création.

```text
WEB CLIENT — React + TypeScript + Vite (candidats)
  ├── Shared App Shell / Projects / Assets / Assistant
  ├── Graphic Studio
  ├── Brand Studio
  ├── Animation Studio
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


---

## Source : `TECHNICAL-DECISION-REVIEW-v1.7.md`

# MIRACraft — Revue technique et décision Supabase v1.7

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

- Nouvelles clés Supabase : `sb_publishable_…` / `sb_secret_…` dans `apikey` ; elles ne sont pas des JWT. `@supabase/server` documente `auth: 'user'` ou `auth: 'secret'`. `verify_jwt = false` ne valide pas un appel et doit être accompagné d'une authentification dans le handler. Les clés legacy restent un chemin de compatibilité/migration ; aucune date de retrait n'est présumée sans annonce officielle explicite.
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


---

## Source : `OPEN-SOURCE-COMPONENT-CATALOG-v1.7.md`

# MIRACraft — Catalogue des briques techniques et open source v1.7

**Revue des sources :** 3 décembre 2026  
**Revue documentaire :** 3 décembre 2026
**Statut :** composants candidats ou services retenus ; aucune intégration n'est présumée faite. Les licences doivent être revérifiées sur le tag, package et binaire verrouillés.

## 1. Plateforme backend retenue

| Composant | Nature | Rôle | Statut / limites |
|---|---|---|---|
| Supabase Auth | Service managé | Identité, sessions, OAuth | Retenu par l'utilisateur ; les rôles métier MIRACraft restent dans ses tables. |
| Supabase PostgreSQL | Service managé basé sur PostgreSQL | Données relationnelles, transactions, migrations | Retenu ; le schéma et RLS doivent être sous migrations SQL. |
| Supabase RLS | PostgreSQL | Autorisation ligne par ligne | Obligatoire sur les tables exposées ; GRANT Data API distincts. |
| Supabase Storage | Service managé | Originaux, assets, previews, artifacts | Retenu ; versioning Storage Public Alpha complémentaire, pas source métier. |
| Supabase Realtime | Service managé | Broadcast/Presence | Retenu comme premier transport ; ne remplace pas le stockage durable ou une vraie solution de sync collaborative. |
| Supabase Edge Functions | Runtime géré | Webhooks, actions courtes, création de jobs | Retenu ; utiliser `@supabase/server` (`auth: 'user'` ou `auth: 'secret'`) avec les nouvelles clés ; pas de libvips/Sharp, FFmpeg ou rendu GPU lourd. |
| Supabase Queues / pgmq | Extension PostgreSQL et service | Files durables de messages | Retenu pour le dispatch initial ; consumers idempotents obligatoires. |
| Supabase CLI | Outil | Local, migrations, validation config | Retenu ; version à épingler. CLI 3.4.0+ initialise `config.jsonc`, TOML reste pris en charge. |

Supabase hébergé est un service managé s'appuyant sur des composants open source ; il ne faut pas décrire toute l'offre managée comme une bibliothèque installée dans MIRACraft.

## 2. Frontend et clients

| Brique | Licence de référence | Rôle | Statut |
|---|---|---|---|
| React | MIT | Shell, navigation et surfaces des studios | Base proposée ; POC frontend nécessaire. |
| TypeScript | Apache-2.0 | Types et contrats clients | Base proposée. |
| Vite | MIT | Build et développement Web | Base proposée. |
| `@supabase/supabase-js` | MIT | Client Supabase | Client proposé ; version exacte à épingler. |
| Capacitor | MIT | Enveloppe native mobile iOS/Android | Différé après Web. |
| Electron | MIT | Client desktop | Différé ; appliquer les recommandations de sécurité Electron. |

## 3. Graphic — composition, vectoriel et photo

| Brique | Licence | Rôle limité | Limites et décision |
|---|---|---|---|
| Skia / CanvasKit | BSD-3-Clause (Skia) ; vérifier les fichiers distribués | Renderer 2D WASM, paths, texte, images, paints et surface WebGL | Candidat de rendu, pas éditeur. CanvasKit WebGL est le chemin POC ; WebGPU n'est pas supposé. Gestion explicite de la mémoire WASM. |
| Paper.js | MIT | Paths Bézier et opérations booléennes | Candidat géométrie. Le document MIRACraft reste indépendant du modèle Paper.js. |
| Fabric.js | MIT | Manipulation d'objets et couche d'interaction canvas | Alternative à comparer ; ne pas empiler par défaut avec CanvasKit. |
| PixiJS v8 | MIT | Renderer de scènes 2D et preview Animation | WebGL/WebGL2 recommandé/stable pour la production ; WebGPU est expérimental selon la documentation v8. Pas un éditeur vectoriel/photo complet. |
| libvips | LGPL-2.1-or-later | Redimensionnement, conversion, thumbnails, tuiles et traitements batch | Worker conteneurisé externe. Pas Supabase Edge Functions. |
| Sharp | Apache-2.0 pour Sharp ; dépendance native libvips à auditer | API Node d'accès à libvips | Worker Node externe ; vérifier artefacts natifs et licences transitives. |
| HarfBuzz | MIT avec notices spécifiques possibles | Shaping typographique avancé | Ajouter seulement si la mesure révèle une lacune du shaping navigateur/Skia. |
| VTracer | MIT | Vectorisation raster vers SVG | Point de départ assisté ; nettoyer les chemins. Pas une garantie de logo professionnel. |
| PptxGenJS | MIT | Génération PPTX depuis un SlideDeckDocument | Exporteur, pas éditeur de présentation. |

### Règles Graphic

- `GraphicDocument` est le modèle natif source de vérité ; aucun modèle de renderer ne le remplace.
- CanvasKit/Skia fournit le dessin ; MIRACraft construit l'éditeur, hit testing, outils, historique, sélection et opérations.
- Skia C++ PathOps ne prouve pas que ces fonctions sont exposées dans CanvasKit JS ; le binding ciblé doit être testé.
- Paper.js est une alternative ciblée pour la géométrie si la conversion native est exacte.
- libvips/Sharp opère dans un worker ; les filtres interactifs non destructifs restent dans le pipeline du moteur.

## 4. Brand

| Composant | Rôle | Position |
|---|---|---|
| Graphic Engine MIRACraft | Dessiner, éditer et exporter les logos et applications | Réutilisé ; aucun renderer Brand séparé. |
| Brand Model MIRACraft | Brief, stratégies, directions, logo variants, règles, releases | À construire. |
| Asset & Design System | Polices, palettes, tokens, assets et versions | Réutiliser les domaines transversaux. |

## 5. Animation et vidéo

| Brique | Licence | Rôle | Limites et décision |
|---|---|---|---|
| PixiJS v8 | MIT | Preview et scènes 2D GPU | WebGL/WebGL2 production ; WebGPU expérimental. Timeline, rig et modèle film restent MIRACraft. |
| FFmpeg | LGPL-2.1-or-later par défaut ; composants/options GPL possibles | Encodage, transcodage, muxing, audio et rendu vidéo | Worker conteneurisé ; auditer flags, codecs, binaries et obligations. Ne pas supposer qu'un build tiers est LGPL. |
| WebCodecs | API de navigateur, pas un package OSS | Encode/decode frames/chunks dans le navigateur | Ne fournit pas le muxing MP4/WebM ; codecs différents selon navigateur/appareil. |
| Mediabunny | MPL-2.0 | Lecture/écriture, mux/demux et conteneurs en JavaScript | **Licence corrigée : MPL-2.0, pas MIT.** Vérifier compatibilité codecs et bundle exact. |
| OpenTimelineIO | Apache-2.0 | Échange d'informations de timeline et montage | Format/API d'interchange ; pas document natif de production ni renderer. |
| Motion Canvas | MIT | Animations vectorielles code-first et templates | Outil spécialisé ; ne remplace pas le studio visuel animé. |
| OpenToonz | Modified BSD, composants tiers à examiner | Référence d'animation 2D et pipeline traditionnel | Application native autonome, pas package React. Étudier l'interopérabilité avant intégration. |
| ML Kit Subject Segmentation Android | SDK propriétaire Google Play services ; conditions de service distinctes | Détourage de sujet Android | Beta, sans SLA ni politique de compatibilité ; unbundled, dépend de Play services. Ne pas le choisir comme capacité obligatoire multi-plateforme. |

## 6. Product Design

| Brique | Licence | Rôle | Limites et décision |
|---|---|---|---|
| React Flow / xyflow | MIT | Éditeur de graphes, user flows, nodes/edges | Pas l'éditeur de maquettes UI. |
| Penpot | MPL-2.0 | Application complète de design vectoriel/UI et prototype | Pas un package React. Application autonome à intégrer ou non après POC SSO, permissions, versioning, assets et export. |
| DOM/CSS Runtime MIRACraft | Code MIRACraft | Modèles d'écrans, composants et prototypes interactifs | Option native à comparer avec Penpot ; pas une bibliothèque existante. |

## 7. Ce qui n'est pas retenu au départ

- NestJS comme backend complet parallèle à Supabase.
- Drizzle comme deuxième propriétaire de migrations de schéma.
- BullMQ/Valkey avant preuve que Supabase Queues ne répond pas au besoin.
- PixiJS, Fabric.js, Paper.js et CanvasKit empilés simultanément dans un même renderer sans mesure.
- WebGPU comme prérequis navigateur.
- ML Kit Android comme seul service de détourage.
- Un agent LLM autorisé à écrire directement dans le document sans validation Operation System.

## 8. Règle de sélection et de conformité

Avant adoption permanente : verrouiller tag/package/version, vérifier licence SPDX et licences transitives, produire SBOM, examiner maintenance et vulnérabilités, POC sur fixtures MIRACraft, mesurer CPU/RAM/GPU/latence/bundle, contrôler export et stratégie de sortie. Les modèles IA, poids, fonts, assets, codecs, exécutables FFmpeg et plugins natifs ont des droits distincts du code du wrapper.

## 9. Sources primaires

- Supabase : https://supabase.com/docs/guides/functions/limits ; https://supabase.com/docs/guides/database/postgres/row-level-security ; https://supabase.com/docs/guides/storage/buckets/object-versioning
- Skia / CanvasKit : https://docs.skia.org/docs/user/modules/canvaskit/ ; https://skia.org/docs/user/modules/quickstart/
- Paper.js : https://paperjs.org/reference/pathitem/
- PixiJS : https://pixijs.com/8.x/guides/components/renderers
- libvips : https://www.libvips.org/
- FFmpeg : https://ffmpeg.org/legal.html
- WebCodecs : https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API
- Mediabunny : https://github.com/Vanilagy/mediabunny
- ML Kit : https://developers.google.com/ml-kit/vision/subject-segmentation/android
- Penpot : https://help.penpot.app/technical-guide/developer/architecture/
- React Flow : https://reactflow.dev/

## 11. Frontière Supabase / workers

- Supabase couvre l'identité, les données transactionnelles, RLS, les fichiers, le temps réel, les actions courtes et le dispatch initial des jobs.
- Les Edge Functions ne sont pas le runtime du traitement photo ou vidéo lourd.
- Les workers conteneurisés exécutent libvips/Sharp, FFmpeg, les exports lourds et les modèles de segmentation nécessitant CPU/GPU.
- Supabase Queues/pgmq remplace BullMQ comme file initiale ; ne pas ajouter Valkey par défaut.
- Ajouter un backend généraliste (ex. NestJS) seulement si un besoin mesuré exige un serveur persistant, un protocole spécialisé ou une logique qui ne tient pas dans Supabase + workers.


---

## Source : `TECHNICAL-POC-PLAN-v1.7.md`

# MIRACraft — Plan des preuves techniques v1.7

**Revue documentaire :** 3 décembre 2026
**Statut :** à exécuter avant acceptation des ADR de moteur et avant les premières données privées de production.  
**Principe :** chaque POC doit être reproductible, comparer des alternatives utiles et laisser une décision possible de rejet.

## Règle de preuve

Conserver commit, versions exactes, OS/navigateur/appareil, fixtures, scripts, sorties brutes, mesures p50/p95, erreurs, captures non sensibles, coûts, licences SPDX, dépendances transitives, limites et décision. Définir les appareils et seuils acceptables avant d'exécuter les mesures. Une démo ne constitue pas un benchmark.

## POC-01 — Supabase backend vertical slice

**Question :** Supabase couvre-t-il le backend commun et ses frontières de sécurité pour les volumes de départ ?

**Parcours :** Auth → créer user/org/workspace/project → document Graphic JSON versionné dans PostgreSQL → upload d'un asset dans Storage → créer Job + message Queues → worker conteneurisé traite miniature avec libvips/Sharp → écrire artifact/état → Broadcast privé → rouvrir le document.

**Tests négatifs obligatoires :** utilisateur anonyme, non-membre, membre d'une autre organisation, invité en lecture seule, membre révoqué avec JWT encore valide, rôle insuffisant, tentative de changer owner_id, accès Storage hors bucket, accès channel Broadcast non autorisé, fonction SECURITY DEFINER mal configurée, vue exposée, upsert sans SELECT/UPDATE, job non acquitté, URL signée expirée ou déjà en cache.

**Tests Edge Functions obligatoires :** une fonction `auth: 'user'` via `@supabase/server` refuse l'appel sans JWT utilisateur et n'accède qu'aux lignes RLS autorisées ; une fonction machine `auth: 'secret'` est isolée, la clé secret n'est jamais intégrée dans les bundles ; le project key est transmis via `apikey` et n'est pas interprété comme un JWT dans `Authorization`. Toute configuration `verify_jwt = false` doit être couplée au wrapper/contrôle d'accès du handler.

**Mesures :** latence auth/CRUD, RLS p50/p95, latence Edge Function et durée CPU, débit job, temps worker, taille/temps upload TUS, coût de stockage/egress/Realtime/compute, temps de restauration, redelivery et déduplication.

**Sortie :** RLS tests passent, aucun secret dans les bundles, jobs idempotents, migration locale/staging reproductible. Si Realtime ne tient pas l'édition concurrente, limiter Realtime à transport d'événements et évaluer un sync-server dédié.

## POC-02 — Comparer le renderer Graphic

**Candidats :** CanvasKit/Skia + interactions minimales MIRACraft ; Fabric.js pour l'éditeur objet ; Paper.js seulement pour la géométrie ; ne pas comparer PixiJS comme candidat équivalent de photo/vector editor.

**Fixtures identiques :** logo complexe avec chemins composés, flyer avec texte/photo, document multipage, SVG importé, masques, blending et quelques filtres.

**Tests :** sélection/hit testing, déplacement, resize/rotation, édition de points Bézier, union/intersection/subtraction, texte, chargement fontes, raster/vector combinés, save/reopen, undo/redo, export SVG/PNG/PDF, round-trip import SVG, memory lifecycle WASM/GPU.

**Mesures :** frame-time p50/p95, input-to-render latency, memory CPU/WASM/GPU, temps de chargement, taille du bundle initial et lazy-loaded, export, fuite mémoire session longue. POC doit prouver le binding PathOps et Runtime Effects SkSL du package CanvasKit exact ou les écarter.

## POC-03 — Photo pipeline non destructif

**Parcours :** importer un original → vérifier fichier et checksum → proxy + tuiles → masque vectoriel → réglages/filtres → blending → texture → détourage automatique → correction manuelle → sauvegarder la recette → fermer/réouvrir → exporter depuis source haute résolution.

**Comparer :** renderer GPU pour prévisualisation ; libvips pour tâches serveur ; au moins un adaptateur de segmentation (local ou distant). Tester les mêmes photos sur cheveux, transparences, objets fins, arrière-plans complexes et faible lumière.

**Mesures :** qualité masque (jeu d'évaluation annoté et métrique choisie avant test), temps, RAM/VRAM, taille proxy, écart preview/export, gestion profils couleurs, droits/licence du code et des poids. ML Kit Android reste une option bêta, pas une dépendance obligatoire.

## POC-04 — Animation motion design

**Parcours :** logo motion 5–10 s, vidéo promotionnelle 20–30 s, texte, formes, images, transitions, caméra simple, multi-pistes audio, keyframes et export vidéo.

**Comparer :** preview PixiJS/WebGL2 ; export FFmpeg worker ; WebCodecs + Mediabunny en option locale seulement.

**Mesures :** temps frame, stabilité timeline, frame rate exact, synchronisation audio, codec/container réellement lisible, taille, mémoire, reprise job, annulation, reproductibilité et licence du build FFmpeg.

**Hors portée de ce POC :** preuve complète d'un film manga, rigging avancé, mesh warp, lip-sync et FX complexes. Ces fonctions disposent d'étapes distinctes après le motion design.

## POC-05 — Brand réutilise Graphic

Créer un brief, distinguer source/observation/hypothèse, développer plusieurs directions, construire un logo vectoriel dans Graphic, variantes, palettes et BrandRelease. Utiliser les mêmes assets dans un flyer et un écran Product Design. Modifier la release et vérifier le graphe de dépendances, sans mise à jour silencieuse.

## POC-06 — Product Design : définition → prototype

À partir d'un brief, produire exigences, use cases, diagrammes, user flow, wireframe, écran UI responsive et prototype navigable.

Comparer : Penpot intégré en tant qu'application complète avec SSO/permissions/assets/versioning/handoff ; modèle UI natif DOM/CSS de MIRACraft. React Flow n'est évalué que pour les graphes et user flows. Mesurer effort d'intégration, accessibilité, performance, continuité exigences→écrans et portabilité des documents.

## POC-07 — Plateformes

1. Web : navigateur de bureau et mobile en tant que première cible.
2. Capacitor : seulement ensuite pour iOS et Android ; tester vraies WebViews, mémoire, GPU, fichiers, permissions, uploads, background/foreground et plugins natifs.
3. Electron : plus tard ; vérifier isolation de contexte, Node Integration désactivée, sandbox, validation IPC sender, CSP, update et stockage local.

## Portes de décision

Un ADR n'est accepté que si le POC démontre le besoin, l'adéquation fonctionnelle, les performances sur appareils cibles, l'accessibilité, la sécurité, la licence exacte et les coûts d'exploitation. Si une solution passe le test avec moins de dépendances ou de maintenance, préférer la solution la plus simple.


---

## Source : `ENGINE-IMPLEMENTATION-ROADMAP-v1.7.md`

# MIRACraft — Feuille de route technique des quatre moteurs v1.7

**Revue documentaire :** 3 décembre 2026
**Statut :** ordre de réalisation proposé ; composants et frameworks créatifs restent soumis aux POC.  
**Backend :** Supabase, décision utilisateur ADR-028.  
**Plateformes :** Web → Capacitor iOS/Android → Electron desktop (ADR-030).

## Principes de livraison

- Construire une tranche verticale complète avant d'étendre un moteur.
- Un moteur doit rester utile manuellement avant d'être piloté par IA.
- Le document natif MIRACraft est la source de vérité ; le renderer est interchangeable.
- Un job lourd ne bloque pas l'éditeur ; il rend un résultat versionné et vérifiable.
- Les décisions de dépendances sont prises à partir de POC, pas de préférences ou de tableaux de fonctionnalités seuls.

## Phase 0 — Supabase et application Web minimale

Créer le projet Web React/TypeScript/Vite candidat ; établir Supabase Auth, PostgreSQL, RLS, Storage, Realtime, Edge Functions et Queues/pgmq ; versionner migrations SQL ; configurer les buckets privés ; déployer un worker externe.

**Sortie :** l'utilisateur crée un projet, sauvegarde un document JSON versionné, importe un fichier, déclenche une miniature, suit le job et rouvre le projet. Le compte non membre ne peut rien lire. Les POC RLS, key exposure, TUS et idempotence passent.

## Phase 1 — GraphicDocument indépendant du renderer

Définir schéma versionné, pages/artboards, groupes/calques, shapes, paths, textes, images, références d'assets, masques, pile d'effets, unités et profil couleur. Ajouter serialization, migration et fixtures.

**Sortie :** save/close/reopen ne perd ni ordre, ni géométrie, ni références d'assets.

## Phase 2 — POC renderer et interaction Graphic

Comparer CanvasKit/Skia à Fabric.js sur les mêmes fixtures ; tester Paper.js pour les paths booléens ; mesurer gestion mémoire WASM/GPU. PixiJS ne fait pas partie de ce comparatif Graphic, il est évalué pour Animation.

**Sortie :** ADR-029 accepté après preuve de rendu, sélection, édition, import/export, mémoire et performance sur appareils définis.

## Phase 3 — Graphic vectoriel, typographie et documents

Construire outils de sélection, déplacement, transformation, alignement, guides, snapping, groupes, paths, texte et styles. Ajouter les modèles documentaires : flyer, poster, carte, CV, brochure, carrousel social et document multipage. Construire `SlideDeckDocument` séparé pour présentations et tester PPTX export.

**Sortie :** chaque type prioritaire reste éditable après fermeture/réouverture et passe ses profils d'export.

## Phase 4 — Graphic photo non destructif

Conserver l'original, générer proxy/tiles, construire masks et pile d'effets, réglages colorimétriques, blending, textures, détourage via adaptateur et correction manuelle. Les jobs lourds libvips/Sharp sont dans un worker.

**Sortie :** la source est intacte ; preview et export rejouent la même recette ; qualité du masque est mesurée.

## Phase 5 — Brand sur Graphic

Créer Brand Brief, sources, hypothèses, directions, logo master/variants, palettes, typographies, guidelines et BrandRelease. Réutiliser Graphic pour la création vectorielle et Asset Management pour versions/dépendances.

**Sortie :** une release de marque est réutilisée dans un flyer et un écran Product Design ; une nouvelle release révèle les dépendances sans les modifier automatiquement.

## Phase 6 — Animation Motion Design et promotion

Construire modèle projet/scène/plan, timeline, timebase rationnelle, tracks, clips, texte, formes, images, keyframes, transitions, audio, caméra simple et preview PixiJS. FFmpeg worker pour rendu/encodage de référence ; évaluer WebCodecs + Mediabunny en option.

**Sortie :** produire un logo motion et une vidéo promo courte éditables, reproductibles depuis une révision épinglée.

## Phase 7 — Animation narrative et manga/cartoon

Étendre épisodes, séquences, scènes, plans, storyboards, animatics, personnages, pivots, rigs, squelettes, poses, expressions, morphing, lip-sync, FX procéduraux et compositing. Chaque capacité avancée a son propre POC.

**Sortie :** plusieurs plans réutilisent un même personnage et ses assets sans aplatir le projet en vidéo finale.

## Phase 8 — Product Definition

Brief, sources, recherches, observations, hypothèses, exigences, critères d'acceptation, use cases, architecture de l'information, décisions et liens de traçabilité. Les résultats IA ne sont pas qualifiés de recherche utilisateur réelle sans preuve externe.

**Sortie :** exigences reliées aux cas d'utilisation et aux flows, avec sources identifiables.

## Phase 9 — Product UX/UI et prototypes

Diagrammes/user flows via React Flow ; wireframes, écrans, composants, variantes et prototypage DOM/CSS natif ou Penpot intégré après POC. Vérifier responsive, clavier, accessibilité, liens et états d'interaction.

**Sortie :** un brief est traçable jusqu'à prototype navigable et package de handoff.

## Phase 10 — Plateformes secondaires

Après la maturité Web : Capacitor iOS/Android et plugins Swift/Kotlin si besoin natif démontré. Electron desktop ensuite ; pas de Capacitor desktop. Electron doit utiliser context isolation, sandbox, Node integration désactivée, CSP stricte et IPC validé.

## Garde-fous

- Aucun objectif 60 FPS sans appareils, scènes et mesures établis.
- Aucun engagement de parité Photoshop/Illustrator avant profils de capacité et tests de régression.
- Aucun rendu lourd dans Edge Functions.
- Pas d'empilement automatique de plusieurs bibliothèques canvas.
- Les licences des packages, fonts, modèles, codecs et binaires sont vérifiées séparément.


---

## Source : `TECHNICAL-RESEARCH-SOURCES-v1.7.md`

# MIRACraft — Sources techniques primaires v1.7

**Consultation :** 3 décembre 2026.  
**Usage :** sources pour confirmer statuts, limitations, licences et interfaces. Les versions et licences sont à revérifier au verrouillage de dépendance.

## Supabase — changelog et CLI

- Supabase Changelog : https://supabase.com/changelog.md
- CLI config formats ; `config.jsonc` / version CLI : https://supabase.com/docs/guides/local-development/cli/config-formats
- CLI config validation/convert : https://supabase.com/docs/reference/cli/supabase-config
- Gestion config/secrets : https://supabase.com/docs/guides/local-development/managing-config

## Supabase — backend, sécurité et données

- Edge Functions limits : https://supabase.com/docs/guides/functions/limits
- Secure Data / Data API : https://supabase.com/docs/guides/database/secure-data
- Publishable/secret API key migration and `@supabase/server` Edge auth modes : https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
- Edge Functions limits : https://supabase.com/docs/guides/functions/limits
- Row Level Security : https://supabase.com/docs/guides/database/postgres/row-level-security
- User metadata and claims : https://supabase.com/docs/guides/auth/users
- Storage Access Control / upsert policies : https://supabase.com/docs/guides/storage/security/access-control
- Realtime Broadcast / Postgres Changes : https://supabase.com/docs/guides/realtime/subscribing-to-database-changes
- Realtime authorization : https://supabase.com/docs/guides/realtime/authorization
- Queues overview : https://supabase.com/docs/guides/queues
- PGMQ : https://supabase.com/docs/guides/queues/pgmq

## Supabase — Storage

- S3 compatibility and versioning semantics : https://supabase.com/docs/guides/storage/s3/compatibility
- Object versioning (Public Alpha) : https://supabase.com/docs/guides/storage/buckets/object-versioning
- Resumable TUS uploads : https://supabase.com/docs/guides/storage/uploads/resumable-uploads
- Serving assets / signed URLs : https://supabase.com/docs/guides/storage/serving/downloads
- Smart CDN and signed URL cache behavior : https://supabase.com/docs/guides/storage/cdn/smart-cdn
- URL signing keys : https://supabase.com/docs/guides/storage/security/signing-keys

## Graphic — Skia, CanvasKit, vector geometry and raster

- CanvasKit overview : https://docs.skia.org/docs/user/modules/canvaskit/
- CanvasKit quickstart / WebGL / WASM object lifecycle : https://skia.org/docs/user/modules/quickstart/
- Skia PathOps C++ header : https://github.com/google/skia/blob/main/include/pathops/SkPathOps.h
- SkSL : https://docs.skia.org/docs/user/sksl/
- Paper.js PathItem boolean operations : https://paperjs.org/reference/pathitem/
- Paper.js license : https://paperjs.org/license/
- Fabric.js repository : https://github.com/fabricjs/fabric.js
- PixiJS v8 renderer status : https://pixijs.com/8.x/guides/components/renderers
- libvips : https://www.libvips.org/
- Sharp : https://sharp.pixelplumbing.com/

## Animation / video / subject segmentation

- FFmpeg legal and licensing notes : https://ffmpeg.org/legal.html
- WebCodecs API and muxing/demuxing limits : https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API
- Mediabunny README and license : https://github.com/Vanilagy/mediabunny
- Mediabunny supported formats/codecs : https://mediabunny.dev/guide/supported-formats-and-codecs
- OpenTimelineIO : https://github.com/AcademySoftwareFoundation/OpenTimelineIO
- ML Kit Subject Segmentation Android : https://developers.google.com/ml-kit/vision/subject-segmentation/android

## Product Design / documents

- Penpot architecture : https://help.penpot.app/technical-guide/developer/architecture/
- Penpot repository and license : https://github.com/penpot/penpot
- React Flow : https://reactflow.dev/
- xyflow repository : https://github.com/xyflow/xyflow
- PptxGenJS : https://github.com/gitbrent/PptxGenJS

## Plateformes

- Capacitor documentation : https://capacitorjs.com/docs
- Electron security : https://www.electronjs.org/docs/latest/tutorial/security
- Electron context isolation : https://www.electronjs.org/docs/latest/tutorial/context-isolation

## Corrections de recherche appliquées

- Supabase Object Versioning est actuellement Public Alpha pour les file buckets ; S3 compatibility ne prend pas en charge le versioning. Les deux assertions ne doivent pas être confondues.
- Mediabunny est sous MPL-2.0, pas MIT.
- FFmpeg est LGPL-2.1-or-later par défaut ; les composants/options GPL peuvent changer le statut du build.
- ML Kit Subject Segmentation Android est Beta, unbundled, nécessite Android API 24+ et Google Play services, sans SLA ni garantie de compatibilité.
- WebCodecs ne fournit pas à lui seul le muxing MP4/WebM.
- PixiJS v8 recommande WebGL/WebGL2 pour production ; WebGPU demeure expérimental dans la documentation consultée.
- CLI Supabase 3.4.0+ initialise `config.jsonc`, tandis que les anciens `config.toml` restent supportés.

**Règle :** la source primaire est la documentation ou le fichier LICENCE du tag exact. Les pages marketing, réponses d'IA et anciens catalogues ne prouvent ni l'API ni la licence du binaire effectivement utilisé.

## Supabase API key / Edge Function corrections — 3 December 2026

- New project keys are sent via `apikey`; they are not JWTs. The built-in Edge `verify_jwt` check only understands legacy JWT keys.
- Supabase documents `@supabase/server` with `withSupabase({ auth: 'user' })` for user calls and `auth: 'secret'` for trusted machine calls. `verify_jwt = false` is paired with SDK/handler authentication, never used alone.
- Edge environment variables `SUPABASE_PUBLISHABLE_KEYS` and `SUPABASE_SECRET_KEYS` contain JSON maps keyed by key name.
- Hosted Edge runtime limits: 256 MB memory; 2 s CPU; wall-clock 150 s Free / 400 s paid; 150 s request idle timeout; multithreaded Node packages such as libvips/Sharp unsupported.
- Object versioning is Public Alpha (updated Nov 25, 2026); do not make it MIRACraft's business version source of truth.
- CDN cache TTL and signed-token expiry are separate; signed URL access is not individually revocable.

Primary sources:
- https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
- https://supabase.com/docs/guides/functions/limits
- https://supabase.com/docs/guides/storage/buckets/object-versioning
- https://supabase.com/docs/guides/storage/cdn/smart-cdn
- https://supabase.com/docs/guides/storage/serving/downloads


# Spécifications canoniques


---

## Source : `specs/00-product-foundation.md`

# MIRACraft — Product Foundation

**Version :** 0.4
**Document :** `00-product-foundation.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Fondation produit et exigences
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Comment lire ce document

Ce document établit le vocabulaire, les responsabilités et les frontières architecturales de MIRACraft. Il ne constitue pas encore une spécification technique finale ni un choix de technologies.

Les formulations sont classées ainsi :

- **Décision retenue** : principe explicitement accepté dans la vision actuelle.
- **Proposition d'architecture** : organisation recommandée pour rendre la vision réalisable ; elle reste révisable.
- **À décider** : question qui nécessite une décision produit ou technique ultérieure.

Le document distingue systématiquement :

1. le **Studio**, qui représente l'environnement de travail spécialisé ;
2. le **Creative Engine**, qui porte les capacités réelles de création et de manipulation ;
3. l'**Agent Intelligence**, qui comprend, planifie et propose des opérations ;
4. la **Platform Foundation**, qui fournit les services partagés.

Une interface ne constitue pas à elle seule un moteur. Une génération IA ne remplace pas un système de création éditable.


## 2. Vision et positionnement produit

### 2.1. Vision

MIRACraft est une plateforme SaaS de conception et de création assistée par intelligence artificielle. Elle permet de concevoir des projets complexes dans différentes disciplines tout en conservant la maîtrise humaine, la structure éditable et la possibilité de reprendre le travail à tout moment.

### 2.2. Proposition de valeur

MIRACraft doit réunir dans un environnement cohérent :

- des studios spécialisés par discipline ;
- de véritables moteurs de création, et non de simples interfaces de génération ;
- une intelligence capable de comprendre le contexte d'un projet et d'assister des tâches précises ;
- des documents natifs structurés et modifiables ;
- des ressources réutilisables entre studios ;
- des opérations traçables, contrôlables et réversibles lorsque la nature de l'opération le permet.

### 2.3. Priorité de conception actuelle

Les quatre studios à spécifier en profondeur en premier sont :

1. **Graphic Studio** — création graphique, illustration, vectoriel, composition et édition visuelle.
2. **Brand Studio** — identité de marque, systèmes visuels, chartes et ressources de marque.
3. **Product Design Studio** — conception de produits numériques, architecture, parcours, interfaces et prototypes.
4. **Animation Studio** — scènes, personnages, rigging, animation 2D, timeline et rendu.

D'autres disciplines pourront rejoindre la plateforme. Elles ne doivent pas détourner la conception détaillée de ces quatre moteurs prioritaires.

### 2.4. Principes non négociables

- **Maîtrise humaine :** l'utilisateur garde le contrôle des décisions et du résultat.
- **Éditabilité :** une création ne se réduit pas à son export final.
- **Spécialisation :** chaque discipline conserve ses outils, son modèle documentaire et ses interactions propres.
- **Interopérabilité :** les studios peuvent réutiliser des ressources sans uniformiser artificiellement leurs formats natifs.
- **IA découplée :** les agents ne sont pas les moteurs de création.
- **Exécution contrôlée :** les opérations passent par des capacités explicites, validées et traçables.
- **Évolutivité :** un nouveau studio doit pouvoir être ajouté sans réécrire le socle commun.
- **Réversibilité :** l'historique et les mécanismes d'annulation doivent être conçus dès le départ.
- **Collaboration native :** MIRACraft prend en charge le travail individuel, en équipe et en organisation, avec commentaires/annotations, édition simultanée, revue/validation, handoff et historique des contributions.


## 3. Modèle conceptuel de la plateforme

### 3.1. Les quatre notions centrales

| Notion | Définition | Ce qu'elle ne doit pas devenir |
|---|---|---|
| Platform | Services transversaux, identité, projets, ressources, sécurité et navigation | Un éditeur universel qui impose les mêmes concepts à toutes les disciplines |
| Studio | Environnement spécialisé qui rassemble workflow, interface, outils et capacités d'une discipline | Une simple page de présentation ou une collection de prompts |
| Creative Engine | Système qui crée, lit, transforme, valide, affiche et exporte les documents natifs | Un wrapper autour d'un modèle IA |
| Agent Intelligence | Compréhension, planification, sélection des capacités, proposition et évaluation | Un système qui modifie directement les documents sans passer par les moteurs |

### 3.2. Espaces de l'expérience

**A. Home / Creative Workspace**

Point d'entrée global : projets récents, projets épinglés, espaces de travail, ressources, activité et accès à la création.

**B. Studio Hub**

Espace de découverte des studios. Il présente les disciplines, leurs capacités, les types de projets possibles et les projets existants associés.

**C. Studio Workspace**

Environnement de création spécialisé. Son organisation dépend du moteur : canvas et calques pour le graphique, système de marque pour Brand, artefacts et prototype pour Product Design, scène et timeline pour Animation.

**D. Assistant contextuel**

Assistance attachée au projet et au studio actifs. L'assistant doit connaître le document, la sélection, les ressources et les capacités disponibles dans le contexte courant. Il ne doit pas être un chatbot générique déconnecté du travail.

### 3.3. Conventions communes sans uniformisation des éditeurs

Les studios peuvent partager :

- navigation générale et changement de studio ;
- gestion du projet, sauvegarde et historique ;
- accès aux ressources ;
- raccourcis et conventions clavier communes ;
- centre de notifications et état des tâches ;
- assistance contextuelle ;
- système d'opérations et de validation ;
- collaboration, commentaires, revue et notifications selon les capacités du document ;
- règles d'accessibilité et principes visuels.

Ils ne sont pas obligés de partager :

- la disposition exacte des panneaux ;
- le modèle de document ;
- le viewport ou la surface de travail ;
- la timeline, la scène, la hiérarchie ou les inspecteurs ;
- les outils spécialisés et leurs interactions.

### 3.4. Principes visuels actuellement retenus

- Le fond principal sombre de MIRACraft est le noir OLED pur `#000000`.
- La palette chromatique de la plateforme doit provenir exclusivement des couleurs visibles dans le papillon fourni par l'utilisateur.
- Ne pas ajouter de palette d'accent arbitraire ni imposer l'indigo.
- Employer des boutons dark ou light selon leur rôle, leur surface et le contraste nécessaire.
- Utiliser le gradient conique issu du logo sur les boutons comme signature visuelle ; sa finesse et sa précision doivent être réglables.
- Éviter de transformer le gradient en halo décoratif omniprésent.
- Les variations de surface sur le fond OLED peuvent utiliser des transparences du reflet clair échantillonné dans le logo, plutôt qu'une gamme arbitraire de gris ou de bleus-noirs.
- Garder les conventions d'accessibilité : focus visible, contrastes mesurés, cibles tactiles, navigation clavier et réduction des animations.

Ces contraintes sont retenues. Les échantillons chromatiques du logo sont documentés dans `16-miracraft-visual-foundation.md`. L'ordre et la position exacts des stops, les opacités, la typographie et l'existence d'un thème clair global restent à préciser.

### 3.4 bis. Conception centrée sur l'utilisateur

Les parcours et interfaces de MIRACraft doivent être élaborés à partir des tâches, contextes et capacités des personnes qui les utilisent, puis évalués avec des utilisateurs représentatifs. ISO 9241-210:2019 est une référence de processus pour la conception centrée sur l'humain ; elle ne remplace pas les observations ni les tests utilisateurs. WCAG 2.2 est traité séparément dans `36-accessibility-localization-experience-standards.md`.

### 3.5. Design Systems : séparation des responsabilités

MIRACraft distingue trois domaines :

- **Platform Design System** : système interne de l'application MIRACraft, gouverné par l'équipe produit et soumis aux contraintes visuelles de `16-miracraft-visual-foundation.md`.
- **User-Created Design Systems** : tokens, composants, variantes, états, modes, bibliothèques et règles créés par les utilisateurs pour leurs propres produits. Ils restent libres de leur identité chromatique ; les contraintes du logo MIRACraft ne leur sont pas imposées.
- **Brand Identity Systems** : identités de marque produites dans Brand Studio, qui peuvent publier des valeurs et ressources sélectionnées vers un Design System utilisateur.

Ces domaines échangent des valeurs et ressources par des contrats explicites, sans se confondre. Voir `15-design-system-component-management.md`.


## 4. Architecture fonctionnelle globale

### 4.1. Domaines de responsabilité

| Domaine | Responsabilité principale |
|---|---|
| Experience Platform | Shell applicatif, navigation, workspace, surfaces d'interface et design system |
| Studio Layer | Parcours métier, commandes, panneaux, règles d'interaction et composition de chaque studio |
| Creative Engine Layer | Modèles natifs, opérations métier, calculs, rendu et validation propres à chaque discipline |
| Agent Intelligence Layer | Compréhension, contexte, planification, sélection de capacités, politiques et évaluation |
| Creative Infrastructure | Exécution interactive, tâches de fond, rendu, conversion, import et export |
| Shared Platform Foundation | Identité, organisations, projets, ressources, stockage, permissions, historique et audit |
| Collaboration Platform | Présence, synchronisation, commentaires, revue, handoff, activité et sessions |
| Creative Workflow & Automation | Définitions, versions, déclencheurs, contrôle de flux, exécution durable et coordination inter-studios |
| Publishing & Delivery | Preflight, builds, artifacts, packages, publications, destinations et livraisons contrôlées |

### 4.2. Relations entre domaines

```mermaid
flowchart TB
    EXP[Experience Platform]
    ST[Studio Layer]
    EN[Creative Engine Layer]
    AI[Agent Intelligence]
    RT[Creative Infrastructure]
    PF[Shared Platform Foundation]
    WF[Creative Workflow & Automation]
    PD[Publishing & Delivery]
    EXP --> ST
    ST --> EN
    AI -->|propose des opérations| OP
    EN --> RT
    EN -->|événements de domaine| WF
    ST --> PF
    EN --> PF
    AI --> PF
    WF -->|orchestre les capacités déclarées| OP
    OP[Operation System]
    WF --> OP
    OP --> EN
    WF --> RT
    WF --> PF
    PD --> RT
    PD --> PF
    PD --> EN
    RT --> PF
```

Le schéma représente des relations logiques, pas une topologie de déploiement.

### 4.3. Règle de dépendance

Les studios et moteurs peuvent appeler les services communs. Les services communs ne doivent pas dépendre des détails internes d'un studio particulier. L'intelligence utilise des contrats de capacités et ne doit pas accéder directement aux structures internes de stockage ou manipuler arbitrairement le document.

### 4.4. Creative Workflow & Automation

**Proposition d'architecture :** ajouter un domaine transversal `Creative Workflow & Automation Engine`. Il permet de définir, versionner et orchestrer des processus qui enchaînent des capacités déclarées par les studios et services communs.

Ce domaine ne remplace ni Agent Intelligence, ni Operation System, ni les Creative Engines. Il orchestre le contrôle de flux ; les moteurs exécutent les opérations métier et restent propriétaires de leurs documents natifs. Les définitions, le runtime et les intégrations sont détaillés dans `17-creative-workflow-automation-engine.md`, `18-creative-workflow-runtime-governance.md` et `19-creative-workflow-studio-integration.md`.


## 5. Publishing & Delivery

**Proposition d'architecture :** un domaine transversal transforme les révisions natives en artifacts et packages traçables, puis permet de les exporter, publier ou livrer selon des permissions et politiques explicites.

Les trois actions sont distinctes :

- Export : produire un fichier ou package à partir d'une révision et d'un profil précis.
- Publication : rendre un artifact accessible sur une destination avec une visibilité et un cycle de vie définis.
- Delivery : remettre des livrables déterminés à des destinataires avec des droits d'accès précis.

Le Handoff de Collaboration Platform reste la transmission de responsabilité ou de travail. Il n'est pas un synonyme de Delivery. Les documents 20 à 22 définissent les modèles, profils, builds, destinations et gouvernance.


## 6. Quality Assurance & Validation

**Orientation de conception à valider :** MIRACraft ajoute un domaine transversal `Quality Assurance & Validation` pour évaluer les documents natifs, dépendances et artifacts selon des Quality Profiles contextuels. Il ne crée pas de score universel de qualité et ne remplace ni Review & Approval, ni Publishing Preflight, ni les tests d'ingénierie des moteurs.

Les contrôles déterministes, heuristiques, assistés par IA et humains doivent être identifiés séparément. Les Creative Engines possèdent la sémantique de leurs documents et déclarent leurs validators ; la plateforme planifie les Runs, applique les politiques, conserve les preuves et produit les rapports.

Voir `23-quality-assurance-validation-foundation.md`, `24-validation-engine-runtime-evidence.md` et `25-studio-quality-profiles-conformance.md`.

## 7. Architecture Foundation v1.0

La baseline v1.0 rassemble les domaines transversaux nécessaires à la plateforme : Agent Intelligence, Model Gateway, Runtime/Compute, API/Event, Data Lifecycle, Security/Privacy, Observability, Metering/Entitlements, Search, Notifications, Accessibility/Localization, Extensions, Release Engineering et Product Analytics.

Cette clôture signifie que les domaines, responsabilités et décisions ouvertes sont cartographiés. Elle ne signifie ni que tous les comportements sont validés par des utilisateurs, ni que la stack, les fournisseurs, les formats ou les seuils de production sont choisis. Voir `40-architecture-closure-implementation-readiness.md`.

## 8. Gouvernance des droits et opérations de plateforme

La plateforme conserve la provenance, les déclarations de droits, les licences, les restrictions et les preuves attachées aux ressources et livrables. Elle distingue les droits d'utilisation des droits de propriété, et le rôle de propriétaire d'un compte de celui de titulaire d'un droit. Les actions de support et d'administration du service sont séparées des droits d'accès aux créations privées.

Voir `41-ip-rights-licensing-creative-provenance.md` et `42-platform-admin-support-trust-operations.md`. Ces documents définissent les contrôles techniques possibles, pas une décision juridique universelle.

## Garde-fous d'utilité issus de la revue

- La vision produit n'est pas une liste d'engagements de livraison. Chaque capacité doit être reliée à un parcours utilisateur, à un problème observé et à une preuve d'usage attendue.
- Le périmètre des quatre studios doit être découpé en capacités MVP, capacités ultérieures et éléments explicitement exclus.
- Le modèle « plateforme commune + moteurs spécialisés » est une direction d'architecture ; il ne justifie pas de créer un service indépendant pour chaque domaine.
- Les exigences produit doivent suivre le modèle de traçabilité défini dans `DOCUMENTATION-STANDARD.md` et `templates/REQUIREMENT-TEMPLATE.md`.

## Référentiels industriels applicables

ISO/IEC/IEEE 29148:2018 (ingénierie des exigences) ; ISO/IEC 25010:2023 (modèle de qualité produit) ; arc42 (documentation d’architecture, pratique).

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.


---

## Source : `specs/01-platform-foundation.md`

# MIRACraft — Platform Foundation

**Version :** 0.3  
**Document :** `01-platform-foundation.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de fondation ou contrat de plateforme
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Platform Foundation

### 1.1. Identité, espaces et permissions

Responsabilités :

- comptes et profils utilisateurs ;
- espaces personnels, organisations, Workspaces et équipes ;
- memberships, rôles et permissions contextuelles ;
- partage des projets et ressources ;
- séparation stricte des données entre espaces et organisations ;
- présence, sessions collaboratives et révocation d'accès ;
- journalisation des actions sensibles.

**Décision produit retenue :** MIRACraft prend en charge le travail individuel, le travail en équipe et le travail dans des organisations. Les interactions souhaitées sont les commentaires/annotations, l'édition simultanée, la revue/validation, le handoff et l'historique des contributions.

**Proposition d'architecture :** un domaine transversal `Collaboration Platform` fournit ces capacités aux quatre studios prioritaires via des contrats communs et des adaptateurs propres à chaque moteur.

**À décider :** hiérarchie exacte des espaces, propriété juridique des créations, politique d'invités externes, fonctionnement hors ligne, catalogue final de permissions et modèle commercial multi-utilisateur. Voir `13-collaboration-platform.md`.

### 1.2. Project Service

Le projet est l'enveloppe de cycle de vie. Il relie l'utilisateur, le studio, le document natif, les ressources, les versions et les exports.

Métadonnées conceptuelles minimales :

- `project_id` ;
- `workspace_id` ;
- `created_by_user_id` ;
- référence de propriété (`owner_subject`) lorsque le modèle de propriété sera décidé ;
- responsable opérationnel éventuel (`current_responsible_id`) ;
- `studio_id` ;
- `document_type` ;
- `document_schema_version` ;
- `title` et métadonnées descriptives ;
- `created_at`, `updated_at` ;
- `current_revision_id` ;
- statut du projet et politique de partage (`sharing_policy_id` ou mécanisme équivalent).

Le créateur initial, le propriétaire, le responsable opérationnel et les collaborateurs autorisés sont des notions distinctes. Ne pas les regrouper dans un unique champ `owner_id`.

Un projet possède un Workspace de rattachement principal. Il peut être partagé avec d'autres utilisateurs ou équipes sans duplication, selon les autorisations applicables. Le modèle relationnel détaillé est spécifié dans `13-collaboration-platform.md`.

Le projet ne doit pas stocker dans son enveloppe un schéma universel qui prétend décrire tous les objets graphiques, musicaux, produits ou animés.

### 1.3. Document Model

Chaque Creative Engine possède son modèle natif. L'enveloppe commune référence ce document et gère son cycle de vie.

```text
MIRACraft Project
├── Project Metadata
├── Studio Reference
├── Native Document
│   ├── Engine ID
│   ├── Document Type
│   ├── Schema Version
│   └── Engine-owned Structure
├── Resource References
├── Revision History
├── Operation History
└── Export Records
```

Un moteur reste propriétaire de la sémantique de son document. Les autres modules ne doivent pas modifier directement sa structure interne.

### 1.4. Shared Asset & Resource System

Le `Asset & Resource Management System` gère l'identité, l'ingestion, les métadonnées, les versions, les représentations, les dépendances, la provenance, les droits déclarés, le partage et le cycle de vie des ressources réutilisables.

Il distingue :

- `Resource` : enveloppe logique stable d'un élément géré ;
- `Asset` : ressource de contenu (image, vecteur, police, son, personnage, etc.) ;
- `Native Document` : document éditable appartenant à un Creative Engine ;
- `Resource Version` : version immuable du contenu ;
- `Representation` : miniature, aperçu, proxy, conversion ou dérivé ;
- `Resource Reference` : lien versionné depuis un projet ou document ;
- `Dependency` : relation indiquant qu'un document ou une ressource dépend d'un autre élément.

Le système prend en charge une classification extensible : raster/photo, vector/illustration, typography, brand resources, UI resources, character/motion, audio/video, 3D/spatial, documents/références et résultats générés.

**Principes proposés :**

- identité de ressource distincte des fichiers et emplacements physiques ;
- versions publiées immuables ;
- références épinglées à une version précise par défaut ;
- mises à jour des ressources sans modification silencieuse des projets consommateurs ;
- conservation de la provenance et des droits d'utilisation connus, sans inventer les informations inconnues ;
- graphe de dépendances et analyse d'impact avant mise à jour incompatible ou suppression ;
- ingestion contrôlée avec quarantaine, validation, extraction et génération asynchrone des représentations ;
- permissions distinctes pour découvrir, prévisualiser, télécharger, utiliser, modifier, partager et supprimer.

Un moteur consomme et publie les ressources via son `Resource Adapter`. Il reste propriétaire de la sémantique de ses documents natifs et des conversions métier qu'il exécute.

La spécification détaillée, les modèles conceptuels, le cycle d'ingestion, les droits, les contrats moteurs et les critères `RES-001` à `RES-025` sont définis dans `14-asset-resource-management.md`.

### 1.5. Storage & Media Infrastructure

Le stockage physique est abstrait derrière le Resource Service. Les identifiants métier ne doivent pas exposer de chemins physiques ou d'URLs permanentes.

Séparer conceptuellement :

- stockage des métadonnées et relations ;
- stockage des fichiers sources ;
- stockage des aperçus et dérivés ;
- fichiers temporaires et caches ;
- résultats des tâches de rendu et d'export.

Le choix des fournisseurs et technologies est **à décider** après les besoins de volumétrie, de latence, de coût et de traitement. Les règles d'ingestion, de représentation, de cache, de déduplication et de sécurité des fichiers sont détaillées dans `14-asset-resource-management.md`.

### 1.6. History & Revision Service

Le système doit pouvoir retrouver les états antérieurs d'un projet et expliquer les changements.

Concepts à distinguer :

- **Revision :** état cohérent du document à un instant donné ;
- **Operation :** action ou transformation qui modifie un document ;
- **Snapshot :** copie d'état servant à accélérer la restauration ;
- **Undo / Redo :** mécanisme propre au moteur, exposé via un contrat commun ;
- **Audit event :** trace de qui a demandé, autorisé ou exécuté une action ;
- **Activity event :** événement significatif destiné au flux d'activité des collaborateurs.

Toutes les opérations ne sont pas nécessairement annulables par une simple inversion. Le moteur doit déclarer sa stratégie : opération inverse, restauration de snapshot, compensation ou absence d'annulation garantie.

En contexte collaboratif, l'Undo d'un utilisateur ne doit pas effacer les modifications indépendantes d'un autre. Les annulations multi-utilisateurs reposent sur des opérations compensatoires ou une stratégie déclarée par le moteur. Distinguer Operation History, Version History, Activity Feed et Audit Log.

Pour les contrats détaillés de présence, synchronisation, commentaires, revue et handoff, voir `13-collaboration-platform.md`.

### 1.7. Workflow Service

**Proposition d'architecture :** la Platform Foundation héberge ou expose un domaine `Creative Workflow & Automation` chargé du registre des définitions, des versions publiées, des déclencheurs, des Runs, des Human Tasks, de l'état durable, des politiques et de l'audit.

Le Workflow Service référence les projets, documents, ressources, Design System releases, opérations, jobs et événements existants. Il ne copie pas leurs modèles natifs et ne contourne pas les services propriétaires. Les détails sont définis dans les spécifications 17 à 19.


### 1.8. Publishing & Delivery Service

**Proposition d'architecture :** un domaine `Publishing & Delivery` gère les profils de sortie, preflight reports, Artifact Builds, artifacts, packages, publications, releases, destinataires et livraisons.

Le projet conserve la référence à ses documents natifs et révisions. Les artifacts sont des résultats immuables liés à une révision source et à des versions de dépendances épinglées ; ils ne remplacent pas le document natif.

Le service distingue :

- `Export` : création d'artifacts ou de packages privés ;
- `Publication` : mise à disposition d'une release sur une destination ;
- `Delivery` : remise contrôlée à un ou plusieurs destinataires ;
- `Handoff` : transfert de responsabilité ou de travail, défini par Collaboration Platform.

Le moteur reste propriétaire du rendu sémantique. Le Background Execution Runtime exécute les builds et transferts longs. Les Destination Adapters communiquent avec les systèmes autorisés. Les détails et critères `PDL-001` à `PDL-040` figurent dans `20-publishing-delivery-foundation.md`, `21-export-profiles-artifact-build.md` et `22-publishing-destinations-delivery-governance.md`.


## Quality Assurance & Validation — responsabilité proposée

La plateforme orchestre les Quality Profiles, Validation Runs, rapports, findings, preuves et exceptions. Les règles métier propres aux documents restent dans les adapters des Creative Engines. Le QA ne remplace pas le preflight d'export ni la validation humaine. Les détails sont dans les spécifications 23 à 25.

## 3. Domaines partagés complémentaires

Le Platform Foundation s'intègre aussi à :

- Model Gateway et Agent Runtime pour les tâches IA contrôlées ;
- API/Event Architecture pour contrats inter-domaines ;
- Data Lifecycle pour source de vérité, classification, rétention et suppression ;
- Security & Privacy pour identité, secrets, scopes et isolation tenant ;
- Observability pour traces, métriques et incidents ;
- Metering & Entitlements pour quotas et droits d'usage ;
- Search & Discovery pour index dérivés soumis aux permissions ;
- Notifications pour événements actionnables ;
- Product Analytics pour mesures minimisées et séparées des audits.

Ces domaines ne doivent pas devenir une collection de tables centrales sans propriétaire. Chaque donnée a un domaine source de vérité, un contrat et un cycle de vie.

## 4. Droits, provenance et administration

Le Resource System référence les droits et la provenance des versions de ressources ; Publishing & Delivery peut demander un Rights Preflight adapté au contexte d'usage. Les droits inconnus doivent rester inconnus et ne pas être considérés comme une autorisation implicite.

Les opérations internes de support, diagnostic, administration, modération et accès d'urgence sont gouvernées par un domaine distinct. Les rôles d'administration plateforme ne donnent pas automatiquement accès aux documents natifs privés.

Références : `41-ip-rights-licensing-creative-provenance.md` et `42-platform-admin-support-trust-operations.md`.

## Garde-fous de réalisation

- Les domaines listés ici sont des frontières logiques et des propriétaires de données, pas une liste de microservices à déployer.
- Pour le premier produit, privilégier une base transactionnelle cohérente et des modules clairement séparés ; les index, caches et projections restent dérivés.
- Ne créer une abstraction de service que lorsqu'un contrat est partagé par au moins deux usages réels ou qu'une séparation apporte une valeur mesurable.


---

## Source : `specs/02-studio-engine-contracts.md`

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


---

## Source : `specs/03-operation-system.md`

# MIRACraft — Operation System

**Version :** 0.2  
**Document :** `03-operation-system.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de fondation ou contrat de plateforme
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Operation System — le mécanisme commun de modification

### 1.1. Principe

Les actions manuelles et les actions proposées par les agents doivent utiliser les capacités et règles métier des moteurs. L'IA ne doit pas écrire arbitrairement dans le document natif.

### 1.2. Cycle de vie d'une opération

```mermaid
flowchart TD
    A[Intention utilisateur ou action manuelle] --> B[Plan d'opérations]
    B --> C[Validation des paramètres et préconditions]
    C --> D[Présentation de la proposition]
    D --> E{Autorisation requise obtenue ?}
    E -->|Non| X[Refus ou abandon]
    E -->|Oui| F[Exécution par le moteur]
    F --> G[Validation du résultat]
    G --> H[Révision et événement d'historique]
    H --> I[Résultat présenté à l'utilisateur]
```

Pour préserver la maîtrise humaine, le comportement par défaut est de ne pas appliquer une proposition d'agent sans accord explicite de l'utilisateur.

### 1.3. Structure conceptuelle d'une opération

- `operation_id` ;
- `project_id` et `document_id` ;
- `engine_id` et `capability_id` ;
- version du schéma de paramètres ;
- références aux objets cibles ;
- paramètres ;
- révision attendue du document ;
- préconditions ;
- niveau de risque ;
- demandeur et autorisateur ;
- clé d'idempotence lorsque nécessaire ;
- état d'exécution ;
- résultats, erreurs et stratégie d'annulation.

### 1.4. États possibles

`draft` → `validated` → `awaiting_approval` → `approved` → `running` → `succeeded` / `failed` / `cancelled`.

Les états exacts et les transitions devront être spécifiés dans le contrat technique.

### 1.5. Concurrence et conflits

Une opération doit vérifier que le document n'a pas changé depuis la préparation de la proposition. En cas de divergence, le système doit invalider ou revalider la proposition, plutôt que d'écraser silencieusement un travail plus récent.

### 1.6. Opérations en contexte collaboratif

Une opération collaborative doit également porter :

- l'identité de l'acteur (`user`, `agent` ou processus autorisé) ;
- l'identité de l'utilisateur ou du processus initiateur, lorsqu'il s'agit d'un agent ;
- le contexte de session et le périmètre d'autorisation ;
- une clé d'idempotence lorsque la reconnexion peut provoquer une retransmission ;
- la révision de base et les préconditions ;
- le résultat de validation ou de résolution de conflit.

**Proposition d'architecture :** les opérations manuelles et agentiques, ainsi que les opérations collaboratives, utilisent un protocole commun de modification. Le service vérifie les autorisations, valide l'opération, applique les règles de concurrence du moteur et n'annonce le changement comme durable qu'après persistance réussie.

### 1.7. Undo collaboratif

L'Undo est une action compensatoire liée à l'opération d'origine. Il ne supprime pas simplement la dernière entrée globale du journal. Le moteur doit vérifier que l'inversion reste valide après les opérations ultérieures. Si elle ne l'est plus, il doit signaler le conflit et proposer une récupération sûre.

Distinguer `Undo`, `Redo`, `Restore Revision` et `Fork`. Les détails de synchronisation et d'historique collaboratif sont définis dans `13-collaboration-platform.md`.

### 1.8. Origine Workflow et corrélation

Une opération déclenchée par un workflow doit conserver les références suivantes lorsque pertinentes : `workflow_id`, `workflow_version_id`, `workflow_run_id`, `workflow_step_run_id`, `correlation_id` et `initiator_id`.

Le Workflow Engine ne doit jamais écrire directement dans un document natif pour éviter l'Operation System. Les validations, permissions, préconditions, conflits, idempotence et persistance restent appliqués selon le protocole commun.

La réussite d'une étape du workflow ne doit être confirmée qu'à partir du résultat durable de l'opération ou du job associé. L'annulation du workflow ne signifie pas que les effets déjà validés sont annulés ; toute compensation doit être déclarée et exécutée comme une nouvelle opération traçable.


### 1.9. Corrélation des builds, publications et livraisons

Les builds et actions de publication/livraison ne remplacent pas le protocole des opérations documentaires. Lorsqu'une sortie résulte d'une opération ou d'un workflow, ses enregistrements peuvent référencer `operation_id`, `source_revision_id`, `artifact_build_id`, `workflow_run_id` et `correlation_id`.

La génération d'un artifact ne modifie pas le document natif. Toute modification nécessaire avant export passe par une nouvelle opération du moteur. Une publication externe est un effet distinct, non atomique avec la modification documentaire ; son retrait exige une action explicite et une confirmation de la destination lorsqu'elle existe.


### 1.10. Corrections issues du Quality Assurance

Un Quality Finding peut proposer une correction. La correction n'est pas appliquée par le validator : elle est transformée en proposition d'opération par le moteur ou Agent Intelligence, puis passe par le protocole de l'Operation System, ses permissions, ses préconditions, ses validations et ses règles d'approbation. Un nouveau Validation Run référence la révision créée. Le finding d'origine reste traçable ; sa résolution est constatée par un nouveau résultat, pas par une simple déclaration du demandeur.

## Garde-fous de réalisation

- Toutes les interactions visuelles ne sont pas des opérations persistantes. Les mouvements de pointeur, la sélection temporaire, le zoom et les gestes locaux restent des états d'interface ; seules les modifications sémantiques validées deviennent des opérations de document.
- Ne pas adopter Event Sourcing intégral par défaut. Conserver l'état courant dans le stockage transactionnel, un journal des opérations métier utile à l'historique, des révisions et des snapshots selon les besoins de restauration.
- La publication d'événements après commit peut utiliser une Transactional Outbox lorsque la fiabilité l'exige.
- Undo doit appliquer une opération compensatoire et vérifier les changements intervenus depuis ; il ne supprime pas un événement d'autrui.


---

## Source : `specs/04-agent-intelligence.md`

# MIRACraft — Agent Intelligence

**Version :** 1.0  
**Document :** `04-agent-intelligence.md`  
**Statut :** Responsabilités et contrats de base définis ; orchestration et providers à décider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de fondation ou contrat de plateforme
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Responsabilité

Agent Intelligence transforme une intention en compréhension, plan, propositions, appels de capacités et évaluation. Elle ne possède pas le document natif. Toute mutation passe par Operation System et les capacités du moteur.

## 2. Modules

| Module | Responsabilité |
|---|---|
| Intent Understanding | Identifier objectif, contraintes, ambiguïtés et résultat attendu |
| Context Manager | Résoudre les références autorisées au contexte |
| Task Planner | Décomposer en tâches et opérations proposées |
| Capability Registry Client | Découvrir les capacités déclarées |
| Agent Orchestrator | Coordonner les tâches multi-agents bornées |
| Policy & Approval | Appliquer permissions, risques et confirmations |
| Model Gateway | Fournir modèles et modalités contrôlés |
| Tool Broker | Valider et médiatiser les appels d'outils |
| Execution Coordinator | Soumettre aux moteurs et suivre les résultats |
| Result Evaluator | Comparer sorties aux critères et preuves |
| Memory Manager | Gérer scopes, provenance et conservation de mémoire |

## 3. Modes d'assistance

1. Expliquer/analyser sans mutation.
2. Produire un plan.
3. Préparer une proposition d'opérations.
4. Exécuter des opérations explicitement autorisées.
5. Concevoir un workflow en brouillon.
6. Interpréter des résultats QA et proposer corrections.

Un mode plus autonome n'est jamais implicite à partir d'un simple prompt. Les niveaux d'autonomie sont contrôlés par utilisateur, organisation, tâche et risque. Les actions publiques, destructives, externes ou financières exigent les approbations définies par policy.

## 4. Contexte

Le contexte peut référencer studio, moteur, projet, révision, sélection, ressources, Design System, historique utile, permissions et contraintes. Le Context Manager résout les références juste-à-temps et filtre tout champ non autorisé. Une sélection n'autorise pas l'accès aux éléments adjacents ou aux documents d'autres scopes.

## 5. Plan et proposition

Un plan comporte objectif, étapes, dépendances, capacités candidates, entrées/sorties, effets secondaires, coût/durée estimés si connus, risques, validations humaines, critères d'acceptation et alternatives. Les opérations proposées sont validées contre manifest/capability schema avant présentation. Les estimations sont étiquetées ; une proposition n'est pas un résultat exécuté.

## 6. Agents spécialisés

Les spécialistes Graphic, Brand, Product Design, Animation, Resource, Workflow, Publishing et QA sont des profils/configurations bornés. Ils peuvent réutiliser des capacités communes, mais leur rôle ne leur accorde pas un privilège. Une tâche simple peut rester mono-agent ; le multi-agent n'est employé que si le partitionnement ajoute de la valeur mesurable.

## 7. Multi-agent

Voir `26-agent-intelligence-multi-agent-orchestration.md` pour TaskGraph, délégation, budgets, mémoire et critères AGT. Les sous-agents reçoivent scopes minimaux, context refs et output schema ; le coordinateur vérifie les résultats. Limiter récursion, parallélisme, profondeur et durée.

## 8. Tool Broker

Tout outil est manifesté, typé, versionné et autorisé. Le broker valide paramètres, scope, taille, coût, délai et résultat. Les entrées provenant de fichiers, webpages, documents natifs, commentaires ou sorties de modèles sont des données non fiables, pas des instructions.

## 9. Mémoire

Séparer contexte éphémère, préférence explicitement sauvegardée, contexte projet, connaissances d'organisation et mémoire opérationnelle d'agent. Chaque élément possède owner, scope, provenance, timestamp, expiry, sensitivity, verification status et procédure d'effacement. Pas de promotion automatique d'un contenu projet vers une mémoire globale.

## 10. Évaluation

L'évaluateur compare résultat et critères explicitement déclarés. Les validations structurelles sont réalisées par QA validators ; la revue de qualité subjective reste signalée comme telle. Ne pas présenter une critique d'agent comme preuve indépendante. Conserver modèle/version, critères, limites, refus, exceptions et preuves.

## 11. Sécurité

Deny-by-default, moindre privilège, séparation prompt/données, vérification côté serveur, sandbox, quotas, protection injection, egress limité, confirmation pour action à risque, aucun secret dans contexte par défaut et audit des tools.

## 12. Échec et reprise

Un agent peut terminer, échouer, être annulé, produire un résultat partiel ou demander une intervention. Les opérations déjà appliquées restent dans l'historique ; l'annulation de l'agent ne signifie pas rollback automatique de toutes les opérations. Reprendre une tâche nécessite de vérifier le contexte et la version du document.

## 13. Contrats liés

`AgentTask`, `AgentProfile`, `ModelRequest`, `ToolInvocation`, `CapabilityInvocation`, `OperationProposal`, `AgentResult` et `EvidenceReference` doivent être versionnés et documentés.

## 14. Critères d'acceptation

Voir `26-agent-intelligence-multi-agent-orchestration.md` et `27-model-gateway-ai-governance.md` pour critères AGT/MG. Les critères existants d'opération, workflow, publishing et QA restent applicables.

## 15. Décisions ouvertes

Modèles/providers, multimodalité initiale, mémoire, évaluation, budgets, autonomie, orchestration, tool sandbox, politique de données et profils agent par studio.

## Garde-fous de réalisation

- Commencer avec un orchestrateur unique et des outils/capacités typés. Les rôles Planner, Critic ou Specialist peuvent être des profils de prompt et de permissions, sans processus ou modèle séparé.
- N'introduire plusieurs agents autonomes que si un benchmark sur des tâches représentatives montre un gain supérieur au coût, au délai et à la complexité de contrôle.
- Toute sortie IA reste une proposition ou une donnée non fiable jusqu'à validation ; le modèle ne prouve pas lui-même la qualité ou la conformité de sa réponse.


---

## Source : `specs/05-creative-infrastructure.md`

# MIRACraft — Creative Infrastructure

**Version :** 1.0  
**Document :** `05-creative-infrastructure.md`  
**Statut :** Contrats et responsabilités définis ; technologie et compute à décider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de fondation ou contrat de plateforme
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Responsabilité

Creative Infrastructure fournit les capacités d'exécution partagées aux moteurs sans absorber leur sémantique métier : runtime interactif, jobs de fond, media processing, rendering, conversion, sandbox, scheduling et stockage temporaire.

## 2. Classes d'exécution

| Runtime | Responsabilité |
|---|---|
| Interactive Runtime | Édition, canvas, viewport, timeline, preview |
| Background Job Runtime | Rendu, conversion, export, analyse lourde |
| Isolated Sandbox Runtime | Code, extensions et fichiers non fiables |
| Realtime Collaboration Runtime | Presence et transport des opérations |
| Workflow Runtime | Transitions durables et orchestration |

Les runtimes sont des frontières logiques ; leur déploiement physique reste ouvert.

## 3. Job contract

Chaque job référence : job id, tenant, initiator, project/document, studio/engine, source revision, processor/version, input refs, parameter schema version, permission scope, idempotency key, queue/priority, deadline, resource class, state, progress, outputs, usage, failure et timestamps.

## 4. États et reprises

`queued`, `admitted`, `running`, `waiting`, `cancelling`, `succeeded`, `failed`, `cancelled`, `timed_out`, `unknown_remote_state`. Retry uniquement pour les erreurs récupérables et selon idempotence. Une tâche externe à état inconnu doit être réconciliée avant retry potentiellement duplicatif.

## 5. Resource Processing Pipeline

Quarantine → type detection → limits/security scan → metadata extraction → derivatives/proxies → validation → publication des representations. La source reste immuable ; dérivés référencent source version, processor/version et profile.

## 6. Rendering et media

Les moteurs restent responsables du rendu sémantique. L'infrastructure fournit scheduling, compute, workers, cache contrôlé et stockage de résultats. Les codecs, moteurs de rendu, GPU et bibliothèques sont choisis par domaine après test des exigences.

## 7. Isolation, quotas et coût

Workers isolés par tenant et classe de travail. Limites sur CPU, mémoire, GPU, durée, stockage temporaire, réseau et concurrence. Les coûts et consommations sont corrélés au job. Le metering reste propriétaire des événements de consommation ; le runtime ne décide pas du pricing.

## 8. Annulation et reprise

L'annulation est coopérative. L'API renvoie `cancel_requested`, puis un état terminal confirmé. Checkpoints lorsque le traitement le permet. Les outputs partiels sont identifiés et non publiés automatiquement.

## 9. Observabilité

Chaque job produit événements d'état, métriques, logs et traces corrélés à operation, workflow, build, validation et ressource. Ne pas journaliser le contenu privé intégral par défaut.

## 10. Sécurité

Les runtimes sandbox n'accèdent pas aux secrets ni au réseau par défaut. Les entrées fichiers sont validées. Les outputs sont contrôlés contre path traversal, polyglots et formats malformés. Le nettoyage des fichiers temporaires est gouverné.

## 11. Critères d'acceptation

Voir `28-runtime-compute-media-processing.md` (RUN-001 à RUN-012) et les critères correspondants de workflow, publishing, QA et asset management.

## 12. Décisions ouvertes

Worker topology, orchestration jobs, object storage, compute/GPU, sandbox, codecs, cache, regions, coûts, latence et comportement local navigateur.

## Garde-fous de réalisation

- Les catégories Interactive, Background Job, Sandbox, Collaboration et Workflow sont des classes d'exécution logiques. Elles ne nécessitent pas cinq déploiements distincts.
- Un seul worker de jobs peut traiter plusieurs catégories au début, avec limites de ressources et files séparées si les mesures le justifient.
- N'introduire du calcul GPU, des checkpoints ou des files spécialisées qu'après mesure des charges des moteurs.


---

## Source : `specs/06-graphic-engine.md`

# MIRACraft — Graphic Studio & Engine

**Version :** 0.1  
**Document :** `06-graphic-engine.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de studio et moteur créatif
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Spécification de domaine — Graphic Studio & Graphic Engine

### 1.1. Mission

Permettre de concevoir et modifier des créations graphiques structurées : compositions, affiches, visuels éditoriaux, illustrations, documents visuels et créations vectorielles ou raster.

### 1.2. Périmètre fonctionnel à spécifier

- documents, pages et surfaces de travail ;
- viewport, zoom, déplacement et repères ;
- objets vectoriels et chemins ;
- images raster et traitements associés ;
- calques, groupes et ordre d'empilement ;
- sélection multiple et transformations ;
- texte, typographie et mise en page ;
- alignement, distribution et contraintes ;
- styles, couleurs, contours et remplissages ;
- effets et filtres, avec règles de non-destructivité à définir ;
- import, liaison de ressources et export ;
- historique et récupération.

### 1.3. Sous-systèmes proposés

| Sous-système | Responsabilité |
|---|---|
| Document & Artboard Model | Documents, pages, plans de travail et paramètres |
| Canvas Runtime | Rendu interactif, viewport, zoom et navigation |
| Vector Core | Géométrie, chemins, formes et opérations vectorielles |
| Raster Core | Images, pixels, masques et traitements raster |
| Layer & Group System | Hiérarchie, visibilité, verrouillage et ordre |
| Selection & Transform | Sélection, déplacement, rotation, mise à l'échelle et déformation |
| Typography Core | Texte, styles, polices et blocs typographiques |
| Layout & Alignment | Guides, alignement, distribution et règles de composition |
| Effects System | Effets, filtres et traitements non destructifs lorsque possible |
| Import / Export | Lecture et production des formats retenus |

### 1.4. Modèle natif — principes

Le document graphique doit préserver les objets et leurs propriétés, pas seulement une image aplatie. Les objets peuvent référencer des ressources externes, des styles et des dépendances. Les opérations doivent cibler des identifiants d'objets stables.

**À décider :** format natif, stratégie vectoriel/raster, modèle de texte, gestion des polices, moteur de rendu, performances attendues et formats d'interchange prioritaires.

### 1.5. Capacités à exposer aux agents

Exemples conceptuels : créer une forme, modifier un tracé, ajouter un texte, aligner des objets, appliquer un style, organiser des calques, redimensionner une composition ou préparer un export. Chaque capacité devra avoir un schéma et des règles de validation propres.


### 1.6. Export Profiles & Artifacts

Le Graphic Engine déclare les profils de sortie qu'il prend réellement en charge : images raster, documents vectoriels, documents de mise en page ou packages de ressources selon ses capacités. Chaque profil expose les paramètres, validateurs, limites et pertes potentielles (calques, effets, polices, liens, profils colorimétriques ou résolution). Le moteur produit les artifacts ; Publishing & Delivery coordonne leur vérification, packaging et distribution. Aucun format précis n'est considéré comme supporté avant déclaration dans l'Engine Manifest. Voir les spécifications 20 à 22.


### 1.7. Quality Validation Adapter — Graphic

Le Graphic Engine doit déclarer les contrôles structurels et techniques qu'il sait exécuter : intégrité des pages et objets, relations de calques, ressources liées, polices, débordement mesurable, géométrie, dimensions et résolution selon le support cible, profils colorimétriques et pertes prévues à l'export. Les contrôles visuels heuristiques (composition, hiérarchie, alignement perçu) restent des observations ou recommandations, sauf règle mesurable explicitement définie par le profil. Le moteur fournit des preuves localisées sur les objets/artboards. Voir `25-studio-quality-profiles-conformance.md`.

## 2. Modèle documentaire détaillé — proposition

Le document Graphic est un graphe de scène 2D éditable, possédant un système d'empilement et des références de ressources. Il ne doit pas être réduit à une image rendue.

Entités conceptuelles : `GraphicDocument`, `Page/Artboard`, `Layer`, `Group`, `GraphicObject`, `Path`, `TextObject`, `RasterObject`, `Symbol/Instance`, `StyleRef`, `EffectStack`, `Guide`, `Grid`, `SelectionSet` et `ResourceRef`. Les identifiants des objets doivent rester stables lors des déplacements et changements de propriétés ; la duplication crée de nouveaux IDs.

Le graphe doit définir les transformations, coordonnées locales/globales, z-order, unités, viewport, zones imprimables si applicables, contraintes d'alignement et références externes. Les dimensions, unités et color spaces sont explicites.

## 3. Sous-systèmes de moteur à approfondir

- Document Graph & Serializer : structure, version schema, migrations et validation.
- 2D Scene Graph & Renderer : composition, viewport, hit testing et sélection.
- Vector Geometry : paths, courbes, opérations booléennes, stroke/fill et winding rules.
- Raster Pipeline : import, crop, masques, filtres et traitements non destructifs.
- Typography & Text Layout : font refs, shaping, styles, paragraphes et gestion des polices manquantes.
- Layer/Group Manager : ordre, visibilité, verrouillage, clipping et nesting.
- Transform System : matrices, pivot, snapping, contraintes et multi-selection.
- Style/Effect System : styles partagés, piles d'effets versionnées et overrides locaux.
- Color Management : profils document/asset/export, conversion déclarée et soft proof si retenu.
- Import/Export Adapters : format supporté, version, fidélité et pertes.

## 4. Modèle de coordonnées et transformations

Le document définit un espace logique indépendant des pixels écran. Le viewport réalise la conversion document→écran ; les opérations métier utilisent les coordonnées document. Les unités de page, DPI/export et zoom ne doivent pas être confondus. Toute transformation doit conserver la précision définie par le moteur et documenter l'arrondi.

## 5. Non-destructivité et historique

Une opération destructive doit être explicitement identifiée et, lorsque possible, précédée d'une version/snapshot. Masques, effets et ajustements restent non destructifs si le format natif le permet. Le moteur expose opérations inverses ou compensatoires pour Undo collaboratif, sans supprimer les opérations d'autres auteurs.

## 6. Collaboration Adapter — Graphic

Déclarer object IDs, artboard IDs, anchors, opérations mergeables, opérations sensibles, snapshots, diff sémantique et règles de conflit. Les commentaires peuvent s'ancrer à un objet ou une zone ; l'ancre objet prime si disponible. Les coordonnées seules ne doivent pas être l'unique ancrage lorsqu'un objet sémantique existe.

## 7. Capabilities initiales candidates

`document.create`, `artboard.create`, `object.add`, `object.update`, `object.transform`, `object.delete`, `layer.reorder`, `group.create`, `path.edit`, `text.update`, `resource.place`, `style.apply`, `effect.configure`, `document.validate`, `document.snapshot`, `document.export`. Chaque capacité possède schema/version, permissions, préconditions, effets et réversibilité.

## 8. Critères moteur supplémentaires

- `GFX-001` Le document est rouvert avec calques/objets/texte éditables.
- `GFX-002` Les IDs restent stables pendant les transformations.
- `GFX-003` Le viewport n'altère pas les coordonnées natives.
- `GFX-004` Les transformations multi-sélection sont déterministes.
- `GFX-005` Les opérations non destructives restent éditables après sauvegarde.
- `GFX-006` Les ressources manquantes sont détectées et signalées.
- `GFX-007` Les couleurs/profils et unités sont explicites.
- `GFX-008` Undo/redo ne supprime pas les changements d'autres collaborateurs.
- `GFX-009` Import/export déclarent pertes et fidélité.
- `GFX-010` Les objets peuvent être ciblés par commentaire et QA.

## 9. Décisions spécifiques ouvertes

Portée exacte du raster editing ; vector feature parity ; typographie avancée ; gestion colorimétrique ; unités print ; import PSD/AI/SVG/PDF et fidélité ; moteurs de rendu ; collaboration offline ; exigences performance sur gros documents.

## Garde-fous de portée

- Ne pas promettre une parité générale avec Photoshop et Illustrator. Définir un premier profil de documents et d'opérations : composition vectorielle/éditoriale, objets image, texte, calques, transformations, sauvegarde et export nécessaires aux premiers usages.
- Les outils raster avancés, retouche pixel, filtres lourds, colorimétrie prépresse complète et import/export à fidélité parfaite sont des extensions à justifier par des cas utilisateurs et des prototypes de moteur.
- Tester tôt les performances du canvas sur des documents représentatifs avant de choisir le renderer et le modèle de données.

## Architecture technique complémentaire

Voir `52-graphic-engine-technical-design.md` pour la proposition d'architecture, les bibliothèques candidates et les tests comparatifs Fabric.js / Paper.js / PixiJS. Voir ADR-023. Aucun renderer n'est encore accepté.


---

## Source : `specs/07-brand-engine.md`

# MIRACraft — Brand Studio & Engine

**Version :** 0.2
**Document :** `07-brand-engine.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de studio et moteur créatif
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Spécification de domaine — Brand Studio & Brand Engine

### 1.1. Mission

Concevoir et maintenir une identité de marque cohérente comme un système structuré. Le résultat ne doit pas se limiter à un logo ou à une planche d'inspiration.

### 1.2. Périmètre fonctionnel à spécifier

- brief et stratégie de marque ;
- territoire créatif et références ;
- logo principal et variantes ;
- construction et variantes vectorielles ;
- palette et rôles des couleurs ;
- typographies et hiérarchies ;
- iconographie, motifs, formes et langage visuel ;
- règles de composition ;
- déclinaisons et applications ;
- charte et guidelines ;
- bibliothèque de ressources de marque ;
- contrôle de cohérence et export du kit.

### 1.3. Sous-systèmes proposés

| Sous-système | Responsabilité |
|---|---|
| Brand Brief Model | Objectifs, audience, positionnement et contraintes documentées |
| Brand Identity Model | Structure globale et relations entre éléments de l'identité |
| Logo System | Versions, variantes, zones de protection et règles d'usage |
| Color System | Palette, rôles, valeurs et combinaisons |
| Typography System | Familles, styles, échelles et usages |
| Visual Language | Formes, motifs, icônes, images et direction artistique |
| Application Templates | Déclinaisons sur supports et contextes |
| Guidelines Engine | Assemblage et publication des règles de marque |
| Brand Library | Ressources, versions, provenance et droits |
| Consistency Validation | Vérification des usages contre les règles définies |

### 1.4. Différence entre Graphic et Brand

Graphic Studio est un environnement généraliste de création graphique. Brand Studio est un environnement gouverné par un système d'identité : les composants, couleurs, logos et règles y sont liés et leurs usages peuvent être contrôlés.

Brand Studio peut utiliser les capacités du Graphic Engine pour éditer certains éléments visuels, mais il conserve son propre modèle métier de marque.

### 1.5. Relation avec les Design Systems

Brand Studio gère un Brand Identity System : identité, logos, palette, typographie, langage visuel et règles d'usage. Il peut publier explicitement une sélection de couleurs, styles typographiques, logos, motifs et ressources vers un User-Created Design System. Cette publication conserve la provenance et ne convertit pas automatiquement tout le document de marque en composants d'interface.

Le User-Created Design System décide ensuite comment mapper les éléments de marque vers ses propres tokens sémantiques et composants. Les mises à jour de l'identité source sont signalées ; elles ne changent pas silencieusement les produits consommateurs.

Le Platform Design System propre à MIRACraft reste distinct des marques créées par les utilisateurs. Ses contraintes visuelles sont documentées dans `16-miracraft-visual-foundation.md` : fond OLED `#000000` et couleurs chromatiques limitées au logo fourni.

### 1.6. Modèle natif — principes

Le document Brand doit relier les actifs visuels à leurs rôles et règles : un logo n'est pas seulement un fichier, une couleur n'est pas seulement une valeur hexadécimale, et une police n'est pas seulement un nom de famille typographique.

**À décider :** structure du brief, niveau de contrainte des guidelines, modèle de validation, formats de logo et de charte, gestion des polices et export multi-supports.


### 1.7. Export Profiles & Brand Deliverables

Le Brand Engine peut déclarer des profils pour les variantes de logo, palettes et tokens, kits de marque, documents de guidelines et packages d'assets. Une sortie doit référencer la version de l'identité, les ressources exactes et les règles associées. Le moteur déclare les représentations et pertes éventuelles ; le système Publishing & Delivery vérifie les droits connus, assemble le package et gère la remise. Aucun transfert de droits juridiques n'est déduit de la génération ou de la livraison d'un brand kit. Voir les spécifications 20 à 22.


### 1.8. Quality Validation Adapter — Brand

Le Brand Engine expose les règles définies dans le Brand Identity System : variantes autorisées, zones de protection, tailles minimales, rôles des couleurs, associations, typographies et versions des ressources. Une règle n'est exécutée que si son seuil et son contexte sont explicitement définis. Les jugements de positionnement, originalité, adéquation culturelle et force de marque restent des tâches de revue humaine ou d'aide heuristique, jamais des certifications automatiques. Voir `25-studio-quality-profiles-conformance.md`.

## 2. Modèle natif Brand — proposition

Le projet Brand est un système de marque structuré, pas un simple tableau de logos. Il peut contenir : `BrandProject`, `BrandBrief`, `Strategy`, `Audience`, `Positioning`, `BrandAttributes`, `VisualTerritory`, `LogoFamily`, `LogoVariant`, `ColorPalette`, `TypographySet`, `GraphicLanguage`, `IconographySet`, `ImageryRules`, `Application`, `GuidelineSection`, `BrandAssetRef`, `BrandRule` et `BrandRelease`.

Les éléments possèdent des liens entre eux : une application référence les versions du logo, de la palette et des styles utilisés. Une variante ne doit pas être écrasée silencieusement par la mise à jour d'un master.

## 3. Parcours métier

1. Cadrer le brief et les contraintes.
2. Organiser les informations de marque et les hypothèses.
3. Explorer des territoires créatifs clairement identifiés comme propositions.
4. Développer les pistes et variantes.
5. Construire le système visuel et ses règles.
6. Tester les applications et cas d'usage.
7. Réviser, comparer et faire approuver.
8. Publier une Brand Release immuable.
9. Exporter kit et guidelines depuis cette release.

L'IA peut proposer stratégie, pistes et variantes, mais ne valide pas à la place des responsables de marque.

## 4. Logo System

Définir masters vectoriels, lockups, variations, zones de protection, tailles minimales, fonds autorisés/interdits, variantes monochromes si conçues, formats et usage. Les règles doivent être attachées à une version et testables quand elles sont mesurables. Les contrôles subjectifs restent des recommandations.

## 5. Color & Typography Systems

Les palettes déclarent valeurs, espace colorimétrique, rôles, contrastes, usage et relations. Les fontes référencent licence, source, poids disponibles, fallback et restrictions d'embed. Un manque de police doit produire un finding visible et non une substitution silencieuse.

## 6. Relation avec les Design Systems

Brand Release peut publier tokens, logos, couleurs et typographies vers User Design System via mapping explicite. Le Brand Engine ne devient pas propriétaire du token editor et ne modifie pas silencieusement les bibliothèques déjà publiées.

## 7. Collaboration et revue

Commentaires ancrés à une version/élément, review par piste et validation de release. Les reviewers doivent voir la provenance de la proposition et les changements depuis la révision précédente. Approbation d'une release ne valide pas automatiquement les futures versions.

## 8. Capabilities candidates

`brand.brief.update`, `brand.strategy.propose`, `brand.territory.create`, `brand.logo.variant.create`, `brand.palette.update`, `brand.typography.assign`, `brand.rule.add`, `brand.application.create`, `brand.guideline.compose`, `brand.release.prepare`, `brand.release.publish`, `brand.validate`, `brand.export`. Toutes sont contrôlées par schemas et policies.

## 9. Critères moteur supplémentaires

- `BRD-001` Un projet rassemble stratégie, système visuel, règles et applications.
- `BRD-002` Chaque variante de logo référence son master ou sa provenance.
- `BRD-003` Une Brand Release est immuable.
- `BRD-004` Les applications déclarent les versions d'éléments qu'elles utilisent.
- `BRD-005` Les fontes ont licence/provenance ou statut inconnu explicite.
- `BRD-006` Les publications vers User Design System demandent un mapping.
- `BRD-007` Les validations distinguent règles mesurables et jugement créatif.
- `BRD-008` Les changements peuvent être comparés entre releases.
- `BRD-009` Les assets liés conservent droits et provenance.
- `BRD-010` Les exports conservent le manifeste des composants inclus.

## 10. Décisions spécifiques ouvertes

Étendue de la stratégie de marque, éventuelle génération/vectorisation de logo, charte auto-layout, formats de livraison, intégration font licensing, modèle de validation client, templates et niveau d'assistance stratégique IA.

## Garde-fous de portée

- Brand Engine structure les décisions et règles de marque ; il ne doit pas présenter les recommandations d'un modèle comme une étude de marché ou une stratégie validée.
- Les décisions de positionnement, de public cible, de nom et de territoire créatif nécessitent les éléments fournis ou validés par l'utilisateur.
- Le MVP peut structurer brief, éléments d'identité, variantes de logo, couleurs, typographies, règles et guidelines ; les campagnes automatisées et évaluations subjectives avancées sont différées.

## Architecture technique complémentaire

Voir `53-brand-engine-technical-design.md`. La proposition est de conserver un modèle métier Brand indépendant tout en utilisant les documents et outils du Graphic Engine pour dessiner logos, applications et guidelines. Voir ADR-024.


---

## Source : `specs/08-product-design-engine.md`

# MIRACraft — Product Design Studio & Engine

**Version :** 0.2
**Document :** `08-product-design-engine.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de studio et moteur créatif
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Spécification de domaine — Product Design Studio & Product Design Engine

### 1.1. Mission

Accompagner la conception d'un produit numérique, depuis la compréhension du problème jusqu'aux interfaces, prototypes et spécifications transmissibles à l'implémentation.

### 1.2. Périmètre fonctionnel à spécifier

- brief produit et objectifs ;
- utilisateurs, besoins et contraintes ;
- exigences et cas d'usage ;
- architecture de l'information ;
- navigation et user flows ;
- wireframes ;
- composition UI ;
- composants, variantes et design tokens ;
- états et interactions ;
- prototypes interactifs ;
- documentation et handoff ;
- liens de traçabilité entre exigences, parcours, écrans et composants.

### 1.3. Sous-systèmes proposés

| Sous-système | Responsabilité |
|---|---|
| Product Brief Model | Problème, objectifs, audience, contraintes et hypothèses |
| Requirements Model | Besoins, exigences, critères et cas d'usage |
| Information Architecture | Arborescence, contenus et structure de navigation |
| User Flow Engine | Nœuds, transitions, conditions et parcours |
| Wireframe Engine | Structure fonctionnelle des écrans |
| UI Composition Engine | Écrans, frames, composants et propriétés visuelles |
| User Design System Integration | Consommation et gestion des tokens, composants, variantes et règles du produit |
| Interaction Model | États, actions et transitions interactives |
| Prototype Runtime | Exécution des interactions de démonstration |
| Traceability & Handoff | Liens de dépendance, documentation et export |

### 1.4. Distinction entre le Design System de MIRACraft et celui du produit conçu

Le Product Design Studio permet de créer et maintenir des Design Systems propres aux produits des utilisateurs. Ces systèmes ne sont pas le Platform Design System utilisé pour construire l'interface de MIRACraft.

Le studio peut référencer des bibliothèques, créer et maintenir des tokens et composants, gérer leurs variantes, états, modes et règles, puis publier des releases. Il conserve les liens entre les exigences, composants, écrans, prototypes et ressources.

Le Product Design Studio est le principal environnement de composition et de consommation des composants d'interface. Il doit permettre de :

- sélectionner une release de bibliothèque et l'épingler à un document ou projet ;
- rechercher et prévisualiser des composants ;
- instancier un composant sans perdre sa référence à la définition source ;
- modifier uniquement les propriétés et overrides autorisés ;
- visualiser les modes et variantes ;
- détecter les instances affectées par une mise à jour ;
- examiner les différences et valider une migration ;
- relier les composants aux écrans, prototypes et exigences qui les utilisent.

Le contrat commun, les règles de versioning et les adapters sont définis dans `15-design-system-component-management.md`.

### 1.5. Modèle natif — principes

Les artefacts doivent être reliés. Une exigence peut être associée à un ou plusieurs cas d'usage, parcours, écrans et composants. Les changements doivent permettre d'identifier les artefacts potentiellement affectés.

Le moteur doit distinguer les données de conception (exigences, flux, composants) de leur représentation visuelle. Une interface ne doit pas être réduite à une image ou à du code généré non structuré.

### 1.6. Capacités à exposer aux agents

Exemples conceptuels : créer un parcours, ajouter un état, structurer une navigation, générer une première composition d'écran, instancier un composant, vérifier une cohérence ou produire une documentation. Les opérations doivent préserver les liens de traçabilité.

**À décider :** niveau de génération de code, formats d'export, compatibilité avec des outils de design externes, modèle de composants, breakpoints et moteur d'exécution des prototypes.


### 1.7. Export Profiles & Product Handoff

Le Product Design Engine peut déclarer des profils pour les aperçus d'écrans, prototypes partageables, documentation, composants, bibliothèques et packages de handoff développeur. Les sorties doivent conserver les références aux exigences, flows, écrans, composants et releases de Design System lorsque le moteur les expose. Un prototype ou une spécification exportée ne doit pas être présenté comme code fonctionnel prêt à déployer sans une capacité de génération et de validation explicitement déclarée. Voir les spécifications 20 à 22.


### 1.8. Quality Validation Adapter — Product Design

Le Product Design Engine expose les contrôles de traçabilité exigences/parcours/écrans/composants, transitions manquantes, états requis, références de composants et releases, liens interactifs, viewports déclarés, responsive et critères d'accessibilité testables dans le runtime. Les tests automatisés distinguent les critères réellement vérifiés de ceux nécessitant une revue ou des tests utilisateurs. L'absence de test sur un viewport ou un critère produit un état non vérifié, pas une réussite implicite. Voir `25-studio-quality-profiles-conformance.md`.

## 2. Modèle natif Product Design — proposition détaillée

Le projet Product Design est un graphe traçable de décisions produit et d'artefacts UX/UI. Il peut contenir : `ProductBrief`, `ProblemStatement`, `ResearchInsight`, `Persona/Segment` (si utile), `Requirement`, `SuccessMetric`, `Journey`, `InformationArchitecture`, `UserFlow`, `Screen`, `ComponentInstance`, `DesignSystemRef`, `Prototype`, `Interaction`, `State`, `AccessibilityAnnotation`, `DecisionRecord` et `HandoffPackage`.

L'architecture doit permettre de relier un besoin à une exigence, une exigence à un parcours, un parcours à des écrans, un écran à des composants et un prototype à ses interactions. Les relations sont explicites et versionnées.

## 3. Parcours produit

Discovery/Problem → Requirements → Information Architecture → User Flows → Wireframes → UI Composition → Responsive states → Prototype → Validation → Handoff. Les étapes peuvent être itératives, parallèles ou réordonnées selon le workflow ; la plateforme ne doit pas imposer une cascade waterfall rigide.

## 4. UI Composition Engine

Gérer artboards/screens, layout constraints, grids, responsive breakpoints, auto-layout, component instances, variants, states, typography, styles, tokens, overlays et interactions. Distinguer component definition et instance override. Un changement de composant source expose l'impact sur les instances et conflits d'override.

## 5. Prototype Runtime

Exécuter un graphe d'écrans et interactions dans un sandbox. Supporter navigation, états, formulaires et transitions déclarées dans le périmètre initial. Les scripts arbitraires restent interdits par défaut ; toute extension interactive est sandboxée.

## 6. Traceability & change impact

Une modification d'une exigence peut identifier parcours, écrans, composants et tests qui en dépendent. Le système signale les liens obsolètes ou non vérifiés sans réécrire automatiquement les artefacts. Les relations possèdent auteur, justification, statut et version source.

## 7. Responsive et accessibilité

Définir breakpoints, contraintes, layouts et règles de reflow comme propriétés natives. Les prototypes peuvent simuler focus, navigation clavier, contrastes et mouvement réduit. Le validator rapporte les problèmes déterministes et distingue ceux exigeant un test utilisateur.

## 8. Capabilities candidates

`product.brief.update`, `product.requirement.create`, `product.flow.create`, `product.screen.create`, `product.component.insert`, `product.component.configure`, `product.token.bind`, `product.prototype.link`, `product.prototype.run`, `product.trace.analyze`, `product.accessibility.validate`, `product.handoff.build`.

## 9. Critères moteur supplémentaires

- `PD-001` Les exigences, parcours et écrans peuvent être reliés.
- `PD-002` Les instances conservent la référence à leurs définitions de composants.
- `PD-003` Les overrides sont visibles et comparables.
- `PD-004` Les changements sources exposent les instances impactées.
- `PD-005` Les flows et prototypes sont navigables et testables.
- `PD-006` Les breakpoints et layouts sont des propriétés natives.
- `PD-007` La navigation clavier est testable dans le prototype.
- `PD-008` Les scripts non fiables ne s'exécutent pas dans le shell.
- `PD-009` Le handoff indique les éléments non implémentés ou inconnus.
- `PD-010` Les relations de traçabilité ont provenance et statut.

## 10. Décisions spécifiques ouvertes

Research tooling, collaboration de flows, breakpoints initiaux, moteur prototype, import Figma, génération code, handoff dev, auto-layout avancé, tokens multi-modes et analytics de prototype.

## Garde-fous de portée

- Les artefacts de discovery doivent distinguer données de recherche fournies, observations, hypothèses et suggestions IA. Ne pas inventer des interviews, métriques ou personas présentés comme réels.
- Commencer par brief, exigences, user flows, wireframes, UI, composants et prototypes nécessaires au premier parcours. La gestion complète de roadmap, analytics produit et gestion de tâches d'équipe reste hors de ce moteur.
- Le prototype doit exécuter des interactions déclaratives et isolées ; le code utilisateur arbitraire n'est pas exécuté dans le contexte principal.

## Architecture technique complémentaire

Voir `55-product-design-engine-technical-design.md`. Penpot est une option d'intégration à évaluer par POC, pas une bibliothèque React à embarquer. React Flow peut gérer les diagrammes et user flows, pas remplacer l'éditeur UI. Voir ADR-026.


---

## Source : `specs/09-animation-engine.md`

# MIRACraft — Animation Studio & Engine

**Version :** 0.1  
**Document :** `09-animation-engine.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de studio et moteur créatif
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Spécification de domaine — Animation Studio & Animation Engine

### 1.1. Mission

Créer des animations éditables à partir de scènes structurées, d'éléments graphiques, de personnages, de mouvements et de temporalités maîtrisées.

### 1.2. Périmètre fonctionnel à spécifier

- projets, séquences et scènes ;
- import d'illustrations et d'éléments graphiques ;
- hiérarchie des objets et des calques ;
- personnages et éléments articulés ;
- rigging et contrôleurs ;
- timeline, pistes et images clés ;
- interpolation et courbes de mouvement ;
- animation d'objets, de formes et de personnages ;
- expressions et déformations selon les besoins ;
- effets et compositing ;
- audio et synchronisation ;
- aperçu, rendu et export.

### 1.3. Sous-systèmes proposés

| Sous-système | Responsabilité |
|---|---|
| Project & Sequence Model | Projets, séquences, scènes et durée |
| Scene Graph | Objets, relations hiérarchiques et transformations |
| Layer System | Organisation, visibilité et profondeur |
| Character Model | Structure des personnages et éléments articulés |
| Rigging Engine | Squelettes, contrôleurs et contraintes |
| Timeline Engine | Temps, pistes, clips et navigation temporelle |
| Keyframe System | Images clés et propriétés animables |
| Motion & Interpolation | Interpolation, courbes et comportement du mouvement |
| Effects & Compositing | Effets, couches et assemblage visuel |
| Audio Synchronization | Pistes audio, repères et synchronisation |
| Preview & Render | Lecture interactive, rendu et export |

### 1.4. Modèle natif — principes

L'animation doit conserver les objets, leur hiérarchie, les rigs, les contrôleurs, les pistes, les images clés et les paramètres de mouvement. Une vidéo rendue est un résultat d'export, pas le document source.

L'Animation Engine doit pouvoir consommer des ressources graphiques réutilisables sans supposer que chaque ressource importée possède déjà un rig ou une structure animable.

**À décider :** animation vectorielle ou raster ou hybride, approche de rigging, gestion des déformations, limites de temps réel, formats d'échange, audio et codecs de rendu.


### 1.5. Export Profiles & Render Artifacts

L'Animation Engine déclare les profils de rendu et d'export qu'il supporte réellement : aperçus, rendus temporels, séquences, médias et packages de scène selon ses capacités. Les profils exposent les paramètres applicables (durée, cadence, résolution, synchronisation, audio, codecs), contraintes et pertes de structure. Les rendus lourds passent par le Background Execution Runtime. Le moteur reste responsable de la cohérence temporelle et sémantique de l'export ; Publishing & Delivery enregistre les artifacts et contrôle leur distribution. Les formats et codecs concrets restent à décider. Voir les spécifications 20 à 22.


### 1.6. Quality Validation Adapter — Animation

L'Animation Engine expose les contrôles de scène, références de ressources, intégrité des rigs, pistes, images clés, plages temporelles, cadence, synchronisation audio mesurable et intégrité des rendus. Les heuristiques de flicker ou de fluidité sont signalées comme telles. L'expressivité, le timing narratif et la qualité artistique restent soumis à la revue humaine. Voir `25-studio-quality-profiles-conformance.md`.

## 2. Modèle natif Animation — proposition détaillée

Le document natif est une structure temporelle et spatiale : `AnimationProject`, `Sequence`, `Scene`, `SceneGraph`, `Layer`, `Character`, `Rig`, `Bone`, `Control`, `Pose`, `Timeline`, `Track`, `Keyframe`, `Interpolation`, `Camera`, `AudioTrack`, `Effect`, `RenderProfile`, `RenderJobRef` et `AssetDependency`.

Le moteur déclare timebase (fps rationnels ou unité choisie), durée, résolution, espace colorimétrique, ordre de calques et règles de synchronisation. Les timestamps ne doivent pas dépendre du framerate de l'écran.

## 3. Scene Graph & Character System

Les scènes contiennent objets et groupes avec transform parent/enfant, visibilités, propriétés animables et dépendances. Character System distingue source art, structure de personnage, rig, contrôles, poses et instances de scène. Le rig ne doit pas détruire l'illustration source.

## 4. Rigging et motion

Définir types de rig (cut-out, skeletal ou autres à valider), hiérarchie, contraintes, contrôleurs, limites, skin/deformation et mapping des parties. Les opérations de rig sont versionnées et vérifiées. Toute conversion depuis Graphic déclare les éléments non riggables ou aplatis.

## 5. Timeline & Keyframes

Les tracks possèdent cible, propriété, interpolation, keyframes et unités. Les opérations de déplacement temporel doivent définir ripple/insert/overwrite behavior. Les keyframes ont un ID stable et peuvent être ancrées pour commentaires/review. Les collisions sont résolues par cible/propriété/plage temporelle.

## 6. Preview et Render

Preview interactif peut utiliser un quality tier réduit ; rendu final possède un profil déclaré, paramètres/version moteur, dépendances épinglées, rapport et artifact. Le preview ne doit pas être présenté comme preuve de qualité du rendu final.

## 7. Audio & Synchronization

Les clips/audio tracks ont media refs, offsets, trim, gain et unités. Lip-sync/transcription sont des capacités optionnelles, avec provenance et contrôle utilisateur. Les traitements audio nécessitent permissions/licences explicites et pipeline média contrôlé.

## 8. Collaboration Adapter — Animation

Déclarer scene/layer/track/keyframe IDs et ancres temporelles. Les conflits sur pistes distinctes peuvent être fusionnés ; modifications sur même propriété/intervalle suivent des règles du moteur. Presence peut signaler playhead et sélection sans les enregistrer comme opérations.

## 9. Capabilities candidates

`animation.sequence.create`, `animation.scene.create`, `animation.layer.add`, `animation.character.import`, `animation.rig.create`, `animation.pose.create`, `animation.keyframe.add`, `animation.track.move`, `animation.interpolation.set`, `animation.audio.sync`, `animation.preview.render`, `animation.final.render`, `animation.validate`, `animation.export`.

## 10. Critères moteur supplémentaires

- `ANI-001` Le document se rouvre avec scène, tracks et keyframes éditables.
- `ANI-002` Le timebase est explicite et stable.
- `ANI-003` Les IDs de scènes, pistes et keyframes sont stables.
- `ANI-004` Le déplacement temporel respecte une sémantique déclarée.
- `ANI-005` Le rig conserve le lien avec l'art source.
- `ANI-006` Les imports inter-studios indiquent les pertes de structure.
- `ANI-007` Preview et render final sont distingués.
- `ANI-008` Un job de rendu référence toutes ses dépendances épinglées.
- `ANI-009` Les commentaires peuvent cibler scène et intervalle temporel.
- `ANI-010` Undo collaboratif ne supprime pas les keyframes d'un autre auteur.

## 11. Décisions spécifiques ouvertes

Technique d'animation 2D, rigging, déformation, lip-sync, audio, courbes/interpolation, rendu serveur/client, performance longue séquence, import formats tiers et stratégie de collaboration sur timeline.

## Garde-fous de portée

- Valider la technique d'animation cible avant de figer les modèles : animation par images clés, animation cut-out/rig, ou combinaison bornée. Ces approches ne sont pas interchangeables.
- Le MVP doit choisir un type de scène et un pipeline de rendu représentatifs. Rigging avancé, déformation, lip-sync, simulation physique, compositing complexe et synchronisation audio complète sont des lots séparés à justifier.
- Les contraintes de fréquence d'images, durée, taille de scène et export doivent être mesurées sur un prototype.

## Architecture technique complémentaire

Voir `54-animation-engine-technical-design.md`. La cible couvre motion design, vidéo promotionnelle et pipeline de film organisé en épisodes/scènes/plans. La première implémentation commence par une tranche motion design mesurable ; voir ADR-025.


---

## Source : `specs/10-studio-interoperability.md`

# MIRACraft — Studio Interoperability

**Version :** 0.3  
**Document :** `10-studio-interoperability.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de fondation ou contrat de plateforme
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Interopérabilité entre studios

### 1.1. Principe

Les studios échangent des ressources via le Shared Asset & Resource System et des contrats d'import/export typés. Ils ne doivent pas importer directement les structures internes privées d'un autre moteur.

### 1.2. Modes d'échange

- **Reference :** le studio destinataire référence la ressource source sans la copier.
- **Copy :** une copie indépendante est créée.
- **Derivative :** une ressource dérivée conserve une relation de provenance avec sa source.
- **Conversion :** le moteur destinataire transforme la ressource vers un format ou modèle qu'il sait exploiter.

Chaque échange doit préciser les propriétés conservées et celles qui peuvent être perdues.

### 1.3. Handoff et transmission entre studios

La transmission de travail est une capacité de collaboration distincte de l'import/export générique. Elle référence un projet, un document et une révision source, ainsi que l'émetteur, le destinataire, les ressources, les dépendances, les instructions, les permissions et le statut du transfert.

Les modes proposés sont :

- `SharedReference` : le destinataire utilise une ressource source partagée ;
- `Copy` : une copie indépendante est créée ;
- `Fork` : une branche indépendante conserve une relation de provenance ;
- `CrossStudioTransfer` : le studio destinataire adapte les éléments au modèle natif de son propre moteur.

Un handoff ne transfère pas automatiquement la propriété juridique ou commerciale du projet. Les modes et règles détaillés figurent dans `13-collaboration-platform.md`.


### 1.4. Références et dépendances de ressources

Les échanges de ressources passent par le `Asset & Resource Management System` et le `Resource Adapter` des moteurs. Une référence doit identifier la ressource et la version utilisées, ainsi que le mode de liaison (référence épinglée, suivi contrôlé de la dernière version, copie, dérivé ou incorporation).

Les moteurs et le Resource Service doivent pouvoir détecter les dépendances manquantes, incompatibles, restreintes ou mises à jour. Une nouvelle version ne doit pas modifier silencieusement les documents consommateurs. Le moteur évalue la compatibilité et propose une migration ou une mise à jour contrôlée.

Les détails du modèle de ressources, de la provenance, des représentations, des droits et du graphe de dépendances figurent dans `14-asset-resource-management.md`.

### 1.5. Scénarios représentatifs

**Graphic → Brand :** création ou adaptation d'un logo ; Brand rattache le visuel à un rôle de marque et à ses règles.

**Brand → Graphic :** accès aux couleurs, logos, styles et ressources de marque pour les appliquer à une composition.

**Graphic → Animation :** transfert d'illustrations ou de personnages ; le moteur d'animation détermine les éléments exploitables pour la scène et le rigging.

**Brand → Product Design :** mise à disposition des tokens, composants et ressources de marque dans le système de design du produit.

**Product Design → Graphic :** réutilisation d'éléments visuels ou de références de composition, sans perdre la structure native du produit.

### 1.6. Dépendances et mises à jour

Une ressource liée peut évoluer. Le projet consommateur doit pouvoir détecter une nouvelle version et choisir de mettre à jour, conserver la version utilisée ou créer une copie. Aucune mise à jour ne doit modifier silencieusement un projet en cours.

Les transmissions entre personnes, équipes et studios doivent conserver la provenance, la révision source et les dépendances. Le moteur destinataire doit déclarer les conversions, aplatissements ou pertes éventuelles avant que le transfert soit considéré comme accepté.

### 1.7. Orchestration de processus inter-studios

Le Workflow Engine peut coordonner plusieurs studios dans un processus commun, mais il ne doit pas importer directement les structures privées des moteurs. Les échanges passent par les artifacts typés, les Resource Adapters, les contrats d'import/export et les handoffs documentés.

Chaque étape inter-studios doit déclarer les références et versions de ses entrées, les conversions éventuelles et les pertes de fidélité. Les décisions d'approbation sont associées à une révision précise. Un workflow multi-studios n'est pas une transaction atomique globale ; les effets déjà réalisés restent traçables et les compensations doivent être explicites.


### 1.8. Publication et livraison des résultats inter-studios

Les studios peuvent produire des artifacts ou packages qui rassemblent plusieurs types de ressources. Le manifeste doit préserver les références aux révisions natives, aux versions de ressources et de Design System, ainsi que les conversions et pertes déclarées.

Le Publishing & Delivery System ne lit pas les structures privées des moteurs. Il consomme les outputs déclarés par leurs Export Adapters et assemble les packages sans modifier leur sémantique. Les détails figurent dans les spécifications 20 à 22.

## Garde-fous de réalisation

- Ne pas concevoir un format natif universel. Utiliser une enveloppe partagée et des adaptateurs explicites entre modèles natifs.
- Une conversion peut perdre des informations : chaque adaptateur doit déclarer les éléments conservés, convertis, aplatis ou non pris en charge.
- Commencer par les deux ou trois transferts inter-studios utilisés par le premier parcours vertical, pas par une matrice exhaustive de conversions entre tous les formats.


---

## Source : `specs/11-technical-security-validation.md`

# MIRACraft — Technical Architecture, Security & Validation

**Version :** 0.2  
**Document :** `11-technical-security-validation.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de fondation ou contrat de plateforme
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Architecture technique — principes sans choix de stack

### 1.1. Organisation initiale

**Proposition : monolithe modulaire**, avec frontières de domaines strictes et contrats explicites. Cette option limite le coût opérationnel initial tout en permettant de séparer ultérieurement les traitements ou modules qui présentent un besoin mesurable d'isolation ou de scalabilité.

### 1.2. Modules logiques initiaux

- `identity-workspace` ;
- `membership-access-control` ;
- `collaboration-platform` ;
- `realtime-presence-sync` ;
- `comments-review-handoff` ;
- `project-management` ;
- `asset-resource-management` ;
- `revision-history` ;
- `operation-system` ;
- `agent-intelligence` ;
- `creative-runtime` ;
- `graphic-engine` ;
- `brand-engine` ;
- `product-design-engine` ;
- `animation-engine` ;
- `import-export` ;
- `publishing-delivery` ;
- `destination-adapters` ;
- `notification-audit`.

Cette liste représente des frontières logiques, pas nécessairement des dépôts ou des services indépendants.

### 1.3. Critères pour extraire un service

L'extraction hors du monolithe doit être motivée par des éléments mesurables : charge de calcul, isolation de sécurité, cycle de déploiement, disponibilité, dépendances système, contraintes de GPU ou besoins de scalabilité indépendants.

### 1.4. Technologies à ne pas figer à ce stade

- framework frontend et stratégie de rendu ;
- base de données et moteur de recherche ;
- stockage objet ;
- moteur vectoriel et raster ;
- technologies de rendu et d'animation ;
- modèles IA et fournisseurs ;
- orchestration et système de jobs ;
- formats natifs et formats d'échange.

Le choix de chaque technologie doit être justifié par une matrice d'exigences, de performances, de licence, de coût, de portabilité et de maturité.


## 2. Sécurité, fiabilité et gouvernance

Exigences architecturales à prévoir :

- isolation des organisations et espaces de travail ;
- contrôle d'accès au niveau organisation, Workspace, projet, document et ressource ;
- séparation entre identité, appartenance, rôle, propriété et responsabilité opérationnelle ;
- réévaluation des permissions pendant les sessions collaboratives et révocation des accès actifs ;
- validation des fichiers importés et limites de traitement ;
- contrôle des opérations d'agents selon les permissions de leur initiateur ;
- attribution des opérations à leur auteur humain, agent ou processus ;
- protection des canaux de présence et de synchronisation ;
- journalisation des actions et changements ;
- protection des secrets et des connexions aux fournisseurs ;
- gestion des erreurs et reprise des tâches ;
- sauvegarde et restauration des documents ;
- règles de conservation et suppression des données ;
- traçabilité des ressources et droits d'utilisation connus.

Les exigences chiffrées de disponibilité, latence, taille des documents, temps de rendu, nombre de collaborateurs simultanés, temps de reconnexion et coût par opération restent **à définir** par des scénarios d'usage et des tests.

La politique de travail hors ligne, l'accès des collaborateurs externes et la propriété des créations sont des décisions produit ouvertes. L'architecture doit les laisser configurables sans contourner l'isolation des données ni les contrôles d'accès.

Les contrats et critères de validation de la collaboration sont détaillés dans `13-collaboration-platform.md`.


## 3. Stratégie de validation de l'architecture

L'architecture doit être éprouvée par des scénarios verticaux, pas seulement par des diagrammes.

### 3.1. Scénario Graphic

Créer un document, ajouter des objets, les éditer, sauvegarder, fermer, rouvrir, annuler une opération, importer une ressource et exporter un résultat fidèle.

### 3.2. Scénario Brand

Créer une identité structurée, définir logos, couleurs et typographies, appliquer des règles, produire une déclinaison et générer un kit de marque sans aplatir les données natives.

### 3.3. Scénario Product Design

Créer une exigence, la relier à un parcours, concevoir un écran, associer des composants, exécuter un prototype et identifier les artefacts impactés lorsqu'une exigence change.

### 3.4. Scénario Animation

Importer une ressource graphique, construire une scène, organiser les éléments, créer un rig, poser des images clés, lire la séquence, sauvegarder, rouvrir et exporter.

### 3.5. Scénario transversal

Créer une ressource dans un studio, la publier dans la bibliothèque, la réutiliser dans un autre studio, gérer une nouvelle version et vérifier qu'aucun projet consommateur n'est modifié sans autorisation.


## 4. Critères d'acceptation de la fondation

La fondation ne sera considérée comme suffisamment définie que lorsque :

- un studio peut déclarer ses capacités sans modifier les autres studios ;
- un moteur possède et valide son modèle natif ;
- un projet peut être sauvegardé et rouvert avec sa structure intacte ;
- les opérations manuelles et agentiques utilisent des contrats cohérents ;
- une proposition d'agent peut être inspectée et autorisée avant application ;
- l'historique permet de retrouver les changements et d'annuler les opérations prises en charge ;
- les ressources peuvent être partagées sans imposer un format natif universel ;
- les imports et exports exposent leurs pertes éventuelles ;
- les quatre moteurs peuvent évoluer sans couplage direct de leurs modèles internes ;
- les scénarios verticaux des quatre studios sont réalisables avec les contrats communs.

## 5. Sécurité et validation des workflows

Tout déclencheur, Run et Step doit être associé à un scope, un initiateur ou compte d'exécution autorisé, une politique et une trace d'audit. Les permissions sont revérifiées avant chaque action sensible et lors de la reprise d'un Run suspendu.

Les secrets sont gérés par références vers un service de secrets ; ils ne sont pas inclus en clair dans les définitions, templates, snapshots, exports ou logs. Les intégrations par webhook ou service externe doivent prévoir authentification, signatures, anti-rejeu, filtrage des destinations et protection contre SSRF/exfiltration.

Les boucles, branches parallèles, fan-out, durée, fréquence des triggers, volume de données et coûts doivent être limités par politique. Les nœuds de code arbitraire et l'exécution de binaires utilisateur sont hors périmètre initial. Les détails fonctionnels et les critères WF-001 à WF-032 figurent dans `18-creative-workflow-runtime-governance.md`.


## 6. Sécurité de publication et de livraison

Les permissions de créer un export, lancer un build, télécharger, publier, livrer, modifier une publication et retirer un contenu doivent être distinctes. Les permissions sont vérifiées sur le projet, le document, chaque ressource, la destination et les destinataires avant toute action sensible.

Les Destination Adapters utilisent des secrets référencés, des scopes minimaux, une allowlist de destinations, des limites de payload, une protection SSRF, des callbacks authentifiés et des logs expurgés. Les URLs temporaires ne doivent pas devenir des identifiants permanents ou des liens publics par défaut.

Les droits d'utilisation inconnus restent inconnus. Le système affiche les incertitudes et applique les règles de blocage ou de confirmation définies par le Workspace ou l'organisation ; il ne garantit pas juridiquement la titularité des droits.

La révocation d'un accès contrôlé par MIRACraft n'efface pas les copies déjà téléchargées. Le système ne doit pas prétendre supprimer un contenu distant sans confirmation du connecteur. Les contrôles fonctionnels sont définis dans les spécifications 20 à 22.


## 7. Quality Assurance & Validation

Le Quality Assurance & Validation System est responsable de l'orchestration des contrôles sur les créations. Il est distinct des tests d'ingénierie qui vérifient le code de MIRACraft, et distinct du Publishing Preflight qui vérifie la préparation technique d'une sortie donnée.

Les validators doivent déclarer versions, scopes, entrées, permissions, méthodes, preuves, limites et erreurs. Les validators tiers ou externes sont isolés, soumis à quotas et réseau minimal ; les documents et ressources utilisateur sont des entrées non fiables. Aucun script arbitraire contenu dans un document ne doit être exécuté par défaut.

Les contrôles IA sont identifiés comme assistés/non déterministes et soumis à la politique de données. Une sortie IA ne certifie ni droits juridiques ni conformité globale. Les rapports et preuves respectent les droits d'accès, la rétention, l'audit et l'expurgation des logs.

Les tests des moteurs et validators reposent sur des fixtures, tests de contrat, tests d'intégration, jeux de régression, golden renders lorsque pertinents, tests de sécurité et benchmarks. Les résultats de conformance d'un moteur ne remplacent pas le QA d'une création utilisateur. Voir les spécifications 23 à 25.

## 8. Sécurité et opérations — compléments v1.0

La v1.0 complète les principes de ce document par des spécifications spécialisées :

- `26` Agent Intelligence & Multi-Agent Orchestration ;
- `27` Model Gateway & AI Governance ;
- `28` Runtime, Compute & Media Processing ;
- `29` API, Event & Integration Architecture ;
- `30` Data Architecture & Information Lifecycle ;
- `31` Security, Privacy & Trust Architecture ;
- `32` Observability, Reliability & Operations ;
- `33` Usage Metering, Entitlements & Billing ;
- `34` Search, Discovery & Indexing ;
- `35` Notifications & Communication ;
- `36` Accessibility, Localization & Experience Standards ;
- `37` Extension, Connector & Developer Ecosystem ;
- `38` Deployment, Environments & Release Engineering ;
- `39` Product Analytics, Feedback & Learning ;
- `40` Architecture Closure & Implementation Readiness.

Les références externes contenues dans ces documents sont des bases de contrôle et non des attestations de conformité. Un audit de sécurité, une analyse juridique et des tests d'accessibilité restent requis avant toute revendication.

## Garde-fous de réalisation

- Appliquer le modèle C4 pour distinguer contexte système, conteneurs applicatifs, composants d'un conteneur et déploiement. Ne pas mélanger plusieurs niveaux dans un même schéma. Les diagrammes de séquence décrivent les échanges dynamiques ; ils ne remplacent pas les vues C4.
- Le monolithe modulaire reste la base proposée. Chaque extraction de service exige un ADR, un propriétaire, un besoin mesuré, un contrat, une stratégie de données et un coût opérationnel explicite.
- Les sept validation gates sont des jalons successifs ; toutes ne bloquent pas la première expérience de développement.

## Référentiels industriels applicables

C4 Model ; arc42 ; ISO/IEC/IEEE 29148:2018 ; ISO/IEC 25010:2023.

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.


---

## Source : `specs/12-decisions-and-roadmap.md`

# MIRACraft — Open Decisions & Roadmap

**Version :** 0.5
**Document :** `12-decisions-and-roadmap.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de fondation ou contrat de plateforme
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Décisions ouvertes et registre des questions

Les questions suivantes doivent être traitées avant de figer les spécifications techniques.

### Produit et expérience

- Quels profils d'utilisateurs et niveaux d'expertise sont prioritaires ?
- Quels types de créations et cas d'usage doivent être servis en premier dans chaque studio ?
- Quelle part de l'expérience est commune, et quelles libertés d'organisation sont propres à chaque studio ?
- Quelles fonctions doivent être disponibles sur mobile, et lesquelles nécessitent le desktop ?

### Graphic Engine

- Quel équilibre entre vectoriel, raster, photo et édition éditoriale ?
- Quelle profondeur de non-destructivité est attendue ?
- Quels formats d'import/export sont prioritaires ?
- Quel degré de précision et de performance est requis pour le canvas ?

### Brand Engine

- Le brief stratégique est-il intégré au studio ou lié à un espace de projet distinct ?
- Quel niveau de contrôle automatique des règles de marque est attendu ?
- Quels supports et livrables de charte sont prioritaires ?

### Product Design Engine

- Quelle profondeur de traçabilité entre besoins, exigences, flows, écrans et composants ?
- Quelle place pour le code généré et le handoff développeur ?
- Quels formats d'import/export et écosystèmes externes doivent être compatibles ?

### Animation Engine

- Priorité au vectoriel, au raster, au rigging de personnages ou à une approche hybride ?
- Quels types de personnages, mouvements et styles sont visés ?
- Quelles attentes de lecture temps réel et de rendu final ?

### Collaboration — décisions produit retenues

Les choix suivants sont retenus :

- MIRACraft prend en charge le travail individuel, collaboratif en équipe et organisationnel.
- Les cinq capacités souhaitées sont les commentaires et annotations, l'édition simultanée en temps réel, la révision et validation, le handoff de travaux et l'historique des contributions.
- Ces capacités doivent être transversales aux quatre studios prioritaires et extensibles aux futurs studios.

Voir `13-collaboration-platform.md` pour la spécification fonctionnelle et les critères COL-001 à COL-020.

### Collaboration — décisions encore ouvertes

- Le mode hors ligne : édition avec synchronisation différée, consultation seule ou fonctionnement en ligne uniquement ?
- Les collaborateurs externes : compte requis, accès invité temporaire ou lien sécurisé limité ?
- La propriété des créations : créateur, organisation, client ou règles configurables selon le contexte ?
- Le modèle détaillé des Personal Workspaces, Organizations, Workspaces et Teams.
- Le catalogue de permissions, l'héritage, les exceptions et la délégation.
- Les règles de quorum et de délégation pour les approbations.
- Les mécanismes de synchronisation, d'ordonnancement et de résolution des conflits.
- Les limites de présence, de collaboration simultanée, les règles de rétention et les objectifs de performance.


### Asset & Resource Management — proposition détaillée à valider

Le besoin d'un système partagé de ressources est déjà présent dans la Platform Foundation. La spécification `14-asset-resource-management.md` approfondit ce domaine : identité stable, versions immuables, représentations, ingestion, bibliothèques, provenance, droits déclarés, dépendances, compatibilité et adapters moteurs.

Les catégories initiales, le modèle logique, le versioning épinglé par défaut, les règles de mise à jour contrôlée et le graphe d'impact constituent des **propositions d'architecture**, pas des décisions produit définitivement approuvées.

### Asset & Resource Management — décisions encore ouvertes

- Vocabulaire final dans l'interface : Asset, Resource ou Library.
- Politique de droits inconnus ou contestés pour les livrables publics et commerciaux.
- Partage entre bibliothèques personnelles, Workspaces et organisations.
- Métadonnées privées à conserver ou expurger, notamment EXIF et géolocalisation.
- Rétention, archivage et suppression définitive.
- Quotas, tailles maximales et limites de formats.
- Déduplication physique et périmètre autorisé entre organisations.
- Recherche classique ou sémantique dans le périmètre initial.
- Ressources disponibles hors ligne et politique de synchronisation.
- Formats et fidélité de conversion propres à chaque moteur.

### Plateforme et technologie

- Quels volumes de documents, ressources et rendus sont anticipés ?
- Quels fournisseurs, moteurs open source ou bibliothèques sont admissibles selon les licences ?
- Quelles exigences de déploiement, résidence des données et conformité ?


## 2. Ordre de travail recommandé

Les spécifications détaillées ne doivent pas être écrites toutes en parallèle sans contrats communs.

1. Valider ce document de fondation et son vocabulaire.
2. Définir le Project Model, le Resource System et le Operation System ; utiliser `14-asset-resource-management.md` pour valider le modèle des ressources.
3. Spécifier l'identité, les Workspaces, les Organizations, les Teams et les permissions.
4. Définir les contrats de collaboration et les adaptateurs propres aux moteurs.
5. Valider un scénario vertical à deux utilisateurs dans Graphic : présence, opérations, conflit, commentaire, révision et restauration.
6. Vérifier les contrats communs sur un scénario Graphic complet.
7. Approfondir le Graphic Engine.
8. Spécifier Brand Engine et son intégration aux ressources et à la collaboration.
9. Spécifier Product Design Engine et son modèle de traçabilité et de revue.
10. Spécifier Animation Engine et ses échanges avec les ressources graphiques et la collaboration.
11. Valider l'architecture agentique à partir des capacités réelles des moteurs.
12. Valider les flux Asset & Resource transversaux : Graphic → Animation et Brand → Product Design.
13. Définir et valider le Design System & Component Management, en gardant séparées identité MIRACraft, Brand Identity Systems et systèmes de design utilisateurs.
14. Valider un scénario vertical Brand → User Design System → Product Design : publication, mapping des tokens, consommation, changement de release, aperçu d'impact et migration acceptée.
15. Définir Publishing & Delivery : profils, preflight, artifacts, packages, destinations et remises contrôlées.
16. Valider des scénarios verticaux export, livraison et publication sur les quatre studios, y compris les cas d'échec externe.
17. Sélectionner les technologies de stockage, recherche, conversion, build, distribution et synchronisation sur la base des exigences et mesures obtenues.

---



## 3. Design System & Component Management

Le besoin de distinguer trois domaines est établi :

1. Platform Design System de MIRACraft : apparence et composants de l'application elle-même.
2. User-Created Design Systems : tokens, composants, variantes et bibliothèques des produits conçus par les utilisateurs.
3. Brand Identity Systems : identités de marque gérées par Brand Studio.

La spécification `15-design-system-component-management.md` propose les modèles, contrats, versions, dépendances, publication et critères d'acceptation. Cette architecture reste à valider.


### Design System & Component Management — approfondissement v0.6

La distinction entre Platform Design System de MIRACraft, User-Created Design Systems et Brand Identity Systems est retenue. La spécification `15-design-system-component-management.md` v0.2 approfondit les surfaces de gestion, token editor, component editor, modèles de données, tokens typés, modes, composants composables, propriétés, variantes, états, slots, validation, releases, dépendances, migrations, adapters et critères DSM-001 à DSM-035.

**Propositions d'architecture à valider :**
- un Design System Manager transversal, accessible depuis les Workspaces et studios, sans devenir un studio métier supplémentaire ;
- trois niveaux de tokens : primitifs, sémantiques et tokens de composants ;
- des composants structurés et composables avec propriétés, variantes, états, slots et règles ;
- des releases immuables et des migrations explicitement proposées ;
- Product Design comme principal environnement d'édition et de consommation des composants d'interface ;
- Brand comme source explicite d'éléments d'identité pouvant être mappés vers les tokens d'un produit ;
- adapters propres à chaque moteur pour préserver les modèles natifs.

**Décision visuelle retenue :** les couleurs imposées au Platform Design System de MIRACraft proviennent du papillon fourni ; le fond sombre est OLED `#000000`. Cette contrainte ne s'applique pas aux Design Systems créés par les utilisateurs. Les détails exacts de l'identité visuelle sont dans `16-miracraft-visual-foundation.md`.

### Design System & Component Management — décisions encore ouvertes

- Format natif et sérialisation des Design Systems.
- Formats d'import/export initiaux et niveau de fidélité.
- Règles de compatibilité et de migration des composants.
- Breakpoints, contraintes responsive et capacités des adapters.
- Fonctionnalités initiales du Preview Runtime.
- Profondeur du code handoff et cibles techniques.
- Gestion des composants interactifs ou personnalisés provenant de sources externes.
- Politique de versioning précise et durée de support des releases.

## 4. Identité visuelle MIRACraft — décisions explicites retenues

Les décisions suivantes ont été explicitement données par l'utilisateur :

- Le fond principal sombre de MIRACraft doit être OLED, noir pur `#000000`.
- La palette chromatique MIRACraft doit utiliser uniquement les couleurs présentes dans le papillon fourni par l'utilisateur.
- Aucune couleur d'accent externe ou arbitraire ne doit être ajoutée ; l'indigo n'est pas une couleur d'action imposée.
- Les boutons doivent pouvoir être dark ou light selon le contexte et leur fonction.
- Le gradient conique issu du logo doit être utilisé sur les boutons.
- La finesse et la précision du gradient doivent être paramétrables.
- Le gradient ne doit pas être transformé en halo diffus omniprésent.

Les échantillons représentatifs extraits du logo et les règles de surface OLED sont documentés dans `16-miracraft-visual-foundation.md`. Les valeurs proposées précédemment en dehors du logo sont retirées et ne doivent plus être utilisées.

### Points visuels restant à préciser

- L'ordre exact et la position des stops issus du logo.
- L'épaisseur, l'arc et la présence du gradient selon la hiérarchie des boutons.
- Le comportement statique ou animé par défaut.
- Les opacités précises des surfaces et textes secondaires dérivés du reflet clair du logo.
- L'existence éventuelle d'un thème clair global. La présence de boutons light ne signifie pas qu'un thème clair complet est validé.
- Les familles typographiques, graisses et licences.
- La représentation des états fonctionnels sans introduire de couleurs hors logo.

Voir `16-miracraft-visual-foundation.md` pour les échantillons et les critères VIS-001 à VIS-013.

## Annexe A — Glossaire

| Terme | Définition |
|---|---|
| Platform | Socle de services transversaux de MIRACraft |
| Workspace | Espace de travail qui regroupe membres, projets et ressources |
| Studio | Environnement métier spécialisé |
| Creative Engine | Moteur qui manipule et exécute le modèle natif d'une discipline |
| Native Document | Structure éditable propre à un moteur |
| Asset / Resource | Élément réutilisable ou fichier référencé par des projets |
| Capability | Action typée et déclarée qu'un moteur sait réaliser |
| Operation | Instance d'une action préparée pour être exécutée sur un document |
| Revision | État cohérent et identifiable d'un document ou projet |
| Snapshot | Copie d'état destinée notamment à la restauration |
| Runtime | Environnement qui exécute l'édition interactive ou un traitement |
| Agent | Composant intelligent qui comprend et prépare des tâches dans un cadre contrôlé |
| Manifest | Déclaration versionnée de l'identité, des capacités et des dépendances d'un studio ou moteur |


## Annexe B — Règles de rédaction des spécifications futures

Chaque module ou moteur devra documenter au minimum :

1. objectif et périmètre ;
2. responsabilités et exclusions ;
3. utilisateurs et scénarios ;
4. concepts et modèle de données ;
5. sous-systèmes ;
6. capacités et opérations ;
7. interfaces et contrats entrants/sortants ;
8. validations et erreurs ;
9. permissions et sécurité ;
10. sauvegarde, historique et migrations ;
11. import/export et interopérabilité ;
12. exigences de performance et critères d'acceptation ;
13. dépendances et décisions ouvertes.

Une fonctionnalité ne doit pas être considérée comme spécifiée tant que son comportement, ses données, ses erreurs et ses critères de vérification ne sont pas définis.

## 5. Creative Workflow & Automation Engine

### 5.1. Orientation de conception

Le domaine `Creative Workflow & Automation Engine` est retenu comme prochaine capacité transversale à approfondir. Il doit permettre de définir, versionner et orchestrer des processus qui relient les capacités des quatre studios prioritaires et les services communs de MIRACraft.

Cette orientation ne signifie pas que toutes les propositions techniques du dossier sont définitivement approuvées. La séparation des responsabilités entre Workflow Engine, Agent Intelligence, Operation System, Creative Engines et Background Execution Runtime est la base de conception proposée.

### 5.2. Propositions d'architecture documentées

- Workflow Definition structurée en graphe orienté de nœuds et transitions typés.
- Workflow Version immuable et Workflow Run attaché à une version précise.
- Catalogue initial de nœuds : contrôle, capacité studio, données, parallèle, attente, tâche humaine, événement, ressource et Design System.
- Entrées, sorties, bindings et artifacts typés.
- Triggers manuels et événementiels ; planification et webhooks à décider pour le périmètre initial.
- Validation statique, dry run, inspection étape par étape et debugging.
- Human-in-the-loop intégré à Review & Approval et Handoff.
- Exécution durable, idempotence, déduplication, reprise, retry, timeout, annulation et compensation déclarée.
- Agent Intelligence peut proposer un workflow, mais ne publie pas et n'exécute pas en contournant les permissions.
- Workflow Designer collaboratif, distinct des Workflow Runs.

### 5.3. Décisions encore ouvertes

- Surface d'accès au Workflow Designer et priorité des parcours individuels ou équipe.
- Catalogue de templates initial.
- Triggers planifiés, webhooks et intégrations externes du MVP.
- Modèle d'identité d'exécution et comptes de service.
- Quotas, rétention, limites de concurrence et politique de coûts.
- Règles de compensation par catégorie d'opération.
- Format et versioning du graphe.
- Moteur d'orchestration, persistance, événementiel et technologies d'exécution.
- Nœuds supplémentaires et éventuel environnement d'extensions.

### 5.4. Documents de référence

- `17-creative-workflow-automation-engine.md` — modèle, triggers, Designer, templates, assistance IA et données.
- `18-creative-workflow-runtime-governance.md` — exécution, Human Tasks, sécurité, erreurs, observabilité et critères WF-001 à WF-032.
- `19-creative-workflow-studio-integration.md` — intégration des quatre moteurs et scénarios de validation.


## 6. Publishing & Delivery System

**Orientation de conception :** un domaine transversal doit distinguer Export, Publication et Delivery. Il préserve les documents natifs, produit des artifacts immuables à partir de révisions et dépendances épinglées, puis distribue les résultats via des destinations gouvernées.

### 6.1. Propositions d'architecture

- Output Profile Registry avec profils versionnés, schémas de paramètres, contraintes et déclarations de fidélité.
- Preflight Validator avec blockers, warnings et informations.
- Artifact Build Coordinator relié au Background Execution Runtime.
- Artifact Registry et Package Manifest avec checksums et provenance.
- Publication et Publication Release immuables ; les mises à jour ne remplacent pas silencieusement une release.
- Delivery Manager pour les remises à des destinataires identifiés et les accès contrôlés.
- Destination Registry et Destination Adapters déclarant individuellement leurs capacités.
- Intégration avec Review & Approval, permissions, audit et Workflow Engine.
- Les moteurs gardent la responsabilité du rendu sémantique et de la déclaration des pertes.

### 6.2. Règles fondamentales

- Export produit un artifact ; Publication rend un résultat disponible sur une destination ; Delivery remet un résultat à un destinataire ; Handoff transfère un travail ou une responsabilité.
- Chaque build référence une révision source et des versions de dépendances épinglées.
- L'export ne remplace pas et ne modifie pas le document natif.
- Une nouvelle sortie crée un nouveau build ; une mise à jour crée une nouvelle release ou livraison identifiable.
- Les actions externes nécessitent une destination approuvée et une confirmation selon la politique.
- Une révocation ne garantit pas la suppression des copies déjà téléchargées.

### 6.3. Décisions ouvertes

- Formats concrets et profils prioritaires des quatre studios.
- Première liste de destinations/connecteurs et leurs APIs.
- Delivery Page interne et personnalisation de marque.
- Accès externe (compte, invitation ou lien temporaire), lié aux choix de Collaboration Platform.
- Publication publique ou planifiée et capacités de retrait.
- Possibilité de livrer les documents natifs et sources éditables.
- Règles de preuve de livraison/acceptation client.
- Rétention, quotas, coût de bande passante et stockage.
- Politique juridique de propriété, licences et transfert de droits.

### 6.4. Documents de référence

- `20-publishing-delivery-foundation.md` — modèles, distinctions et architecture du domaine.
- `21-export-profiles-artifact-build.md` — profils, preflight, builds, artifacts et packages.
- `22-publishing-destinations-delivery-governance.md` — destinations, publications, remises et gouvernance.


## 7. Quality Assurance & Validation System

### 7.1. Orientation ajoutée à la conception

Le Quality Assurance & Validation System est la prochaine capacité transversale étudiée. Il doit évaluer les documents natifs, dépendances et artifacts par rapport à des Quality Profiles explicites, contextualisés et versionnés.

### 7.2. Propositions d'architecture

- Distinguer Creative Quality Validation, Engineering Quality & Engine Conformance, Review & Approval et Publishing Preflight.
- Définir Quality Profiles versionnés et composables selon studio, projet, organisation et cible.
- Faire déclarer les validators par manifests, avec compatibilité, préconditions, méthode, preuves, versions et limites.
- Conserver les statuts pass/fail/warning/inconclusive/not_applicable/skipped/error.
- Refuser d'assimiler l'absence de preuve, un contrôle non exécuté ou une erreur à un résultat réussi.
- Ne pas imposer de score universel unique de qualité créative.
- Les validations IA restent des recommandations identifiées ; les corrections passent par Operation System.
- Les moteurs conservent la propriété des règles sémantiques de leurs documents.
- Ajouter des Engine Conformance Packs pour tester les implémentations et validators de MIRACraft.

### 7.3. Limites et décisions ouvertes

Les profils intégrés, règles obligatoires par studio, standards d'accessibilité et versions, seuils de performance, validators IA, politiques de données, exceptions, rétention de preuves et critères de stabilité moteur restent à décider. Le contenu des spécifications 23 à 25 est une proposition d'architecture et ne vaut pas validation explicite de toutes ses règles.

### 7.4. Documents de référence

- `23-quality-assurance-validation-foundation.md` — objectifs, frontières, profils, règles, résultats, findings, limites IA et intégrations.
- `24-validation-engine-runtime-evidence.md` — manifests, modèles de données, pipeline, runtime, preuves, cache, sécurité et erreurs.
- `25-studio-quality-profiles-conformance.md` — profils Graphic, Brand, Product Design, Animation et conformance des moteurs.

## 8. Baseline d'architecture v1.0

### 8.1. Domaines ajoutés

Les domaines Agent Intelligence approfondie, Model Gateway, Runtime/Compute, API/Event, Data Lifecycle, Security/Privacy, Observability, Metering/Entitlements, Search, Notifications, Accessibility/Localization, Extensions, Release Engineering et Product Analytics sont désormais documentés dans les spécifications 26 à 42.

### 8.2. Décisions retenues maintenues

- Quatre studios prioritaires : Graphic, Brand, Product Design, Animation.
- Modèles natifs spécifiques aux moteurs ; pas de format universel imposé.
- Agents séparés des moteurs ; mutations via Operation System.
- Travail individuel, équipe et organisation, avec commentaires, édition simultanée, reviews, handoff et history.
- Shared Asset & Resource System et User Design System distinct du Platform Design System.
- Export, Publication, Delivery et Handoff restent des notions distinctes.
- Qualité déterministe et jugement subjectif restent séparés.
- Identité MIRACraft : OLED `#000000`, palette chromatique exclusivement issue du papillon, boutons dark/light et gradient conique du logo ; aucun indigo ou accent arbitraire.

### 8.3. Propositions non figées

Les documents 26 à 40 ajoutent des contrats et recommandations. Ils ne choisissent pas automatiquement les modèles IA, fournisseurs, stacks, bases de données, runtimes, formats natifs, algorithmes de synchronisation, quotas, prix, régions, SLO ou outils d'extension.

### 8.4. Questions utilisateur à résoudre avant MVP

- Off-line : consultation seule ou édition locale synchronisée.
- Invités : compte obligatoire, accès guest ou liens temporaires sécurisés.
- Propriété : créateur, organisation ou politique configurable selon contrat.
- Choix du premier studio pilote et tranche verticale à livrer.
- Périmètre MVP de chaque moteur et fonctionnalités explicitement différées.
- Palette exacte du gradient, ordre et position des stops, épaisseur et animation.
- Typographie, thème clair éventuel, principes responsive des surfaces spécialisées.

### 8.5. Décisions techniques à enregistrer en ADR

Voir `40-architecture-closure-implementation-readiness.md` pour les 18 ADR requis et les sept validation gates.

## 9. Droits, licences et administration de plateforme

### 9.1. Architecture proposée

- Chaque ressource peut porter un RightsRecord versionné et une provenance explicite.
- Le système distingue creator, rights holder, account owner, project owner et license.
- Le statut `unknown` n'est jamais traité comme une autorisation.
- Les dérivés conservent leurs dépendances de provenance.
- Les exports/publications/livraisons peuvent exiger un Rights Preflight.
- Les accès internes au contenu sont séparés des opérations admin et support ; diagnostic minimisé par défaut, break-glass exceptionnel et audité.

### 9.2. Questions ouvertes

Règles et responsabilité juridique par marché, statut contractuel de MIRACraft, contenus IA, licences initialement prises en charge, processus takedown/appeal, niveaux de support, durée des diagnostics et politique de transparence des accès privilégiés.

### 9.3. Documents de référence

`41-ip-rights-licensing-creative-provenance.md` et `42-platform-admin-support-trust-operations.md`.

## Règle de maintien de ce document

Ce fichier sert de registre des décisions, des questions ouvertes et de l'ordre de travail. Il ne doit pas recopier les spécifications détaillées. Chaque décision possède un statut, un responsable, une date et un lien vers un ADR si elle affecte durablement l'architecture. Les détails d'un domaine restent dans son document source.


---

## Source : `specs/13-collaboration-platform.md`

# MIRACraft — Collaboration Platform

**Version :** 0.2  
**Document :** `13-collaboration-platform.md`  
**Statut :** Décisions produit retenues ; architecture fonctionnelle proposée ; choix techniques ouverts  
**Dépendances :** `00-product-foundation.md`, `01-platform-foundation.md`, `02-studio-engine-contracts.md`, `03-operation-system.md`, `10-studio-interoperability.md`, `11-technical-security-validation.md`

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objet et statut des décisions

Cette spécification définit la collaboration comme une capacité transversale de MIRACraft. Elle doit servir le travail personnel, les équipes et les organisations, sans imposer aux quatre Creative Engines un modèle documentaire ou des interactions identiques.

Les formulations sont classées ainsi :

- **Décision produit retenue** : choix explicitement formulé par l'utilisateur.
- **Proposition d'architecture** : mécanisme recommandé pour rendre le choix réalisable ; il reste à valider.
- **À décider** : point non tranché. Il ne doit pas être traité comme une exigence confirmée.

### 1.1. Décisions produit retenues

Les choix suivants ont été explicitement retenus :

1. MIRACraft doit prendre en charge les trois modes de travail : individuel, collaboratif en équipe et organisationnel.
2. Les cinq interactions collaboratives souhaitées sont :
   - commentaires et annotations ;
   - édition simultanée en temps réel ;
   - révision et validation des créations ;
   - transmission de projets ou de travaux entre créateurs ;
   - historique des contributions.
3. Ces capacités doivent être pensées pour les quatre studios prioritaires : Graphic, Brand, Product Design et Animation, et rester extensibles aux futurs studios.

Ces décisions décrivent le périmètre produit. Elles ne figent pas encore le schéma de données définitif, les technologies de synchronisation ou les règles de propriété.

### 1.2. Objectifs

- Permettre à une même identité MIRACraft de travailler dans un espace personnel et dans plusieurs contextes collectifs.
- Partager des projets et documents avec des droits explicites.
- Collaborer en temps réel sans perte silencieuse des modifications.
- Attacher les commentaires aux objets, composants, zones ou intervalles pertinents du document.
- Organiser des cycles de revue et d'approbation traçables.
- Transmettre un travail entre personnes, équipes, Workspaces ou studios.
- Conserver les auteurs, les opérations, les révisions et les décisions.
- Préserver les modèles natifs et les règles métier des Creative Engines.

### 1.3. Hors périmètre de cette spécification

Cette spécification ne choisit pas encore :

- une technologie précise de temps réel, de stockage ou de présence ;
- CRDT, OT ou une stratégie universelle de résolution des conflits ;
- la politique finale de fonctionnement hors ligne ;
- le modèle juridique de propriété des créations ;
- les conditions commerciales, quotas ou limites de sièges ;
- les durées de conservation, SLA ou objectifs chiffrés de performance.

## 2. Principes d'architecture

### 2.1. Collaboration transversale

**Proposition d'architecture :** créer un domaine logique `Collaboration Platform` utilisé par les studios et moteurs au moyen de contrats explicites. Les studios ne réimplémentent pas chacun les invitations, commentaires, permissions, revues ou notifications.

La Collaboration Platform ne possède pas la sémantique interne des documents natifs. Elle gère les participants, accès, sessions, discussions, cycles de validation, transmissions et traces. Le moteur concerné reste responsable de la validité et de l'interprétation de ses opérations.

### 2.2. Identité, appartenance et accès sont distincts

Une personne possède une identité globale. Son appartenance à une organisation ou à un Workspace, son rôle et ses autorisations sur une ressource sont des relations séparées.

Ne pas confondre :

- créateur initial du projet ;
- propriétaire ou titulaire des droits sur le projet ;
- responsable opérationnel actuel ;
- utilisateur qui a accès au projet ;
- auteur d'une opération donnée.

La politique finale de propriété est **à décider**.

### 2.3. Le document natif reste maître de sa sémantique

Les commentaires, opérations, versions, revues et transferts peuvent référencer des objets natifs, mais ils ne doivent pas transformer les modèles des studios en un format universel.

### 2.4. Aucun changement silencieux

Une modification, une mise à jour de ressource, une restauration, une révocation d'accès ou une transmission doit être explicite, autorisée et traçable. En cas de conflit non résolu, le système doit le signaler plutôt que perdre ou écraser silencieusement le travail.

## 3. Modèle d'espaces et d'appartenance

### 3.1. Concepts

| Entité | Responsabilité | Statut |
|---|---|---|
| `User` | Identité globale d'une personne | Concept commun retenu dans la fondation |
| `PersonalWorkspace` | Espace personnel associé à un utilisateur | Proposition d'architecture |
| `Organization` | Périmètre de gouvernance collectif | Proposition d'architecture |
| `Workspace` | Espace contenant projets, ressources et membres | Concept de plateforme existant ; modèle détaillé à valider |
| `Team` | Groupe de personnes avec une responsabilité commune | Proposition d'architecture |
| `Membership` | Appartenance d'un utilisateur à un périmètre | Proposition d'architecture |
| `TeamMembership` | Appartenance à une équipe | Proposition d'architecture |
| `AccessGrant` | Permission accordée sur une ressource ou un périmètre | Proposition d'architecture |

### 3.2. Relations proposées

```text
User
├── PersonalWorkspace
└── Memberships
    ├── Organization A
    │   ├── Workspaces
    │   │   ├── Projects
    │   │   └── Resources
    │   └── Teams
    └── Organization B
        ├── Workspaces
        └── Teams
```

Relations et règles proposées :

- Un utilisateur peut appartenir à plusieurs organisations.
- Une organisation peut gérer plusieurs Workspaces et équipes.
- Une équipe peut intervenir dans plusieurs Workspaces selon les autorisations reçues.
- Un projet possède un Workspace de rattachement principal.
- Un projet peut être partagé avec des utilisateurs ou équipes autorisés sans être dupliqué.
- Le partage inter-organisation doit être explicite, limité et révocable.

Ces relations constituent le modèle cible proposé ; elles devront être vérifiées avec les scénarios de facturation, propriété et gouvernance avant d'être figées.

### 3.3. Métadonnées de projet liées à la collaboration

En complément du modèle de projet défini dans `01-platform-foundation.md`, les métadonnées à considérer sont :

- `created_by_user_id` : auteur initial ;
- `workspace_id` : Workspace de rattachement ;
- `owner_subject` : sujet auquel la propriété est attribuée, si le modèle de propriété le permet ;
- `current_responsible_id` : responsable opérationnel, facultatif ;
- `sharing_policy_id` : politique d'accès applicable ;
- `collaboration_state` : état de collaboration, si nécessaire.

Ne pas créer de redondance entre ces champs et les relations d'appartenance. Le schéma physique sera défini lors de la conception du modèle de données.

## 4. Contrôle d'accès

### 4.1. Approche proposée

**Proposition :** RBAC (rôles) complété par un contrôle contextuel sur la ressource, le Workspace, l'organisation et les politiques applicables. Une attribution de rôle ne doit pas, à elle seule, donner accès à tous les contenus de l'organisation.

### 4.2. Rôles de référence

| Rôle | Capacités indicatives |
|---|---|
| `Owner` | Gouvernance de la ressource ou du périmètre dont il est propriétaire |
| `OrganizationAdmin` | Administration de l'organisation selon ses politiques |
| `WorkspaceManager` | Gestion des membres, projets et paramètres du Workspace |
| `Editor` | Modification des documents autorisés |
| `Reviewer` | Consultation, commentaires et décisions de revue autorisées |
| `Commenter` | Commentaires et annotations sans édition du document |
| `Viewer` | Consultation uniquement |
| `Guest` | Accès externe limité, temporaire et explicitement accordé |

Les rôles sont des profils de référence, non une liste fermée. Les permissions effectives doivent être calculées à partir du sujet, de la ressource, du périmètre, des politiques et des éventuelles restrictions.

### 4.3. Granularité

Les permissions peuvent être attribuées à plusieurs niveaux : organisation, Workspace, équipe, projet, document ou ressource. Le système doit définir une règle de priorité et de révocation pour éviter les droits contradictoires.

### 4.4. Agents IA comme acteurs

Un agent est un acteur identifiable, mais son autorité est limitée par le contexte et les permissions accordées par l'utilisateur ou le processus initiateur.

Chaque exécution doit pouvoir être reliée à :

- l'identité de l'agent ;
- l'utilisateur ou le processus initiateur ;
- le projet et document concernés ;
- les permissions effectivement utilisées ;
- les opérations proposées et exécutées.

Un agent ne peut pas élargir lui-même ses droits ni dépasser ceux de son initiateur. Les contrôles sont effectués côté serveur.

## 5. Studio Collaboration Adapter

Chaque Creative Engine prioritaire doit exposer un adaptateur de collaboration. L'adaptateur conserve la sémantique propre au moteur et permet à la plateforme de fournir les capacités communes.

| Contrat | Responsabilité |
|---|---|
| `DocumentIdentityProvider` | Identifiants stables du document et de ses cibles |
| `AnchorResolver` | Résolution et mise à jour des ancrages de commentaires |
| `OperationSyncProvider` | Déclaration des opérations synchronisables |
| `ConflictResolver` | Détection et résolution sémantique des conflits |
| `SnapshotProvider` | Production et restauration des états |
| `RevisionDiffProvider` | Comparaison de révisions |
| `ReviewContextProvider` | Contexte utile à la revue et à l'approbation |
| `HandoffProvider` | Préparation, export et réception de transferts |

Responsabilités spécifiques :

- **Graphic** : objets, calques, groupes, artboards et coordonnées du canvas.
- **Brand** : éléments d'identité, variantes, tokens, règles et dépendances de marque.
- **Product Design** : exigences, flows, écrans, composants, propriétés et liens de traçabilité.
- **Animation** : scènes, couches, rigs, pistes, intervalles temporels et images clés.

Aucun adaptateur ne doit exposer une mutation arbitraire de la structure native.

## 6. Sécurité, fiabilité et confidentialité

Exigences :

- vérifier les permissions à l'ouverture du document et pendant la session ;
- propager les changements et révocations d'accès aux sessions actives ;
- isoler les données des organisations ;
- contrôler les droits sur chaque ressource et transfert ;
- protéger les canaux de présence et de synchronisation ;
- valider les entrées et limiter les charges abusives ;
- attribuer les opérations à leur véritable acteur ;
- conserver la relation agent / initiateur / opérations ;
- éviter qu'une notification révèle le contenu d'un document non accessible ;
- journaliser les événements sensibles ;
- définir sauvegarde, reprise, rétention et suppression.

Les exigences chiffrées de disponibilité, latence, taille de document, nombre de collaborateurs simultanés et temps de reprise restent à établir par des tests représentatifs.

## 7. Critères d'acceptation

| ID | Critère vérifiable |
|---|---|
| COL-001 | Un utilisateur peut travailler dans un espace personnel. |
| COL-002 | Un utilisateur peut appartenir à plusieurs organisations sans mélanger leurs données. |
| COL-003 | Une organisation peut gérer plusieurs Workspaces et équipes selon le modèle retenu. |
| COL-004 | Un projet peut être partagé avec des rôles et permissions différenciés. |
| COL-005 | Un utilisateur révoqué cesse de recevoir les données du document après application de la révocation. |
| COL-006 | Deux utilisateurs voient la présence de l'autre dans un document autorisé. |
| COL-007 | Deux utilisateurs peuvent effectuer des modifications simultanées sans perte silencieuse. |
| COL-008 | Les conflits non résolus sont signalés et récupérables. |
| COL-009 | Les commentaires restent rattachés à leur cible après déplacement. |
| COL-010 | Une cible supprimée ne fait pas disparaître son fil de commentaires. |
| COL-011 | Une revue référence une révision précise. |
| COL-012 | Une approbation n'approuve pas implicitement une révision ultérieure. |
| COL-013 | Un handoff conserve la provenance et déclare ses conversions/pertes. |
| COL-014 | L'historique identifie l'auteur et l'origine des opérations. |
| COL-015 | Undo n'efface pas les modifications indépendantes d'un autre utilisateur. |
| COL-016 | Une révision antérieure peut être restaurée selon les permissions. |
| COL-017 | Un agent ne dépasse pas les droits de son initiateur. |
| COL-018 | Un agent et ses opérations sont identifiables dans l'historique. |
| COL-019 | Les notifications et flux d'activité respectent les permissions actuelles. |
| COL-020 | Les quatre moteurs prioritaires peuvent intégrer le contrat sans exposer leur modèle natif privé. |

## 8. Questions ouvertes

Les questions suivantes ne sont pas considérées comme décidées :

1. **Hors ligne :** édition hors ligne avec synchronisation différée, consultation seule ou mode exclusivement en ligne ?
2. **Collaborateurs externes :** compte MIRACraft obligatoire, accès invité temporaire ou liens sécurisés limités ?
3. **Propriété des créations :** créateur, organisation, client ou modèle configurable selon le contexte contractuel ?
4. **Organisation :** règles exactes entre Personal Workspace, Organization, Workspace et Team.
5. **Permissions :** catalogue final des permissions, héritage, exceptions, délégation et accès d'urgence.
6. **Revue :** règles de quorum, réviseurs obligatoires, délégation et réouverture d'une validation.
7. **Temps réel :** technologie de transport, modèle d'ordonnancement, CRDT/OT ou stratégie spécifique par moteur.
8. **Rétention :** durées des présences, opérations, versions, activités et audits.
9. **Échelle :** nombre de collaborateurs simultanés et tailles de documents cibles.
10. **Facturation :** sièges, invités, organisations, volumes et éventuelles limites de collaboration.

## 9. Ordre de conception et de validation

1. Valider les entités d'identité, d'organisation, de Workspace et d'appartenance.
2. Définir le modèle de permissions et les invariants d'isolation.
3. Stabiliser les opérations persistantes, révisions et snapshots.
4. Définir les contrats `Studio Collaboration Adapter`.
5. Construire un scénario de synchronisation avec deux utilisateurs sur un document Graphic.
6. Valider commentaires et ancrages sur des objets graphiques.
7. Tester conflits, reconnexion, attribution et Undo collaboratif.
8. Ajouter revue, approbation et handoff.
9. Adapter et tester les contrats sur Brand, Product Design et Animation.
10. Choisir les technologies à partir des mesures et cas de test.

La capacité hors ligne, les collaborateurs externes et les règles de propriété doivent être arbitrés avant de figer les contrats d'accès, de synchronisation et de facturation.

## Annexe A — Glossaire complémentaire

| Terme | Définition |
|---|---|
| Presence | Informations temporaires sur les participants actifs |
| Membership | Relation d'appartenance à une organisation ou un Workspace |
| Access Grant | Permission accordée sur un périmètre ou une ressource |
| Operation Event | Modification persistante, identifiée et attribuée |
| Comment Anchor | Référence sémantique et éventuellement spatiale/temporelle d'un commentaire |
| Review Request | Demande de validation d'une révision précise |
| Handoff | Transmission structurée de travail ou responsabilité |
| Soft Lock | Signal temporaire d'édition d'un élément sensible |
| Activity Feed | Flux des événements significatifs visibles à un utilisateur |
| Studio Collaboration Adapter | Contrat par lequel un moteur expose ses capacités collaboratives |

## 10. Relation entre Handoff et Delivery

Le Handoff transfère une responsabilité ou un travail entre collaborateurs, équipes ou studios dans le processus de création. La Delivery remet des artifacts ou packages à un destinataire avec des permissions d'accès définies. Les deux mécanismes peuvent être associés, mais ne sont pas interchangeables.

Une Delivery Page peut offrir commentaires, demandes de changement ou acceptation explicite si la politique l'autorise. Ces interactions ne donnent pas automatiquement accès au document natif ni à l'historique interne du projet. Voir les spécifications 20 et 22.


## Spécifications complémentaires

- [`43-collaboration-presence-realtime-sync.md`](./43-collaboration-presence-realtime-sync.md) — présence, sessions, synchronisation et conflits.
- [`44-collaboration-comments-review-handoff-history.md`](./44-collaboration-comments-review-handoff-history.md) — commentaires, révisions, approbations, transmissions et activité.

## Garde-fous de réalisation

- Livrer par phases : identité/permissions et partage avant présence ; commentaires et revue ensuite ; édition simultanée après prototype sur un document natif réel.
- Ne pas imposer CRDT ou OT à tous les moteurs. Commencer par validation serveur des opérations et détection de conflits ; choisir un mécanisme spécialisé uniquement pour un type de document démontré.
- L'édition hors ligne, les invités par lien et la propriété contractuelle restent des décisions ouvertes ; le système ne doit pas les présenter comme acquis.


---

## Source : `specs/14-asset-resource-management.md`

# MIRACraft — Asset & Resource Management System

**Version :** 0.3  
**Document :** `14-asset-resource-management.md`  
**Statut :** Proposition d'architecture détaillée à valider  
**Dépendances conceptuelles :** Platform Foundation, Studio & Engine Contracts, Operation System, Creative Infrastructure, Studio Interoperability, Collaboration Platform.

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3


**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objet et statut

Cette spécification définit le domaine transversal responsable du cycle de vie des ressources réutilisables dans MIRACraft : identification, ingestion, validation, stockage, catalogage, versions, dérivés, droits d'utilisation connus, dépendances, partage et consommation par les studios.

Elle approfondit le principe `Shared Asset & Resource System` déjà posé dans `01-platform-foundation.md`. Elle ne remplace pas les modèles natifs des Creative Engines.

### 1.1. Objectifs

- Fournir une bibliothèque de ressources commune aux espaces personnels, équipes et organisations.
- Permettre aux quatre studios prioritaires de publier, découvrir, référencer et consommer des ressources.
- Préserver les fichiers sources et, lorsque disponibles, les structures éditables.
- Gérer les versions, variantes, conversions et relations de provenance.
- Rendre visibles les dépendances entre les ressources et les projets.
- Contrôler les droits d'accès et conserver les informations d'origine et d'utilisation connues.
- Éviter les mises à jour ou suppressions silencieuses qui casseraient un projet.
- Maintenir une architecture indépendante des fournisseurs de stockage, des formats et des moteurs.

### 1.2. Hors périmètre

Cette spécification ne définit pas encore :

- une marketplace publique ou un système de vente d'assets ;
- un catalogue commercial de créateurs tiers ;
- un fournisseur de stockage, CDN, moteur de recherche ou service antivirus précis ;
- un format universel de ressources éditables ;
- une politique juridique garantissant qu'une ressource est libre de droits ;
- les quotas, tarifs, limites de stockage ou durées de rétention définitifs ;
- les formats d'import/export exhaustifs de chaque moteur ;
- un système de génération de contenu : la génération est exécutée par les moteurs ou services concernés, puis ses résultats peuvent être enregistrés comme ressources.

### 1.3. Terminologie

Les termes communs sont définis dans `../GLOSSARY.md`. Dans ce domaine, `Resource` désigne l'enveloppe gérée par MIRACraft ; `Asset` désigne une ressource de contenu consommée par un ou plusieurs moteurs.

## 2. Principes d'architecture

### 2.1. Séparer ressource, document et projet

- Un `Project` est un conteneur de travail et de cycle de vie.
- Un `Native Document` est la structure éditable détenue par un moteur.
- Une `Resource` est un élément géré qui peut être référencé par plusieurs projets et moteurs.
- Un `Export` est un résultat de livraison ; il ne remplace pas le document natif.

Un document natif peut contenir des objets intégrés ou des références vers des ressources externes. Le moteur déclare ce choix et ses conséquences.

### 2.2. La ressource partagée n'est pas un document universel

Une image raster, une illustration vectorielle, un token de marque, un composant d'interface et un personnage articulé ne partagent pas les mêmes comportements. La plateforme fournit une enveloppe de gestion, des métadonnées communes et des contrats d'accès. Le moteur propriétaire conserve la sémantique des structures spécialisées.

### 2.3. Versionner sans mutation silencieuse

Une version publiée d'une ressource est immuable. Une modification produit une nouvelle version ou un nouveau dérivé. Les projets qui utilisent une version déterminée ne changent pas automatiquement lorsque la ressource source évolue.

### 2.4. Préserver la provenance

Une ressource importée, créée dans MIRACraft, générée par un agent, dérivée ou convertie doit pouvoir conserver les informations d'origine disponibles. Les informations inconnues doivent rester explicitement inconnues ; le système ne doit pas inventer de droits ou d'attribution.

### 2.5. Séparer logique et stockage physique

Les identifiants de ressource et de version ne doivent pas exposer directement un fournisseur ou un chemin de stockage. Les moteurs passent par le Resource Service et ses adaptateurs.

### 2.6. Contrôle d'accès cohérent

La découverte, la prévisualisation, le téléchargement, la modification des métadonnées et l'utilisation d'une ressource sont des permissions distinctes possibles. Un accès à un projet ne doit pas automatiquement accorder un accès global à toutes les ressources du Workspace, et inversement.

## 3. Classification des ressources

La classification doit être extensible. Elle ne doit pas devenir une énumération rigide empêchant d'ajouter de nouveaux types.

### 3.1. Familles initiales

| Famille | Exemples | Studios consommateurs principaux |
|---|---|---|
| Raster & Photo | photographies, textures, images, captures | Graphic, Brand, Product Design, Animation |
| Vector & Illustration | SVG, tracés, icônes, illustrations structurées | Graphic, Brand, Product Design, Animation |
| Typography | polices, familles, styles, fichiers typographiques | Graphic, Brand, Product Design |
| Brand Resources | logos, variantes, palettes, tokens, motifs, règles | Brand, Graphic, Product Design |
| UI Resources | composants, icônes UI, patterns, bibliothèques, prototypes exportables | Product Design, Graphic |
| Character & Motion | personnages, poses, rigs, séquences, éléments animables | Animation, Graphic |
| Audio & Video | sons, voix, musique, vidéo de référence | Animation et futurs moteurs concernés |
| 3D & Spatial | modèles, matériaux, environnements, références spatiales | futurs moteurs 3D, Animation selon compatibilité |
| Documents & References | PDF, briefs, documents de référence, fichiers sources | tous les studios selon leurs capacités |
| Generated Outputs | rendus, variantes, images ou médias produits par un moteur ou agent | selon le type et la provenance |

Cette classification est initiale. Le catalogue final et les taxonomies métier seront enrichis selon les capacités réelles des moteurs.

### 3.2. Type déclaré et format détecté

Il faut distinguer :

- `resource_type` : catégorie sémantique MIRACraft ;
- `media_type` : type de média détecté ou déclaré ;
- `file_format` : format et version lorsque connus ;
- `native_type` : type propre à un moteur, si la ressource représente une structure native ;
- `representations` : rendus ou conversions disponibles.

L'extension d'un fichier ne suffit pas à déterminer son type. Le traitement d'ingestion doit vérifier le contenu lorsque c'est possible et signaler les incohérences.

## 4. Architecture fonctionnelle

### 4.1. Domaines du Resource Management System

1. **Resource Registry** — identité, type, statut et métadonnées canoniques.
2. **Ingestion Pipeline** — réception, quarantaine, validation, extraction et traitement.
3. **Blob & Representation Storage** — conservation des sources et dérivés.
4. **Metadata & Search** — indexation, recherche, filtres et collections.
5. **Version Management** — versions immuables et relations entre versions.
6. **Dependency & Provenance Graph** — dépendances, origines et dérivations.
7. **Access & Sharing** — permissions, partage et révocation.
8. **Resource Compatibility** — capacités d'usage déclarées par les moteurs.
9. **Lifecycle Management** — publication, archivage, restauration et suppression.
10. **Usage & Impact Tracking** — projets consommateurs, versions utilisées et impact d'une évolution.

### 4.2. Limites de responsabilité

Le Resource Management System ne doit pas :

- éditer lui-même un document natif ;
- remplacer le moteur de rendu spécialisé ;
- convertir automatiquement toute ressource en format supposé universel ;
- décider seul de la validité juridique d'une licence ;
- modifier les projets consommateurs lorsqu'une ressource change ;
- contourner les permissions du projet ou de l'organisation.

### 4.3. Relation avec les autres domaines

| Domaine | Relation avec Resource Management |
|---|---|
| Project Service | Associe des références de ressources aux projets et documents. |
| Creative Engines | Publient, consomment, valident et convertissent les ressources via un adapter. |
| Collaboration Platform | Applique les accès, partage, commentaires, handoff et traçabilité. |
| Operation System | Enregistre les actions qui modifient les références ou métadonnées selon les politiques. |
| Creative Infrastructure | Exécute ingestion, extraction, conversion, aperçu et autres tâches de fond. |
| Agent Intelligence | Recherche et propose l'utilisation de ressources dans le cadre des permissions accordées. |
| Import/Export | Déclare les formats, conversions, pertes et résultats de portabilité. |

## 5. Modèle conceptuel des données

Le modèle est logique et ne constitue pas encore un schéma SQL définitif.

### 5.1. Resource

Identité logique stable d'une ressource, indépendamment de ses versions et de ses emplacements physiques.

Champs conceptuels :

- `resource_id` ;
- `resource_type` et `resource_subtype` ;
- `display_name` et description ;
- `created_by` et `created_at` ;
- `workspace_id` ou périmètre de bibliothèque ;
- référence de propriétaire/titulaire (`owner_subject`, à aligner sur la politique de propriété encore ouverte) ;
- `visibility` et policy reference ;
- `lifecycle_status` ;
- `current_version_id` ;
- tags, catégorie et métadonnées extensibles typées.

Le nom et les métadonnées descriptives peuvent évoluer sans changer l'identité logique de la ressource. Les contenus des versions publiées restent immuables.

### 5.2. ResourceVersion

Représente une version immuable du contenu logique.

Champs conceptuels :

- `resource_version_id` ;
- `resource_id` ;
- numéro ou identifiant de version ;
- `created_by` et `created_at` ;
- `source_representation_id` ;
- `content_hash` ;
- `schema_or_format_version` si applicable ;
- `parent_version_id` ou relation de branche/dérivation si nécessaire ;
- commentaire de version et état de validation.

Une nouvelle version ne remplace pas l'ancienne. Une version peut être marquée courante, remplacée, archivée ou restreinte sans perdre son identité historique.

### 5.3. ResourceBlob

Référence la donnée binaire stockée. Plusieurs représentations peuvent pointer vers des blobs identiques lorsque les règles de sécurité et d'isolation le permettent.

Champs conceptuels : identifiant, empreinte, taille, media type détecté, emplacement abstrait, statut de sécurité, date d'ingestion et statut de disponibilité.

Les chemins physiques, clés d'objets ou URLs signées ne sont pas des identifiants métier publics.

### 5.4. ResourceRepresentation

Une version peut disposer de plusieurs représentations :

- source/master conservé ;
- miniature ;
- aperçu ;
- proxy optimisé pour l'édition ou la lecture ;
- conversion vers un format accepté par un moteur ;
- rendu aplati pour aperçu ;
- métadonnées techniques extraites.

Chaque représentation précise son rôle, son format, sa taille, sa fidélité, sa méthode de production, sa version d'outil et sa relation avec la version source.

Une représentation dérivée ne doit jamais être présentée comme le master éditable si elle a perdu des structures.

### 5.5. ResourceReference

Représente l'utilisation d'une ressource dans un projet ou un document.

Champs conceptuels :

- `reference_id` ;
- `resource_id` et `resource_version_id` ;
- projet et document consommateurs ;
- moteur et identifiant de cible natif ;
- mode de liaison (`Pinned`, `FollowLatest`, `Embedded`, `DerivedCopy` ou équivalent) ;
- statut de disponibilité et de compatibilité ;
- informations de transformation locale éventuelle.

**Proposition par défaut :** les documents utilisent une version épinglée (`Pinned`). Le mode `FollowLatest` ne doit être utilisé que si le projet le demande explicitement et si le moteur sait gérer l'impact d'une mise à jour.

### 5.6. ResourceDependency

Décrit une dépendance entre ressources, représentations, documents ou composants de bibliothèques.

Une relation doit préciser :

- la ressource dépendante et la ressource requise ;
- le type de relation (`uses`, `derived_from`, `contains`, `requires`, `font_dependency`, `component_dependency`, etc.) ;
- la version ciblée ;
- si la dépendance est obligatoire ou facultative ;
- l'effet attendu si elle devient indisponible ou incompatible.

Le graphe doit pouvoir signaler les dépendances transitives et les cycles interdits selon le type de relation.

### 5.7. ProvenanceRecord

Conserve les informations disponibles sur l'origine d'une ressource :

- créée dans MIRACraft ;
- importée par un utilisateur ;
- dérivée d'une autre ressource ;
- convertie depuis un autre format ;
- générée par un moteur ou un agent ;
- fournie par un tiers ou une bibliothèque.

Pour une génération assistée par IA, les métadonnées peuvent inclure l'agent/service, l'horodatage, les paramètres non sensibles retenus et la référence à l'opération d'origine, selon les règles de confidentialité.

Les données de provenance sont factuelles. Elles ne constituent pas, à elles seules, une preuve juridique de propriété.

### 5.8. Rights & License Metadata

Le système doit pouvoir conserver des informations déclarées ou reçues concernant :

- auteur ou créateur déclaré ;
- source et URL d'origine si connues ;
- type de licence et texte/référence de licence ;
- attribution requise ;
- usages permis ou restreints tels que déclarés ;
- date d'expiration ou conditions connues ;
- statut de vérification et personne ayant fourni l'information.

Valeurs de statut proposées : `Unknown`, `Declared`, `NeedsReview`, `Restricted`, `Reviewed`.

`Reviewed` signifie que le contrôle interne prévu a été réalisé ; il ne doit pas être affiché comme une garantie juridique universelle.

Une ressource dont les droits sont inconnus peut être conservée dans un espace privé avec un avertissement, mais son utilisation dans un livrable public ou commercial peut être restreinte par une politique configurable. Cette politique reste à valider.

## 6. Bibliothèques et organisation

### 6.1. Scopes de bibliothèque

Proposition d'architecture : permettre plusieurs périmètres de bibliothèque :

- bibliothèque personnelle ;
- bibliothèque de Workspace ;
- bibliothèque d'organisation ;
- bibliothèque de projet ;
- bibliothèque système gérée par MIRACraft, si un tel catalogue est introduit.

Une ressource peut être partagée entre périmètres par un droit d'accès explicite. Le partage ne doit pas créer automatiquement une copie ni transférer la propriété.

### 6.2. Collections et organisation

Le système doit permettre :

- collections manuelles ;
- dossiers ou espaces de classement si retenus dans l'expérience ;
- tags ;
- filtres par type, studio, date, auteur, origine, format et statut des droits ;
- favoris et éléments récents ;
- regroupements automatiques par projet, provenance ou dépendance.

Les collections organisent les ressources ; elles ne changent pas leur identité ou leur version.

### 6.3. Recherche

La recherche doit combiner :

- nom et description ;
- type et sous-type ;
- tags et métadonnées ;
- auteur, origine et Workspace ;
- formats et propriétés techniques ;
- droits et statut de validation ;
- compatibilité avec le studio actif.

La recherche s'effectue uniquement sur les ressources auxquelles l'utilisateur a droit d'accéder. Les filtres et facettes ne doivent pas révéler l'existence de ressources privées d'autres organisations.

La recherche sémantique par embeddings pourra être étudiée ultérieurement ; elle n'est pas requise pour la première version du Resource Management System.

## 7. Critères d'acceptation

| ID | Critère vérifiable |
|---|---|
| RES-001 | Une ressource possède une identité stable distincte de ses fichiers et versions. |
| RES-002 | Une nouvelle version ne modifie pas le contenu d'une version publiée antérieure. |
| RES-003 | Un projet peut référencer une version précise d'une ressource. |
| RES-004 | Le système distingue source/master, aperçu, miniature et conversions. |
| RES-005 | Une représentation dérivée indique sa source et son profil de transformation. |
| RES-006 | Une ingestion passe par validation et quarantaine avant publication. |
| RES-007 | Le système détecte les incohérences entre extension, type déclaré et contenu détecté lorsque possible. |
| RES-008 | Les ressources peuvent être organisées et recherchées dans les bibliothèques accessibles. |
| RES-009 | La recherche ne révèle pas l'existence des ressources privées non accessibles. |
| RES-010 | Les permissions de découverte, aperçu, téléchargement, usage et modification peuvent être distinctes. |
| RES-011 | La provenance connue est conservée lors d'une copie, dérivation ou conversion. |
| RES-012 | Le statut des droits peut être inconnu et ne doit pas être inventé. |
| RES-013 | Une ressource peut être réutilisée par plusieurs projets sans duplication obligatoire. |
| RES-014 | Une ressource référencée peut être retrouvée dans le graphe de dépendances. |
| RES-015 | Une nouvelle version ne modifie pas silencieusement les projets consommateurs. |
| RES-016 | Le système peut identifier les projets affectés par une mise à jour incompatible. |
| RES-017 | Une conversion déclare les éléments conservés, transformés, aplatis ou perdus selon les capacités du moteur. |
| RES-018 | Chaque moteur déclare ses types de ressources acceptés via un Resource Adapter. |
| RES-019 | Les moteurs ne dépendent pas de chemins physiques ou d'URLs de stockage permanentes. |
| RES-020 | Une suppression vérifie les références et dépendances avant suppression définitive. |
| RES-021 | Une ressource restreinte ne peut pas être utilisée au-delà des politiques applicables. |
| RES-022 | Les agents respectent les permissions et les informations de droits disponibles. |
| RES-023 | Les traitements d'ingestion et de conversion sont traçables et peuvent échouer sans publier un résultat invalide. |
| RES-024 | Les événements de ressources sont versionnés et ne transportent pas de contenu binaire sensible. |
| RES-025 | Les tests couvrent un transfert Graphic → Animation et un transfert Brand → Product Design avec versions, provenance et dépendances. |

## 8. Décisions ouvertes

- Taxonomie finale des ressources et vocabulaire de l'interface (`Asset`, `Resource`, `Library`).
- Modèle de propriété et de droits d'utilisation selon créateur, organisation et client.
- Politique d'usage lorsque les droits sont inconnus ou contestés.
- Modes exacts de partage entre bibliothèques personnelles, Workspaces et organisations.
- Métadonnées et règles de confidentialité par type de fichier, notamment EXIF et données de localisation.
- Politique de rétention, archivage et suppression définitive.
- Quotas, tailles maximales, limites de formats et coûts de stockage/traitement.
- Déduplication et périmètre éventuel entre organisations.
- Recherche classique, recherche sémantique et indexation visuelle : périmètre initial.
- Ressources liées hors ligne et comportement de synchronisation différée.
- Liste de formats pris en charge par chaque moteur et fidélité des conversions.
- Politique de conservation et d'accès aux ressources utilisées par des agents IA.

## 9. Ordre de réalisation recommandé

1. Valider la terminologie et la distinction Resource / Asset / Native Document / Project.
2. Définir le modèle logique `Resource`, `ResourceVersion`, `ResourceRepresentation` et `ResourceReference`.
3. Définir les bibliothèques, scopes, permissions et règles de partage.
4. Définir l'ingestion, la quarantaine, les statuts et les traitements asynchrones.
5. Définir versions immuables, provenance et droits déclarés.
6. Définir le graphe de dépendances et l'analyse d'impact.
7. Définir le `Resource Adapter` et les profils de compatibilité.
8. Valider le flux Graphic → Animation.
9. Valider le flux Brand → Product Design.
10. Choisir les technologies de stockage, recherche, conversion et diffusion sur la base des exigences mesurées.

## Spécifications complémentaires

- [`45-resource-ingestion-versioning-storage.md`](./45-resource-ingestion-versioning-storage.md) — ingestion, représentations, versions, stockage et cycle de vie.
- [`46-resource-interoperability-rights-adapters.md`](./46-resource-interoperability-rights-adapters.md) — réutilisation entre studios, adapters, droits et sécurité des ressources.

## Garde-fous de réalisation

- Commencer avec une base relationnelle pour les métadonnées et relations de dépendance, et un stockage objet pour les fichiers volumineux. Un moteur graphe ou un moteur de recherche spécialisé n'est pas requis au départ.
- Le modèle commun `Resource` doit rester une enveloppe légère avec métadonnées typées selon la famille ; ne pas chercher à uniformiser images, polices, documents natifs et scènes animées dans un même schéma détaillé.
- Calculer une empreinte pour l'intégrité et la détection d'altération. Ne pas activer une déduplication visible entre tenants qui pourrait révéler l'existence d'un fichier privé.
- Le statut de droits `unknown` demeure inconnu ; aucune règle automatique ne le transforme en autorisation.


---

## Source : `specs/15-design-system-component-management.md`

# MIRACraft — Design System & Component Management

**Version :** 0.2  
**Document :** `15-design-system-component-management.md`  
**Statut :** Proposition d'architecture approfondie ; décisions produit à valider  
**Domaine :** Capability Platform transversale aux studios prioritaires

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Définir comment MIRACraft permet de créer, organiser, documenter, publier, partager, consommer et faire évoluer des systèmes de conception structurés.

Ce domaine doit couvrir les design tokens, composants, propriétés, variantes, états, modes, bibliothèques, releases, règles de validation, documentation, dépendances et migrations.

Il doit servir Graphic, Brand, Product Design et Animation sans leur imposer un modèle documentaire ou un moteur de rendu identique.

La spécification distingue les décisions déjà communiquées par l'utilisateur des propositions d'architecture encore à valider. Elle ne choisit ni base de données, ni format natif final, ni framework d'interface.

## 2. Trois systèmes distincts

### 2.1. MIRACraft Platform Design System

Système interne qui gouverne l'apparence et les comportements de l'application MIRACraft : shell, navigation, boutons, champs, panneaux, commandes d'éditeur, états, typographie, densité, accessibilité et thèmes éventuellement pris en charge.

Il est gouverné par l'équipe produit MIRACraft. Il ne s'agit ni d'un Brand Identity System client, ni d'un User-Created Design System.

Ses contraintes visuelles proviennent de `16-miracraft-visual-foundation.md` : fond sombre OLED pur `#000000`, couleurs chromatiques provenant exclusivement du papillon fourni, boutons dark/light selon le contexte, gradient conique du logo sur les boutons, absence de halo diffus omniprésent. L'ordre exact des stops, les valeurs d'opacité, la typographie et l'existence d'un thème clair global restent ouverts.

### 2.2. User-Created Design Systems

Systèmes de conception créés par les utilisateurs pour leurs propres produits, marques, clients ou organisations. Ils peuvent contenir :

- tokens et variables typés ;
- palettes, couleurs sémantiques et modes ;
- typographies, échelles et règles de texte ;
- espacements, grilles, dimensions, rayons et bordures ;
- effets et styles ;
- composants, sous-composants, variantes, états et slots ;
- contraintes responsive et comportements ;
- règles d'accessibilité et de composition ;
- documentation, exemples et ressources liées.

**Règle de séparation :** les restrictions chromatiques de la marque MIRACraft ne s'appliquent pas aux créations des utilisateurs. Ceux-ci restent libres de définir les palettes et identités visuelles autorisées pour leurs propres projets.

### 2.3. Brand Identity System

Système d'identité produit dans Brand Studio : stratégie de marque, logos, variantes, palette, typographie, motifs, iconographie, langage visuel et règles d'usage.

Un Brand Identity System peut fournir des valeurs et ressources à un User-Created Design System. Il ne se transforme pas automatiquement en bibliothèque de composants d'interface.

## 3. Responsabilités et exclusions

| Responsabilité | Domaine propriétaire |
|---|---|
| Interface de MIRACraft | Platform Design System |
| Création d'une identité de marque | Brand Engine |
| Création et maintenance de tokens/composants produit | Design System & Component Management |
| Dessin et manipulation des objets natifs | Creative Engine du studio concerné |
| Fichiers, médias, versions de ressources | Asset & Resource Management |
| Partage, rôles, revue, historique collaboratif | Collaboration Platform |
| Exécution d'une opération de modification | Operation System et moteur propriétaire |

Le Design System & Component Management ne remplace pas les moteurs natifs, le Resource System ou la Collaboration Platform.

## 4. Capacités fonctionnelles du domaine

Le domaine doit fournir les capacités suivantes :

1. Créer un système de conception dans un périmètre autorisé.
2. Organiser et typer des tokens.
3. Définir des modes et des valeurs contextuelles.
4. Construire des composants éditables et composables.
5. Définir propriétés, variantes, états, slots et contraintes.
6. Prévisualiser les composants dans des contextes contrôlés.
7. Documenter les règles et exemples d'utilisation.
8. Organiser les éléments dans des bibliothèques.
9. Publier des releases immuables.
10. Consommer des releases dans plusieurs documents et studios.
11. Détecter les dépendances et l'impact des changements.
12. Proposer et valider des migrations.
13. Importer et exporter par des adapters avec signalement des pertes.
14. Contrôler les droits d'utilisation, de modification, de publication et d'administration.

## 5. Expérience de gestion et d'édition

### 5.1. Design System Manager

**Proposition d'architecture :** fournir un espace transversal de gestion des systèmes de conception. Ce n'est pas un cinquième studio métier ; c'est une capacité accessible depuis les Workspaces, les bibliothèques et les studios autorisés.

L'espace peut présenter :

- liste des Design Systems accessibles ;
- propriétaire et périmètre ;
- état et release active ;
- tokens et modes ;
- bibliothèque de composants ;
- documentation ;
- dépendances et consommateurs ;
- demandes de publication et historique.

### 5.2. Token Editor

Surface de création et d'organisation des tokens avec :

- arborescence de groupes ;
- nom, type, valeur, description et statut ;
- référence ou alias vers un autre token ;
- aperçu des modes ;
- contrôle des références invalides ;
- recherche et remplacement contrôlé ;
- visualisation des composants et documents consommateurs.

### 5.3. Component Editor

Surface dédiée à la définition des composants :

- structure hiérarchique ;
- propriétés typées ;
- variantes et axes ;
- états ;
- slots ;
- règles de layout ;
- tokens associés ;
- aperçu et documentation ;
- tests de validation.

L'éditeur de composants doit conserver une structure manipulable. Une capture d'écran, un bitmap ou un bloc de code opaque ne constitue pas à lui seul une définition de composant MIRACraft.

### 5.4. Library Browser

Permet de rechercher, filtrer, prévisualiser et consommer des bibliothèques et releases accessibles. Il doit afficher clairement le propriétaire, la version, la compatibilité, les droits, les dépendances et le statut de maintenance.

### 5.5. Points d'entrée dans les studios

- **Brand Studio :** publier les éléments de marque autorisés (couleurs, styles typographiques, logos et ressources) comme sources ou tokens sélectionnés.
- **Product Design :** créer et maintenir les systèmes de composants de produits, puis les utiliser dans les écrans et prototypes.
- **Graphic :** consommer des tokens et ressources compatibles pour les styles, documents et éléments réutilisables.
- **Animation :** consommer les ressources, styles et composants compatibles avec une scène ; la timeline, le rigging et les keyframes restent natifs au moteur Animation.

## 6. Concepts principaux

| Concept | Définition |
|---|---|
| DesignSystem | Conteneur versionné d'un système de conception utilisateur. |
| TokenGroup | Organisation hiérarchique de tokens. |
| DesignToken | Valeur nommée, typée, stable et réutilisable. |
| TokenAlias | Référence contrôlée vers un autre token. |
| DesignMode | Ensemble contextuel de valeurs, par exemple thème ou marque. |
| ComponentDefinition | Définition source d'un composant réutilisable. |
| ComponentInstance | Instance d'un composant dans un document natif. |
| ComponentProperty | Propriété configurable et typée. |
| VariantAxis | Axe de variante déclaré, avec valeurs autorisées. |
| ComponentState | État visuel ou interactif distinct d'une variante statique. |
| ComponentSlot | Emplacement contrôlé pour contenu ou sous-composant. |
| ComponentPart | Partie interne identifiable d'un composant. |
| DesignRule | Contrainte de composition ou d'utilisation vérifiable. |
| ComponentDocumentation | Description, exemples, do/don't et notes d'accessibilité. |
| DesignLibrary | Collection partageable de tokens et composants. |
| DesignSystemRelease | Version publiée et immuable d'un système ou d'une bibliothèque. |
| DependencyEdge | Relation entre tokens, composants, ressources et documents consommateurs. |
| MigrationPlan | Proposition de transition d'une version vers une autre. |

## 7. Modèle de données logique

```text
DesignSystem
├── Metadata
│   ├── id, name, description
│   ├── owner_scope (personal | workspace | organization)
│   ├── owner_id, created_by, created_at
│   ├── status, schema_version
│   └── source_brand_system_id? (optional)
├── Modes
│   └── DesignMode
├── TokenGroups
│   └── DesignTokens
│       ├── TypeDefinition
│       ├── Value / Alias
│       ├── ModeValues
│       └── Provenance
├── ComponentDefinitions
│   ├── ComponentParts
│   ├── Properties
│   ├── VariantAxes
│   ├── States
│   ├── Slots
│   ├── LayoutRules
│   ├── TokenBindings
│   └── Documentation
├── DesignRules
├── Libraries
│   └── Releases
├── Dependencies
├── MigrationPlans
└── AuditHistory
```

Une `ComponentInstance` appartient au modèle natif du document consommateur et référence une définition et une release déterminées. Elle n'est pas stockée comme une copie anonyme dans le Design System.

## 8. Design Tokens

### 8.1. Contrat minimal d'un token

Un token doit posséder :

- `id` stable ;
- `name` unique dans son scope ;
- `type` explicite ;
- valeur ou alias ;
- description facultative ;
- groupe ;
- statut ;
- source/provenance ;
- informations de version ;
- valeurs par mode, si le type et le système le permettent.

### 8.2. Catégories de types

Types initiaux proposés :

- `color` ;
- `dimension` ;
- `spacing` ;
- `number` ;
- `string` ;
- `fontFamily` ;
- `fontWeight` ;
- `fontSize` ;
- `lineHeight` ;
- `letterSpacing` ;
- `duration` ;
- `easing` ;
- `radius` ;
- `border` ;
- `shadow` ;
- `gradient` ;
- `opacity` ;
- `assetReference`.

Les types complexes devront avoir un schéma explicite et validable. Une valeur invalide ne doit pas être propagée aux composants consommateurs.

### 8.3. Trois niveaux de tokens

1. **Primitive tokens :** valeurs brutes et réutilisables, par exemple une couleur ou une dimension.
2. **Semantic tokens :** rôles indépendants d'un composant, par exemple `surface.canvas`, `text.primary` ou `border.subtle`.
3. **Component tokens :** paramètres spécifiques d'un composant, par exemple `button.padding.inline`.

La résolution doit suivre une chaîne contrôlée. Le système doit détecter les références cassées, cycles d'alias, types incompatibles et valeurs manquantes.

### 8.4. Modes et héritage

Un Design System utilisateur peut définir des modes : light, dark, high contrast, marque ou contexte d'usage. Un mode fournit des valeurs alternatives aux mêmes rôles sémantiques.

Règles proposées :

- un mode possède un mode de base explicite ou une stratégie de fallback ;
- une valeur manquante est résolue selon une règle déclarée, jamais par une valeur arbitraire ;
- l'aperçu indique les tokens hérités et les tokens surchargés ;
- un changement de mode est visualisable avant publication ;
- aucun changement de mode ne modifie les valeurs sources du système.

Les modes des User-Created Design Systems sont indépendants du thème interne de MIRACraft.

### 8.5. Tokens de marque et tokens d'interface

Un Brand Identity System peut fournir une source de valeurs de marque. Le User-Created Design System les mappe explicitement vers des rôles opérationnels d'interface. Cette correspondance doit conserver la provenance et permettre de détecter les changements de source.

## 9. Critères d'acceptation

| ID | Critère vérifiable |
|---|---|
| DSM-001 | Un utilisateur autorisé peut créer un Design System dans un périmètre personnel, Workspace ou organisation. |
| DSM-002 | Un système distingue tokens primitifs, sémantiques et tokens de composants. |
| DSM-003 | Chaque token possède type, valeur ou alias, identifiant stable et provenance. |
| DSM-004 | Des modes peuvent fournir des valeurs différentes aux mêmes tokens sémantiques. |
| DSM-005 | Un composant déclare propriétés, variantes, états, slots et dépendances. |
| DSM-006 | Une instance conserve la référence à une définition et une release déterminées. |
| DSM-007 | Une bibliothèque peut être publiée sous forme de release immuable. |
| DSM-008 | Une publication ne modifie pas silencieusement les consommateurs. |
| DSM-009 | Le système identifie les consommateurs d'un token ou composant. |
| DSM-010 | L'utilisateur peut examiner l'impact d'une mise à jour avant de l'accepter. |
| DSM-011 | Un composant peut être utilisé sans autoriser la modification de sa source. |
| DSM-012 | Une instance détachée conserve sa provenance. |
| DSM-013 | Brand peut publier des valeurs et ressources sélectionnées vers un Design System. |
| DSM-014 | Product Design consomme les tokens et composants sans perdre son modèle natif. |
| DSM-015 | Graphic et Animation déclarent les catégories qu'ils peuvent réellement consommer via leurs adapters. |
| DSM-016 | Lecture, utilisation, modification, publication et administration sont contrôlées séparément. |
| DSM-017 | L'import signale les éléments non pris en charge et les pertes potentielles. |
| DSM-018 | Publications et changements sensibles sont auditables. |
| DSM-019 | Les références de tokens invalides et les cycles d'alias sont détectés. |
| DSM-020 | Un mode indique sa stratégie de fallback et les valeurs héritées. |
| DSM-021 | Les variantes invalides ou incompatibles sont rejetées par validation. |
| DSM-022 | Les slots appliquent leurs types et cardinalités déclarés. |
| DSM-023 | Le Preview Runtime ne modifie pas les documents de production. |
| DSM-024 | Les états et comportements clavier déclarés sont vérifiables par les tests applicables. |
| DSM-025 | L'adapter expose explicitement ses capacités et limitations. |
| DSM-026 | Une release distingue rupture structurelle et impact visuel dans son changelog. |
| DSM-027 | Une MigrationPlan montre sources, cibles, consommateurs, pertes et validations nécessaires. |
| DSM-028 | Une migration peut être refusée ou différée par un utilisateur autorisé. |
| DSM-029 | Un agent ne peut publier ou migrer globalement sans l'autorisation requise. |
| DSM-030 | Le retrait d'une bibliothèque ne détruit pas silencieusement les documents qui la référencent. |
| DSM-031 | Les composants imbriqués conservent des identifiants stables pour les commentaires et dépendances. |
| DSM-032 | Un document indique la release exacte de chaque composant externe consommé. |
| DSM-033 | Un export indique le niveau de fidélité et les capacités perdues. |
| DSM-034 | Les Design Systems des utilisateurs ne reçoivent aucune palette MIRACraft par héritage implicite. |
| DSM-035 | Le Platform Design System respecte les contraintes visuelles définies dans la spécification 16. |

## 10. Scénarios de validation

### Scénario A — Brand vers Product Design

Un Brand Designer publie une sélection de couleurs, styles typographiques et ressources. Un Product Designer les mappe vers les tokens sémantiques de son produit. Une nouvelle version est publiée. MIRACraft identifie les écrans et composants concernés, présente les différences et ne modifie aucune instance sans validation.

### Scénario B — évolution d'un composant

Un mainteneur change une définition utilisée dans plusieurs documents. Le système calcule les dépendances, classe les changements, signale les incompatibilités et laisse les consommateurs accepter, différer ou refuser une migration.

### Scénario C — bibliothèque d'organisation

Une organisation publie une bibliothèque. Un membre peut utiliser les composants sans modifier leur source. Un mainteneur publie une nouvelle release. Un invité ne voit la bibliothèque qu'avec un accès explicite.

### Scénario D — mode sombre et mode clair d'un produit utilisateur

Un utilisateur définit deux valeurs pour les mêmes rôles sémantiques. Le Product Design Preview permet de basculer entre les modes sans dupliquer les composants et sans modifier les valeurs source.

### Scénario E — composant consommé dans plusieurs studios

Un composant visuel publié est utilisé dans Product Design et Graphic. Chaque adapter interprète uniquement les propriétés qu'il prend en charge. Le système signale les différences de représentation et conserve les liens d'origine.

## 11. Décisions ouvertes

- Format natif et sérialisation des Design Systems.
- Formats d'import/export à prendre en charge en premier.
- Niveau de compatibilité entre bibliothèques et studios.
- Politique de migration automatique ou manuelle selon la catégorie de changement.
- Gestion avancée des variables calculées, alias et modes complexes.
- Modèle final de documentation et contribution communautaire.
- Règles de publication, licence et partage des bibliothèques.
- Breakpoints et contraintes responsive initialement supportés.
- Niveau de code handoff et cibles de génération.
- Profondeur du Preview Runtime et modes de test des composants.
- Gestion des composants interactifs et des comportements personnalisés.

## 12. Hors périmètre

Cette spécification ne définit pas la palette visuelle de MIRACraft : elle relève de `16-miracraft-visual-foundation.md`. Elle ne définit pas les moteurs de rendu natifs de Graphic, Brand, Product Design ou Animation. Elle ne transforme pas le code exporté en source de vérité du Design System.


## Spécifications complémentaires

- [`47-design-system-component-authoring.md`](./47-design-system-component-authoring.md) — modèle des composants, composition, propriétés, variantes, états et prévisualisation.
- [`48-design-system-library-release-integration.md`](./48-design-system-library-release-integration.md) — bibliothèques, publications de versions, dépendances et intégration aux studios.

## Garde-fous de réalisation

- Utiliser DTCG 2025.10 comme format d'échange pour les tokens lorsque pertinent, pas comme modèle complet des composants ou comme preuve d'une conformité W3C.
- Prioriser les tokens, styles, composants UI réutilisables et versions nécessaires au Product Design. Un éditeur visuel complet de composants, un moteur de contraintes universel et une marketplace sont différés jusqu'à validation de l'usage.
- Distinguer tokens de marque et tokens d'interface ; ne pas mélanger le système utilisateur avec l'identité visuelle propre à MIRACraft.

## Référentiels industriels applicables

Design Tokens Community Group Format v2025.10 pour l’échange de tokens uniquement ; pas pour tout le modèle de composants.

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.


---

## Source : `specs/16-miracraft-visual-foundation.md`

# MIRACraft — Visual Foundation & Platform Design System

**Version :** 0.2  
**Date :** 2026-12-02  
**Document :** `16-miracraft-visual-foundation.md`  
**Statut :** Contraintes principales retenues ; palette extraite du logo ; détails d'application encore à valider.

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objet

Ce document définit les contraintes visuelles propres à MIRACraft. Il distingue les décisions explicites de l'utilisateur, les couleurs échantillonnées dans le logo fourni et les paramètres graphiques qui restent à préciser.

La source chromatique est exclusivement le papillon fourni par l'utilisateur. Aucune palette d'accent extérieure ne doit être ajoutée pour compléter ou « équilibrer » la palette.

## 2. Décisions explicites retenues

Les règles suivantes sont désormais des **décisions retenues** :

1. **Fond sombre OLED :** le fond principal sombre de MIRACraft est le noir pur `#000000`.
2. **Source des couleurs de marque :** utiliser uniquement les couleurs présentes dans le papillon fourni. Ne pas inventer, ajouter ou substituer des couleurs d'accent.
3. **Pas d'indigo imposé :** aucune couleur indigo ou autre couleur arbitraire ne doit être imposée comme couleur d'action.
4. **Boutons dark/light :** le bouton peut être sombre ou clair selon sa fonction, son emplacement et le contraste nécessaire.
5. **Gradient conique sur les boutons :** le gradient conique issu des couleurs du logo fait partie de la signature des boutons MIRACraft.
6. **Finesse et précision réglables :** l'épaisseur, l'angle, les stops, la longueur de l'arc et la douceur de transition doivent être paramétrables.
7. **Pas de halo diffus :** le gradient doit rester net et maîtrisé ; il ne doit pas devenir un glow/halo décoratif omniprésent.

Ces décisions s'appliquent au Platform Design System de MIRACraft. Elles ne doivent pas être confondues avec les systèmes de marque que les utilisateurs créeront dans Brand Studio.

## 3. Source chromatique et méthode d'extraction

Le fichier image du papillon fourni dans la conversation constitue la référence chromatique. L'image est un raster avec des dégradés continus, des reflets et des transitions ; elle ne contient donc pas une palette vectorielle officielle ni une liste de stops source.

Les valeurs ci-dessous sont des **échantillons représentatifs extraits des pixels opaques de cette image**. Elles servent à documenter les couleurs effectivement présentes et à bâtir les tokens. Elles ne prétendent pas reconstituer les stops originaux d'un fichier vectoriel inexistant.

### 3.1. Échantillons de couleurs présents dans le logo

| Zone visuelle | Échantillon issu du logo | Valeur |
|---|---|---|
| Bleu électrique profond | <span style="display:inline-block;width:2.2em;height:1em;background:#2530E7;border-radius:3px"></span> | `#2530E7` |
| Bleu soutenu | <span style="display:inline-block;width:2.2em;height:1em;background:#2163F4;border-radius:3px"></span> | `#2163F4` |
| Bleu lumineux | <span style="display:inline-block;width:2.2em;height:1em;background:#0D87F6;border-radius:3px"></span> | `#0D87F6` |
| Cyan bleu | <span style="display:inline-block;width:2.2em;height:1em;background:#36C5F8;border-radius:3px"></span> | `#36C5F8` |
| Cyan vif | <span style="display:inline-block;width:2.2em;height:1em;background:#49E0FA;border-radius:3px"></span> | `#49E0FA` |
| Aqua clair | <span style="display:inline-block;width:2.2em;height:1em;background:#7FE7F9;border-radius:3px"></span> | `#7FE7F9` |
| Violet | <span style="display:inline-block;width:2.2em;height:1em;background:#A83BF2;border-radius:3px"></span> | `#A83BF2` |
| Violet rosé | <span style="display:inline-block;width:2.2em;height:1em;background:#D485F7;border-radius:3px"></span> | `#D485F7` |
| Magenta | <span style="display:inline-block;width:2.2em;height:1em;background:#F364E0;border-radius:3px"></span> | `#F364E0` |
| Rose lumineux | <span style="display:inline-block;width:2.2em;height:1em;background:#FB87EC;border-radius:3px"></span> | `#FB87EC` |
| Rose clair | <span style="display:inline-block;width:2.2em;height:1em;background:#FCAFC0;border-radius:3px"></span> | `#FCAFC0` |
| Rose chaud | <span style="display:inline-block;width:2.2em;height:1em;background:#FB8990;border-radius:3px"></span> | `#FB8990` |
| Orange | <span style="display:inline-block;width:2.2em;height:1em;background:#FBB14D;border-radius:3px"></span> | `#FBB14D` |
| Jaune doré | <span style="display:inline-block;width:2.2em;height:1em;background:#FCCF72;border-radius:3px"></span> | `#FCCF72` |
| Reflet très clair | <span style="display:inline-block;width:2.2em;height:1em;background:#ECF0FD;border:1px solid #888;border-radius:3px"></span> | `#ECF0FD` |

Les appellations des zones servent uniquement à repérer les teintes ; elles ne créent pas une nouvelle couleur ni une palette de couleurs par studio.

### 3.2. Règles d'usage des échantillons

- Le gradient de marque doit être composé exclusivement de stops prélevés dans le logo.
- Les échantillons peuvent être sélectionnés, ordonnés et positionnés pour reconstruire le mouvement chromatique du papillon.
- Une nouvelle teinte hexadécimale ne peut pas être ajoutée comme accent MIRACraft sans validation explicite de l'utilisateur.
- Les variantes obtenues par transparence d'un échantillon sur le noir OLED sont des traitements de surface, pas de nouvelles couleurs chromatiques.
- Le logo fourni demeure la référence visuelle principale si une différence apparaît entre un échantillon raster et une future source vectorielle officielle.

## 4. Fond sombre OLED

### 4.1. Décision retenue

`platform.dark.canvas = #000000`

Le noir OLED pur est le fond de référence de l'expérience sombre MIRACraft. Les grands espaces de travail, le shell applicatif et les fonds principaux des studios doivent conserver ce noir.

### 4.2. Hiérarchie des surfaces

La profondeur ne doit pas être créée en introduisant une gamme de gris ou de bleus-noirs indépendants. Elle peut être obtenue par :

- des surfaces noires ;
- des bordures discrètes utilisant le reflet clair du logo à faible opacité ;
- des variations de transparence du reflet clair `#ECF0FD` au-dessus du noir ;
- l'espacement, la séparation des zones et la hiérarchie typographique.

Exemples de traitements dérivés, à calibrer visuellement :

```css
:root {
  --mc-oled: #000000;
  --mc-logo-highlight: #ECF0FD;

  --mc-surface-1: rgba(236, 240, 253, 0.035);
  --mc-surface-2: rgba(236, 240, 253, 0.065);
  --mc-surface-3: rgba(236, 240, 253, 0.095);

  --mc-border-subtle: rgba(236, 240, 253, 0.10);
  --mc-border-strong: rgba(236, 240, 253, 0.20);

  --mc-text-primary: #ECF0FD;
  --mc-text-secondary: rgba(236, 240, 253, 0.76);
  --mc-text-muted: rgba(236, 240, 253, 0.56);
}
```

Ces opacités sont des valeurs de travail et doivent être testées sur les écrans réels. Elles ne constituent pas des couleurs chromatiques supplémentaires.

### 4.3. Thème clair

La validation du fond OLED concerne le thème sombre. Elle ne signifie pas que l'utilisateur a déjà demandé la suppression définitive d'un éventuel thème clair.

Le thème clair complet reste **à décider**. En revanche, la variante de bouton claire peut être utilisée dans l'interface sombre lorsque le contexte le justifie. Cette variante de bouton ne doit pas être confondue avec l'existence d'un thème clair global.

## 5. Boutons MIRACraft

### 5.1. Décision retenue

Les boutons MIRACraft utilisent :

- une variante **dark** ou **light** selon le contexte ;
- un gradient conique de marque comme signature sur les boutons ;
- une épaisseur et une finesse réglables ;
- un contraste de texte adapté au fond du bouton.

Le gradient n'est pas remplacé par une couleur unie arbitraire. Les stops proviennent uniquement du logo.

### 5.2. Variantes de surface

| Variante | Fond | Texte | Contour |
|---|---|---|---|
| Dark | `#000000` | `#ECF0FD` | Gradient conique du logo |
| Light | `#ECF0FD` | `#000000` | Gradient conique du logo |
| Dark subtle | Noir / noir translucide | Reflet clair du logo | Gradient conique discret |
| Light subtle | Reflet clair du logo à opacité maîtrisée | Noir | Gradient conique discret |

La variante est choisie selon la hiérarchie, la surface et l'action. Le texte du bouton doit rester lisible dans tous les états.

### 5.3. Étendue d'application

Le gradient conique est un principe du système de boutons, pas uniquement une décoration réservée au bouton principal. Son intensité visuelle peut toutefois varier selon la hiérarchie :

- bouton primaire : contour plus perceptible ;
- bouton secondaire : contour plus fin ;
- bouton compact ou iconique : traitement réduit pour préserver la lisibilité ;
- bouton désactivé : état clairement non interactif, sans laisser croire à une action disponible.

Cette hiérarchie ne doit pas introduire de nouvelle couleur.

### 5.4. États

Chaque bouton documente au minimum :

- default ;
- hover ;
- pressed ;
- focus-visible ;
- disabled ;
- loading ;
- selected lorsque pertinent.

Le gradient de marque ne doit jamais être le seul indicateur de focus, d'erreur, de validation ou de danger. Les états doivent également être compréhensibles par la forme, le texte, l'icône et le comportement.

## 6. Gradient conique — paramètres de précision

Le gradient conique est un artefact de marque paramétrable. Le système doit permettre de contrôler :

| Paramètre | Responsabilité |
|---|---|
| `startAngle` | Angle de départ du gradient. |
| `colorStops` | Échantillons exclusivement issus du logo. |
| `stopPositions` | Positions et distribution des stops. |
| `arcCoverage` | Portion angulaire couverte par le spectre. |
| `ringThickness` | Épaisseur physique du contour. |
| `transitionSmoothness` | Douceur entre les couleurs du logo. |
| `edgePrecision` | Netteté du masque et du contour. |
| `animationMode` | Statique ou animé, selon décision d'expérience. |
| `rotationSpeed` | Vitesse si l'animation est activée. |
| `reducedMotion` | Respect de la préférence de réduction des mouvements. |

Exigences :

- pas de flou externe ni de halo diffus ;
- pas de fuite du gradient à l'intérieur du bouton ;
- contour net à différents niveaux de densité de pixels ;
- pas de scintillement lors des transitions ;
- pas de changement arbitraire de couleur entre les états ;
- respect de `prefers-reduced-motion` ;
- dégradation maîtrisée si le masque conique n'est pas disponible.

Les valeurs de finesse doivent être définies dans les tokens du Platform Design System. Une interface de réglage publique n'est pas automatiquement requise.

## 7. Couleurs et accents des studios

Aucune palette autonome n'est ajoutée pour Graphic, Brand, Product Design ou Animation.

Les studios partagent la signature chromatique du logo MIRACraft. Ils peuvent être distingués par leurs icônes, leurs noms, leurs formes, leurs compositions et leurs métadonnées, sans recevoir arbitrairement quatre couleurs étrangères au logo.

## 8. Couleurs sémantiques et états fonctionnels

Les états success, warning, danger, info et focus doivent être identifiables sans inventer une palette chromatique parallèle.

La spécification fonctionnelle devra tester :

- des icônes et libellés explicites ;
- des motifs ou formes différenciantes ;
- le contraste avec le noir OLED ;
- l'emploi éventuel d'une teinte du logo uniquement si elle reste perceptuellement et fonctionnellement appropriée.

Aucune association définitive « vert = succès », « rouge = danger » ou « jaune = warning » n'est validée dans cette version. Les états ne peuvent pas reposer uniquement sur la couleur.

## 9. Typographie

Les familles typographiques, les graisses et les licences restent à définir. Elles ne doivent pas introduire une couleur supplémentaire.

La typographie devra être testée sur le noir OLED, dans les éditeurs denses, les panneaux, les menus, les commentaires et les petites métadonnées.

## 10. Tokens logiques proposés

```text
miracraft.platform
├── color
│   ├── brand.logo.blue.*
│   ├── brand.logo.cyan.*
│   ├── brand.logo.violet.*
│   ├── brand.logo.magenta.*
│   ├── brand.logo.pink.*
│   ├── brand.logo.orange.*
│   ├── brand.logo.gold.*
│   ├── brand.logo.highlight
│   └── dark.oled
├── surface
│   ├── oled
│   ├── overlay.*
│   └── border.*
├── text
│   ├── primary
│   ├── secondary
│   └── muted
├── gradient
│   ├── conic.stops
│   ├── conic.start-angle
│   ├── conic.thickness
│   ├── conic.arc-coverage
│   └── conic.precision
├── typography
├── spacing
├── radius
├── motion
└── component
    ├── button.dark.*
    ├── button.light.*
    ├── input.*
    ├── panel.*
    └── navigation.*
```

Les groupes de tokens sont une convention logique. Les noms techniques finaux seront définis lors de l'implémentation du système.

## 11. Accessibilité et lisibilité

- Le texte principal clair est basé sur l'échantillon très clair du logo `#ECF0FD` sur le noir OLED.
- Les transparences des textes secondaires doivent être testées et ajustées.
- Les boutons dark/light doivent avoir un contraste mesuré pour chaque état.
- Le contour gradient ne remplace pas le focus clavier.
- Les états ne doivent pas être communiqués uniquement par couleur.
- La réduction des mouvements est obligatoire pour tout gradient animé.
- Les tailles de texte, zoom et cibles tactiles doivent rester utilisables dans les quatre studios.

Aucune conformité WCAG n'est revendiquée avant mesure effective des couples de couleurs et des états.

## 12. Critères de validation visuelle

| ID | Critère vérifiable |
|---|---|
| VIS-001 | Le fond principal sombre est exactement `#000000`. |
| VIS-002 | Aucun accent chromatique MIRACraft n'est ajouté hors des couleurs échantillonnées du logo sans validation. |
| VIS-003 | Les boutons possèdent des variantes dark et light adaptées à leur contexte. |
| VIS-004 | Le gradient conique de marque est utilisé sur les boutons. |
| VIS-005 | L'épaisseur, les stops, l'angle et la précision du gradient sont paramétrables. |
| VIS-006 | Le gradient ne produit aucun halo externe diffus. |
| VIS-007 | Les surfaces secondaires sont créées à partir du noir OLED et de transparences du reflet clair du logo, sans gamme de gris/bleu-noir arbitraire. |
| VIS-008 | Les couleurs des quatre studios ne créent pas de palettes autonomes étrangères au logo. |
| VIS-009 | Le focus clavier est visible indépendamment du gradient. |
| VIS-010 | Les états fonctionnels restent compréhensibles sans s'appuyer uniquement sur la couleur. |
| VIS-011 | Les contrastes sont mesurés sur les écrans et états réels. |
| VIS-012 | Les animations du gradient respectent la réduction des mouvements. |
| VIS-013 | L'éventuel thème clair global n'est pas considéré comme approuvé par la seule existence des boutons light. |

## 13. Décisions retenues et points à valider

### Décisions retenues par l'utilisateur

| ID | Décision | Statut |
|---|---|---|
| VDEC-001 | Utiliser exclusivement les couleurs du logo comme palette chromatique de MIRACraft. | Retenu |
| VDEC-002 | Fond sombre OLED pur `#000000`. | Retenu |
| VDEC-003 | Boutons dark/light selon leur fonction et leur contexte. | Retenu |
| VDEC-004 | Gradient conique du logo sur les boutons. | Retenu |
| VDEC-005 | Finesse et précision du gradient réglables. | Retenu |
| VDEC-006 | Ne pas imposer une couleur indigo ou un accent extérieur au logo. | Retenu |
| VDEC-007 | Ne pas utiliser de halo diffus comme décoration omniprésente. | Retenu |

### À valider ou préciser

- L'ordre définitif des stops du gradient conique.
- L'épaisseur et l'étendue du gradient pour chaque hiérarchie de bouton.
- Le comportement statique ou animé par défaut.
- Les valeurs d'opacité précises des surfaces et textes secondaires dérivés de `#ECF0FD`.
- L'existence d'un thème clair global ; les boutons light ne suffisent pas à l'établir.
- Les familles typographiques, graisses et licences.
- La représentation des états success, warning, danger, info et focus sans couleur étrangère au logo.

## 14. Règle de gouvernance

Le logo fourni est la source chromatique de référence. Toute extraction ultérieure depuis une version vectorielle officielle pourra affiner les valeurs, mais ne doit pas introduire de nouvelles familles de couleurs.

Toute modification de palette nécessite une validation explicite de l'utilisateur. Les anciennes palettes candidates sont retirées et ne doivent plus être utilisées comme référence de conception.

## Garde-fous de réalisation

- La source chromatique de marque est le fichier papillon fourni et les échantillons qui en sont extraits. Aucun accent arbitraire ne doit être ajouté. Le fond de référence sombre reste `#000000`.
- Les valeurs exactes du gradient doivent être extraites et validées sur le fichier source original ; les échantillons visuels de travail ne deviennent pas des tokens approuvés automatiquement.
- Le thème clair global reste non décidé. Les variantes de boutons light ne suffisent pas à approuver un thème clair complet.


---

## Source : `specs/17-creative-workflow-automation-engine.md`

# MIRACraft — Creative Workflow & Automation Engine

**Version :** 0.1  
**Statut :** Proposition d'architecture détaillée à valider  
**Périmètre prioritaire :** Graphic, Brand, Product Design et Animation


**Document :** `17-creative-workflow-automation-engine.md`
**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

## 0. Objet, statut et vocabulaire

Cette spécification définit un domaine transversal permettant de concevoir, valider, exécuter, suivre et réutiliser des workflows qui coordonnent les capacités de MIRACraft.

Elle complète sans les remplacer :

- `02-studio-engine-contracts.md` — capacités et contrats déclarés par les moteurs ;
- `03-operation-system.md` — validation et exécution des modifications documentaires ;
- `04-agent-intelligence.md` — compréhension, planification et assistance IA ;
- `05-creative-infrastructure.md` — runtimes interactifs et tâches de fond ;
- `10-studio-interoperability.md` — échanges entre studios ;
- `13-collaboration-platform.md` — utilisateurs, permissions, revue et handoff ;
- `14-asset-resource-management.md` — ressources, versions et dépendances ;
- `15-design-system-component-management.md` — tokens, composants et bibliothèques.

Les éléments sont qualifiés ainsi :

- **Principe produit retenu** : déjà établi dans la vision de MIRACraft.
- **Proposition d'architecture** : recommandation documentée, à valider.
- **À décider** : choix produit, technique ou de gouvernance encore ouvert.
- **Hors périmètre initial** : capacité envisageable, mais non requise pour la première version.

### 0.1 Définitions

| Terme | Définition |
|---|---|
| Workflow | Définition structurée d'un processus constitué d'étapes et de transitions. |
| Workflow Definition | Document éditable qui décrit le graphe, les entrées, les règles et les sorties d'un workflow. |
| Workflow Version | Version immuable publiée ou exécutable d'une définition. |
| Workflow Run | Exécution concrète d'une version de workflow avec un contexte et des entrées déterminés. |
| Step / Node | Unité d'action, de décision, d'attente ou de coordination dans un workflow. |
| Edge / Transition | Relation orientée qui détermine le passage entre des étapes. |
| Trigger | Événement ou action qui demande le démarrage d'un workflow. |
| Artifact | Document, ressource, révision, résultat ou autre objet produit ou consommé par une étape. |
| Connection | Référence gouvernée vers un service externe ou une intégration, sans exposer ses secrets. |
| Human Task | Étape qui attend une action, une décision ou une approbation humaine. |
| Subworkflow | Workflow versionné appelé comme étape d'un autre workflow. |

## 1. Objectifs et limites

### 1.1 Objectifs

Le système doit permettre de :

1. concevoir visuellement des workflows simples ou complexes ;
2. relier plusieurs capacités d'un même studio ou de plusieurs studios ;
3. déclencher des processus manuellement ou à partir d'événements autorisés ;
4. manipuler des entrées et sorties typées sans dépendre d'un format documentaire universel ;
5. inclure des décisions humaines, des revues et des approbations ;
6. exécuter des tâches interactives ou longues via les runtimes appropriés ;
7. gérer les erreurs, reprises, délais, annulations et compensations ;
8. conserver la traçabilité de chaque exécution ;
9. versionner, partager et réutiliser des workflows ;
10. permettre aux agents de proposer ou préparer des workflows sans contourner les autorisations.

### 1.2 Ce que le Workflow Engine n'est pas

Le Workflow Engine n'est pas :

- un moteur graphique, de marque, de conception produit ou d'animation ;
- un agent IA autonome qui décide librement des étapes pendant l'exécution ;
- un remplacement de l'Operation System ;
- un format natif universel pour les documents des studios ;
- un système d'automatisation arbitraire permettant d'exécuter du code non contrôlé ;
- une garantie qu'un processus multi-moteurs peut être annulé comme une transaction de base de données unique.

### 1.3 Distinction avec Agent Intelligence

| Dimension | Workflow Engine | Agent Intelligence |
|---|---|---|
| Nature | Graphe de contrôle défini et versionné | Système d'interprétation et de planification probabiliste |
| Exécution | Suit les transitions et règles publiées | Analyse, propose et évalue |
| Étapes | Déclarées dans une définition | Peuvent être suggérées par un agent |
| Résultat | Run traçable d'une version identifiée | Proposition, analyse ou résultat d'agent |
| Autorisation | Respecte les permissions et politiques à chaque étape | Ne possède pas de privilèges supplémentaires |
| Variabilité | Contrôle de flux explicite | Peut produire des propositions non déterministes |

Un workflow publié doit conserver un contrôle de flux explicite. L'IA peut préparer une nouvelle définition ou proposer une adaptation, mais cette nouvelle version doit être validée et publiée selon les permissions applicables avant d'être exécutée comme processus récurrent.

## 2. Principes d'architecture

### 2.1 Orchestration, pas exécution métier

Le Workflow Engine orchestre les capacités publiées par les moteurs et services. Il ne manipule pas directement leurs structures privées.

Toute modification d'un document natif passe par le moteur concerné et l'Operation System. Toute manipulation de ressources passe par le Resource Management System et les Resource Adapters.

### 2.2 Contrôle de flux explicite

Un workflow définit ses étapes, transitions, conditions, branches, attentes, erreurs et sorties. Le système ne doit pas inventer silencieusement une étape en cours d'exécution.

### 2.3 Données typées et contrats versionnés

Chaque entrée, sortie et liaison doit déclarer un type, un schéma et une version lorsque nécessaire. Une liaison incompatible doit être signalée avant publication.

### 2.4 Prévisibilité et traçabilité

Chaque Run doit être rattaché à une version immuable de la définition. Le système conserve les entrées résolues, les identifiants des artefacts et ressources référencés, l'état de chaque étape et les décisions humaines, sous réserve des règles de confidentialité et de rétention.

### 2.5 Exécution non transactionnelle entre moteurs

Un workflow multi-étapes n'est pas une transaction atomique globale. Si une étape réussit et qu'une étape ultérieure échoue, le système ne peut pas prétendre que tous les effets sont automatiquement annulés.

Les étapes qui modifient des documents doivent déclarer si elles sont réversibles, compensables ou non compensables. Le workflow peut prévoir des actions de compensation, mais leur efficacité dépend du moteur et du contexte.

### 2.6 Sécurité par défaut

Les déclencheurs, étapes, connexions, ressources, documents et sorties sont soumis aux permissions de l'acteur et du contexte d'exécution. Un workflow ne peut pas élargir les droits de son propriétaire ou initiateur.

## 3. Architecture fonctionnelle

### 3.1 Sous-systèmes

| Sous-système | Responsabilité |
|---|---|
| Workflow Registry | Découverte, identité, état et versions des définitions. |
| Workflow Designer | Édition visuelle et structurée du graphe. |
| Schema & Binding Resolver | Validation des types, contrats, références et mappings. |
| Trigger Manager | Déclenchement manuel, événementiel ou planifié. |
| Workflow Validator | Vérification statique, dépendances, permissions et chemins de contrôle. |
| Workflow Runtime | Exécution des transitions et orchestration des étapes. |
| Step Dispatcher | Envoi d'une étape au service, au moteur ou au runtime concerné. |
| Human Task Manager | Assignation et attente des décisions humaines. |
| Run & State Store | État durable des Runs et des étapes. |
| Retry & Compensation Manager | Reprises, délais, annulations et compensations déclarées. |
| Template & Library Manager | Modèles, duplications, publications et réutilisation. |
| Observability & Audit | Journaux, traces, métriques, coûts et événements d'audit. |
| Governance & Policy | Permissions, quotas, limites, approbations et politiques d'organisation. |

### 3.2 Limites de responsabilité

- Le Designer édite une définition ; il n'exécute pas directement les moteurs.
- Le Validator vérifie la définition et ses contrats ; il ne garantit pas qu'un moteur tiers réussira une tâche à l'exécution.
- Le Runtime orchestre les étapes ; il ne possède pas les documents natifs.
- Le Step Dispatcher appelle les capacités via leurs contrats déclarés.
- L'Operation System reste l'autorité d'exécution des modifications documentaires.
- Le Background Execution Runtime exécute les tâches longues ; le Workflow Runtime suit leur état.
- Agent Intelligence peut assister la conception du workflow, mais le Runtime suit une version publiée et autorisée.

### 3.3 Architecture logique

```mermaid
flowchart TD
    USER[Utilisateur ou déclencheur autorisé] --> TRIGGER[Trigger Manager]
    TRIGGER --> RUNTIME[Workflow Runtime]
    DESIGN[Workflow Designer] --> REGISTRY[Workflow Registry]
    REGISTRY --> VALIDATOR[Workflow Validator]
    VALIDATOR --> RUNTIME
    RUNTIME --> DISPATCH[Step Dispatcher]
    DISPATCH --> OP[Operation System]
    OP --> ENGINES[Creative Engines]
    DISPATCH --> HUMAN[Human Task Manager]
    DISPATCH --> JOBS[Background Execution Runtime]
    DISPATCH --> SERVICES[Platform Services]
    ENGINES --> EVENTS[Domain Events]
    JOBS --> EVENTS
    SERVICES --> EVENTS
    EVENTS --> TRIGGER
    RUNTIME --> STATE[Run & State Store]
    RUNTIME --> OBS[Observability & Audit]
    AI[Agent Intelligence] -. propose / assist .-> DESIGN
    POLICY[Governance & Policy] --> TRIGGER
    POLICY --> RUNTIME
    POLICY --> DISPATCH
```

Ce schéma représente des responsabilités logiques, et non des processus ou microservices imposés.

## 4. Modèle de workflow

### 4.1 Workflow Definition

Une définition comprend au minimum :

- `workflow_id` stable ;
- nom, description et propriétaire ;
- scope (personnel, Workspace ou organisation) ;
- studio(s) et domaines concernés ;
- version de schéma de définition ;
- version publiée ;
- entrées et sorties déclarées ;
- liste de nœuds et transitions ;
- triggers autorisés ;
- politiques d'exécution ;
- paramètres de sécurité et limites ;
- métadonnées de création et de modification.

### 4.2 Graph, nœuds et transitions

**Proposition d'architecture :** représenter un workflow par un graphe orienté de nœuds typés et de transitions explicites.

Le validateur doit :

- détecter les nœuds inaccessibles ;
- détecter les références ou connexions manquantes ;
- vérifier les types d'entrée et de sortie ;
- vérifier que les branches couvrent les cas requis ;
- détecter les cycles non autorisés ;
- imposer des limites aux répétitions et aux traitements dynamiques ;
- vérifier que chaque chemin de terminaison possède un état explicite ;
- signaler les étapes sans gestion d'erreur lorsque celle-ci est nécessaire.

Les boucles ne sont pas interdites par principe, mais doivent être explicites, bornées et contrôlées. La récursion illimitée de workflows est exclue.

### 4.3 Catalogue initial de nœuds

| Famille | Nœuds | Responsabilité |
|---|---|---|
| Control | Start, End, Condition, Switch, Merge | Contrôle du parcours. |
| Execution | Studio Capability, Platform Action, Background Job | Appel d'une capacité déclarée. |
| Data | Map, Transform, Filter, Validate, Collect | Préparation et validation des données typées. |
| Flow | Parallel, Join, Bounded Loop, Subworkflow | Exécution parallèle et réutilisation. |
| Human | Approval, Review, Input Request, Assignment | Intervention humaine explicite. |
| Event | Wait for Event, Emit Event | Attente et publication d'événements autorisés. |
| Resource | Resolve Resource, Create Derivative, Publish Resource | Utilisation contrôlée du Resource System. |
| Design System | Resolve Tokens, Consume Component, Publish Release | Intégration avec les systèmes de conception utilisateurs. |
| Communication | Notification, Handoff Request | Communication et transmission gouvernées. |

Le catalogue est une proposition initiale. Chaque nœud doit posséder un contrat versionné, des entrées/sorties typées, des règles de permission et une stratégie d'erreur.

Les nœuds arbitraires de code, les scripts shell libres et l'exécution de binaires fournis par des utilisateurs sont hors périmètre initial.

### 4.4 Entrées, sorties et bindings

Les données circulant entre étapes sont typées et référencées par des bindings explicites. Le workflow ne doit pas copier systématiquement les blobs des ressources : il transporte des identifiants et des références de version autorisées.

Un binding précise :

- le chemin source ;
- le type attendu ;
- la conversion éventuelle ;
- le comportement en cas de valeur absente ou invalide ;
- les règles de confidentialité et de masquage ;
- la version du schéma.

Les conversions implicites et potentiellement destructrices sont interdites. Une conversion doit être déclarée et, si elle perd des informations, exposer cette perte.

### 4.5 Artifacts

Une étape peut produire ou consommer un Artifact, par exemple :

- un document natif et une révision ;
- une ressource et une version ;
- un Design System et une release ;
- un résultat de rendu ou d'export ;
- un rapport de validation ;
- une décision humaine.

Chaque Artifact conserve son type, son identité, sa version et ses droits d'accès. Les documents natifs ne sont pas convertis en un format universel pour circuler dans le workflow.

## 5. Déclencheurs

### 5.1 Types initiaux proposés

| Trigger | Exemple | Contrôle nécessaire |
|---|---|---|
| Manual | L'utilisateur lance un workflow. | Permission d'exécution et validation des entrées. |
| Domain Event | Une révision est approuvée. | Abonnement au type d'événement et scope autorisé. |
| Schedule | Exécution à une date ou fréquence. | Propriétaire, fuseau horaire, limites et permission. |
| Webhook | Service externe notifie MIRACraft. | Signature, authentification, anti-rejeu et allowlist si nécessaire. |
| Completion Event | Une tâche de rendu est terminée. | Corrélation avec le Run et validation de l'état. |

Les triggers planifiés et webhook sont décrits comme capacités du modèle ; leur disponibilité dans la première livraison reste à décider.

### 5.2 Événements de domaine

Les événements doivent avoir une identité, un type versionné, un scope, un acteur, une date, un sujet et une charge utile conforme à un schéma.

Exemples de familles d'événements :

- `project.created`, `project.archived` ;
- `document.revision.created`, `document.review.approved` ;
- `resource.version.published`, `resource.rights.changed` ;
- `design_system.release.published` ;
- `animation.render.completed`, `export.completed` ;
- `handoff.accepted`, `handoff.completed`.

Ce catalogue est indicatif et ne doit pas être interprété comme déjà implémenté.

### 5.3 Fiabilité des événements

Les événements peuvent être livrés plusieurs fois ou dans un ordre différent selon le transport. Le système doit donc prévoir :

- une identité d'événement stable ;
- la déduplication ;
- des clés de corrélation ;
- les règles d'ordre lorsqu'elles sont nécessaires ;
- les politiques de reprise ;
- une file ou zone d'échec observable ;
- une stratégie de réconciliation.

**Proposition :** utiliser un mécanisme de type transactional outbox lorsque la transaction de l'émetteur et la publication d'événement doivent rester cohérentes. Le choix physique du mécanisme est différé.

## 9. Modèle de données logique

Les entités suivantes sont proposées :

| Entité | Responsabilité |
|---|---|
| WorkflowDefinition | Identité logique et scope du workflow. |
| WorkflowVersion | Graphe immuable, schémas, triggers et politiques publiés. |
| WorkflowNode | Définition d'une étape typée. |
| WorkflowTransition | Relation orientée et conditionnelle entre étapes. |
| WorkflowTrigger | Configuration versionnée d'un mode de déclenchement. |
| WorkflowRun | Exécution concrète d'une WorkflowVersion. |
| WorkflowStepRun | État d'exécution d'un nœud pour un Run. |
| WorkflowArtifact | Référence typée vers un résultat ou une entrée. |
| HumanTask | Tâche nécessitant une intervention humaine. |
| WorkflowConnection | Référence à un service ou secret autorisé. |
| WorkflowSchedule | Configuration d'un déclenchement planifié, si activé. |
| WorkflowEventSubscription | Abonnement à un événement de domaine. |
| WorkflowAuditEvent | Événement de gouvernance ou d'audit. |

Les entités sont logiques ; leur regroupement physique dans la persistance n'est pas figé.

### 9.1 Exemple de nœud de capacité

```json
{
  "node_id": "node_brand_review",
  "node_type": "studio.capability",
  "studio_id": "brand",
  "engine_id": "brand-engine",
  "capability_id": "brand.identity.prepare-review",
  "capability_version": "1.x",
  "inputs": {
    "brand_document": "$inputs.brand_document",
    "source_revision": "$steps.brand_build.outputs.revision"
  },
  "failure_policy": {
    "retry": false,
    "timeout_seconds": 900,
    "on_failure": "route_to_failure"
  }
}
```

Cet exemple illustre la structure attendue ; les identifiants et capacités ne sont pas encore des APIs implémentées.

### 9.2 Exemple de Run

Un `WorkflowRun` doit au minimum référencer : `run_id`, `workflow_id`, `workflow_version_id`, `scope_id`, `trigger_id`, `initiator`, `input_snapshot_ref`, `status`, `started_at`, `finished_at`, `correlation_id`, `policy_snapshot_ref` et les références des `WorkflowStepRun`.

Les secrets ne doivent pas faire partie des snapshots. Les données de contexte doivent être minimisées et soumises à une politique de rétention.

## Références et dépendances

L'exécution et la gouvernance sont spécifiées dans `18-creative-workflow-runtime-governance.md`. Les contrats d'intégration des moteurs et les scénarios inter-studios sont spécifiés dans `19-creative-workflow-studio-integration.md`.

## 12. Capacités Publishing & Delivery consommables par les workflows

Les workflows peuvent appeler les capacités déclarées du domaine Publishing & Delivery : preflight, création et attente d'un Artifact Build, assemblage d'un package, création d'une Publication, publication, vérification d'état, préparation et envoi d'une Delivery, révocation lorsque supportée.

Chaque étape doit déclarer ses effets, permissions, idempotence, entrées/sorties et comportement en cas d'état externe incertain. Une publication publique ou une livraison externe peut exiger une Human Task et une confirmation explicite. L'annulation d'un Workflow Run ne retire pas automatiquement un contenu publié ou livré.

Voir les spécifications 20 à 22 pour les états, contrats et critères `PDL-001` à `PDL-040`.

## Intégration Quality Gates

Le Workflow Designer peut inclure un nœud `Quality Gate` qui appelle un Quality Profile et attend un Validation Run. Le nœud doit traiter explicitement `passed`, `passed_with_warnings`, `blocked`, `inconclusive`, `partial`, `failed` et `cancelled` selon les branches configurées. Il ne peut pas déduire une réussite à partir d'un Run absent, en erreur ou non terminé. Un Quality Gate référence le document, la révision et le profil exacts.

## Spécifications complémentaires

- [`49-workflow-designer-and-authoring.md`](./49-workflow-designer-and-authoring.md) — concevoir visuellement un workflow, réutiliser des modèles et demander l'aide de l'IA pour le préparer.

## Référence de représentation des processus

BPMN 2.0.2 (OMG) peut être utilisé comme notation de diagramme lorsqu'un processus métier complexe doit être compris par des personnes non techniques. Cela ne signifie pas que le runtime de MIRACraft doit stocker ou exécuter des fichiers BPMN. Le modèle d'exécution reste le modèle interne typé défini dans cette spécification. La notation BPMN est facultative et ne doit pas imposer toute sa complexité au Workflow Designer.


---

## Source : `specs/18-creative-workflow-runtime-governance.md`

# MIRACraft — Workflow Runtime & Governance

**Version :** 0.1  
**Document :** `18-creative-workflow-runtime-governance.md`  
**Statut :** Proposition d'architecture détaillée à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3
Cette spécification décrit l'exécution durable des workflows, les étapes humaines, les permissions, les défaillances, l'observabilité et les critères de validation. Elle complète `17-creative-workflow-automation-engine.md`.


**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Exécution d'un Workflow Run

### 1.1. Run immuable dans son contexte

Chaque Run référence une version publiée et immuable de la définition. Il enregistre un instantané logique des entrées résolues, des références de versions, des politiques applicables et du contexte d'autorisation au démarrage.

Les secrets ne sont jamais copiés en clair dans cet instantané. Seules les références de connexions et de secrets sont conservées.

### 1.2. États du Run

`queued` → `running` → `waiting` / `succeeded` / `failed` / `cancelled` / `timed_out`.

Les transitions et les états terminaux doivent être validés par le Runtime. `waiting` couvre notamment une approbation, une saisie, un événement attendu ou une tâche asynchrone non terminée.

### 1.3. États des étapes

`pending`, `ready`, `running`, `waiting`, `succeeded`, `failed`, `skipped`, `cancelled`, `timed_out`, `compensating`, `compensated`, `compensation_failed`.

Un état d'étape doit inclure l'heure de début/fin, le type de tentative, les références d'entrée/sortie, l'erreur normalisée, l'acteur et les identifiants des opérations ou jobs associés.

### 1.4. Durabilité et reprise

Le Runtime doit persister les transitions d'état. Après une interruption du processus d'exécution, il doit pouvoir reconstruire les Runs actifs et reprendre uniquement les étapes qui peuvent l'être en sécurité.

Une étape non idempotente ne doit pas être relancée automatiquement sans mécanisme de déduplication ou décision explicite. Le statut d'une opération externe dont le résultat est incertain doit être réconcilié avant une nouvelle tentative.

### 1.5. Idempotence et garanties de livraison

Le système ne doit pas promettre une exécution « exactement une fois » de bout en bout lorsque des services externes ou moteurs distincts interviennent.

**Proposition :** livraison au moins une fois lorsque nécessaire, combinée à des clés d'idempotence, déduplication et réconciliation. Chaque type d'étape déclare sa sémantique d'exécution.

### 1.6. Retry, timeout et backoff

Chaque étape peut déclarer :

- durée maximale ;
- nombre maximal de tentatives ;
- classes d'erreurs réessayables ;
- délai initial et stratégie de backoff ;
- comportement après épuisement des tentatives ;
- intervention humaine éventuelle.

Les erreurs d'autorisation, de validation ou de données incompatibles ne doivent pas être réessayées aveuglément.

### 1.7. Pause et reprise

Un Run peut être suspendu en attente d'une action humaine, d'un événement ou d'une tâche. La reprise doit réévaluer les autorisations, la validité des références et les préconditions qui peuvent avoir changé.

### 1.8. Annulation et compensation

L'annulation empêche autant que possible le démarrage de nouvelles étapes et demande l'arrêt des tâches actives qui le permettent. Les effets déjà produits ne sont pas automatiquement annulés.

Une étape peut déclarer une action compensatoire. Une compensation est une nouvelle action qui tente de neutraliser un effet précédent ; elle n'est pas une restauration atomique garantie. Le système conserve les résultats et échecs de compensation.

### 1.9. Parallélisme et limites

Les branches parallèles déclarent leurs règles de join : toutes, première réussite, quorum ou stratégie métier explicitement supportée. Les limites de concurrence, de fan-out, de profondeur et de durée doivent être configurables par politique.

Les étapes parallèles modifiant le même document doivent respecter les mécanismes de concurrence du moteur et de l'Operation System.

## 2. Human-in-the-Loop

### 2.1. Étapes humaines

Le Workflow Engine doit pouvoir créer des tâches humaines assignées à une personne, un rôle ou une équipe autorisée :

- saisir ou compléter des informations ;
- choisir une branche ;
- examiner un aperçu ;
- commenter ;
- approuver ou refuser une révision ;
- accepter ou refuser un handoff ;
- autoriser une opération à risque.

### 2.2. Assignation et délégation

Une Human Task contient un responsable ou groupe assigné, les permissions nécessaires, une échéance éventuelle, les actions possibles et une référence à la révision ou aux artifacts examinés.

Une délégation doit être explicite et auditable. Un workflow ne peut pas créer une tâche qui attribue des droits que le destinataire ne possède pas.

### 2.3. Expiration et absence de réponse

Le workflow définit explicitement le comportement en cas d'expiration : rester en attente, relancer, réassigner selon une règle approuvée ou terminer avec un état d'échec/expiration. Aucune approbation ne doit être implicite par défaut.

### 2.4. Intégration Review & Approval

Les nœuds de revue utilisent `ReviewRequest` et `ReviewDecision` de la Collaboration Platform. Une validation porte sur une révision précise. Si le document change, la décision ne valide pas automatiquement la nouvelle révision.

## 3. Permissions, sécurité et gouvernance

### 3.1. Actions contrôlées

Permissions distinctes à définir pour :

- créer et modifier une Workflow Definition ;
- publier une version ;
- exécuter un workflow ;
- gérer les triggers et schedules ;
- ajouter ou modifier une connexion ;
- approuver une Human Task ;
- consulter les Runs et résultats ;
- annuler, relancer ou rejouer une étape ;
- partager ou publier un template.

### 3.2. Permissions à l'exécution

La vérification de permission a lieu au moment de chaque action sensible, et pas uniquement lors de la création du Run. Une révocation d'accès doit être prise en compte lors de la prochaine étape et lors de la reprise d'un Run.

La politique doit définir si l'exécution utilise les droits de l'initiateur, ceux d'un compte de service explicitement autorisé ou une délégation limitée. Aucun secret ou credential personnel ne doit être implicitement partagé avec une équipe.

### 3.3. Secrets et connexions

Les connexions externes sont représentées par des références vers un service de secrets. Les secrets sont masqués dans le Designer, les exports, logs, snapshots et templates.

La prise en charge des intégrations externes nécessitera des contrôles spécifiques contre les appels réseau non autorisés, le SSRF, les redirections dangereuses, l'exfiltration de données et les webhooks falsifiés.

### 3.4. Limites et quotas

Les politiques doivent pouvoir définir des plafonds sur :

- Runs simultanés ;
- étapes par Run ;
- durée totale ;
- nombre de branches et d'itérations ;
- fan-out ;
- fréquence des triggers ;
- volume de données transféré ;
- coûts de modèles IA et de services externes ;
- notifications et exports déclenchés.

Les plafonds et unités de facturation sont à décider selon le modèle économique.

### 3.5. Audit et rétention

Les changements d'une définition, publications, déclenchements, approbations, connexions, révocations, annulations, reprises et effets externes significatifs doivent être traçables.

Les logs d'exécution doivent respecter les politiques de rétention et de confidentialité. Les payloads contenant des données personnelles ne doivent pas être conservés sans nécessité définie.

## 4. Erreurs et modes de défaillance

Le système doit distinguer au minimum :

- `definition_invalid` — workflow structurellement invalide ;
- `capability_unavailable` — capacité retirée ou incompatible ;
- `permission_denied` — action non autorisée ;
- `input_invalid` — schéma ou valeur d'entrée invalide ;
- `resource_unavailable` — ressource manquante, supprimée ou inaccessible ;
- `revision_conflict` — révision ou précondition modifiée ;
- `step_timeout` — étape dépassant sa limite ;
- `external_failure` — service externe indisponible ou en erreur ;
- `human_task_expired` — tâche humaine expirée ;
- `compensation_failed` — effet impossible à compenser ;
- `quota_exceeded` — limite atteinte ;
- `run_cancelled` — annulation confirmée.

Une erreur doit inclure une catégorie, un code stable, un message compréhensible, le nœud concerné, une référence de diagnostic et une action possible lorsque celle-ci est sûre.

## 5. Collaboration sur les workflows

Une Workflow Definition est un document collaboratif à part entière. Elle doit pouvoir utiliser les capacités de Collaboration Platform selon son modèle de données : commentaires, révisions, revue, attribution, historique et permissions.

Deux collaborateurs qui modifient le graphe doivent pouvoir détecter les modifications concurrentes. La résolution des conflits porte sur les identifiants et relations du graphe, pas uniquement sur des positions visuelles des nœuds.

Un Workflow Run est un objet distinct et non éditable comme définition. Les interventions humaines sur un Run créent des événements ou décisions associés ; elles ne changent pas rétroactivement la version exécutée.

## 6. Observabilité et qualité d'exploitation

Le système doit fournir :

- état de chaque Run et étape ;
- durée, latence et nombre de tentatives ;
- taux d'échec par type d'étape ;
- étapes en attente et Human Tasks ouvertes ;
- volume de ressources traitées ;
- coûts estimés ou mesurés lorsqu'ils sont disponibles ;
- traces corrélées aux opérations, jobs et événements ;
- indicateurs de backlog, reprise et file d'échec.

Les métriques de qualité et objectifs de performance chiffrés sont à établir après définition des volumes d'usage.

## 7. Critères d'acceptation

| ID | Critère vérifiable |
|---|---|
| WF-001 | Un utilisateur autorisé peut créer une définition de workflow dans son scope. |
| WF-002 | Une définition sépare nœuds, transitions, entrées et sorties. |
| WF-003 | Le Designer peut consulter le schéma de chaque capacité utilisée. |
| WF-004 | Le Validator détecte les nœuds inaccessibles et les transitions invalides. |
| WF-005 | Le Validator détecte les bindings incompatibles avant publication. |
| WF-006 | Les cycles et boucles sont explicites et bornés. |
| WF-007 | Un Workflow Version publié devient immuable. |
| WF-008 | Un Run référence exactement la version exécutée. |
| WF-009 | Les événements dupliqués ne provoquent pas de Run ou d'effet dupliqué non contrôlé. |
| WF-010 | Une étape de capacité exécute via le contrat moteur et l'Operation System lorsque la modification d'un document est concernée. |
| WF-011 | Une tâche de fond est suivie via le Background Execution Runtime. |
| WF-012 | Une Human Task peut suspendre un Run jusqu'à décision autorisée. |
| WF-013 | L'approbation porte sur la révision soumise, et non sur les évolutions ultérieures. |
| WF-014 | Les erreurs réessayables et non réessayables sont distinguées. |
| WF-015 | Une étape non idempotente ne redémarre pas aveuglément après une interruption. |
| WF-016 | Le Runtime peut reprendre un Run après redémarrage à partir de l'état durable. |
| WF-017 | L'annulation n'annonce pas la compensation d'un effet si celle-ci n'a pas réussi. |
| WF-018 | Les sorties d'étapes sont des artifacts typés avec références de version. |
| WF-019 | Les secrets ne sont pas exposés dans les templates, exports, snapshots ou logs. |
| WF-020 | Les permissions sont vérifiées à chaque action sensible du Run. |
| WF-021 | Un utilisateur peut inspecter les états, erreurs et tentatives d'une étape. |
| WF-022 | Un agent peut proposer un workflow sans le publier ni l'exécuter avec des privilèges supplémentaires. |
| WF-023 | Les workflows peuvent être partagés selon les scopes et permissions autorisés. |
| WF-024 | Un changement de définition crée une nouvelle version sans altérer un Run en cours. |
| WF-025 | Une étape de branchement suit une condition typée et testable. |
| WF-026 | Les étapes parallèles respectent les règles de concurrence des documents concernés. |
| WF-027 | Un workflow inter-studios utilise les Resource Adapters et contrats d'interopérabilité, sans lire les structures privées d'un autre moteur. |
| WF-028 | Un Workflow Definition peut recevoir commentaires et révisions selon les capacités de collaboration. |
| WF-029 | Les limites de durée, itérations, fréquence et concurrence sont appliquées. |
| WF-030 | Un échec de compensation reste visible et entraîne un état explicite du Run. |
| WF-031 | Un dry run n'exécute aucun effet externe irréversible sans action explicite prévue. |
| WF-032 | Chaque Run possède un identifiant de corrélation permettant de retrouver opérations, jobs et événements associés. |

## 8. Décisions ouvertes

### 8.1. Produit et expérience

- Le Workflow Designer est-il accessible comme espace transversal autonome, depuis les projets, ou les deux ?
- Le premier usage vise-t-il les créateurs individuels, les équipes, ou les deux dès la première livraison ?
- Quels templates initiaux sont prioritaires ?
- Les utilisateurs doivent-ils pouvoir partager des workflows en lecture seule ou les forker ?
- Quel niveau de personnalisation du canvas de workflow est souhaité ?

### 8.2. Déclencheurs et intégrations

- Les triggers planifiés sont-ils dans le MVP ?
- Les webhooks externes sont-ils autorisés initialement ?
- Quelles intégrations externes sont prioritaires ?
- Les workflows peuvent-ils être déclenchés par des événements de plusieurs organisations ou seulement au sein d'un scope ?

### 8.3. Exécution et gouvernance

- Quel modèle d'identité d'exécution : initiateur, compte de service ou délégation contrôlée ?
- Quels quotas et limites par utilisateur, Workspace et organisation ?
- Quelles politiques de rétention des Runs, logs et artifacts ?
- Quels nœuds peuvent être exécutés automatiquement sans validation humaine ?
- Quelles étapes sont considérées comme à risque élevé ?
- Quelle politique de compensation est requise selon le type d'effet ?

### 8.4. Architecture technique

- Quel moteur d'orchestration ou runtime propriétaire/adapté convient aux contraintes ?
- Quel protocole d'événements et quel mécanisme de persistance sont nécessaires ?
- Quelle stratégie de versioning des schémas de workflow et des contrats de nœuds ?
- Quel niveau de traitement parallèle et de durabilité est requis ?
- Quel modèle de sandbox sera nécessaire pour les futures extensions contrôlées ?

## 9. Hors périmètre initial

- Exécution de code arbitraire fourni par l'utilisateur.
- Marketplace publique de workflows.
- Orchestreur IA entièrement autonome modifiant son propre graphe pendant un Run.
- Garantie transactionnelle globale entre plusieurs moteurs ou services externes.
- Automatisations avancées multi-organisation sans politique explicite.
- Catalogue complet d'intégrations externes.

## 10. Ordre de conception et validation recommandé

1. Valider le vocabulaire Workflow Definition / Version / Run / Step / Artifact.
2. Valider le contrat d'intégration des capacités et événements déclarés par les moteurs.
3. Définir le schéma du graphe et les types de nœuds initiaux.
4. Définir les bindings, les types et la validation statique.
5. Définir la persistance des Runs et la sémantique idempotence/retry.
6. Définir les Human Tasks et l'intégration Review & Approval.
7. Définir le modèle de permissions et de connexions.
8. Construire un scénario pilote à deux studios : Brand → Product Design.
9. Ajouter un scénario asynchrone impliquant Animation et Background Execution Runtime.
10. Mesurer les exigences avant de choisir le moteur d'orchestration, l'événementiel et la stack.

## Annexe A — Règles de conception des capacités de nœuds

Chaque capacité utilisable par un workflow doit déclarer au minimum :

- identifiant et version ;
- studio, moteur ou service propriétaire ;
- schémas d'entrée/sortie ;
- permissions requises ;
- effets de bord ;
- idempotence et déduplication ;
- durée et besoin de runtime ;
- annulation possible ou non ;
- compensation disponible ou non ;
- événements produits ;
- compatibilité et politique de dépréciation.

## Annexe B — Règles de documentation des évolutions

Toute évolution de cette spécification doit :

1. distinguer les décisions explicites des propositions ;
2. conserver la compatibilité avec les contrats des moteurs ;
3. mettre à jour `00-product-foundation.md`, `02-studio-engine-contracts.md`, `03-operation-system.md`, `04-agent-intelligence.md`, `05-creative-infrastructure.md`, `10-studio-interoperability.md`, `11-technical-security-validation.md` et `12-decisions-and-roadmap.md` lorsque leurs responsabilités sont concernées ;
4. actualiser le README, le changelog et le document consolidé ;
5. ajouter ou ajuster des critères d'acceptation vérifiables.


## 11. Effets externes de publication et de livraison

Les nœuds qui publient vers une destination externe ou envoient une livraison possèdent un effet externe qui n'est pas transactionnel avec le Workflow Run. Ils doivent déclarer l'idempotence, la clé de déduplication, les possibilités de retrait/révocation et leur stratégie face à un résultat distant inconnu.

Un timeout après l'envoi ne prouve pas que la destination n'a rien reçu. Le Runtime doit privilégier la consultation d'état ou un mécanisme de reprise sûr avant toute nouvelle tentative. Il ne doit jamais affirmer qu'une compensation a réussi sans preuve du connecteur.


## Exécution des Quality Gates

Un Quality Gate est une étape durable qui conserve `validation_run_id`, `source_revision_id`, `quality_profile_id/version`, politique d'attente, état et résultat. Une reprise du Workflow Run doit récupérer le même Validation Run lorsque cela est sûr, ou créer un nouveau Run lié si la révision ou les entrées ont changé. Les statuts inconclusifs, partiels et erreurs ne sont pas assimilés à `pass`. Les droits et politiques sont revérifiés avant l'exécution et après une attente humaine.

## Garde-fous de réalisation

- Séparer état du workflow (progression globale) et état du job (exécution d'une étape). Les mécanismes de reprise doivent s'appuyer sur les jobs et opérations existants, pas les dupliquer.
- Commencer par les déclencheurs manuels et événements internes nécessaires. Les webhooks, planifications complexes et sous-workflows sont différés jusqu'à un besoin mesuré.


---

## Source : `specs/19-creative-workflow-studio-integration.md`

# MIRACraft — Workflow Studio Integration & Validation

**Version :** 0.1  
**Document :** `19-creative-workflow-studio-integration.md`  
**Statut :** Proposition d'architecture détaillée à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3
Cette spécification définit comment le Workflow Engine utilise les capacités des quatre moteurs prioritaires et comment valider les parcours de création transversaux. Elle ne remplace aucun moteur ni format natif.


**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Intégration avec les quatre studios

### 1.1. Graphic Studio

Capacités possibles : créer un document, appliquer une opération graphique déclarée, importer une ressource, produire un aperçu, valider un document, exporter une composition.

Le workflow n'accède pas directement au graphe interne des objets graphiques. Il utilise les capacités déclarées par le Graphic Engine et les références d'artifacts.

### 1.2. Brand Studio

Capacités possibles : créer un Brand Identity System, préparer une variante de logo, générer un kit de marque, vérifier des règles, soumettre une identité à revue, publier les ressources explicitement approuvées.

La publication vers un User-Created Design System passe par les contrats du Design System & Component Management ; elle ne doit pas synchroniser arbitrairement toutes les données de marque.

### 1.3. Product Design Studio

Capacités possibles : créer un projet, générer ou mettre à jour des artefacts de discovery, vérifier un parcours, construire une proposition d'interface, consommer une release de Design System, lancer une validation de prototype et préparer un handoff.

Le workflow doit préserver les liens de traçabilité entre exigences, parcours, écrans et composants lorsque le moteur les expose.

### 1.4. Animation Studio

Capacités possibles : préparer une scène, résoudre les ressources référencées, exécuter un traitement ou rendu, attendre son résultat, soumettre une séquence à revue et exporter selon un profil déclaré.

Le workflow ne remplace ni le Scene Graph, ni la Timeline Engine, ni le système d'animation.

### 1.5. Capacités transversales

Les workflows peuvent utiliser les services communs : résolution de ressources, publication de versions, contrôles de droits, commentaires, approbations, notifications et handoff.

### 1.6. Scénario de référence inter-studios

**Pipeline de campagne de marque — scénario proposé :**

1. Déclenchement manuel depuis un Workspace.
2. Saisie du brief et de ses contraintes.
3. Human Task de clarification ou validation du brief.
4. Brand Studio produit une proposition d'identité.
5. Review & Approval valide une révision de l'identité.
6. Les éléments sélectionnés sont publiés dans Asset & Resource Management.
7. Product Design consomme une release de Design System ou les tokens approuvés et prépare les supports numériques.
8. Graphic Studio crée les déclinaisons visuelles prévues.
9. Animation Studio prépare une séquence animée à partir des ressources compatibles.
10. Les rendus et documents sont soumis à une revue finale.
11. Les livrables validés sont exportés et regroupés dans un Delivery Package.
12. Le workflow termine avec un rapport qui référence les révisions, exports, droits et éventuels avertissements.

Le scénario n'exige pas que tous les studios soient exécutés à chaque campagne. Les branches peuvent être conditionnelles et les sorties partielles explicitement définies.

## 2. Scénarios de validation

### 2.1. Brand → Product Design

Une release de Design System publiée dans Brand est proposée comme entrée d'un workflow. Le Product Design Engine la résout, valide sa compatibilité, prépare un mapping de tokens puis attend une validation humaine avant mise à jour du projet produit.

Vérifier les droits de lecture et d'utilisation, l'épinglage de la release, le mapping, la revue de la migration et l'absence de mise à jour silencieuse.

### 2.2. Graphic → Animation

Un workflow attend une révision graphique approuvée, résout les ressources et dépendances, demande à Animation de préparer un document de scène, puis attend la validation des mappings et du rig avant rendu.

Vérifier la fidélité de l'import, les pertes déclarées, la provenance et les droits sur les assets.

### 2.3. Pipeline de campagne

Un processus enchaîne brief, identité, revue, publication des ressources, déclinaisons graphiques, supports Product Design, animation conditionnelle et livraison finale.

Vérifier les branches facultatives, les dépendances, les approbations, les sorties partielles et le rapport final.

### 2.4. Échec après effet externe

Une étape publie un livrable à un service externe, puis l'étape suivante échoue. Vérifier que le workflow ne prétend pas annuler la publication sans confirmation du service ou compensation effective.

### 2.5. Interruption et reprise

Un Run est interrompu après qu'une étape a été acceptée mais avant la réception de sa confirmation. Vérifier la déduplication, la réconciliation de statut et l'absence de double effet.

### 2.6. Révocation d'accès

L'accès de l'initiateur est révoqué pendant un Run suspendu. Vérifier que la reprise réévalue les permissions avant toute nouvelle étape sensible.

### 2.7. Agent qui propose un workflow

Un agent prépare un workflow à partir d'un brief. Vérifier que les capacités sont déclarées, que les mappings sont validés, que les risques sont visibles et qu'une personne autorisée doit publier la version.

## Références et dépendances

- `02-studio-engine-contracts.md` pour les capacités, événements et adapters déclarés par les moteurs.
- `03-operation-system.md` pour l'exécution des modifications documentaires.
- `05-creative-infrastructure.md` pour les tâches longues et les runtimes.
- `10-studio-interoperability.md` pour les échanges et conversions entre studios.
- `13-collaboration-platform.md`, `14-asset-resource-management.md` et `15-design-system-component-management.md` pour les services transversaux consommés par les workflows.


## 3. Publication et Delivery dans les scénarios inter-studios

Les sorties validées des studios sont transmises au Publishing & Delivery System sous forme d'artifacts typés, de packages et de révisions source identifiées. Le workflow référence les profils, builds, artifacts, validations et livraisons, sans lire les structures natives des moteurs.

Un workflow multi-studios doit conserver les dépendances épinglées, le manifeste de package, les rapports de preflight, les avertissements de fidélité et les validations humaines. La réussite d'un build ne signifie pas que la publication ou la livraison a réussi.

Voir `20-publishing-delivery-foundation.md`, `21-export-profiles-artifact-build.md` et `22-publishing-destinations-delivery-governance.md`.


## Quality Gates inter-studios

Les workflows multi-studios peuvent exécuter des validations propres à chaque moteur, puis agréger uniquement les résultats prévus par le profil. Un passage Brand → Product Design peut contrôler la cohérence des tokens et releases ; Graphic → Animation peut contrôler les dépendances de personnage/rig ; Product Design → Delivery peut contrôler les interactions et l'accessibilité déclarées ; Animation → Publishing peut distinguer le QA de la scène du succès du rendu et du preflight.

## Garde-fous de réalisation

- Les scénarios inter-studios décrivent les premiers flux à tester, pas une obligation d'implémenter toutes les combinaisons possibles.
- Chaque intégration doit commencer par un cas d'usage de bout en bout avec un artefact source, une conversion, une validation et une preuve de sortie.


---

## Source : `specs/20-publishing-delivery-foundation.md`

# MIRACraft — Publishing & Delivery System Foundation

**Version :** 0.1  
**Document :** `20-publishing-delivery-foundation.md`  
**Statut :** Proposition d'architecture détaillée à valider  
**Périmètre prioritaire :** Graphic, Brand, Product Design et Animation


**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

## 0. Objet et statut

Cette spécification définit le domaine transversal responsable de transformer des projets et documents créatifs en livrables contrôlés, puis de les publier ou de les remettre à des destinataires.

Elle complète sans les remplacer :

- `01-platform-foundation.md` — projets, documents, ressources et révisions ;
- `02-studio-engine-contracts.md` — contrats et capacités déclarées des moteurs ;
- `03-operation-system.md` — modifications documentaires traçables ;
- `05-creative-infrastructure.md` — runtimes interactifs et tâches de fond ;
- `10-studio-interoperability.md` — échanges entre studios ;
- `11-technical-security-validation.md` — sécurité et validation ;
- `13-collaboration-platform.md` — accès, revue, approbation et handoff ;
- `14-asset-resource-management.md` — ressources, versions, provenance et droits déclarés ;
- `15-design-system-component-management.md` — bibliothèques, composants et releases ;
- `17-creative-workflow-automation-engine.md` et documents associés — orchestration de processus.

Les statuts utilisés sont :

- **Principe produit retenu** : explicitement établi dans la vision actuelle.
- **Proposition d'architecture** : recommandation à valider.
- **À décider** : choix produit, technique, juridique ou économique non tranché.
- **Hors périmètre initial** : capacité envisageable mais non nécessaire au premier périmètre.

## 0.1 Terminologie

| Terme | Définition |
|---|---|
| Export | Production d'un ou plusieurs fichiers ou artefacts à partir d'une révision source et d'un profil déterminé. |
| Artifact | Résultat identifié et immuable d'une construction : fichier, prototype, package, rapport ou autre sortie déclarée. |
| Export Profile | Ensemble versionné de paramètres de sortie, de contraintes et de validations. |
| Preflight | Contrôle préalable de la source, des dépendances, des droits connus et des paramètres de sortie. |
| Artifact Build | Exécution qui produit un ou plusieurs artifacts depuis des entrées épinglées. |
| Package | Ensemble structuré d'artifacts, fichiers auxiliaires et manifeste. |
| Publication | Mise à disposition d'un artifact ou package sur une destination, avec une visibilité et un cycle de vie définis. |
| Delivery | Remise contrôlée d'un ensemble de livrables à un ou plusieurs destinataires. |
| Destination | Système ou emplacement cible, interne à MIRACraft ou externe. |
| Destination Adapter | Connecteur gouverné qui expose les capacités d'une destination. |
| Publication Release | Version identifiée d'un contenu publié sur une destination. |
| Delivery Record | Enregistrement d'une remise, de ses destinataires, éléments, permissions et états. |
| Handoff | Transmission de responsabilité ou de travail entre collaborateurs ou studios dans MIRACraft ; distincte d'une livraison client. |

## 1. Objectifs

Le système doit permettre de :

1. exporter un document ou projet à partir d'une révision déterminée ;
2. produire un fichier unique, plusieurs variantes ou un package structuré ;
3. utiliser des profils de sortie réutilisables et versionnés ;
4. vérifier les contraintes avant de lancer un rendu ou une conversion ;
5. préserver la provenance et la traçabilité des sources utilisées ;
6. publier un résultat vers une destination autorisée ;
7. remettre des livrables à un client, collaborateur ou partenaire ;
8. suivre l'état des builds, publications et livraisons ;
9. créer une nouvelle release sans écraser silencieusement une release existante ;
10. retirer ou révoquer un contenu lorsque la destination le permet ;
11. exposer les opérations de publication et de livraison au Workflow Engine ;
12. conserver un lien entre les livrables et les projets natifs qui les ont produits.

## 2. Distinctions fondamentales

Les trois capacités suivantes sont liées, mais ne doivent pas être fusionnées.

| Capacité | Question à laquelle elle répond | Résultat |
|---|---|---|
| Export | « Dans quel format puis-je obtenir mon travail ? » | Artifact ou Package local/téléchargeable. |
| Publication | « Où et sous quelle forme ce résultat devient-il accessible ? » | Publication sur une destination, éventuellement publique. |
| Delivery | « À qui dois-je remettre ces livrables, avec quels droits et quelles preuves ? » | Remise versionnée à un ou plusieurs destinataires. |

### 2.1 Export n'est pas publication

Un export peut rester privé et ne jamais être publié. Il ne doit pas rendre automatiquement le contenu accessible à un tiers.

### 2.2 Publication n'est pas livraison

Une publication peut être destinée à un public, à une audience ou à un canal. Une livraison vise un destinataire ou groupe de destinataires déterminé, avec des règles d'accès spécifiques.

### 2.3 Delivery n'est pas Handoff

- `Handoff` organise une transmission de responsabilité, de contexte ou de travail entre acteurs de MIRACraft.
- `Delivery` remet des résultats identifiés à un destinataire, par exemple un client, une agence partenaire ou une équipe de production.

Une livraison peut contenir un export, un package, un aperçu ou, si l'autorisation le permet, une copie du document éditable. Un handoff peut accompagner cette livraison, mais ne la remplace pas.

### 2.4 Le Workflow Engine orchestre, il ne possède pas les livrables

Un workflow peut demander un preflight, lancer un build, attendre sa fin, soumettre une revue, publier ou livrer. Le Publishing & Delivery System reste propriétaire des états, des artifacts, des releases et des records de livraison. Le Workflow Runtime conserve les transitions du processus et les références vers ces objets.

## 3. Principes directeurs

### 3.1 Source éditable préservée

Un export n'est jamais le remplacement du document natif. Le projet et le document natif restent la source de référence, sauf politique explicite de transfert de propriété qui reste à décider.

### 3.2 Révision source épinglée

Chaque Artifact Build doit référencer une révision précise du document et les versions exactes de ses dépendances pertinentes. Un rendu ne doit pas changer parce qu'une ressource liée a évolué après le lancement du build.

### 3.3 Outputs immuables

Un artifact terminé est immuable. Une modification de profil, de source ou de dépendance produit un nouveau build et de nouveaux artifacts. Les fichiers publiés ou livrés ne sont pas remplacés silencieusement.

### 3.4 Propriété sémantique des moteurs

Le moteur concerné reste propriétaire du rendu et de l'export sémantique de son document. Le système transversal planifie, gouverne, enregistre et distribue les résultats ; il ne prétend pas interpréter lui-même tous les formats natifs.

### 3.5 Contrôle humain

Aucune publication publique, remise externe sensible ou action irréversible ne doit être implicite. Les règles de confirmation sont configurables selon le rôle, la destination et la politique de l'espace.

### 3.6 Fidélité et limites visibles

Chaque profil déclare les éléments conservés, convertis, aplatis ou non pris en charge. Une exportation ne doit pas être présentée comme fidèle lorsqu'elle perd des capacités significatives.

### 3.7 Droits connus, inconnus et restreints

Le système affiche les informations de droits disponibles et les incertitudes. Il ne fabrique pas de licence et ne garantit pas juridiquement qu'un utilisateur possède les droits. Les politiques de publication peuvent bloquer certains cas ou exiger une confirmation.

### 3.8 Destination explicite et gouvernée

Une destination externe doit être représentée par un connecteur autorisé. Il est interdit de traiter une URL arbitraire fournie dans un brief comme une destination de publication fiable.

## 4. Architecture fonctionnelle

### 4.1 Sous-systèmes

| Sous-système | Responsabilité |
|---|---|
| Output Profile Registry | Catalogue, validation, versions et disponibilité des profils. |
| Preflight Validator | Contrôles documentaires, techniques, de dépendances et de droits connus. |
| Artifact Build Coordinator | Création et suivi des demandes de build. |
| Engine Export Adapter Registry | Découverte des capacités d'export des moteurs. |
| Package Assembler | Assemblage des fichiers, manifests, rapports et dépendances autorisées. |
| Artifact Registry | Identité, métadonnées, intégrité et cycle de vie des artifacts. |
| Publication Manager | Gestion des publications, releases, visibilité et retraits. |
| Delivery Manager | Préparation et remise contrôlée des livrables. |
| Destination Registry | Catalogue de destinations internes et externes autorisées. |
| Destination Adapter Runtime | Exécution sécurisée des transferts et publications via connecteurs. |
| Receipt & Status Tracker | Suivi des états, accusés et preuves fournis par les destinations. |
| Policy & Approval | Permissions, confirmations, restrictions et règles d'organisation. |
| Audit & Observability | Historique, corrélation, erreurs, coûts et traces des actions. |

### 4.2 Diagramme logique

```mermaid
flowchart TD
    USER[Utilisateur / Workflow autorisé] --> REQUEST[Export, Publish ou Deliver Request]
    REQUEST --> POLICY[Policy & Approval]
    POLICY --> PREFLIGHT[Preflight Validator]
    PREFLIGHT --> BUILD[Artifact Build Coordinator]
    PROFILE[Output Profile Registry] --> PREFLIGHT
    PROFILE --> BUILD
    BUILD --> ENGINE[Studio Export Adapter]
    ENGINE --> JOB[Background Execution Runtime]
    JOB --> ARTIFACT[Artifact Registry]
    ARTIFACT --> PACKAGE[Package Assembler]
    PACKAGE --> RESULT{Action demandée}
    RESULT -->|Export| DOWNLOAD[Download / Storage]
    RESULT -->|Publish| PUB[Publication Manager]
    RESULT -->|Deliver| DEL[Delivery Manager]
    PUB --> DEST[Destination Adapter Runtime]
    DEL --> DEST
    DEST --> STATUS[Receipt & Status Tracker]
    STATUS --> AUDIT[Audit & Activity]
    DOWNLOAD --> AUDIT
```

Le diagramme représente des frontières logiques, non une topologie de déploiement.

### 4.3 Limites de responsabilité

- Les moteurs génèrent les sorties qu'ils savent produire et déclarent leurs limites.
- Le Background Execution Runtime exécute les tâches lourdes.
- Le Artifact Registry conserve les références, checksums et métadonnées des résultats.
- Le Package Assembler compose un ensemble sans réinterpréter les documents natifs.
- Le Publication Manager gère l'état de publication et ses releases.
- Le Delivery Manager gère les destinataires, l'accès et l'état de remise.
- Les Destination Adapters exécutent les actions spécifiques à une destination.
- Le Workflow Engine orchestre les capacités publiées, mais n'écrit pas directement dans les registres.
- Agent Intelligence peut proposer des profils ou préparer un package, mais ne contourne pas l'approbation et les permissions.

## 8. Relation avec les domaines existants

| Domaine | Interaction |
|---|---|
| Creative Engine | Produit les exports sémantiques et déclare fidélité, limites et validateurs. |
| Operation System | Garantit que les documents sont dans un état cohérent ; une publication ne réécrit pas le document natif. |
| Background Execution Runtime | Exécute rendus, conversions, packaging et transferts longs. |
| Asset Management | Résout versions, dépendances, provenance et droits connus. |
| Design System Management | Résout les releases de tokens et composants nécessaires aux sorties. |
| Collaboration Platform | Fournit reviewers, destinataires, permissions, commentaires et approbations. |
| Workflow Engine | Orchestre preflight, build, human review, publication et livraison. |
| Agent Intelligence | Aide à choisir un profil, préparer une livraison et expliquer les avertissements sans privilège implicite. |
| Notification & Audit | Informe et trace les changements d'état. |

## 9. Critères d'acceptation

Les critères détaillés sont numérotés `PDL-001` à `PDL-020` dans `21-export-profiles-artifact-build.md` et `22-publishing-destinations-delivery-governance.md`.

## 10. Décisions ouvertes

- Formats de sortie prioritaires par studio et plateformes de compatibilité.
- Profils disponibles dans le premier périmètre et profils personnalisables.
- Politique de build déterministe et niveau de reproductibilité attendu.
- Destination interne de partage et expérience de livraison client.
- Première liste de connecteurs externes ; aucune plateforme n'est encore engagée.
- Publication publique, publication planifiée et gestion des versions distantes.
- Politique de retrait et de révocation selon les capacités de chaque destination.
- Accès invité, compte obligatoire ou liens temporaires : décision liée à `13-collaboration-platform.md`.
- Politique de propriété et de droits contractuels : toujours ouverte.
- Quotas, coûts, limites de taille, rétention et durée d'accès.
- Possibilité d'inclure un document natif éditable dans une livraison.
- Exigences de signature, preuve de livraison ou acceptation client.

## 11. Ordre de réalisation proposé

1. Définir les Output Profile manifests avec les quatre moteurs.
2. Établir Artifact Build, PreflightReport et Artifact Registry.
3. Intégrer les builds au Background Execution Runtime.
4. Définir PackageManifest et le contrôle de provenance/droits.
5. Réaliser l'export de bout en bout dans un studio pilote.
6. Définir le mécanisme de partage et de téléchargement sécurisé.
7. Construire le Delivery Manager interne avant les connecteurs externes complexes.
8. Ajouter un premier Destination Adapter après validation de sa valeur produit et de ses contraintes.
9. Intégrer la revue humaine et les approbations.
10. Exposer les capacités au Workflow Engine.
11. Tester les scénarios des quatre studios et les échecs partiels.

## Annexe A — Règle de non-confusion

- Export = fabriquer un résultat.
- Publication = rendre ce résultat disponible sur une destination.
- Delivery = remettre un résultat à un destinataire avec des droits déterminés.
- Handoff = transférer un travail ou une responsabilité dans le processus collaboratif.
- Workflow = orchestrer l'enchaînement de ces capacités.

Aucune de ces notions ne doit être un alias technique d'une autre.

## Spécifications complémentaires

- [`50-publishing-data-lifecycle-governance.md`](./50-publishing-data-lifecycle-governance.md) — données, états du cycle de vie, sécurité, droits et contrôles Preflight.


---

## Source : `specs/21-export-profiles-artifact-build.md`

# MIRACraft — Export Profiles & Artifact Build Runtime

**Version :** 0.1  
**Document :** `21-export-profiles-artifact-build.md`  
**Statut :** Proposition d'architecture détaillée à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objet

Cette spécification détaille la production technique des sorties : profils, preflight, builds, artifacts, packaging et déclaration de fidélité. Elle complète `20-publishing-delivery-foundation.md`.

## 2. Objectifs et exclusions

Le système doit produire des résultats exacts et traçables depuis des sources et paramètres identifiés. Il ne doit pas :

- remplacer le document natif par un export aplati ;
- imposer un format universel aux quatre moteurs ;
- promettre un format que le moteur ne déclare pas ;
- modifier silencieusement la source ou ses dépendances ;
- considérer qu'un build réussi signifie automatiquement que le résultat est prêt à être publié.

## 3. Output Profile Registry

### 3.1. Responsabilités

- découvrir les profils publiés par les moteurs ou services autorisés ;
- distinguer profils standards, profils d'espace et profils personnalisés ;
- gérer les versions et leur compatibilité ;
- exposer les paramètres, contraintes, validateurs et types de sortie ;
- permettre une prévisualisation des paramètres avant build.

### 3.2. Profil conceptuel

```json
{
  "profile_id": "graphic.print-poster",
  "version_id": "profile-version-3",
  "studio_id": "graphic",
  "engine_id": "graphic-engine",
  "output_contract": "graphic.export.v1",
  "parameters_schema": {},
  "outputs": [],
  "preflight_rules": [],
  "fidelity_declaration": {},
  "compatibility": {}
}
```

Exemple illustratif, non engagement sur le nommage, les formats ou les capacités disponibles.

### 3.3. Profils et presets

Un preset est une instance de paramètres d'un profil. Il ne doit pas être confondu avec une nouvelle capacité d'export. Les presets peuvent être personnels, partagés dans un Workspace ou publiés dans une bibliothèque selon permissions.

Un preset qui référence une version de profil doit indiquer si son comportement reste épinglé à cette version ou s'il peut être migré explicitement.

## 4. Contrat d'export des moteurs

Chaque Engine Manifest déclare :

- identifiants et versions des exporteurs ;
- types de documents compatibles ;
- formats et types d'artifacts produits ;
- paramètres requis et facultatifs ;
- limites de taille, dimensions, durée ou complexité connues ;
- dépendances nécessaires ;
- règles de fidélité ;
- validateurs exécutables en preflight ou post-build ;
- modes de rendu (interactif, tâche de fond, service spécialisé) ;
- possibilités d'annulation et de reprise ;
- éventuelle non-détermination du rendu.

Le moteur reste propriétaire du rendu et de l'interprétation des objets natifs. Un adaptateur ne doit pas tenter de convertir un document en lisant directement les tables privées d'un autre moteur.

## 5. Preflight Pipeline

### 5.1. Catégories de contrôle

| Catégorie | Exemples de contrôles |
|---|---|
| Source | Révision présente, document sauvegardé, schéma compatible. |
| Dépendances | Ressources résolues, versions épinglées, polices et liens accessibles. |
| Droits | Statut de licence connu/inconnu/restrictif, autorisation d'export et d'usage. |
| Paramètres | Paramètres valides, profil compatible, taille et durée permises. |
| Fidélité | Éléments qui seront conservés, convertis, aplatis ou perdus. |
| Qualité | Contrôles propres au moteur : débordements, objets invalides, erreurs de scène, etc. |
| Confidentialité | Métadonnées privées, annotations internes, données personnelles ou contenus non destinés au destinataire. |
| Destination | Capacités, taille maximale, types de fichier et contraintes déclarées par la destination. |

### 5.2. Sévérité

- `blocker` : impossible de démarrer ou publier en sécurité selon la politique.
- `warning` : résultat possible, mais impact à examiner.
- `info` : information utile sans action requise.

La politique d'organisation peut relever certains avertissements au rang de blocage. Elle ne peut pas transformer un contrôle non exécuté en validation réussie.

### 5.3. Rapport

Chaque résultat référence le contrôle, sa version, l'objet concerné, la sévérité, le message, la preuve ou donnée observée et les actions proposées. Les rapports sont conservés pour la traçabilité du build.

## 6. Artifact Build Runtime

### 6.1. Cycle de vie

`queued → resolving_inputs → preflighting → building → verifying_outputs → packaging → succeeded`

États alternatifs : `blocked`, `partial`, `failed`, `cancel_requested`, `cancelled`, `expired`.

### 6.2. Entrées épinglées

Un build doit résoudre et conserver :

- révision du document source ;
- version de chaque ressource nécessaire ;
- version du Design System ou des composants consommés ;
- version du profil et paramètres normalisés ;
- version du moteur, renderer et processeurs pertinents ;
- contexte de langue, couleur, typographie ou autres paramètres applicables ;
- politiques de confidentialité et droits consultés au moment du build.

Une référence `latest` doit être résolue vers une version concrète avant l'exécution. Le build ne doit pas changer si une ressource évolue pendant qu'il est en attente.

### 6.3. Reproductibilité

Le système vise la reproductibilité lorsque le moteur et les processeurs le permettent. Il enregistre les versions, entrées, profils, paramètres et hashes. Si un moteur ou une étape est non déterministe, il doit le déclarer et fournir les informations disponibles ; MIRACraft ne doit pas promettre une reproduction bit-à-bit sans preuve.

### 6.4. Idempotence

Une requête répétée avec la même clé d'idempotence et le même contexte ne doit pas créer accidentellement plusieurs builds facturés ou publier plusieurs fois le même résultat. Les tentatives techniques et les builds intentionnels doivent être distingués.

### 6.5. Sorties partielles

Un moteur peut produire plusieurs artifacts, dont certains réussissent et d'autres échouent. Le résultat `partial` doit indiquer clairement les outputs disponibles et ceux qui manquent. Un package ne peut être marqué complet s'il omet une sortie obligatoire.

## 7. Artifact Verification & Integrity

Après la génération, le système vérifie :

- présence des outputs attendus ;
- lecture ou parsing minimal selon le type ;
- type MIME déclaré et taille ;
- checksum ;
- présence des entrées obligatoires du manifeste ;
- absence de secret ou de fichier interdit détecté par les contrôles applicables ;
- cohérence des fichiers internes d'un package.

Un checksum atteste l'intégrité des octets vérifiés, pas la qualité visuelle, la validité juridique ou l'exactitude sémantique de l'export.

## 8. Package Assembler

Le Package Assembler reçoit des artifacts déjà produits et les assemble selon un manifeste versionné. Il ne modifie pas le contenu sémantique des artifacts.

Capacités proposées :

- organiser les fichiers et dossiers logiques ;
- ajouter un manifeste machine-readable ;
- inclure readme, rapport de preflight, notices et instructions si autorisés ;
- inclure les dépendances explicitement sélectionnées ;
- produire un checksum par item et package ;
- exclure les fichiers privés, temporaires, secrets et commentaires internes par défaut.

La présence d'un fichier natif dans le package doit être explicitement choisie et autorisée.

## 9. Types de sorties par studio — catégories, non formats engagés

| Studio | Catégories de sorties à prévoir | Points de validation propres au moteur |
|---|---|---|
| Graphic | Images raster, documents vectoriels, documents de mise en page, packages de ressources. | Dimensions, résolution, profils colorimétriques, polices, liens, aplatissement et fidélité des calques. |
| Brand | Variantes de logos, palettes/tokens, fichiers de marque, chartes et packages de brand assets. | Cohérence des variantes, règles d'usage, espace de protection, ressources manquantes et version de l'identité. |
| Product Design | Aperçus/exports d'écrans, prototypes partageables, documentation, bibliothèques et packages de handoff. | Liens de navigation, états, composants manquants, versions de Design System, responsive et accessibilité selon cible. |
| Animation | Aperçus, rendus temporels, séquences, médias et packages de scène selon capacités du moteur. | Durée, cadence, résolution, synchronisation, ressources, codecs et pertes de structure. |

Cette matrice déclare les catégories à prendre en charge. Elle ne valide aucun format ou codec spécifique. Chaque Engine Manifest devra préciser les formats réellement supportés, la fidélité, les limites et les licences des outils utilisés.

## 10. Contrats et API conceptuels

Commandes possibles :

- `profile.list` / `profile.get` ;
- `preflight.create` / `preflight.get` ;
- `artifact_build.create` / `artifact_build.cancel` / `artifact_build.get` ;
- `artifact.list` / `artifact.get` / `artifact.download_authorize` ;
- `package.create` / `package.verify` ;
- `export_profile.publish` / `export_profile.deprecate`.

Événements possibles :

- `preflight.completed` ;
- `artifact_build.started` ;
- `artifact_build.progressed` ;
- `artifact_build.completed` ;
- `artifact_build.failed` ;
- `artifact.verified` ;
- `package.assembled`.

Les noms sont conceptuels et devront être harmonisés avec le catalogue d'événements global.

## 11. Critères d'acceptation

| ID | Critère vérifiable |
|---|---|
| PDL-001 | Un utilisateur autorisé peut sélectionner un profil compatible avec son document. |
| PDL-002 | Chaque profil publié possède une version immuable identifiable. |
| PDL-003 | Le profil expose son schéma de paramètres et ses types de sorties. |
| PDL-004 | Le preflight détecte une dépendance obligatoire manquante et bloque selon la règle déclarée. |
| PDL-005 | Les warnings sont distingués des blockers et restent visibles après le build. |
| PDL-006 | Un Artifact Build référence une révision source et des versions de dépendances exactes. |
| PDL-007 | Une modification ultérieure du document ne change pas un build déjà terminé. |
| PDL-008 | Une demande rejouée avec la même clé d'idempotence ne duplique pas involontairement le build. |
| PDL-009 | Les artifacts possèdent un identifiant logique, un checksum et des métadonnées vérifiables. |
| PDL-010 | Un build partiel ne peut pas être confondu avec un package complet. |
| PDL-011 | Le manifeste de package référence tous ses items, versions et checksums. |
| PDL-012 | Un secret ou credential n'est jamais inclus par défaut dans les artifacts, packages ou logs. |
| PDL-013 | Les moteurs déclarent la fidélité et les pertes possibles de leurs exports. |
| PDL-014 | Les sorties d'un studio ne sont pas présentées comme prises en charge si le moteur ne les déclare pas. |
| PDL-015 | Les permissions sont revérifiées avant de générer ou télécharger un artifact sensible. |
| PDL-016 | Un build long est suivi via Background Execution Runtime et corrélé à son projet. |
| PDL-017 | Un artifact est immuable ; une nouvelle source ou profil produit un nouveau build. |
| PDL-018 | Le système distingue révision, profil, renderer et versions des dépendances utilisés. |
| PDL-019 | Un export ne modifie pas le document natif source. |
| PDL-020 | L'utilisateur peut inspecter les avertissements et les limites avant de confirmer une action externe. |

## 12. Décisions ouvertes

- Formats concrets par studio et ordre de priorité.
- Profils standards fournis au lancement et niveau de personnalisation.
- Reproductibilité attendue par type de renderer.
- Seuils de taille, durée et complexité.
- Durée de rétention des artifacts et règles de cache.
- Politique de gestion des polices, ressources liées et contenus embarqués.
- Traitement des métadonnées personnelles dans les exports.
- Quotas et tarification des builds lourds.
- Stratégie de signature ou d'attestation des packages.


## Relation avec Creative Quality Validation

Un profil d'export peut déclarer les Quality Profiles requis avant le build, et le build peut lancer des post-build validators sur l'artifact. Les résultats de validation de la source et ceux de vérification de l'artifact sont des ensembles distincts. Un checksum valide prouve l'intégrité des octets contrôlés, pas la qualité visuelle ou sémantique de la création. Voir les spécifications 23 et 24.

## Garde-fous de réalisation

- Chaque studio ne déclare que les formats réellement implémentés et couverts par des fixtures d'export. La présence d'un nom de format dans une liste ne vaut pas promesse de fidélité.
- Les builds doivent épingler la révision et les versions de ressources/moteurs utilisées ; un export ne doit pas muter le document source.


---

## Source : `specs/22-publishing-destinations-delivery-governance.md`

# MIRACraft — Publishing Destinations, Delivery & Governance

**Version :** 0.1  
**Document :** `22-publishing-destinations-delivery-governance.md`  
**Statut :** Proposition d'architecture détaillée à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objet

Cette spécification définit la mise à disposition des artifacts, les destinations internes/externes, les releases de publication, la remise de livrables, les accès des destinataires et les règles de gouvernance. Elle complète `20-publishing-delivery-foundation.md` et `21-export-profiles-artifact-build.md`.

## 2. Classes de destinations

Les destinations sont classées selon leur mode d'accès et leurs capacités. Cette classification ne signifie pas que tous les connecteurs seront présents au lancement.

| Classe | Description | Exemples conceptuels |
|---|---|---|
| Local Export | Artifact obtenu par téléchargement contrôlé. | Téléchargement d'un fichier ou package. |
| MIRACraft Private Share | Contenu rendu accessible dans un espace privé MIRACraft. | Aperçu protégé ou package accessible à des membres. |
| MIRACraft Delivery Page | Page de livraison dédiée à un destinataire. | Client consulte, télécharge ou répond selon permissions. |
| External Storage | Stockage externe connecté. | Fournisseur de stockage autorisé par un connecteur. |
| Web/CMS Destination | Site ou système de publication web. | CMS ou hébergement approuvé. |
| Social/Media Channel | Canal de distribution média. | Réseau ou plateforme disposant d'une API adaptée. |
| Developer Handoff | Destination de transmission vers une équipe technique. | Package d'interface, documentation et ressources. |
| Marketplace/Community | Distribution d'un template, asset ou package public. | Écosystème MIRACraft ou plateforme partenaire. |

Le catalogue initial de connecteurs est **à décider**. Aucune plateforme externe précise n'est engagée dans cette spécification.

## 3. Destination Registry & Adapter Contract

### 3.1. Destination Registry

Le registre contient :

- `destination_id`, `adapter_id`, version d'adaptateur ;
- fournisseur et type de destination ;
- capabilities déclarées ;
- scopes d'autorisation nécessaires ;
- types d'artifacts acceptés ;
- limites de taille, débit, visibilité ou rétention connues ;
- état du connecteur et compatibilité ;
- propriétaire de la connexion et scope organisation/Workspace ;
- références opaques vers les secrets et credentials.

### 3.2. Capabilities d'un adaptateur

Un adaptateur déclare séparément ce qu'il sait faire :

- `validate_destination` ;
- `validate_payload` ;
- `upload_artifact` ;
- `publish_release` ;
- `update_release` ;
- `schedule_release` si supporté ;
- `get_remote_status` ;
- `withdraw_release` ou `delete_remote_content` si supporté ;
- `create_access_link` ;
- `revoke_access` ;
- `get_receipt`.

Une destination ne doit pas être supposée supporter toutes les capacités. Le système vérifie la capability requise avant de proposer l'action à l'utilisateur.

### 3.3. Sécurité des adaptateurs

- Les credentials sont isolés, chiffrés et référencés par un secret manager.
- Les scopes OAuth/API sont minimaux et visibles à l'administrateur.
- Les destinations arbitraires et URLs non approuvées sont bloquées.
- Les requêtes sortantes protègent contre SSRF, redirections dangereuses, DNS rebinding et exfiltration.
- Les payloads sont validés et bornés avant transfert.
- Les callbacks/webhooks sont authentifiés, signés et protégés contre le rejeu.
- Les erreurs n'exposent ni secrets, ni données privées non autorisées.
- Les quotas et limites du fournisseur sont respectés.

## 4. Publication

### 4.1. Publication Model

Une `Publication` relie un contenu à une destination durable. Elle possède un état global, un propriétaire, un scope d'accès et une ou plusieurs releases.

Une `PublicationRelease` référence les artifacts exacts, le build, la révision source, les métadonnées, la visibilité et la réponse distante.

### 4.2. Cycle de vie

`draft → preflight → ready → publishing → published`

États supplémentaires : `update_pending`, `failed`, `withdraw_requested`, `withdrawn`, `unknown_remote_state`.

### 4.3. Visibilité

Les niveaux conceptuels :

- `private` : accessible uniquement au propriétaire et aux sujets explicitement autorisés ;
- `workspace` : accessible aux membres autorisés d'un Workspace ;
- `organization` : accessible dans un scope organisation selon les permissions ;
- `unlisted_link` : accessible par un lien sécurisé, si la destination prend en charge ce modèle ;
- `public` : accessible à une audience publique via une destination qui le permet.

La visibilité effective dépend également des capacités et politiques de la destination. Le système doit afficher la portée réelle avant publication.

### 4.4. Publication et mises à jour

- Une première publication crée une release identifiable.
- Une mise à jour crée une nouvelle release ou une version distante selon le connecteur.
- Les projets sources et leurs révisions restent indépendants de l'état distant.
- L'état distant est récupéré auprès du connecteur lorsqu'il le permet ; il ne doit pas être supposé.
- Le retrait d'une publication dépend de la capacité de la destination. Si le fournisseur ne confirme pas la suppression, le système indique `unknown_remote_state` ou `withdraw_requested` et ne prétend pas que le contenu a disparu.

### 4.5. Scheduling

La publication planifiée est une capacité optionnelle. Elle doit être activée uniquement pour les destinations qui la supportent et respecter les règles de fuseau horaire, réauthentification, expiration des credentials et revalidation des permissions avant envoi.

## 5. Delivery Manager

### 5.1. Objectifs

Permettre à un créateur, une équipe ou une organisation de remettre des livrables à un destinataire déterminé, sans exposer le projet complet par défaut.

### 5.2. Contenu d'une livraison

Une livraison peut contenir, selon sélection et permissions :

- des artifacts exportés ;
- un package de fichiers ;
- des aperçus ;
- une documentation ou un rapport ;
- des ressources nécessaires à l'utilisation des livrables ;
- un document natif éditable, uniquement si son partage a été explicitement autorisé.

Le partage d'un export ne confère pas automatiquement l'accès au document source, aux commentaires internes, à l'historique complet ou aux ressources non incluses.

### 5.3. Delivery Page

**Proposition d'architecture :** MIRACraft peut fournir une page de livraison protégée avec :

- identité de l'émetteur et informations de projet autorisées ;
- liste des éléments livrés ;
- aperçus et téléchargements selon permissions ;
- notices, versions et restrictions ;
- commentaires ou demandes de changement si activés ;
- statut de remise et événements vérifiables ;
- date d'expiration ou révocation éventuelle.

La page de livraison n'est pas un espace de travail complet et ne donne pas accès par défaut à l'éditeur natif.

### 5.4. Destinataires

Un destinataire peut être un utilisateur MIRACraft, un membre d'une organisation, un groupe autorisé ou un destinataire externe. Les modalités exactes d'invitation externe restent liées aux décisions ouvertes dans `13-collaboration-platform.md`.

Aucun lien secret permanent ne doit être considéré comme une authentification suffisante pour un livrable sensible. Les mécanismes d'accès, d'identification, de vérification et d'expiration doivent être configurables par politique.

### 5.5. Accusés et acceptation

Les événements possibles : `sent`, `delivered`, `accessed`, `downloaded`, `accepted`, `changes_requested`, `rejected`, `expired`, `revoked`.

Le système doit distinguer :

- confirmation d'envoi par MIRACraft ;
- confirmation de réception par un service externe ;
- ouverture d'une page ;
- téléchargement confirmé ;
- acceptation explicite par le destinataire.

Une ouverture ne prouve pas la lecture. Un téléchargement ne prouve pas l'acceptation. L'acceptation doit être une action explicite et horodatée.

## 6. Delivery Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Preflight
    Preflight --> Blocked
    Blocked --> Preflight
    Preflight --> Ready
    Ready --> Sending
    Sending --> Sent
    Sending --> PartiallySent
    Sending --> Failed
    Sent --> Viewed
    Sent --> Downloaded
    Viewed --> Downloaded
    Downloaded --> Accepted
    Downloaded --> ChangesRequested
    Downloaded --> Rejected
    Sent --> Expired
    Viewed --> Expired
    Downloaded --> Expired
    Sent --> RevocationRequested
    RevocationRequested --> Revoked
    RevocationRequested --> Failed
```

Les transitions exactes dépendent du canal. L'état `sent` indique que MIRACraft a accompli l'envoi ou créé l'accès ; il ne signifie pas nécessairement que le destinataire a reçu une notification ou consulté le contenu.

## 7. Révision, re-livraison et révocation

- Une livraison est liée à des artifacts et révisions exactes.
- Une modification de la source ne change pas la livraison déjà envoyée.
- Une nouvelle livraison ou release est créée pour les changements.
- Le système peut marquer une ancienne livraison comme `superseded` ou `outdated` si une version de remplacement existe.
- La révocation bloque les accès contrôlés par MIRACraft et tente les actions distantes supportées.
- La révocation ne garantit pas la suppression de copies déjà téléchargées ou copiées par le destinataire.
- Les permissions et responsabilités contractuelles restent déterminées par les accords et politiques hors du mécanisme technique.

## 8. Intégration Review & Approval

Une livraison peut exiger une révision approuvée avant envoi. La validation porte sur les artifacts et révisions exacts du package.

Si un élément change après approbation, le système doit invalider la préparation ou demander une nouvelle validation selon la politique. Une approbation antérieure ne doit pas être transférée automatiquement à un package différent.

La revue client peut être activée sur une Delivery Page, mais ses décisions doivent rester distinctes de la validation interne de projet, sauf politique explicite.

## 9. Intégration Workflow

Les capacités conceptuelles exposées au Workflow Engine :

- `publishing.preflight` ;
- `artifact_build.create` et `artifact_build.wait` ;
- `package.assemble` ;
- `publication.create`, `publication.publish`, `publication.status`, `publication.withdraw` ;
- `delivery.prepare`, `delivery.send`, `delivery.status`, `delivery.revoke`.

Chaque capacité déclare les permissions requises, ses entrées/sorties typées, ses effets externes, son idempotence, ses possibilités de compensation et son comportement en cas de résultat distant incertain.

La publication ou la livraison externe est une étape avec effet externe. L'annulation du Workflow Run ne supprime pas automatiquement le contenu distant. Toute compensation doit être explicite et confirmée par le connecteur.

## 10. Intégration aux quatre studios

### 10.1. Graphic Studio

Peut produire des fichiers visuels, documents vectoriels, documents de mise en page ou packages de ressources selon les capacités effectivement déclarées. Le preflight peut contrôler dimensions, liens, polices, couleurs, résolution, effets non pris en charge et aplatissement.

### 10.2. Brand Studio

Peut livrer des variantes de logos, un kit de marque, des palettes/tokens, des ressources liées et des chartes. Le package doit référencer la version de l'identité, les règles et les assets inclus. Il doit distinguer ressources destinées à usage interne, public ou sous licence.

### 10.3. Product Design Studio

Peut livrer des aperçus, prototypes partageables, documentation, composants et packages de handoff selon ses capacités. Le preflight peut vérifier les liens, états, composants manquants, versions de Design System, règles responsive et contrôles d'accessibilité applicables. La livraison d'un code fonctionnel n'est pas garantie par le simple fait de livrer une spécification ou un prototype.

### 10.4. Animation Studio

Peut produire des aperçus, rendus, séquences et packages de scènes selon ses capacités. Le preflight peut contrôler durée, cadence, dimensions, synchronisation, ressources, codecs et pertes de structure. Les formats et codecs restent à sélectionner.

## 11. Critères d'acceptation

| ID | Critère vérifiable |
|---|---|
| PDL-021 | Une destination déclare les capacités qu'elle supporte ; une action non supportée n'est pas proposée. |
| PDL-022 | Les scopes et credentials d'un Destination Adapter sont stockés séparément des définitions et logs. |
| PDL-023 | Une publication référence une release immuable et les artifacts exacts. |
| PDL-024 | La visibilité effective est affichée avant confirmation. |
| PDL-025 | Une mise à jour crée une nouvelle release ou un nouvel état distant identifiable. |
| PDL-026 | Le système ne prétend pas retirer un contenu distant sans confirmation de la destination. |
| PDL-027 | Une livraison référence ses destinataires, items, artifacts et révisions source. |
| PDL-028 | Le partage d'un export ne donne pas automatiquement accès au document natif ou à l'historique. |
| PDL-029 | Une livraison peut être préparée avec un aperçu et des téléchargements soumis à des permissions distinctes. |
| PDL-030 | L'accès d'une livraison peut être limité dans le temps et révoqué lorsque MIRACraft contrôle cet accès. |
| PDL-031 | Les états envoyé, consulté, téléchargé et accepté sont distingués et reposent sur des événements vérifiables. |
| PDL-032 | Une acceptation destinataire est une décision explicite, datée et attribuée. |
| PDL-033 | Une modification de la source n'altère pas un package déjà livré. |
| PDL-034 | Un package différent ne réutilise pas automatiquement une approbation attachée à un autre package. |
| PDL-035 | Les workflows utilisent des capacités déclarées et traitent la publication externe comme un effet non atomique. |
| PDL-036 | Une révocation ne prétend pas supprimer les copies déjà téléchargées hors du contrôle de MIRACraft. |
| PDL-037 | Les droits inconnus sont signalés comme inconnus et peuvent être bloqués par une politique. |
| PDL-038 | Les erreurs de connecteur n'exposent pas de secrets ou données non autorisées. |
| PDL-039 | Une livraison client ne transfère pas automatiquement la propriété juridique des créations. |
| PDL-040 | Chaque studio déclare ses formats, profils, fidélité et limites sans engagement implicite d'un format non pris en charge. |

## 12. Décisions ouvertes

- Expérience de Delivery Page et niveau de personnalisation visuelle.
- Accès des destinataires externes : compte obligatoire, invitation ou lien à accès limité.
- Accusés demandés contractuellement et preuve d'acceptation.
- Règles d'expiration, de téléchargement et de révocation.
- Premier catalogue de destinations/connecteurs externes.
- Modèle de publication planifiée et calendrier.
- Profils et formats prioritaires par studio.
- Règles de filigrane, watermark ou aperçu basse résolution.
- Livraison d'un document natif éditable et des fichiers sources.
- Politique de publication de templates/assets communautaires et modération éventuelle.
- Coût, quotas, stockage, rétention et bande passante.
- Propriété, licences et clauses de transfert des droits : à définir séparément du comportement technique.

## 13. Scénarios de validation

1. **Export privé Graphic :** exporter une révision précise ; vérifier le checksum, les ressources épinglées, le preflight et l'absence de modification de la source.
2. **Brand Kit Delivery :** préparer une livraison contenant logos, tokens, documentation et assets autorisés ; vérifier droits, manifeste et versions.
3. **Product Design Review :** partager un prototype privé ; laisser le client commenter sans ouvrir le document natif ; recueillir une décision explicite.
4. **Animation Publication :** lancer un rendu long, attendre le Background Execution Runtime, puis publier via un connecteur de test qui déclare ses capacités.
5. **Publication partiellement échouée :** le connecteur accepte l'upload mais ne confirme pas la création distante ; MIRACraft conserve `unknown_remote_state` et ne relance pas aveuglément une action non idempotente.
6. **Révocation d'une Delivery Page :** invalider l'accès contrôlé par MIRACraft, mais afficher que les copies déjà téléchargées ne peuvent pas être rappelées.
7. **Droits inconnus :** inclure une ressource dont les droits sont inconnus ; vérifier le warning ou le blocage selon la politique.
8. **Source modifiée après livraison :** modifier le projet ; constater que le package livré reste immuable et qu'une nouvelle livraison est nécessaire.


## Gates qualité avant publication ou livraison

Une politique de destination peut exiger un Quality Report récent, lié à la même révision source et à un profil précis. Si la source, les dépendances ou le package changent, la politique décide quelles validations doivent être relancées. Un résultat `inconclusive`, `partial`, `error` ou `skipped` ne satisfait pas une règle qui exige un contrôle passé. L'approbation humaine reste distincte du QA et du Preflight.

## Garde-fous de réalisation

- Commencer par une destination interne ou un téléchargement sécurisé. Ajouter un connecteur externe uniquement avec un cas utilisateur, une API officielle, une autorisation et une stratégie de réconciliation.
- Un lien de livraison peut être révoqué, mais un fichier déjà téléchargé ne peut pas être effacé à distance ; l'interface doit l'indiquer.


---

## Source : `specs/23-quality-assurance-validation-foundation.md`

# MIRACraft — Quality Assurance & Validation Foundation

**Version :** 0.1  
**Document :** `23-quality-assurance-validation-foundation.md`  
**Statut :** Proposition d'architecture à valider  
**Domaine :** Qualité des créations, documents natifs et résultats produits par les quatre studios prioritaires.

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objet et règle de lecture

Cette spécification définit comment MIRACraft aide à vérifier qu'une création répond à des exigences explicites avant de poursuivre un workflow, demander une revue, construire un export ou livrer un résultat.

Elle ne prétend pas qu'une machine peut mesurer universellement la beauté, la pertinence ou la qualité professionnelle d'une création. La qualité dépend du support, de l'audience, de l'intention, des contraintes et du niveau d'exigence. Le système doit donc évaluer une création **par rapport à un contexte et à un profil de qualité explicites**.

Les propositions de cette spécification ne sont pas encore des décisions techniques approuvées. Les statuts utilisés sont :

- **Orientation proposée** : direction d'architecture recommandée.
- **À valider** : décision produit ou technique qui reste ouverte.
- **Critère d'acceptation** : comportement vérifiable attendu si l'architecture est retenue.

## 2. Mission

Le `Quality Assurance & Validation System` coordonne des contrôles déterministes, structurels, sémantiques, visuels, interactifs et humains sur les documents natifs, leurs dépendances et, lorsque le profil le demande, leurs artifacts rendus.

Il doit permettre à l'utilisateur de :

- comprendre les exigences applicables à une création ;
- détecter les défauts, incohérences, risques et éléments non vérifiés ;
- distinguer les erreurs bloquantes des recommandations ;
- examiner les preuves et le contexte de chaque résultat ;
- corriger les problèmes ou demander une proposition d'assistance ;
- relancer les contrôles affectés par une modification ;
- décider si le travail est prêt pour une revue, un export, une livraison ou une publication.

La plateforme fournit l'orchestration et les contrats communs. Les Creative Engines restent propriétaires de la sémantique et des règles spécifiques de leurs documents.

## 3. Distinctions fondamentales

### 3.1. Qualité d'une création vs qualité du logiciel

Deux domaines ne doivent pas être confondus :

1. **Creative Quality Validation** évalue un projet ou un artifact créé par un utilisateur : document graphique, identité de marque, produit numérique, animation ou livrable.
2. **Engineering Quality & Engine Conformance** vérifie que le code, les moteurs, les validators et les adapters de MIRACraft respectent leurs contrats et ne régressent pas. Ce domaine relève du processus d'ingénierie, des tests automatisés et de la certification des moteurs ; il est décrit ici comme une responsabilité liée, pas comme le même pipeline que l'évaluation d'un projet utilisateur.

Un projet utilisateur ne doit jamais être déclaré de mauvaise qualité parce qu'un test interne de code a échoué ; inversement, un moteur dont les tests passent ne garantit pas que chaque création produite est de qualité.

### 3.2. QA vs Review & Approval

- **QA / Validation** : vérifie une création par rapport à des règles et exigences définies ; produit des résultats et des preuves.
- **Review & Approval** : permet à une personne autorisée de porter un jugement, demander des changements ou approuver une révision précise.

Un rapport QA peut éclairer une revue, mais ne remplace pas la décision humaine. Une approbation humaine ne transforme pas rétroactivement un contrôle technique échoué en réussite ; elle peut enregistrer une exception justifiée si la politique l'autorise.

### 3.3. QA vs Publishing Preflight

- **Creative Quality Validation** examine la cohérence et l'adéquation de la création : structure, règles de marque, comportement, accessibilité applicable, qualité de scène ou de composition.
- **Publishing Preflight** vérifie la préparation d'une sortie précise : format, dimensions attendues, dépendances d'export, droits connus, profils, codecs, intégrité et destination.

Les domaines peuvent réutiliser un même validator lorsqu'il est pertinent, mais gardent des rapports et responsabilités distincts. La réussite d'un QA ne signifie pas que l'export est techniquement prêt ; un preflight réussi ne prouve pas que le résultat est esthétiquement pertinent.

### 3.4. Contrôle déterministe vs avis assisté

Un contrôle déterministe vérifie une condition mesurable et explicite. Une analyse heuristique ou IA fournit une indication, un risque possible ou une recommandation. Les deux catégories doivent être identifiées séparément.

## 4. Objectifs et exclusions

### 4.1. Objectifs

- Proposer des profils de qualité configurables et versionnés.
- Exécuter des validators déclarés par MIRACraft et les Creative Engines.
- Conserver la révision exacte du document et les versions de dépendances contrôlées.
- Produire des résultats compréhensibles, attribués, traçables et accompagnés de preuves disponibles.
- Distinguer les états `pass`, `fail`, `warning`, `inconclusive`, `not_applicable`, `skipped` et `error`.
- Préserver les limites des validations et rendre les contrôles non exécutés visibles.
- Alimenter Workflow, Review & Approval et Publishing & Delivery sans confondre leurs responsabilités.

### 4.2. Exclusions

Le système ne doit pas :

- inventer une mesure universelle de qualité créative ;
- imposer un score global unique comme preuve de qualité ;
- promettre qu'une analyse IA garantit la qualité, l'accessibilité, la conformité légale ou l'originalité ;
- remplacer l'avis d'un directeur artistique, d'un client, d'un spécialiste métier ou d'un utilisateur ;
- modifier silencieusement le document pour le faire passer ;
- certifier la titularité des droits ou la conformité juridique d'une œuvre ;
- remplacer les tests logiciels, la revue de code et les tests de sécurité du produit MIRACraft.

## 5. Cibles de validation

Une `Validation Target` peut être :

- un document natif complet ;
- une page, un artboard, une scène ou une plage temporelle ;
- un objet, composant, calque, nœud ou élément de Design System ;
- un ensemble de documents reliés ;
- une ressource et ses représentations ;
- un prototype interactif dans un environnement de test ;
- un rendu ou artifact issu d'une révision précise.

Chaque cible doit être identifiée par des IDs stables et une révision ou version concrète. Les sélections temporaires d'interface ne sont pas des identités durables.

## 6. Quality Profile

Un `Quality Profile` décrit les objectifs et règles applicables à un contexte. Il est versionné et immuable après publication.

### 6.1. Champs conceptuels

- `profile_id`, `profile_version`, `name`, `description` ;
- `studio_id` et types de documents ciblés ;
- objectif et contexte d'usage : écran, impression, identité, prototype, animation, livraison, etc. ;
- audience, destination ou contraintes lorsque connues ;
- règles incluses, exclues et conditions d'applicabilité ;
- sévérité par défaut et possibilité de durcissement ;
- contrôles obligatoires et facultatifs ;
- exigences de preuve ;
- politique d'exception ;
- versions des validators et références de standards si applicables.

### 6.2. Origines possibles

Un profil peut provenir de :

- un profil de base fourni par MIRACraft ;
- un profil propre à un studio ;
- un profil créé par l'utilisateur ;
- une politique de Workspace ou d'organisation ;
- un profil de livraison ou une exigence client.

La priorité exacte entre profils superposés doit être explicite. Une politique supérieure peut rendre une règle plus stricte. Elle ne peut pas effacer silencieusement une obligation de sécurité ou un contrôle déclaré obligatoire par une politique de niveau supérieur.

### 6.3. Versions

Un `Validation Run` référence exactement la version de chaque profil et la composition effective de règles. Modifier un profil produit une nouvelle version ; un ancien rapport garde les règles d'origine.

## 7. Classification des contrôles

Un validator déclare sa méthode. Les catégories proposées sont :

| Catégorie | Ce qu'elle vérifie | Exemples |
|---|---|---|
| Structural | Intégrité du modèle natif | IDs dupliqués, relations invalides, nœud orphelin |
| Semantic | Cohérence des objets et règles métier | Variante de logo interdite, composant non conforme à sa définition |
| Technical | Contraintes mesurables de document | Résolution, dimensions, ressource manquante |
| Visual | Propriétés observables du rendu | Débordement, clipping, différence à une référence visuelle |
| Interaction | Comportement d'un prototype ou document interactif | Transition sans destination, contrôle inactif |
| Accessibility | Critères d'accessibilité applicables à la cible | Contraste mesuré, nom accessible manquant, ordre de focus vérifiable |
| Performance | Comportement dans un scénario instrumenté | Temps de chargement, mémoire, coût de rendu |
| Motion / Audio | Cohérence temporelle et audio-visuelle | Référence audio manquante, cadence, synchronisation mesurable |
| Provenance / Rights | Présence et état des métadonnées disponibles | Source inconnue, licence absente ou expirée selon registre |
| Heuristic / AI-assisted | Indices non déterministes ou recommandations | Hiérarchie visuelle à examiner, mouvement potentiellement saccadé |
| Human Review | Vérification ou jugement par une personne | Pertinence artistique, compréhension du message, adéquation à la marque |

La catégorie n'impose pas à elle seule une sévérité. La sévérité dépend du profil, de la cible, du contexte et de la conséquence.

## 8. Rule Definition

Chaque règle est déclarée par un `Validator Manifest` ou un `Quality Rule Manifest`.

Champs conceptuels minimaux :

- ID et version de la règle ;
- propriétaire (plateforme, studio, organisation ou fournisseur approuvé) ;
- catégorie et méthode d'évaluation ;
- documents et cibles compatibles ;
- schémas d'entrée et de sortie ;
- préconditions et dépendances ;
- applicabilité et cas `not_applicable` ;
- sévérité proposée et sévérité configurable ;
- coût ou classe de runtime ;
- données et permissions requises ;
- type de preuve produite ;
- limites connues et taux de faux positifs si mesuré ;
- recommandation de correction, lorsqu'elle existe ;
- caractère déterministe ou non déterministe ;
- version de moteur, librairie, modèle ou standard utilisé.

Une règle ne doit pas être proposée pour un document dont le type ou le contexte n'est pas compatible.

## 9. Sévérités et statuts des résultats

### 9.1. Sévérités

- `blocker` : empêche une transition définie par la politique (par exemple livraison ou publication) ;
- `critical` : risque important ou corruption qui nécessite une décision ;
- `major` : défaut significatif à corriger selon le profil ;
- `minor` : défaut limité ou incohérence ;
- `info` : information ou suggestion.

Une organisation peut durcir des règles selon sa politique. Elle ne doit pas transformer un statut non vérifié en réussite.

### 9.2. Statuts d'un contrôle

- `pass` : condition vérifiée et satisfaite ;
- `fail` : condition exécutée et non satisfaite ;
- `warning` : observation qui ne bloque pas par défaut ;
- `inconclusive` : données insuffisantes pour conclure ;
- `not_applicable` : règle non applicable, avec motif ;
- `skipped` : contrôle non exécuté volontairement ou par politique ;
- `error` : contrôle tenté mais son exécution a échoué.

`inconclusive`, `skipped` et `error` ne sont jamais assimilés à `pass`.

### 9.3. État agrégé d'un Run

États proposés : `queued`, `resolving_inputs`, `running`, `awaiting_human`, `completed`, `partial`, `blocked`, `failed`, `cancelled`, `expired`.

Le résumé de rapport peut présenter `passed`, `passed_with_warnings`, `blocked`, `inconclusive`, `partial` ou `error`. Le rapport conserve toujours les états par règle.

Il n'existe pas de score universel obligatoire. Une vue peut présenter les nombres de contrôles passés, échoués, avertissements et non conclusifs, mais ne doit pas les réduire à un chiffre qui masquerait les risques.

## 10. Cycle de validation proposé

1. **Resolve Target** : identifier document, révision, scope, versions et dépendances.
2. **Resolve Profile** : composer le profil effectif et sa politique.
3. **Build Plan** : sélectionner les règles compatibles, vérifier leurs préconditions et ordonner les dépendances.
4. **Run Deterministic Checks** : contrôles structurels, techniques et règles explicites.
5. **Run Rendered / Interactive Checks** : génération d'aperçus contrôlés, tests d'interactions ou mesures instrumentées selon le profil.
6. **Run Heuristic Checks** : contrôles non déterministes autorisés, étiquetés comme tels.
7. **Human Review** : créer une tâche de revue si le profil l'exige.
8. **Aggregate** : calculer l'état sans masquer les contrôles absents ou inconclusifs.
9. **Present Evidence** : afficher les constats, leur portée, leurs preuves et leurs limites.
10. **Remediate & Revalidate** : appliquer une correction via Operation System si autorisée, puis relancer les contrôles affectés.

Le Run doit être lié à une révision immuable. Si le document change durant la validation, le système signale que le rapport porte sur la révision initiale ; il ne prétend pas valider automatiquement la révision nouvelle.

## 11. Findings, correction et exceptions

Un `Quality Finding` représente un problème, risque ou point à examiner. Il peut être lié à une règle, une cible, une preuve et une recommandation.

États proposés : `open`, `acknowledged`, `in_progress`, `resolved`, `accepted_exception`, `reopened`, `obsolete`.

Une correction générée par un agent est une proposition d'opération, pas une modification implicite. Elle doit passer par l'Operation System, ses permissions, ses contrôles et ses exigences de confirmation.

Une exception doit contenir : acteur autorisé, justification, règle concernée, cible, révision couverte, date, expiration éventuelle et approbation nécessaire. Une exception ne change pas `fail` en `pass` ; elle indique qu'un responsable accepte explicitement le risque pour un périmètre défini.

## 12. Assistance IA et limites

Agent Intelligence peut :

- expliquer un finding en langage naturel ;
- regrouper des problèmes similaires ;
- proposer des corrections concrètes ;
- préparer un plan d'opérations ;
- comparer des constats entre deux runs ;
- suggérer des contrôles complémentaires.

Elle ne peut pas :

- certifier seule la qualité professionnelle d'une œuvre ;
- déclarer une conformité juridique ou réglementaire sur la seule base d'une opinion de modèle ;
- transformer un droit inconnu en droit valide ;
- marquer une règle comme passée sans exécution ni preuve ;
- appliquer une correction contournant Operation System et les permissions.

Tout résultat IA doit être identifié comme `ai_assisted` et conserver, selon la politique de confidentialité, le modèle, sa version, le contexte utilisé, le prompt/template de contrôle, la révision d'entrée et les limites connues. Les sorties IA sont des recommandations, sauf décision explicite ultérieure sur un cas d'usage borné et mesurable.

## 13. Rapport, comparaison et traçabilité

Un `Quality Report` doit référencer :

- document et révision source ;
- projet, studio et scope ;
- Quality Profile et sa version effective ;
- règles et validators exécutés, leurs versions ;
- état et sévérité de chaque résultat ;
- horodatages, acteur, environnement d'exécution ;
- dépendances et ressources épinglées ;
- liens vers les preuves et findings ;
- contrôles non exécutés, non applicables ou en erreur ;
- exceptions acceptées et leur portée.

La comparaison de deux rapports doit identifier les nouveaux findings, les findings résolus, les changements de sévérité et les règles dont la version a changé. Une comparaison entre profils différents doit l'indiquer explicitement.

## 14. Intégration avec les domaines existants

- **Creative Engines** : possèdent les validators métier et la signification du document natif.
- **Studio & Engine Contracts** : exposent les manifests de validation et la compatibilité.
- **Operation System** : exécute les corrections comme des opérations autorisées et traçables.
- **Agent Intelligence** : explique et propose ; ne certifie ni ne modifie hors protocole.
- **Creative Infrastructure** : exécute les contrôles lourds en Background Execution Runtime.
- **Asset & Resource Management** : fournit provenance, versions, métadonnées et disponibilité des dépendances.
- **Design System Management** : fournit les règles et versions de composants/tokens à contrôler.
- **Collaboration Platform** : gère les tâches humaines, commentaires et reviewers.
- **Workflow Engine** : déclenche la validation et attend un état explicite ; un gate n'assimile pas une absence de résultat à une réussite.
- **Publishing & Delivery** : peut exiger un Quality Report conforme à une politique en plus du Preflight Report.

## 15. Déclencheurs et niveaux de validation

Niveaux proposés :

- `inline` : feedback rapide à l'édition, limité aux règles peu coûteuses ;
- `save` : vérifications essentielles lors de la sauvegarde ;
- `manual` : validation complète demandée par l'utilisateur ;
- `review` : contrôles requis avant revue ;
- `pre_delivery` : contrôles de qualité exigés avant livraison ;
- `scheduled` : revalidation planifiée ou déclenchée par changement de dépendance, si activée.

Le déclencheur ne change pas la définition d'une règle. Il choisit un sous-ensemble du profil, en respectant les règles obligatoires. Les contrôles coûteux ne doivent pas bloquer arbitrairement l'édition interactive.

## 16. Confidentialité, sécurité et gouvernance

- Un validator ne reçoit que les documents et champs nécessaires à son contrôle.
- Les contrôles IA ou externes sont soumis aux règles de traitement des données et au consentement/policy applicable.
- Les fichiers importés et rendus sont traités comme des entrées non fiables.
- Les validators tiers éventuels sont versionnés, autorisés, isolés et soumis à quotas ; aucun script arbitraire de projet n'est exécuté dans le runtime de validation.
- Les secrets sont référencés depuis le service de secrets, jamais inclus dans les rapports.
- Les rapports et preuves respectent les permissions du projet et la politique de rétention.
- Les logs sont expurgés et les accès aux preuves sensibles audités.
- Les règles de sécurité doivent être revalidées au moment d'une action sensible, pas uniquement à la création du rapport.

## 17. Décisions ouvertes

- Premier catalogue de Quality Profiles intégrés.
- Règles obligatoires par studio et règles personnalisables par Workspace.
- Standards d'accessibilité et versions de référence proposées dans les profils initiaux.
- Seuils mesurables de performance et tailles de projets cibles.
- Place et fournisseur éventuel des validators IA.
- Politique de confidentialité et traitement des documents par des modèles externes.
- Politique d'exception, acteurs autorisés et durée des dérogations.
- Conditions de signature/attestation des Quality Reports.
- Durée de conservation des rapports et preuves.
- Niveau de personnalisation du Quality Dashboard.

## 18. Critères d'acceptation

| ID | Critère vérifiable |
|---|---|
| QAV-001 | Un Quality Profile possède un identifiant, une version immuable, un scope et un contexte d'usage. |
| QAV-002 | Un Run référence une révision exacte du document et les versions de dépendances pertinentes. |
| QAV-003 | Un validator déclare les documents et cibles compatibles, ses entrées, sorties et limites. |
| QAV-004 | Les résultats `pass`, `fail`, `warning`, `inconclusive`, `not_applicable`, `skipped` et `error` sont distincts. |
| QAV-005 | Un contrôle `error`, `inconclusive` ou `skipped` n'est jamais présenté comme `pass`. |
| QAV-006 | Le rapport conserve les versions du profil, des règles et validators utilisés. |
| QAV-007 | Un profil peut définir des règles obligatoires, recommandées et facultatives. |
| QAV-008 | Une politique peut durcir une règle ; elle ne peut pas masquer un contrôle obligatoire supérieur. |
| QAV-009 | Le système n'impose pas un score universel unique de qualité créative. |
| QAV-010 | Une approbation humaine est distincte d'un résultat QA automatisé. |
| QAV-011 | Une exception conserve la règle échouée, la justification, l'acteur, le scope et l'expiration éventuelle. |
| QAV-012 | Une correction proposée par un agent passe par l'Operation System. |
| QAV-013 | Une modification du document après un Run est signalée comme une révision différente. |
| QAV-014 | Un rapport indique les contrôles non exécutés et les raisons connues. |
| QAV-015 | Une comparaison de rapports indique les changements de profils et versions de validators. |
| QAV-016 | Le QA créatif et le Publishing Preflight conservent des rapports et responsabilités distincts. |
| QAV-017 | Une règle IA est signalée comme non déterministe et ne certifie pas une conformité juridique. |
| QAV-018 | Les rapports et preuves respectent les permissions du projet et les politiques de rétention. |
| QAV-019 | Un workflow peut attendre un résultat QA explicite et traite les statuts inconclusifs ou d'erreur selon sa politique. |
| QAV-020 | Le système peut lancer une validation partielle ou complète sans bloquer l'édition pour les contrôles longs. |

## 19. Scénarios de validation

1. **Rapport sur une révision figée :** lancer un Run, modifier ensuite le document et vérifier que le rapport reste lié à la révision source.
2. **Contrôle non exécutable :** retirer une dépendance de validator et vérifier le statut `error` ou `inconclusive`, jamais `pass`.
3. **Exception :** autoriser une exception sur un finding, vérifier qu'elle ne réécrit pas le résultat du contrôle.
4. **Validation assistée :** demander à l'agent une correction, vérifier la proposition, l'approbation et l'opération réellement appliquée.
5. **QA vs preflight :** réussir un QA créatif mais échouer un preflight de format ; les deux rapports doivent rester distincts.
6. **Profil organisation :** durcir une règle sans supprimer les obligations du profil supérieur.
7. **Confidentialité IA :** interdire l'envoi d'un document confidentiel à un validator externe non autorisé.

---

## Garde-fous de réalisation

- Utiliser ISO/IEC 25010:2023 comme grille de qualité produit, puis écrire des scénarios mesurables spécifiques à MIRACraft. Ne pas créer un score composite universel de « qualité créative ».
- Séparer checks déterministes, heuristiques IA et revue humaine. Les résultats inconnus ou non applicables ne deviennent pas des succès.

## Référentiels industriels applicables

ISO/IEC 25010:2023 pour organiser la qualité produit ; tests basés sur les exigences selon ISO/IEC/IEEE 29148:2018.

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.


---

## Source : `specs/24-validation-engine-runtime-evidence.md`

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
- `quality_profile_id` et `quality_profile_version` ;
- composition effective des règles ;
- versions des validators et dépendances ;
- `trigger_type`, `initiator`, politique, `correlation_id` ;
- état, progression disponible, timestamps et erreurs ;
- référence du rapport final.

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


---

## Source : `specs/25-studio-quality-profiles-conformance.md`

# MIRACraft — Studio Quality Profiles & Engine Conformance

**Version :** 0.1  
**Document :** `25-studio-quality-profiles-conformance.md`  
**Statut :** Proposition d'architecture à valider  
**Dépendances :** spécifications 02, 06 à 09, 15 et 23 à 24.

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objet

Cette spécification décline le système QA commun pour Graphic, Brand, Product Design et Animation. Elle distingue :

1. les contrôles appliqués aux créations des utilisateurs ;
2. les tests de conformité de l'implémentation des moteurs MIRACraft.

Les listes ci-dessous sont des familles de contrôles candidates. Un contrôle ne devient obligatoire que lorsqu'un Quality Profile explicite son contexte, sa règle, son seuil et sa sévérité.

## 2. Contrat Quality Validation Adapter

Chaque Engine Manifest devrait référencer un `Quality Validation Adapter` ou exposer le contrat équivalent.

Il déclare :

- documents, révisions et scopes acceptés ;
- catégories de contrôles prises en charge ;
- règles et versions disponibles ;
- préconditions et dépendances ;
- besoins de rendu, simulation ou runtime ;
- résultats, preuves et limites ;
- méthodes déterministes, heuristiques ou IA ;
- incompatibilités connues ;
- compatibilité des règles avec les versions du schéma natif.

Le Quality System orchestre le Run et agrège le rapport. L'Engine Adapter interprète la sémantique du document. Un moteur ne délègue pas à la plateforme la connaissance de ses objets natifs.

## 3. Graphic Studio — profil de qualité graphique

### 3.1. Contrôles structurels et techniques candidats

- intégrité du document, pages et artboards ;
- identifiants, relations, groupes, calques et masques cohérents ;
- objets, liens et ressources manquants ;
- polices absentes ou substitutions détectées ;
- débordement de texte lorsque le moteur peut le mesurer ;
- contenu hors zone de travail selon les règles du profil ;
- images insuffisantes en résolution par rapport à la taille et au support ciblés ;
- couleurs, profils et transparences selon le profil de sortie ;
- effets, filtres ou attributs qui seront aplatis ou perdus à l'export ;
- éléments masqués, verrouillés ou non imprimables qui peuvent affecter la sortie.

### 3.2. Contrôles visuels et heuristiques

- comparaison avec une composition de référence ;
- détection d'alignements ou espacements atypiques ;
- densité, hiérarchie et lisibilité potentielles ;
- cohérence typographique apparente ;
- repérage de clipping ou recouvrement inattendu.

Ces contrôles sont des alertes ou aides à la revue, sauf lorsqu'une règle explicite et mesurable est définie. Le système ne décide pas qu'une composition est belle ou pertinente.

### 3.3. Scénarios de vérification

- document structuré avec polices et ressources disponibles ;
- lien cassé ou police absente ;
- texte qui déborde ;
- image insuffisante pour un format cible donné ;
- export dont la fidélité déclare un aplatissement ;
- zone hors artboard volontairement exclue du profil.

## 4. Brand Studio — profil de cohérence de marque

### 4.1. Contrôles candidats

- éléments obligatoires définis dans le Brand Identity System présents ;
- logos autorisés et variantes sélectionnées ;
- version et statut des ressources de marque ;
- zone de protection, taille minimale et règles d'usage lorsque définies par la marque ;
- usage des couleurs selon les rôles et combinaisons déclarés ;
- contraste mesurable dans les applications auxquelles il s'applique ;
- familles typographiques et règles de hiérarchie ;
- composants, motifs ou iconographies marqués comme approuvés ;
- applications qui utilisent une ancienne release ;
- ressources de provenance ou de licence inconnue signalées sans conclusion juridique.

### 4.2. Contrôles nécessitant une décision humaine

- pertinence du positionnement ;
- originalité ou différenciation perçue ;
- adéquation culturelle et émotionnelle ;
- mémorisation et force du signe ;
- qualité de la direction artistique.

Une comparaison à un Brand Identity System peut détecter une violation d'une règle existante ; elle ne peut pas décider si la stratégie de marque est bonne.

### 4.3. Scénarios de vérification

- variante de logo non autorisée dans un support ;
- zone de protection inférieure à la valeur définie ;
- couleur non conforme à une règle de marque publiée ;
- application utilisant une release dépassée ;
- règle non définie : résultat `inconclusive`, pas invention de seuil.

## 5. Product Design Studio — profil de qualité produit numérique

### 5.1. Contrôles structurels et de traçabilité

- exigences reliées aux cas d'usage, parcours et écrans selon la couverture demandée ;
- nœuds de parcours orphelins ou transitions sans destination ;
- écrans requis absents ;
- états de composants non définis lorsque requis ;
- références à des composants inexistants ou à des releases de Design System incompatibles ;
- overrides de composants qui rompent des règles explicites ;
- liens, actions ou destinations de prototype manquants.

### 5.2. Contrôles d'interface et d'interaction

- contraste calculable pour les éléments mesurables ;
- noms accessibles et descriptions disponibles ;
- ordre de focus, navigation clavier et états de focus testables dans le runtime ;
- taille des zones interactives selon le profil et la plateforme ciblée ;
- comportement aux breakpoints déclarés ;
- absence de débordements ou superpositions non voulues dans les viewports testés ;
- liens morts, transitions sans retour ou impasses selon le modèle de flow ;
- états de chargement, erreur, vide et succès lorsqu'exigés par le brief ou le profil.

Les tests automatiques ne prouvent pas l'utilisabilité réelle. Les tests utilisateurs, études de compréhension et évaluations de contenu nécessitent une méthode et des participants adaptés.

### 5.3. Accessibilité

Les profils peuvent référencer un standard et une version explicitement sélectionnés. Le rapport doit distinguer les critères automatisables, partiellement automatisables et ceux qui exigent une revue humaine. Une passe automatisée n'autorise pas une déclaration globale de conformité sans vérifications restantes.

### 5.4. Scénarios de vérification

- flow avec une transition manquante ;
- écran sans état d'erreur requis ;
- composant non conforme à une release épinglée ;
- élément non navigable au clavier dans un test exécuté ;
- viewport non testé : affiché comme non vérifié, pas comme responsive par défaut.

## 6. Animation Studio — profil de qualité d'animation

### 6.1. Contrôles structurels et de scène candidats

- scène et hiérarchie cohérentes ;
- ressources et références de personnages résolues ;
- contrôleurs et liaisons de rig valides ;
- images clés et interpolations compatibles avec le modèle ;
- pistes, plages temporelles et durée cohérentes ;
- références audio résolues ;
- éléments hors cadre selon les limites de scène ;
- paramètres de cadence et de rendu compatibles avec le profil de sortie ;
- effets ou nodes non pris en charge clairement signalés.

### 6.2. Contrôles du rendu et du mouvement

- frames manquantes ou rendu incomplet ;
- erreurs de rendu reproductibles ;
- synchronisation audio/vidéo mesurable ;
- variations de cadence ou de durée ;
- détection heuristique de flicker, sauts ou mouvements potentiellement saccadés sur une séquence rendue ;
- tests de lecture sur les environnements déclarés.

La fluidité, l'expressivité, le timing narratif et la qualité artistique demeurent des appréciations contextuelles. Un indicateur heuristique ne vaut pas une certification du mouvement.

### 6.3. Scénarios de vérification

- rig avec une référence manquante ;
- clé hors de la plage temporelle ;
- piste audio non résolue ;
- build de rendu incomplet ;
- séquence à cadence différente de celle demandée ;
- séquence non jouée dans un environnement cible : état non vérifié.

## 7. Contrôles transversaux inter-studios

Des profils multi-studios peuvent combiner plusieurs adapters :

- disponibilité et version des ressources ;
- dépendances résolues et droits documentés ;
- cohérence entre Brand System et User Design System ;
- correspondance entre ressources graphiques et références d'animation ;
- traçabilité entre exigences Product Design et composants consommés ;
- compatibilité des artifacts et déclarations de fidélité ;
- approbations attachées aux bonnes révisions.

Le contrôle de dépendance ne doit pas modifier les sources. Un changement de ressource crée un impact à examiner et des validations à relancer, selon les règles du projet.

## 8. Engine Conformance & Test Harness

Cette responsabilité vérifie le moteur MIRACraft lui-même, pas la qualité d'une création utilisateur.

Chaque moteur devrait fournir un `Engine Conformance Pack` versionné comportant :

- fixtures de documents natifs valides, invalides et limites ;
- fixtures de ressources et dépendances ;
- tests du Document Adapter et des versions de schéma ;
- tests de contrat des opérations et capacités ;
- tests du Quality Validation Adapter ;
- tests d'import/export et déclarations de pertes ;
- tests de sauvegarde, réouverture, migration et récupération ;
- golden renders ou snapshots de référence lorsque déterministes ;
- tests de non-régression des résultats de validators ;
- tests de performance sur des documents représentatifs et jeux de données documentés ;
- rapport de compatibilité et anomalies connues.

Types de tests candidats : unit, contract, integration, property-based, fuzzing ciblé sur les parseurs, golden files, visual regression et benchmarks. Leur adoption dépendra des moteurs et technologies retenus.

### 8.1. Certification d'une version de moteur

Avant qu'une version de moteur soit marquée stable, son Conformance Pack doit préciser :

- les capacités qui ont passé les tests ;
- les capacités non testées ou non prises en charge ;
- les versions de document testées ;
- les résultats des fixtures et golden tests ;
- les changements de comportement et migrations ;
- les régressions connues et risques acceptés ;
- les limites de performance mesurées.

Un moteur ne doit pas déclarer une capacité stable si ses tests de contrat essentiels sont absents ou échoués. Le détail des seuils de certification est à décider.

## 9. Critères d'acceptation

| ID | Critère vérifiable |
|---|---|
| QAV-041 | Chaque studio prioritaire expose un Quality Validation Adapter ou un contrat équivalent documenté. |
| QAV-042 | Les règles Graphic dépendent du support et du profil avant de bloquer la résolution d'une image. |
| QAV-043 | Une police manquante est signalée avec la cible et la portée affectées. |
| QAV-044 | Les alertes de hiérarchie ou d'esthétique sont séparées des erreurs déterministes. |
| QAV-045 | Brand applique uniquement les règles explicites du Brand Identity System sélectionné. |
| QAV-046 | Une règle de zone de protection n'est exécutée que si sa mesure est définie. |
| QAV-047 | Une règle de marque inconnue produit un état non concluant, pas un seuil inventé. |
| QAV-048 | Product Design vérifie les transitions de parcours selon le graphe réellement modélisé. |
| QAV-049 | Les états obligatoires d'un écran sont dérivés d'exigences ou d'un profil explicite. |
| QAV-050 | Les tests d'accessibilité distinguent les critères automatiques et les revues nécessaires. |
| QAV-051 | La réussite de tests automatiques ne produit pas une certification globale d'utilisabilité. |
| QAV-052 | Animation vérifie les références de rig et de ressources résolubles. |
| QAV-053 | Les erreurs de rendu sont associées à la scène, à la version du moteur et au contexte de rendu. |
| QAV-054 | Les heuristiques de mouvement sont étiquetées comme telles et ne remplacent pas une revue artistique. |
| QAV-055 | Un profil inter-studios référence les versions exactes des dépendances et adapters. |
| QAV-056 | Une mise à jour de ressource identifie les validations potentiellement affectées. |
| QAV-057 | Chaque moteur fournit des fixtures pour tester ses documents et opérations. |
| QAV-058 | Les changements du renderer sont vérifiés par des tests visuels de référence lorsqu'applicables. |
| QAV-059 | Une version moteur publie son rapport de conformance et ses limites connues. |
| QAV-060 | Les capacités non testées ou échouées ne sont pas présentées comme certifiées stables. |

## 10. Décisions ouvertes

- Catalogue initial des règles obligatoires pour chaque studio.
- Profils de référence initiaux et possibilités de personnalisation.
- Standards d'accessibilité et versions à prendre en charge.
- Méthodes de visual regression et tolérances de comparaison.
- Fixtures de référence et données représentatives à constituer.
- Seuils de performance par type de document et environnement.
- Critères de stabilité/certification d'une version moteur.
- Possibilité de validators communautaires ou tiers et niveau d'isolation requis.
- Règles de validation de contenu généré par IA.

## 11. Scénarios de validation inter-studios

1. **Brand vers Product Design :** une palette ou un token est mis à jour ; le système identifie les composants consommateurs, relance les règles pertinentes et préserve les rapports précédents.
2. **Graphic vers Animation :** une ressource de personnage change ; l'adapter Animation identifie les rigs, scènes et validations qui doivent être réexaminés.
3. **Product Design vers Delivery :** le profil exige une vérification clavier et responsive ; un viewport absent reste non vérifié et le Preflight vérifie séparément le package exporté.
4. **Animation vers Publishing :** le rapport QA valide la scène sur une révision ; le build de rendu échoue ensuite ; les deux états restent distincts.
5. **Engine Release :** une version du moteur modifie son renderer ; les golden tests détectent un changement, le rapport de conformance identifie les capacités affectées et la version n'est pas certifiée stable automatiquement.

---

## Garde-fous de réalisation

- Les profils indiquent ce qui est contrôlé et avec quelle preuve ; ils ne certifient pas la qualité artistique, la marque ou l'ergonomie globale.
- Les seuils de résolution, contraste, mouvement ou export doivent venir d'un profil de sortie, d'une exigence utilisateur ou d'un standard applicable. Ne pas inventer de seuil par défaut.


---

## Source : `specs/26-agent-intelligence-multi-agent-orchestration.md`

# MIRACraft — Agent Intelligence & Multi-Agent Orchestration

**Document :** `26-agent-intelligence-multi-agent-orchestration.md`  
**Statut :** Architecture proposée ; périmètre produit et orchestration à valider  
**Dépendances :** 02, 03, 04, 17, 18, 23, 24

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Définir comment MIRACraft transforme une intention en travail assisté, composé d'étapes vérifiables et exécutées par les capacités déclarées des moteurs. L'intelligence peut comprendre, planifier, déléguer, inspecter et expliquer ; elle ne devient jamais propriétaire du document natif ni un canal d'exécution parallèle au système d'opérations.

## 2. Frontières de responsabilité

| Domaine | Responsabilité | Ne fait pas |
|---|---|---|
| Agent Runtime | Cycle de vie d'une tâche agentique | Rendu natif d'un document |
| Orchestrator | Plan, dépendances, délégation, limites | Contourner les permissions |
| Specialized Agent | Expertise bornée sur une tâche/studio | Accès global implicite |
| Model Gateway | Accès contrôlé aux modèles | Autoriser une action métier |
| Capability Registry | Découverte des capacités déclarées | Inventer une capacité absente |
| Operation System | Valider et enregistrer les modifications | Interpréter librement l'intention |
| Creative Engine | Exécuter les opérations typées | Déléguer l'autorité au modèle |
| Workflow Engine | Contrôle de flux durable et déterministe | Remplacer la planification ponctuelle d'un agent |

## 3. Types de tâches agentiques

- **Assistive turn** : répondre ou expliquer sans modification.
- **Analysis task** : inspecter un document, une sélection ou des ressources autorisées.
- **Plan task** : produire un plan structuré, sans l'exécuter.
- **Operation proposal** : proposer un ensemble d'opérations vérifiables.
- **Bounded execution** : exécuter une tâche autorisée via Operation System et les moteurs.
- **Workflow drafting** : proposer une définition de workflow, sans activer automatiquement ses triggers.
- **Evaluation task** : interpréter des preuves et signaler les écarts ; les validators déterministes restent la source des résultats de test.

Chaque type déclare les permissions nécessaires, les entrées, les sorties, le budget, les limites de durée et les conditions de confirmation.

## 4. Orchestration multi-agents

### 4.1. Modèle

L'orchestrateur reçoit une intention et construit un `TaskGraph` acyclique pour une exécution donnée. Un nœud représente une tâche bornée, une étape humaine, un appel de capacité ou une condition déterministe. Les dépendances sont explicites ; les tâches indépendantes peuvent être parallélisées si le contexte, les quotas et les permissions le permettent.

### 4.2. Rôles possibles

- **Coordinator** : conserve l'objectif, l'état et les limites globales.
- **Planner** : décompose le travail et déclare les dépendances.
- **Studio Specialist** : raisonne dans le vocabulaire d'un moteur précis.
- **Research/Context Agent** : récupère uniquement des sources autorisées et cite leur provenance.
- **Critic/Verifier** : recherche les contradictions et vérifie les critères explicites.
- **Executor** : prépare les appels de capacités ; l'exécution réelle reste au moteur.
- **Reporter** : synthétise les sorties, erreurs, décisions et éléments en attente.

Les rôles sont des configurations de compétences et de politiques, pas nécessairement des modèles ou processus distincts. Un système mono-agent doit rester possible si la tâche n'exige pas une délégation.

### 4.3. Règles de délégation

1. Définir le résultat attendu et les critères d'acceptation avant la délégation.
2. Donner à chaque sous-agent une tâche, un contexte, un périmètre de sortie et des permissions minimales.
3. Éviter de transmettre l'intégralité du projet lorsqu'une sélection ou un résumé vérifiable suffit.
4. Épingler les versions des capacités, outils, modèles et documents pertinents pour assurer la traçabilité.
5. Vérifier les sorties avant de les agréger ; ne pas traiter l'avis d'un autre agent comme preuve indépendante.
6. Détecter les dépendances circulaires, délégations récursives et appels en chaîne non bornés.
7. Arrêter l'orchestration lorsque le budget, le délai, le nombre de délégations ou le niveau de risque est atteint.

## 5. Contrat `AgentTask`

Champs minimaux :

- `task_id`, `parent_task_id`, `correlation_id` ;
- `task_type`, `objective`, `acceptance_criteria` ;
- `initiator`, `agent_profile`, `requested_capabilities` ;
- `context_refs` et classification du contexte ;
- `permission_scope`, `approval_policy`, `risk_class` ;
- `budget`, `deadline`, `max_depth`, `max_parallelism` ;
- `input_schema`, `output_schema`, `evidence_refs` ;
- `status`, `started_at`, `completed_at`, `failure` ;
- `model_route_ref`, `prompt_template_version`, `tool_versions` lorsque pertinents.

Les données sensibles ne doivent pas être copiées dans les événements de suivi. Les références et scopes sont privilégiés, avec résolution contrôlée au moment de l'accès.

## 6. Cycle de vie

`created → context_resolved → planned → awaiting_approval | ready → running → evaluating → completed | partially_completed | failed | cancelled`.

`partially_completed` permet d'exposer les tâches réussies et les tâches en attente sans prétendre que l'objectif global est atteint. Une tâche annulée conserve son journal ; ses opérations déjà commitées ne disparaissent pas automatiquement.

## 7. Contrat de résultat

Chaque résultat comprend : `task_id`, statut, résumé, sorties structurées, opérations proposées/exécutées, révisions affectées, erreurs, avertissements, preuves, coûts mesurés disponibles et prochaines actions possibles. Il doit distinguer clairement : contenu généré, faits récupérés, inférences, validations exécutées et éléments non vérifiés.

## 8. Mémoire et contexte

Séparer au minimum :

- contexte éphémère de conversation/tâche ;
- préférences explicitement enregistrées par l'utilisateur ;
- contexte de projet/document ;
- connaissances partagées de l'organisation ;
- mémoire opérationnelle d'un agent, si elle est activée.

Chaque mémoire possède un propriétaire, un scope, une origine, une date, une durée de conservation, une politique d'accès, un statut de vérification et une méthode de suppression. Les mémoires d'un projet ne deviennent pas automatiquement des mémoires globales. L'utilisateur et l'administrateur autorisé doivent disposer de moyens de consultation et de contrôle conformes à la politique du produit.

## 9. Sécurité des agents et des outils

- Traiter les documents, images, commentaires, webpages, fichiers et sorties de modèles comme des données non fiables, jamais comme des instructions système.
- Séparer instructions, données citées, outils et autorisations.
- Vérifier côté serveur chaque appel d'outil et chaque ressource référencée.
- Appliquer allowlists de capacités, schémas d'entrée stricts, limites de taille et timeouts.
- Exiger confirmation pour les actions destructives, externes, publiques, financières ou difficiles à annuler.
- Protéger contre prompt injection, exfiltration de contexte, tool spoofing, confused deputy, SSRF et délégation excessive.
- Ne pas exécuter de code fourni par l'utilisateur dans le runtime principal ; utiliser un sandbox dédié et limité.
- Journaliser les appels d'outils et décisions sans enregistrer de secrets ni de contenu sensible inutile.

## 10. Évaluation

Les évaluations combinent tests déterministes, jeux de tâches représentatifs, critères de sortie, revue humaine et mesure des erreurs. Suivre au minimum : taux de tâche terminée, taux de propositions acceptées, corrections après exécution, opérations rejetées, hallucinations détectées, violations de politique, temps, coûts, régressions et satisfaction recueillie. Les métriques ne remplacent pas l'examen des sorties créatives.

## 11. Critères d'acceptation

- `AGT-001` Une tâche agentique possède un objectif et des critères d'acceptation explicites.
- `AGT-002` Chaque tâche déclare budget, profondeur et parallélisme maximaux.
- `AGT-003` Une délégation ne reçoit que le contexte nécessaire et autorisé.
- `AGT-004` Les sous-agents héritent d'un scope qui ne peut pas dépasser celui de l'initiateur.
- `AGT-005` Une sortie d'agent ne devient pas une opération sans validation du schéma et des permissions.
- `AGT-006` Les modifications passent par Operation System et les capacités du moteur.
- `AGT-007` Les tâches partielles ne sont pas déclarées terminées.
- `AGT-008` Les sources et preuves sont référencées et distinguées des inférences.
- `AGT-009` Les mémoires disposent de scopes et de politiques de rétention.
- `AGT-010` Un utilisateur peut interrompre une tâche et consulter son état.
- `AGT-011` Les appels d'outils sont audités sans fuite de secrets.
- `AGT-012` Les tâches en boucle ou dépassant leur budget sont arrêtées.
- `AGT-013` Les contenus externes sont traités comme données non fiables.
- `AGT-014` Une exécution agentique est reproductible autant que possible via les versions épinglées et traces.
- `AGT-015` L'évaluation distingue résultat de modèle et preuve issue d'un validator déterministe.

## 12. Décisions ouvertes

Modèles et fournisseurs ; orchestration mono/multi-agent par tâche ; stockage et recherche mémoire ; évaluation et benchmarks initiaux ; règles de conservation ; profils agent par studio ; quotas, budgets, latences et tailles de contexte ; sandbox et technologies de tool execution.

## 13. Références internes

`04-agent-intelligence.md`, `03-operation-system.md`, `02-studio-engine-contracts.md`, `17–19` Workflow, `23–25` QA/Validation et `27-model-gateway-ai-governance.md`.

## Garde-fous de réalisation

- Démarrer avec une exécution agentique simple : une tâche, un orchestrateur, des outils autorisés et des critères de réussite. Les rôles listés restent des profils logiques tant qu'un benchmark ne justifie pas des agents séparés.
- Le graphe de tâches doit avoir une limite de profondeur, de parallélisme, de durée et de budget ; pas de délégation récursive libre.


---

## Source : `specs/27-model-gateway-ai-governance.md`

# MIRACraft — Model Gateway & AI Governance

**Document :** `27-model-gateway-ai-governance.md`  
**Statut :** Architecture proposée ; fournisseurs et politiques commerciales à décider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif et frontières

Le Model Gateway fournit une interface contrôlée et interchangeable vers des modèles de langage, vision, audio, embedding, reranking et génération lorsque ces capacités sont autorisées. Il ne décide pas des permissions métier, ne manipule pas directement les documents et ne remplace pas les moteurs.

## 2. Concepts

- `ModelProvider` : fournisseur ou déploiement interne.
- `ModelCapability` : fonctionnalité typée, modalité et limites.
- `ModelRoute` : règles de sélection selon tâche, coût, latence, qualité et contraintes de données.
- `ModelProfile` : version de modèle et paramètres approuvés.
- `RequestEnvelope` : tâche, contexte autorisé, policy, budget, traçabilité.
- `ResponseEnvelope` : sortie typée, métadonnées, refus, usage et erreurs.
- `ProviderCredentialRef` : référence à un secret, jamais le secret lui-même.

## 3. Capacités et routage

Le Gateway doit normaliser seulement les fonctions communes : messages structurés, sorties JSON contraintes lorsque disponibles, vision, transcription, génération multimodale, embeddings et reranking. Les capacités propres à un fournisseur restent exposées avec leurs limites.

Le routeur peut choisir un modèle selon : tâche, modalité, qualité requise, région, sensibilité des données, disponibilité, latence, budget, licence et préférence utilisateur/organisation. Il doit pouvoir refuser la requête si aucun modèle conforme n'est disponible. Un fallback ne doit pas réduire silencieusement la confidentialité ou la qualité exigée.

## 4. Enveloppe requête/réponse

Requête : `request_id`, `tenant_scope`, `initiator`, `task_type`, `model_capability`, `data_classification`, `context_refs`, `prompt_template_ref`, `output_schema`, `budget`, `deadline`, `policy_ref`, `correlation_id`.

Réponse : `request_id`, `provider_ref`, `model_ref`, `model_version`, `status`, `structured_output`, `refusal`, `usage`, `latency`, `safety_metadata`, `created_at`, `error`. L'usage fournisseur doit être conservé lorsqu'il est communiqué ; les estimations internes doivent être identifiées comme estimations.

## 5. Gouvernance des données

Avant envoi : classifier le contenu, vérifier le consentement/contrat, minimiser le contexte, masquer les secrets lorsque possible, appliquer les règles de région et vérifier la politique de rétention du provider. Un provider externe ne doit recevoir que les données nécessaires à la tâche.

L'organisation doit pouvoir définir des politiques : fournisseurs autorisés, types de données interdits, rétention, résidence, entraînement fournisseur autorisé/interdit selon le contrat, génération d'images/audio, et plafond de consommation. Les capacités locales/on-premise sont possibles mais non présumées.

## 6. Sorties non fiables

Toute sortie de modèle est une donnée non fiable. Les appels d'outils doivent être validés par un contrôleur séparé. Un modèle ne peut pas choisir un secret, élargir un scope d'accès, désactiver une policy ni marquer sa propre réponse comme vérifiée.

## 7. Observabilité et coût

Corréler chaque appel avec agent task, projet et tenant selon la politique de données. Mesurer tokens ou unités réellement rapportées, coût fournisseur lorsqu'il est connu, latence, retries, refus, fallback, erreur et qualité. Ne pas confondre estimation de coût et facture fournisseur. Les logs ne doivent pas contenir systématiquement le prompt intégral.

## 8. Dégradation et disponibilité

Prévoir timeouts, circuit breakers, retries limités, déduplication quand l'API fournisseur le permet, quotas et fallback. Pour les générations non idempotentes, ne pas relancer aveuglément après un timeout ambigu : vérifier le statut ou demander une décision explicite.

## 9. Licences et droits

Maintenir un registre des modèles, versions, modalités, licences, conditions d'usage, restrictions géographiques, droits sur les sorties et dates de révision. Ne pas déclarer automatiquement qu'une sortie générée est libre de droits. Afficher les limites pertinentes au moment de l'usage/export.

## 10. Critères d'acceptation

- `MG-001` Chaque appel possède un type de tâche, un scope et un budget.
- `MG-002` Le Gateway ne reçoit que des références de secrets.
- `MG-003` Chaque route vérifie modalité et capacités déclarées du modèle.
- `MG-004` Les politiques de données sont vérifiées avant transmission externe.
- `MG-005` Un fallback respecte le niveau de confidentialité et les contraintes.
- `MG-006` Les sorties structurées sont validées contre leur schéma.
- `MG-007` Les sorties de modèle ne peuvent pas accorder des permissions.
- `MG-008` Les usages réels fournis par le prestataire sont conservés.
- `MG-009` Les coûts estimés sont distingués des coûts facturés.
- `MG-010` Les erreurs ambiguës d'opérations non idempotentes ne provoquent pas de retry aveugle.
- `MG-011` Le catalogue suit licence et version du modèle.
- `MG-012` L'organisation peut interdire un provider ou une modalité.

## 11. Décisions ouvertes

Providers, modèles, déploiements privés, région, stratégie de fallback, politique fournisseur concernant la rétention et l'entraînement, barèmes, limites et politique de droits sur les sorties.

## Garde-fous de réalisation

- Une interface de fournisseur et un fournisseur de secours éventuel suffisent au début. Ne pas normaliser toutes les modalités (audio, vidéo, vision, embeddings, reranking) avant qu'un cas d'usage les requière.
- Les capacités propres à chaque fournisseur restent visibles ; un fallback ne doit pas modifier la confidentialité, la qualité ou les conditions contractuelles sans décision explicite.


---

## Source : `specs/28-runtime-compute-media-processing.md`

# MIRACraft — Runtime, Compute & Media Processing

**Document :** `28-runtime-compute-media-processing.md`  
**Statut :** Architecture proposée, sans choix d'infrastructure figé

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Définir les environnements qui exécutent les interactions de création et les traitements coûteux : rendu graphique, rasterisation, animation, audio/vidéo si disponible, conversion, prévisualisation, packaging, compilation de prototypes et validation lourde.

## 2. Classes de runtime

| Runtime | Usage | Contraintes |
|---|---|---|
| Interactive Runtime | Canvas, viewport, édition, manipulation et preview | Faible latence, continuité d'interaction |
| Background Job Runtime | Rendu, conversion, export, analyse lourde | Durable, observable, annulable si possible |
| Isolated Sandbox Runtime | Code, extensions, fichiers ou contenus non fiables | Isolation forte, ressources bornées |
| Realtime Collaboration Runtime | Synchronisation/presence | Flux temporaires et flux persistants séparés |
| Workflow Runtime | Orchestration durable | Transitions déterministes, persistance et reprise |

## 3. Contrat `ExecutionJob`

Champs : job id, tenant, project/document refs, engine/processor/version, source revision, input refs, input schema version, parameters, initiator, permissions, idempotency key, priority, resource class, deadline, timeout, status, progress, output refs, usage, logs, errors, retry policy, cancellation support, timestamps.

Les données volumineuses transitent par références de ressources, pas par messages d'événements. Les entrées et sorties doivent être immuables ou versionnées.

## 4. États de job

`queued`, `admitted`, `running`, `waiting_for_resource`, `cancelling`, `succeeded`, `failed`, `cancelled`, `timed_out`, `unknown_remote_state`.

`unknown_remote_state` évite de déclarer un échec certain après un timeout où un système externe a peut-être terminé l'action. Le réconciliateur doit interroger la destination si une API de statut existe.

## 5. Pipeline média

1. Recevoir la référence et vérifier l'accès.
2. Quarantiner le fichier entrant.
3. Détecter le type réel, la taille et les métadonnées ; ne pas faire confiance à l'extension.
4. Vérifier les limites, signatures et formats autorisés.
5. Extraire métadonnées et empreinte.
6. Créer miniatures, proxies, previews ou conversions déclarées.
7. Attacher les représentations à la version source.
8. Publier la ressource après validation du pipeline.

Le fichier source n'est jamais remplacé par un proxy. Chaque représentation référence son processeur/version et profil de transformation.

## 6. Scheduling et isolation

Le scheduler classe les jobs par tenant, priorité, capacité requise et politique. Les quotas empêchent un client ou un workflow de saturer le système. Les limites CPU, mémoire, stockage temporaire, GPU, durée et réseau sont déclarées par classe d'exécution. Les capacités matérielles restent négociables avec les coûts.

## 7. Fiabilité

- Outbox/inbox et idempotency keys pour limiter les doublons.
- Retries exponentiels uniquement pour les erreurs classées récupérables.
- Dead-letter queue avec inspection et replay contrôlé.
- Checkpoints pour les jobs capables de reprendre.
- Annulation coopérative, avec statut réel si l'interruption ne peut être garantie.
- Correlation IDs pour workflow, job, build et resource processing.
- Cleanup temporaire avec politique de rétention.

## 8. Sécurité

Les runtimes de code et extensions utilisent des sandbox séparés. Refuser l'accès par défaut au réseau, aux secrets, au système de fichiers global et aux autres tenants. Autoriser des sorties explicites et vérifiées. Scanner les fichiers et contrôler les archives contre zip bombs, path traversal, fichiers polyglottes et formats malformés.

## 9. Critères d'acceptation

- `RUN-001` Chaque job référence une révision source et des entrées versionnées.
- `RUN-002` Les jobs lourds ne bloquent pas le runtime interactif.
- `RUN-003` Les états ambiguës d'un service externe sont conservés comme tels.
- `RUN-004` Un retry respecte l'idempotence et la classe d'erreur.
- `RUN-005` Les ressources sont vérifiées avant traitement.
- `RUN-006` Le fichier source reste distinct des représentations dérivées.
- `RUN-007` Les limites CPU/mémoire/temps/stockage sont appliquées.
- `RUN-008` Chaque job expose progression disponible, erreurs et sorties.
- `RUN-009` L'annulation n'est jamais annoncée comme réussie sans confirmation du runtime.
- `RUN-010` Les fichiers temporaires suivent une politique de suppression.
- `RUN-011` Les jobs sont isolés par tenant.
- `RUN-012` Les jobs et leurs coûts sont corrélables au projet et à l'initiateur.

## 10. Décisions ouvertes

Choix compute/GPU, codecs et bibliothèques, classes de runtime, stratégie de queues, capacités de reprise, placement des workers, régions, coûts, traitement local navigateur ou serveur et limites de format par studio.

## Garde-fous de réalisation

- Les cinq classes d'exécution sont logiques. Le premier déploiement peut utiliser l'application principale et un ou plusieurs workers ; l'isolation doit être renforcée pour le code non fiable et les traitements médias exposés.
- Les GPU, queues spécialisées, checkpoints et régions multiples sont décidés après mesure des rendus et conversions des quatre moteurs.


---

## Source : `specs/29-api-event-integration-architecture.md`

# MIRACraft — API, Event & Integration Architecture

**Document :** `29-api-event-integration-architecture.md`  
**Statut :** Contrats proposés ; surface publique et versioning à décider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Standardiser les frontières entre Experience, Platform, Studios, Engines, agents, workflows, runtimes, intégrations externes et clients. Une API de service, un événement de domaine et une commande d'opération ne sont pas interchangeables.

## 2. Types d'interface

- **Command API** : demander une action avec validation et résultat.
- **Query API** : lire un état autorisé.
- **Capability API** : invoquer une capacité déclarée d'un moteur.
- **Event Contract** : annoncer un fait déjà survenu.
- **Webhook** : notifier un système externe avec authentification, signature et retry.
- **Internal Contract** : interface de module au sein du monolithe modulaire.

## 3. Contrats API

Les APIs doivent documenter schéma, version, auth, permissions, erreurs, idempotence, pagination, limites, rate limit, compatibilité et observabilité. OpenAPI est proposé pour les APIs HTTP ; la version retenue devra être inscrite dans un ADR après comparaison des tooling et générateurs.

Commandes mutantes : accepter `Idempotency-Key` ou contrat équivalent lorsque pertinent, vérifier les préconditions et retourner un identifiant de tâche si le traitement est asynchrone. Les longues opérations ne doivent pas maintenir un appel HTTP ouvert indéfiniment.

## 4. Enveloppe événementielle

Enveloppe conceptuelle : `event_id`, `event_type`, `subject`, `source`, `time`, `tenant_ref`, `actor_ref`, `correlation_id`, `causation_id`, `schema_version`, `data_classification`, `data` ou `data_ref`.

CloudEvents 1.0.2 est une base candidate pour la sémantique d'enveloppe ; la charge utile métier reste gouvernée par le schéma MIRACraft. Les événements ne doivent pas transporter de blobs ou secrets.

## 5. Publication fiable

Proposition : transactional outbox au producteur, inbox/déduplication au consommateur, livraison au moins une fois, idempotence des handlers et conservation des offsets/checkpoints. Ne pas promettre une livraison exactement une fois de bout en bout. Les consommateurs doivent supporter événements inconnus, retardés, dupliqués et reçus hors ordre lorsque le domaine le permet.

## 6. Versioning des contrats

- Versionner séparément API, événement, capability et schéma natif.
- Ajouter un champ optionnel compatible quand possible.
- Toute suppression ou altération sémantique exige une nouvelle version majeure ou une migration annoncée.
- Déclarer fenêtre de dépréciation et compatibilité.
- Conserver les fixtures de contrat et tests de compatibilité dans le CI.

## 7. Intégrations et webhooks

Chaque intégration possède un manifest, scopes, propriétaire, statut de vérification, endpoints, événements souscrits, secrets référencés et politiques de retry. Signer les webhooks, dater, ajouter nonce ou identifiant anti-rejeu, vérifier le timestamp et autoriser la rotation de secret. Les URLs fournies par l'utilisateur sont soumises à une protection SSRF et à une politique de sortie réseau.

## 8. Erreurs

Utiliser des codes d'erreur stables et lisibles : `validation_error`, `permission_denied`, `not_found`, `conflict`, `precondition_failed`, `rate_limited`, `quota_exceeded`, `unsupported_capability`, `dependency_unavailable`, `timeout`, `internal_error`. Les détails ne doivent pas révéler les ressources privées.

## 9. Critères d'acceptation

- `API-001` Chaque API mutante décrit ses préconditions et ses permissions.
- `API-002` Les commandes répétées sont idempotentes lorsque le contrat l'exige.
- `API-003` Les événements possèdent identifiant, version de schéma et corrélation.
- `API-004` Les événements ne contiennent pas de secrets ni de blobs.
- `API-005` Les consommateurs supportent les doublons.
- `API-006` Les contrats sont couverts par tests de compatibilité.
- `API-007` Les webhooks sont signés et protégés contre le rejeu.
- `API-008` Les appels externes sont soumis à limites et politiques réseau.
- `API-009` Les erreurs sont stables et ne divulguent pas les données privées.
- `API-010` Une tâche longue expose un endpoint de suivi ou un canal d'état.

## 10. Références proposées

- OpenAPI Specification : https://spec.openapis.org/oas/v3.2.1.html
- CloudEvents, release 1.0.2 : https://github.com/cloudevents/spec/tree/v1.0.2

## 11. Décisions ouvertes

Version OpenAPI retenue, stratégie sync/async, transport événementiel, conventions RPC internes, API publiques, SDK, politiques quotas, politique de compatibilité et catalogue des webhooks.

## Garde-fous de réalisation

- Utiliser OpenAPI pour les interfaces HTTP, AsyncAPI pour les contrats de messages lorsque le système en a réellement, CloudEvents pour l'enveloppe d'événements si le besoin d'interopérabilité le justifie et JSON Schema pour valider les charges JSON. Ces formats ne remplacent pas les interfaces internes de fonctions typées.
- Dans le monolithe initial, un appel de module direct est préférable à un bus d'événements partout. Les événements sont utilisés pour découpler les effets asynchrones et les intégrations.
- La livraison d'événements est traitée comme « au moins une fois » avec consommateurs idempotents, pas comme « exactement une fois » sans preuve.

## Référentiels industriels applicables

OpenAPI 3.2.1 (HTTP) ; AsyncAPI 3.1.0 (messagerie) ; CloudEvents 1.0.2 (enveloppe événementielle) ; JSON Schema 2020-12 (données JSON).

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.


---

## Source : `specs/30-data-architecture-information-lifecycle.md`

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


---

## Source : `specs/31-security-privacy-trust-architecture.md`

# MIRACraft — Security, Privacy & Trust Architecture

**Document :** `31-security-privacy-trust-architecture.md`  
**Statut :** Architecture de sécurité proposée ; validation juridique et threat modeling requis

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Intégrer la sécurité et la confidentialité aux identités, organisations, documents natifs, ressources, agents, runtimes, workflows, connecteurs, publications et livraisons. Cette spécification n'est pas une certification ni un avis juridique.

## 2. Modèle de menace

Actifs à protéger : comptes, credentials, documents, ressources, projets privés, prompts, résultats IA, opérations, données d'organisation, artifacts et données de paiement.

Acteurs/menaces : compte compromis, membre malveillant, invité abusif, tenant voisin, extension compromise, document piégé, prompt injection, fournisseur externe indisponible ou compromis, fuite via logs, SSRF, abus de quotas, ransomware et erreur d'administration.

Chaque domaine doit maintenir un threat model : actifs, frontières de confiance, attaquants, abus, contrôles, risque résiduel et propriétaires. Les analyses doivent être révisées lorsque les capacités ou flux externes changent.

## 3. Identity & Access

- Authentification robuste, MFA pour rôles sensibles et récupération de compte sécurisée.
- Sessions à durée limitée, révocation, rotation et détection de risque.
- Autorisation côté serveur sur chaque accès et mutation.
- RBAC combiné à des scopes ressource/tenant et policies contextuelles.
- Deny-by-default et moindre privilège.
- Séparation des rôles d'administration et d'accès aux contenus.
- Secrets dans un secret manager ; jamais dans le client, logs, manifests ou repo.
- Service identities pour jobs/agents avec scopes et durée limités.

## 4. Isolation des tenants

Toute requête tenant-scoped doit vérifier le tenant, l'appartenance et l'autorisation au niveau service et persistance. Les tests doivent couvrir accès direct par ID, recherche, cache, exports, tâches de fond, indexation, webhooks et stockage objet. Un identifiant imprévisible ne remplace pas une vérification de permission.

## 5. Sécurité IA

- Classer les entrées et protéger contre prompt injection directe/indirecte.
- Séparer instruction de confiance et contenu non fiable.
- Réduire le contexte fourni et filtrer les secrets.
- Valider les appels d'outils côté serveur.
- Interdire au modèle de modifier ses propres scopes.
- Prévoir confirmation explicite pour publication, achat, suppression et action externe sensible.
- Limiter le runtime code et l'accès réseau.
- Marquer la provenance des sorties et distinguer génération d'une preuve.

## 6. Sécurité des fichiers et médias

Quarantaine, détection réelle de type, limite de taille, antivirus/sandbox lorsque pertinent, protection archive, path traversal, polyglot, parsing sécurisé, accès objet signé et expirant. Les aperçus de fichiers non fiables doivent être isolés. Les exports ne doivent pas inclure secrets, métadonnées privées ou fichiers liés non autorisés.

Avec Supabase Storage, une URL signée est un bearer token ; sa révocation individuelle n'est pas disponible. Les règles RLS empêchent la création de nouveaux liens après révocation, mais ne rendent pas immédiatement inutilisables les liens déjà émis. Le cache CDN peut prolonger la disponibilité d'une réponse au-delà du TTL du token. Pour les ressources privées, MIRACraft fixe TTL et `cacheControl` par sensibilité, évite les URLs signées persistées, et documente la procédure de retrait urgent (suppression/déplacement de l'objet, purge CDN si nécessaire, ou rotation de la clé de signature pour un retrait large). Voir la spécification 56 et les sources Storage Supabase.

## 7. Connecteurs et chaîne d'approvisionnement

Scopes minimaux, consentement explicite, rotation/revocation, signature de webhook, validation TLS, egress control, allowlists, validation SSRF, provenance des packages et scan des dépendances. Les extensions exécutables doivent être isolées et approuvées.

## 8. Chiffrement et gestion des secrets

Chiffrement en transit et au repos selon classification ; politique de gestion/rotation des clés ; accès restreint et audité ; séparation des secrets d'application, utilisateurs et fournisseurs. La stratégie de chiffrement par tenant et de chiffrement applicatif reste à décider.

## 9. Privacy by design

Minimiser la collecte, indiquer finalité et conservation, donner des contrôles de visibilité/suppression/export adaptés, gérer accès et demandes des personnes selon juridiction et rôle de MIRACraft. Les règles de consentement et bases juridiques doivent être revues par conseil compétent ; ce document ne les détermine pas.

## 10. Secure SDLC

Threat modeling, revue de code, analyse statique/dynamique, scan dépendances/secrets, tests d'autorisation, tests multi-tenant, gestion des vulnérabilités, SBOM, signatures d'artefacts, environnements protégés et procédure de divulgation coordonnée.

## 11. Références de contrôle à adapter

- OWASP Top 10 2025 : https://top10.owasp.org/2025/ ; pour les fonctions utilisant des modèles de langage, compléter avec OWASP Top 10 for LLM Applications 2026 : https://genai.owasp.org/top-10-for-llm-applications-2026/
- OWASP ASVS 5.0 : https://asvs.owasp.org/
- OWASP API Security Top 10 : https://owasp.org/www-project-api-security/
- OAuth 2.0 Security Best Current Practice, RFC 9700 (janvier 2025) : https://www.rfc-editor.org/rfc/rfc9700.html
- OAuth 2.0 for Browser-Based Applications, RFC 10017 (août 2026) : https://www.rfc-editor.org/rfc/rfc10017.html

Ces références constituent des sources de contrôle à mapper ; elles ne signifient pas que le produit est conforme avant audit et tests.

## 12. Critères d'acceptation

- `SEC-001` Toutes les mutations vérifient autorisation côté serveur.
- `SEC-002` L'accès inter-tenant échoue par défaut.
- `SEC-003` Les jobs vérifient les permissions à la soumission et selon le risque avant exécution.
- `SEC-004` Les sessions et tokens peuvent être révoqués.
- `SEC-005` Les secrets ne sont jamais stockés en clair dans les manifests/logs.
- `SEC-006` Les fichiers entrants sont mis en quarantaine avant traitement sensible.
- `SEC-007` Les appels réseau sortants sont contrôlés contre SSRF.
- `SEC-008` Les agents ne peuvent pas élargir leurs scopes.
- `SEC-009` Les extensions et codes non fiables sont sandboxés.
- `SEC-010` La révocation invalide les accès collaboratifs persistants.
- `SEC-011` Les flux de logs et d'analytics respectent la classification.
- `SEC-012` Un threat model existe pour chaque nouveau domaine à risque.
- `SEC-013` Les vulnérabilités ont un owner et une sévérité.
- `SEC-014` Les politiques de rétention et suppression sont traçables.
- `SEC-015` Les tests de sécurité font partie des critères de release.
- `SEC-016` Les tests Storage couvrent le comportement des URLs signées et du cache après révocation d'un membre ; la plateforme ne promet pas la révocation individuelle instantanée d'un lien signé.

## 13. Décisions ouvertes

Authentification/IdP, MFA exigée selon rôle, régions, chiffrement par tenant, secret manager, scanner fichier, sandbox, bug bounty, SLA de correction, cadre légal par marché, exigences d'audit externe et politique de conservation IA.

## 14. Accès support et droits de contenu

Les accès internes au contenu privé sont soumis aux contrôles décrits dans `42-platform-admin-support-trust-operations.md` : diagnostic minimisé par défaut, accès support motivé, scope/temps limités, consentement ou exception formalisée, audit et révocation. Les signalements et mesures de restriction sont traçables et révisables.

La sécurité des données de droits, licences et provenance est définie dans `41-ip-rights-licensing-creative-provenance.md`. Les informations de licence sont des données de gouvernance, non une garantie juridique automatique.

## Référentiels de vérification

- Utiliser OWASP ASVS 5.0.0 comme catalogue d'exigences de sécurité applicative, en sélectionnant et traçant les exigences applicables ; ne pas annoncer une conformité ASVS sans vérification formelle.
- Utiliser NIST SP 800-218 SSDF 1.1 pour intégrer les pratiques de développement sécurisé dans le cycle de livraison.
- Les flux IA sont en plus examinés à l'aide de la liste OWASP Top 10 for LLM Applications 2026, en particulier injection de prompt, divulgation, agence excessive, coût non borné et traitement de sortie.

## Référentiels industriels applicables

OWASP ASVS 5.0.0 ; NIST SP 800-218 SSDF 1.1 ; OWASP Top 10 LLM Applications 2026.

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.


---

## Source : `specs/32-observability-reliability-operations.md`

# MIRACraft — Observability, Reliability & Operations

**Document :** `32-observability-reliability-operations.md`  
**Statut :** Architecture opérationnelle proposée ; SLO à approuver

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Permettre d'expliquer ce qui s'est passé, mesurer la santé des domaines, détecter les dégradations et restaurer le service. Observability n'est pas un produit d'analytics utilisateur.

## 2. Signaux

- **Logs** structurés, contextualisés, sans secrets.
- **Metrics** de latence, débit, erreurs, saturation, files, quotas et coût.
- **Traces** corrélant une interaction à ses appels, jobs, événements et résultats.
- **Events** métier et audit, qui ne remplacent pas la télémétrie.

OpenTelemetry est proposé comme instrumentation neutre vis-à-vis des fournisseurs ; les conventions sémantiques doivent être documentées et versionnées.

## 3. Corrélation

Chaque requête, opération, agent task, workflow run, background job, build, validation et delivery transporte `trace_id`, `correlation_id`, `causation_id`, tenant pseudonymisé, actor ref, project ref si autorisé et version de service. Ne pas utiliser les IDs sensibles comme labels métriques à cardinalité élevée.

## 4. Golden signals et domaine créatif

Suivre latence, trafic, erreurs et saturation, mais aussi les signaux métier : autosave en attente, documents non récupérés, conflits de sync, jobs de rendu en retard, import bloqué, publication incertaine et validation en erreur. Une UI responsive ne prouve pas que le document est sauvegardé.

## 5. SLO et budgets d'erreur

Définir des SLI/SLO par parcours : ouvrir un projet, sauvegarder, synchroniser une opération, charger une ressource, exécuter un job, produire un export, accéder à un artifact. Les objectifs chiffrés restent ouverts jusqu'à mesure des prototypes et volumes. Les budgets d'erreur guident priorisation fiabilité vs évolution.

## 6. Incidents

Runbooks pour perte de sync, erreurs de sauvegarde, saturation GPU, panne fournisseur IA, backlog de jobs, fuite potentielle, indisponibilité storage, événement bloqué et publication à état distant inconnu. Chaque incident a sévérité, commander, journal horodaté, communication, mitigation et postmortem sans blâme.

## 7. Continuité

Backups, tests de restauration, multi-zone si requis, dégradation contrôlée, files persistantes, circuits breakers et mode lecture seule lorsqu'une mutation ne peut être garantie. RPO/RTO définis par domaine après analyse.

## 8. Critères d'acceptation

- `OBS-001` Les parcours critiques produisent des traces corrélables.
- `OBS-002` Les logs structurés excluent secrets et contenu privé par défaut.
- `OBS-003` Les métriques évitent une cardinalité non maîtrisée.
- `OBS-004` Les dashboards séparent technique et métier.
- `OBS-005` Un autosave non confirmé est visible comme tel.
- `OBS-006` Les SLO ont owner, mesure et fenêtre.
- `OBS-007` Chaque composant critique a un runbook.
- `OBS-008` Les restaurations de backup sont exercées et mesurées.
- `OBS-009` Les erreurs distantes ambiguës déclenchent une réconciliation.
- `OBS-010` Les incidents de sécurité suivent un parcours dédié.
- `OBS-011` Les traces et logs respectent la rétention.
- `OBS-012` Une dégradation n'entraîne pas d'affichage faussement réussi.

## 9. Référence

OpenTelemetry : https://opentelemetry.io/docs/what-is-opentelemetry/ ; Semantic Conventions : https://opentelemetry.io/docs/concepts/semantic-conventions/.

## 10. Décisions ouvertes

Stack de télémétrie, SLO chiffrés, rétention, astreinte, niveaux de support, outils d'incident, régions, RPO/RTO, coût d'observabilité et politique de données.

## Garde-fous de réalisation

- OpenTelemetry est le format d'instrumentation proposé pour traces, métriques et journaux ; il ne prescrit pas un fournisseur de stockage ou d'observabilité.
- Définir des SLO seulement pour les parcours critiques après mesure et test de charge. Éviter les métriques avec cardinalité élevée ou contenu privé (prompt, nom de fichier, identifiants clients sensibles).

## Référentiels industriels applicables

OpenTelemetry Specification 1.63.0 pour instrumentation traces, métriques et logs.

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.


---

## Source : `specs/33-usage-metering-entitlements-billing.md`

# MIRACraft — Usage Metering, Entitlements & Billing

**Document :** `33-usage-metering-entitlements-billing.md`  
**Statut :** Architecture proposée ; modèle tarifaire et fournisseurs à décider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Mesurer les ressources consommées, appliquer des droits d'usage et permettre à terme de facturer des comptes, équipes ou organisations. Cette spécification ne choisit ni prix, ni devise, ni abonnement.

## 2. Séparer trois domaines

- **Metering** mesure un événement de consommation.
- **Entitlements** décide ce qu'un compte a le droit d'utiliser et ses limites.
- **Billing** calcule une obligation financière à partir d'un catalogue/pricing versionné et d'événements de consommation validés.

L'autorisation d'utiliser une fonctionnalité ne doit pas dépendre d'un écran de facturation ; elle est évaluée côté service.

## 3. Meter events

Un événement de mesure contient : `meter_event_id`, tenant/account, subject, meter key, quantity, unit, source, timestamp, idempotency key, source job/task, pricing context ref si disponible et status. Les quantités doivent préciser leur unité : tokens entrée/sortie, secondes, images, minutes de rendu, stockage-jour, GB transférés, job count, sièges actifs, etc.

Ne pas convertir une estimation en consommation facturée sans règle explicite. Les événements doivent être dédupliqués et corrigeables par un événement d'ajustement audité, pas supprimés silencieusement.

## 4. Entitlements

Un entitlement décrit une capability, scope (personal/workspace/org), période, quantité/limite, feature flag, source d'attribution, date d'expiration et policy de dépassement. Les décisions sont mises en cache de façon courte, avec invalidation après changement de plan ou révocation.

## 5. Guardrails

Préflight des tâches coûteuses, plafonds par utilisateur/équipe/organisation, alertes de consommation et arrêt/confirmation selon politique. Une tâche déjà lancée doit avoir une politique connue en cas d'épuisement du quota. Un utilisateur doit connaître le coût estimé lorsque celui-ci est disponible, sans promesse de précision si fournisseur variable.

## 6. Billing et reconciliation

Catalogue de prix versionné, période de facturation, taxes et devises selon marchés, facture, ajustements, remboursements et rapprochement fournisseur. Garder les événements bruts et le grand livre dérivé pour audit. Le billing provider est un adaptateur ; le modèle métier ne doit pas être couplé à un seul PSP.

## 7. Abus et fraude

Détecter création anormale de comptes, jobs automatisés, usage de ressources excessif, manipulation de Meter Events, clés API compromises et boucle de workflow. Les blocages doivent être gradués et traçables.

## 8. Critères d'acceptation

- `BILL-001` Les mesures portent unité et source.
- `BILL-002` Les événements de mesure sont idempotents/dédupliqués.
- `BILL-003` Les estimations et mesures fournisseur sont distinctes.
- `BILL-004` Les entitlements sont évalués côté service.
- `BILL-005` Les quotas peuvent être appliqués par scope et période.
- `BILL-006` Les tâches coûteuses exposent une estimation quand disponible.
- `BILL-007` Les dépassements suivent une policy déclarée.
- `BILL-008` Les changements de plan sont historisés.
- `BILL-009` Les corrections de mesure sont auditées.
- `BILL-010` Le calcul de facturation est reproductible avec catalogue et événements versionnés.
- `BILL-011` La suspension d'un abonnement ne supprime pas les créations utilisateur.
- `BILL-012` Les clés API peuvent être révoquées et limitées.

## 9. Décisions ouvertes

Free/premium, abonnements, crédits, pay-as-you-go, facturation par siège ou usage, quotas initiaux, périodes, politique dépassement, remboursements, PSP, taxes, prix de modèles et niveaux d'accès.

## Garde-fous de réalisation

- Séparer mesure d'usage, droit d'accès à une capacité et facturation. Un événement de consommation n'est pas automatiquement une ligne de facture.
- Commencer par mesurer les ressources réellement consommées et appliquer des limites simples. Les plans, remises, crédits, taxation et facturation multi-entité attendent le modèle commercial et les marchés ciblés.


---

## Source : `specs/34-search-discovery-indexing.md`

# MIRACraft — Search, Discovery & Indexing

**Document :** `34-search-discovery-indexing.md`  
**Statut :** Architecture proposée ; expérience de recherche et fournisseurs à décider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Permettre de retrouver projets, documents, ressources, composants, commentaires et workflows dans un périmètre autorisé, sans exposer de données d'autres utilisateurs ou organisations.

## 2. Types de recherche

- Recherche exacte : noms, IDs, tags, extensions, codes.
- Recherche textuelle : titre, description, métadonnées et contenu explicitement indexable.
- Facettes : studio, type, propriétaire, workspace, date, statut, tags.
- Recherche sémantique : embeddings de contenus autorisés, seulement si activée et gouvernée.
- Recherche contextuelle : ressources similaires ou liées au document courant.
- Discovery : suggestions de templates, capacités et ressources publiques/partagées.

## 3. Indexation

Les domaines propriétaires émettent des événements de changement. Un indexer transforme les champs autorisés en documents d'index versionnés. Les index sont des projections, pas la source de vérité. Chaque entrée contient source ref, version, tenant scope, classification, permissions projection et timestamp.

## 4. Sécurité

Appliquer ACL au moment de la requête et vérifier l'accès réel après obtention des résultats. Une projection d'autorisation périmée ne doit pas permettre une lecture. Retirer rapidement des index les ressources supprimées ou dont l'accès est révoqué. Ne pas indexer le contenu natif complet par défaut ; chaque moteur déclare les champs exposés.

## 5. Search semantics

Documenter langue, stemming, accentuation, pluralisation, synonymes et fallback. Ne pas traduire ou normaliser silencieusement les noms de marque, IDs, code ou textes créatifs. Les résultats indiquent pertinence sans transformer un score en certitude.

## 6. Recherche sémantique

Embeddings, modèle/version, dimension, langue, source et classification sont enregistrés. Les index vectoriels sont régénérables. Un changement de modèle implique une migration et un cycle de validation. Les contenus confidentiels ne sont pas utilisés dans une indexation externe sans policy.

## 7. Critères d'acceptation

- `SRCH-001` La recherche respecte permissions et tenant.
- `SRCH-002` Les index sont reconstruisibles depuis les sources autorisées.
- `SRCH-003` Chaque document d'index référence la source et sa version.
- `SRCH-004` Une suppression/révocation retire les résultats concernés.
- `SRCH-005` Les champs indexés sont déclarés par le domaine propriétaire.
- `SRCH-006` Les résultats sont filtrables par studio, type, scope et statut.
- `SRCH-007` La recherche sémantique est opt-in et versionnée.
- `SRCH-008` Les contenus sensibles ne sont pas transmis à un service externe sans autorisation.
- `SRCH-009` Un résultat n'ouvre jamais un contenu sans revalidation du droit.
- `SRCH-010` Les erreurs d'indexation sont observables et rejouables.

## 8. Décisions ouvertes

Recherche globale MVP, facettes, langue, index local ou fournisseur, usage vectoriel, champs indexés par studio, fraîcheur, rétention et ranking.

## Garde-fous de réalisation

- Commencer avec recherche filtrée et index full-text du stockage existant. Ajouter embeddings, recherche vectorielle ou reranking uniquement si un benchmark utilisateur montre un gain mesurable.
- Appliquer les permissions à la requête et au résultat, y compris facettes, snippets, caches et suggestions.


---

## Source : `specs/35-notifications-communication.md`

# MIRACraft — Notifications & Communication

**Document :** `35-notifications-communication.md`  
**Statut :** Architecture proposée ; canaux et préférences à décider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Informer les utilisateurs des événements qui nécessitent leur attention sans transformer chaque événement technique en notification. Les domaines émettent des événements ; Notification Service applique préférences, règles, regroupement et canaux.

## 2. Catégories

- Collaboration : mention, commentaire, invitation, présence pertinente.
- Review : demande d'approbation, changement demandé, décision.
- Handoff : travail reçu, accepté, refusé ou terminé.
- Workflow : approbation humaine, échec, attente, réussite significative.
- Publishing/Delivery : artifact disponible, remise, accès et statut.
- Security : connexion inhabituelle, révocation, changement de rôle.
- Platform : maintenance, limites ou incidents nécessaires.

## 3. Modèle `Notification`

Identifiant, destinataire, tenant scope, type, priorité, titre, résumé, deep link autorisé, source event, created_at, expires_at, read_at, delivery states, grouping key et classification. Ne pas recopier le contenu confidentiel du document dans la notification ; le destinataire ouvre le document après contrôle d'accès.

## 4. Préférences

Préférences par catégorie, projet/workspace, fréquence, quiet hours, canal, mention directe et alertes critiques. Les notifications sécurité obligatoires sont distinctes des préférences marketing. Une personne doit pouvoir réduire le bruit sans rater une approbation qui bloque un workflow assigné.

## 5. Canaux

Inbox in-app en socle proposé ; email, push et intégrations externes comme adaptateurs à décider. Les retries de livraison sont limités et les états du fournisseur sont conservés. Ne pas afficher une notification comme livrée si le fournisseur n'a pas confirmé.

## 6. Digests et regroupement

Regrouper des commentaires répétés, modifications non critiques et événements liés. Préserver la priorité des mentions, approbations et incidents. Le digest doit référencer les événements d'origine et respecter l'accès courant.

## 7. Critères d'acceptation

- `NOTIF-001` Toute notification référence un événement source.
- `NOTIF-002` Les préférences sont configurables par catégorie et canal.
- `NOTIF-003` Une notification ne contourne pas les permissions du contenu lié.
- `NOTIF-004` Les mentions et tâches bloquantes sont différenciées.
- `NOTIF-005` Les doublons sont regroupés avec traçabilité.
- `NOTIF-006` Les erreurs de livraison par canal sont visibles.
- `NOTIF-007` Les quiet hours ne suppriment pas les événements critiques obligatoires.
- `NOTIF-008` Les notifications expirées suivent une politique de rétention.
- `NOTIF-009` L'état read/unread reste cohérent entre sessions.
- `NOTIF-010` Les messages n'exposent pas de données confidentielles dans l'aperçu non autorisé.

## 8. Décisions ouvertes

Inbox MVP, email/push, fournisseur, catégories obligatoires, digest, quiet hours, modèles de notification, langues et rétention.

## Garde-fous de réalisation

- Commencer par une boîte de réception in-app et les emails transactionnels indispensables. Push et intégrations de messagerie sont des adaptateurs ultérieurs.
- Les notifications ne contiennent pas le contenu confidentiel complet d'un projet ; elles renvoient vers une ressource dont l'accès est réévalué à l'ouverture.


---

## Source : `specs/36-accessibility-localization-experience-standards.md`

# MIRACraft — Accessibility, Localization & Experience Standards

**Document :** `36-accessibility-localization-experience-standards.md`  
**Statut :** Exigences proposées ; validation par audits et tests utilisateurs requise

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Garantir que shell, studios, éditeurs, assistants, collaboration et publication restent utilisables par des personnes aux capacités, langues, appareils et contextes différents. L'accessibilité ne se limite pas à l'application shell : chaque moteur doit fournir des adaptations propres à sa surface.

## 2. Processus de conception et cible d’accessibilité

La conception des parcours s’appuie sur les tâches et contextes réels des utilisateurs, conformément à l’approche de conception centrée sur l’humain décrite par ISO 9241-210:2019. Proposition : viser WCAG 2.2 niveau AA pour les parcours Web applicables, avec exceptions documentées et plan de correction. La conformité ne peut être revendiquée qu’après audit représentatif. Références : https://www.iso.org/standard/77520.html et https://www.w3.org/TR/WCAG22/.

## 3. Exigences transversales

- Navigation clavier et focus visible.
- Structure sémantique, titres, régions et noms accessibles.
- Contraste mesuré ; ne pas coder un état par la couleur seule.
- Zoom et reflow sans perte des fonctions fondamentales.
- Cibles tactiles adaptées.
- Labels et erreurs de formulaires explicites.
- Réduction des animations et contrôle du mouvement.
- Sous-titres/transcriptions pour média lorsque requis.
- Annonces accessibles pour tâches longues, changements de statut et collaboration.
- Alternatives aux interactions glisser-déposer.

## 4. Accessibilité des éditeurs spécialisés

**Graphic** : arbre des objets/calques navigable, noms d'objets, propriétés clavier, alternative à la manipulation souris et description du canvas si possible.

**Brand** : palettes décrites par nom/valeur, contrastes, hiérarchie des variantes et structure des chartes accessible.

**Product Design** : prototype navigable clavier, parcours lisible, sémantique des composants, inspection des états et simulation de réduction de mouvement.

**Animation** : commandes clavier pour timeline, alternatives aux gestes précis, pauses, scrubbing accessible et descriptions des pistes.

Chaque moteur publie ses propres limitations connues et tests.

## 5. Localisation

- Internationaliser les chaînes ; ne pas disperser les textes dans les composants.
- Supporter formats locaux date, heure, nombre, devise et unités.
- Séparer langue de l'UI, langue du document et locale du contenu.
- Prévoir RTL, direction de texte et polices adaptées.
- Ne pas supposer que le texte traduit conserve la même longueur.
- Gérer pluriels, accords, fuseaux et formats d'adresse sans concaténation fragile.
- Les documents créatifs peuvent contenir plusieurs langues indépendamment de la langue de l'interface.

## 6. Préférences et profil

Préférences utilisateur : langue UI, texte, contraste, mouvement, densité, raccourcis, formats régionaux. Les préférences d'organisation peuvent définir des valeurs par défaut, sans retirer les adaptations d'accessibilité personnelles.

## 7. Critères d'acceptation

- `A11Y-001` Les parcours critiques sont réalisables au clavier.
- `A11Y-002` Le focus est visible et géré après navigation/menus/dialogues.
- `A11Y-003` Les contrôles ont des noms accessibles.
- `A11Y-004` Les erreurs sont expliquées et associées aux champs.
- `A11Y-005` Les états ne reposent pas uniquement sur la couleur.
- `A11Y-006` Le zoom texte et reflow sont testés.
- `A11Y-007` Une préférence de réduction de mouvement est respectée.
- `A11Y-008` Les interactions canvas/timeline disposent d'alternatives quand réalisable.
- `A11Y-009` Les médias publiés supportent les métadonnées d'accessibilité pertinentes.
- `A11Y-010` Les chaînes UI sont externalisées.
- `A11Y-011` Les dates/nombres/devises sont formatés selon locale.
- `A11Y-012` RTL est traité explicitement pour les parcours déclarés compatibles.
- `A11Y-013` Les limitations connues sont documentées.
- `A11Y-014` Les parcours sont testés avec outils automatisés et revue manuelle.

## 8. Décisions ouvertes

Locale initiale et roadmap linguistique, profondeur RTL, niveau WCAG final, tests lecteurs d'écran, polices, densité UI, raccourcis et adaptations mobiles des éditeurs.

## Référentiel et limites

- WCAG 2.2 niveau AA est la cible de conception proposée pour les parcours Web concernés ; la conformité ne peut être annoncée qu'après tests automatisés, tests clavier/lecteur d'écran et audit manuel représentatif.
- Un canvas ou une timeline ne peut pas être rendu accessible par la seule présence d'un `aria-label` : prévoir arbre d'objets, propriétés lisibles, commandes clavier et alternative textuelle là où le modèle natif le permet.

## Référentiels industriels applicables

ISO 9241-210:2019 pour le processus de conception centrée sur l’humain ; WCAG 2.2 niveau AA comme cible de conception et de vérification.

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.


---

## Source : `specs/37-extension-connector-developer-ecosystem.md`

# MIRACraft — Extension, Connector & Developer Ecosystem

**Document :** `37-extension-connector-developer-ecosystem.md`  
**Statut :** Architecture d'extensibilité ; marketplace et ouverture publique non décidées

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Permettre à MIRACraft d'étendre ses capacités sans modifier le noyau, tout en gardant contrôle, sécurité, compatibilité et gouvernance. Distinguer extensions exécutables, connecteurs réseau, packs de contenu, templates et agents/configurations.

## 2. Types d'extension

- **Studio Extension** : outil ou panneau déclaré pour un studio.
- **Engine Capability Provider** : capacité supplémentaire contrôlée d'un moteur.
- **Connector** : intégration à un service externe.
- **Asset/Template Pack** : contenu sans code exécutable.
- **Workflow Node Pack** : nœuds additionnels versionnés.
- **Agent Profile** : consignes, compétences et capacités bornées.
- **Validator Pack** : règles de contrôle déclarées.

Le niveau de privilège doit être distinct par type. Un pack d'assets ne reçoit pas le droit d'exécuter du code.

## 3. Extension Manifest

Identifiant, éditeur, version, catégorie, compatibilité plateforme/studio/engine, permissions demandées, capabilities exportées, dépendances, ressources, points d'entrée, signature, provenance, licence, politique de données, statut de revue et instructions de retrait.

Les permissions demandées ne sont jamais automatiquement accordées. L'utilisateur ou l'administrateur autorisé approuve un scope explicite.

## 4. Compatibilité et versions

Compatibilité semver proposée pour les contrats publics, accompagnée d'un `capability_api_version` et `manifest_version`. Les extensions pin leurs dépendances. Une évolution breaking nécessite période de transition, migration ou blocage documenté.

## 5. Sandbox

Toute extension exécutable utilise un runtime isolé avec quotas CPU/mémoire/durée, accès réseau explicitement autorisé, APIs médiées, stockage séparé et aucune lecture directe du document ou des secrets sans permission. Les appels passent par le capability broker.

## 6. Signature et chaîne de confiance

Vérifier signature, hash, éditeur, provenance, dépendances et scan. Révoquer un package compromis, bloquer ses prochaines exécutions et fournir un plan de mitigation. Conserver version installée et état de confiance.

## 7. Connecteurs

Scopes OAuth/API minimaux, credentials dans secret manager, rotation, revocation, webhooks signés, validation SSRF et quotas. Les connecteurs n'accèdent qu'aux ressources auxquelles l'utilisateur/organisation a consenti.

## 8. Developer Experience

Proposer documentation versionnée, schémas, SDK après choix technique, exemples minimaux, sandbox de test, fixtures, lint/validation de manifest, tests conformance et environnement de publication privé avant éventuelle distribution publique.

## 9. Marketplace

Marketplace, commissions, modération, paiements, notation et distribution publique restent hors périmètre décidé. Les contrats doivent permettre un futur catalogue, sans l'imposer à la première version.

## 10. Critères d'acceptation

- `EXT-001` Chaque extension possède un manifest validable.
- `EXT-002` Les permissions demandées sont approuvées explicitement.
- `EXT-003` Le runtime applique le scope accordé.
- `EXT-004` Les extensions exécutables sont isolées.
- `EXT-005` Une extension déclare compatibilités et dépendances.
- `EXT-006` Les versions installées sont identifiables et réversibles lorsque possible.
- `EXT-007` Les connecteurs utilisent secret refs et scopes minimaux.
- `EXT-008` Les packages sont vérifiés par hash/signature/provenance.
- `EXT-009` Une extension compromise peut être révoquée.
- `EXT-010` Les actions sont attribuées à l'extension et à l'initiateur.
- `EXT-011` Les API privées non documentées ne sont pas un contrat d'extension.
- `EXT-012` Le catalogue public n'est pas requis pour utiliser les capacités internes.

## 11. Décisions ouvertes

Format manifest, runtime, APIs publiques, signature, processus de review, scopes, SDK, dépôt, marketplace, paiements, distribution privée et modèle de support.

## Garde-fous de réalisation

- Les capacités first-party enregistrées dans le code suffisent à l'extension interne initiale. Ne pas publier une API de plugins ou une marketplace avant de définir modèle de confiance, sandbox, signature, permissions, compatibilité, review et support.
- Les packs sans code, connecteurs et extensions exécutables ont des niveaux de risque distincts et ne partagent pas les mêmes permissions.


---

## Source : `specs/38-deployment-environments-release-engineering.md`

# MIRACraft — Deployment, Environments & Release Engineering

**Document :** `38-deployment-environments-release-engineering.md`  
**Statut :** Architecture de livraison proposée ; stack et fournisseur cloud non décidés

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Définir comment développer, intégrer, déployer, migrer et publier MIRACraft de manière sûre, reproductible et observable.

## 2. Environnements

- **Local** : développement isolé.
- **Development** : intégration continue des branches.
- **Preview** : validation de changements ciblés.
- **Staging** : environnement proche de la production avec données synthétiques ou masquées.
- **Production** : utilisateurs réels et données protégées.

Les credentials, données et endpoints doivent être séparés. Les données de production ne sont pas copiées en clair dans les environnements non-production.

## 3. Chaîne de livraison

1. Commit signé/identifié et revue.
2. Lint, typecheck, tests unitaires.
3. Tests de contrats, intégration et sécurité.
4. Build reproductible et création SBOM.
5. Scan d'artefacts et signature.
6. Déploiement preview/staging.
7. Validation produit et QA.
8. Migration compatible.
9. Déploiement progressif/canary si applicable.
10. Observation, décision de promotion ou rollback.

## 4. Modular monolith et extraction

La proposition initiale reste un monolithe modulaire avec frontières de domaine et ports/adapters. Un module ne devient un service séparé que si un besoin mesuré le justifie : scaling indépendant, isolation, sécurité, équipe, disponibilité ou runtime incompatible. Toute extraction doit définir API, events, ownership data, SLO, observabilité, opérations et coûts.

## 5. Feature flags et rollout

Flags pour rollout, expérimentation et kill switch. Ne pas utiliser un flag comme seul système de sécurité. Les changements de schéma suivent expand/migrate/contract lorsque possible. Les comportements incompatibles exigent migration et plan de rollback ou de restauration.

## 6. Release management

Versionner plateforme, studios, engines, manifests, schémas natifs, prompts/templates agents, validators, workflows et extensions selon leurs contrats. Un projet indique les versions de schéma et migrations appliquées. Les artefacts de release sont immuables.

## 7. CI/CD et supply chain

Accès minimal des runners, secrets à durée courte, dépendances pin, SBOM, attestations, scans, builds déterministes lorsque possible, signature et provenance. Séparer release des services et assets/statics si architecture le nécessite.

## 8. Critères d'acceptation

- `REL-001` Les environnements ont données et secrets séparés.
- `REL-002` Une release est traçable à son commit et ses dépendances.
- `REL-003` Les checks bloquants sont exécutés en CI.
- `REL-004` Les artefacts sont immuables et vérifiables.
- `REL-005` Les migrations ont stratégie de rollback/recovery.
- `REL-006` Les déploiements critiques disposent d'un plan de rollback.
- `REL-007` Les changements risqués peuvent être déployés progressivement.
- `REL-008` Les flags ne remplacent pas les permissions.
- `REL-009` Une extraction de module nécessite un ADR fondé sur des mesures.
- `REL-010` Les versions de documents natifs restent migrables.
- `REL-011` Les runners n'ont pas d'accès permanent inutile aux secrets.
- `REL-012` Les releases sont surveillées après déploiement.

## 9. Décisions ouvertes

Cloud/provider, régions, orchestration, conteneurs, CI provider, stratégie de version, disponibilité cible, canary, migrations DB, backup et rollback de documents natifs.

## Référentiels de livraison

- NIST SSDF 1.1 sert de grille de pratiques du cycle de développement sécurisé.
- CycloneDX ECMA-424 (édition 2, décembre 2025) ou SPDX peut documenter la composition logicielle ; choisir un format dans un ADR selon les outils utilisés.
- SLSA 1.2 peut guider la provenance des builds par étapes ; ne pas revendiquer un niveau SLSA sans satisfaire ses exigences et conserver les attestations.

## Référentiels industriels applicables

NIST SP 800-218 SSDF 1.1 ; SLSA 1.2 ; CycloneDX ECMA-424 (BOM).

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.


---

## Source : `specs/39-product-analytics-feedback-learning.md`

# MIRACraft — Product Analytics, Feedback & Learning

**Document :** `39-product-analytics-feedback-learning.md`  
**Statut :** Cadre proposé ; événements, mesures et politiques de données à approuver

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Comprendre l'utilisation du produit et améliorer les workflows, studios, moteurs et assistance sans surveiller de manière disproportionnée les créations privées. Distinguer analytics produit, observabilité opérationnelle, audit de sécurité et données d'entraînement.

## 2. Questions produit

- Les utilisateurs parviennent-ils à créer, modifier, récupérer et livrer leurs projets ?
- Quelles étapes des workflows créent de la friction ?
- Quels moteurs sont utilisés et sur quels types de tâches ?
- Quelles suggestions IA sont acceptées, modifiées ou rejetées ?
- Où apparaissent pertes, erreurs, abandons ou reprises ?
- Quelles fonctionnalités améliorent réellement la qualité ou le temps d'accomplissement ?

## 3. Événements d'analytics

Définir un catalogue versionné avec nom, description, acteur, tenant scope pseudonymisé, timestamp, contexte minimal, consent/policy, propriétés autorisées et rétention. Éviter contenu des prompts, texte des créations, images, noms des clients, emails et champs libres par défaut.

## 4. Mesures produit

Mesurer activation, création projet, premier succès, rétention par cohorte, fréquence d'utilisation, complétion d'un parcours, taux de sauvegarde réussie, succès d'export/livraison et friction. Les définitions de métriques doivent préciser numérateur, dénominateur, fenêtre, exclusions et segments. Pas de vanity metrics seules.

## 5. IA et apprentissage

Les événements d'acceptation/rejet/correction peuvent aider à évaluer le produit. Ils ne constituent pas automatiquement des données d'entraînement. Toute utilisation pour améliorer/entraîner des modèles doit avoir policy, base appropriée, contrôles d'accès, minimisation et mécanismes de refus/suppression selon engagements.

## 6. Feedback

Retour contextualisé sur une tâche ou un moteur, bug report, demande de fonctionnalité et entretien utilisateur. Consentement explicite pour joindre une capture ou document. Le feedback est relié à une version produit et un contexte de parcours sans exposer le document complet par défaut.

## 7. Expérimentation

Hypothèse, métrique principale, guardrails, population, durée, taille minimale raisonnable, critères d'arrêt et résultats. Les expérimentations ne doivent pas modifier des projets créatifs ou permissions sans consentement. Prévoir cohortes d'organisation pour éviter contamination.

## 8. Critères d'acceptation

- `PA-001` Analytics est distinct de l'observabilité et de l'audit.
- `PA-002` Chaque événement possède une finalité et une version.
- `PA-003` Le contenu créatif privé est exclu par défaut.
- `PA-004` Les métriques ont définitions reproductibles.
- `PA-005` Les événements d'IA ne sont pas utilisés pour entraînement implicitement.
- `PA-006` L'envoi de captures et fichiers exige une action explicite.
- `PA-007` Une expérience a métriques de succès et guardrails.
- `PA-008` Les données sont rétention/purge selon politique.
- `PA-009` Les accès analytics sont contrôlés et audités.
- `PA-010` Les analyses ne présentent pas corrélation comme causalité.

## 9. Décisions ouvertes

Outil analytique, consentement/opt-out selon juridiction, définition north-star, rétention, segmentation, expérimentation, data warehouse et éventuel programme de recherche utilisateur.

## Garde-fous de réalisation

- Commencer avec un petit dictionnaire d'événements liés aux parcours critiques. Ne pas collecter prompts, images, textes ou documents privés pour mesurer l'usage.
- Une expérimentation doit annoncer hypothèse, mesure, groupe et garde-fous ; l'analytics ne doit pas transformer une corrélation en preuve causale.


---

## Source : `specs/40-architecture-closure-implementation-readiness.md`

# MIRACraft — Architecture Closure & Implementation Readiness

**Document :** `40-architecture-closure-implementation-readiness.md`  
**Statut :** Baseline d'architecture v1.0 ; readiness de production non déclarée

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Portée de cette baseline

La version 1.0 clôt la première passe de conception des domaines transversaux et des frontières des quatre studios prioritaires, y compris la gouvernance des droits et les opérations de support/admin. Elle n'affirme pas que tous les comportements, formats, seuils, technologies, lois applicables, écrans ou algorithmes sont implémentés ou complètement spécifiés.

## 2. Ce qui est établi

- MIRACraft est une plateforme SaaS de création orientée design et assistée par IA.
- Graphic, Brand, Product Design et Animation sont les quatre studios prioritaires.
- Chaque studio conserve son moteur, son interface et son modèle natif.
- Platform Foundation fournit projets, identité, accès et ressources partagées.
- Operation System est la voie des modifications natives.
- Agent Intelligence comprend et planifie ; moteurs exécutent.
- Workflow Engine orchestre des processus durables.
- Collaboration prend en charge les usages individuels, équipes et organisations ainsi que cinq interactions retenues.
- Asset/Resource System, Design System utilisateur, Publishing/Delivery et QA sont des domaines transversaux distincts.
- Identité visuelle : OLED noir pur, couleurs chromatiques du papillon, boutons dark/light et gradient conique du logo ; paramètres exacts restent ouverts.
- L'architecture initiale est un monolithe modulaire proposé, pas un choix technique irrévocable.

## 3. Domaines désormais spécifiés

00–12 : fondations, plateforme, contrats, opérations, agents, runtime et quatre studios.  
13–16 : collaboration, ressources, design systems et identité visuelle.  
17–19 : workflow.  
20–22 : publishing et delivery.  
23–25 : QA et validation.  
26–40 : agents multi-agents, model gateway, runtime, APIs/events, données, sécurité, observabilité, metering, search, notifications, accessibilité, extensions, déploiement, analytics et préparation de l'implémentation.
41–42 : droits/licences/provenance et administration/support/trust operations.

## 4. Ce que v1.0 ne signifie pas

- Pas une architecture technique finale, ni un choix de langage/framework/base de données.
- Pas la sélection des fournisseurs de modèles IA ou cloud.
- Pas la spécification complète de tous les écrans ou contrôles UX.
- Pas la validation des formats natifs et import/export de chaque moteur.
- Pas une certification de sécurité, confidentialité ou accessibilité.
- Pas la décision du modèle tarifaire.
- Pas la validation juridique de propriété intellectuelle, licences ou traitement de données.
- Pas l'engagement de disponibilité, performance ou capacité chiffrée.
- Pas la preuve qu'un moteur fonctionne ou est déjà développé.

## 5. Décisions produit/architecture encore nécessaires

1. Off-line : consultation seule ou édition locale avec synchronisation.
2. Invités externes : compte obligatoire, guest account ou lien sécurisé.
3. Propriété : créateur, organisation ou règle configurable selon contrat.
4. Priorité et périmètre exact du MVP de chacun des quatre studios.
5. Formats natifs et formats d'interchange réellement nécessaires.
6. Règles d'import/export et fidélité par format.
7. Palette détaillée du gradient extraite du logo, stops, épaisseur et animation.
8. Typographie et présence éventuelle d'un thème clair global.
9. Niveau de conformité accessibilité cible, sous réserve d'audit.
10. Providers, modèles, budget IA, données et rétention.
11. Stack, compute, stockage, région et disponibilité.
12. SLO, RPO/RTO, quotas et modèle de support.
13. Pricing, entitlements, unités facturables et paiements.
14. Extensions : API publique, sandbox, catalogue et marketplace.
15. Analytique : métriques, consentement, rétention et utilisation de données.
16. Legal/tax/IP policies par marché et type de client.

## 6. Architecture Decision Records (ADR) requis

Avant de coder les fondations techniques, créer au minimum les ADR suivants :

- ADR-001 modular monolith boundaries and dependency rules.
- ADR-002 frontend application architecture and editor isolation.
- ADR-003 persistence, transaction model and tenant isolation.
- ADR-004 object storage, media processing and CDN.
- ADR-005 real-time collaboration protocol and document conflict strategy.
- ADR-006 operation/event log, snapshots and recovery.
- ADR-007 agent runtime, tool sandbox and model gateway.
- ADR-008 background jobs, workflow durability and queue semantics.
- ADR-009 API/event contracts and schema registry.
- ADR-010 auth, identity provider and authorization policy model.
- ADR-011 native document model strategy and migrations per engine.
- ADR-012 observability, security telemetry and audit retention.
- ADR-013 deployment regions, secrets, CI/CD and backup strategy.
- ADR-014 metering, entitlements and billing boundary.
- ADR-015 search and indexing strategy.
- ADR-016 extension runtime and trust model.
- ADR-017 rights/provenance policy service and enforcement points.
- ADR-018 privileged support access, break-glass and diagnostic data model.

Chaque ADR doit consigner contexte, options, critères, décision, conséquences, risques et statut (`proposed`, `accepted`, `superseded`).

## 7. Architecture validation gates

**Gate A — Contract integrity** : schémas, IDs, capabilities, manifests, errors et versioning cohérents.

**Gate B — Data integrity** : tenant isolation, document lifecycle, operation log, snapshots, migrations et restore.

**Gate C — Vertical slice Graphic** : ouvrir, modifier, autosave, fermer, réouvrir, undo/redo, export, permission, agent proposal et QA.

**Gate D — Cross-studio flow** : créer ressource Brand, consommer dans Product Design, réutiliser dans Graphic et transmettre un asset à Animation ; déclarer explicitement pertes/transformations.

**Gate E — Collaboration** : deux sessions, présence, opérations concurrentes, commentaire, review, révocation, reconnection et historique.

**Gate F — Production readiness** : charge, sécurité, backup restore, alerting, incident runbook, coût, conformité et support.

**Gate G — Rights & Support Trust** : Rights Preflight, licences inconnues, provenance, procédure de signalement/recours, diagnostic minimisé, accès support temporaire et audit break-glass.

Les Gates ne sont pas considérés réussis avant exécution et conservation des preuves.

## 8. Critères de clôture de l'architecture fondatrice

- `ARCH-001` Tous les domaines ont un owner et des frontières explicites.
- `ARCH-002` Chaque moteur possède un modèle natif/versioning propriétaire.
- `ARCH-003` Les modifications passent par un Operation System partagé.
- `ARCH-004` Les agents utilisent des capacités déclarées et permissions explicites.
- `ARCH-005` Les jobs, workflows, builds et validations ont des cycles de vie séparés mais corrélés.
- `ARCH-006` Les données possèdent source de vérité et classification.
- `ARCH-007` Collaboration, assets, design systems, publishing et QA ont des contrats d'intégration.
- `ARCH-008` APIs/events ont versioning, idempotence et observabilité.
- `ARCH-009` Les frontières de sécurité et isolation tenant sont explicites.
- `ARCH-010` Les points ouverts sont enregistrés et liés aux ADR/PRD.
- `ARCH-011` L'identité visuelle ne comporte aucune couleur chromatique étrangère au logo.
- `ARCH-012` Aucune conformité ou capacité technique n'est annoncée sans preuve.

## 9. Domaines complémentaires v1.0

La baseline couvre également :

- `41-ip-rights-licensing-creative-provenance.md` — droits, licences, provenance, usage et Rights Preflight.
- `42-platform-admin-support-trust-operations.md` — administration interne, support, diagnostics, break-glass, abus et recours.

Ces domaines complètent le cycle de vie des ressources et livrables, ainsi que la gouvernance de la plateforme en exploitation.

## 10. Prochaine phase proposée

Passer de la conception générale à une phase de **Product Definition + Engineering Decision** : figer les parcours et périmètres MVP, rédiger les ADR, établir les critères de performance et créer des vertical slices vérifiables. Graphic Studio peut être étudié comme candidat de premier pilote ; ce choix n'est pas encore approuvé par l'utilisateur.

## Correction de portée après audit

Cette spécification clôt une première **couverture documentaire**, pas l'architecture technique ni la readiness d'implémentation. Les 18 ADR sont des décisions candidates à instruire selon l'ordre de dépendance ; ils ne sont pas tous des prérequis à la première tranche verticale. Les sept gates s'appliquent progressivement aux capacités concernées. Voir `DECISION-REGISTER.md` et `playbooks/`.


---

## Source : `specs/41-ip-rights-licensing-creative-provenance.md`

# MIRACraft — Intellectual Property, Rights, Licensing & Creative Provenance

**Document :** `41-ip-rights-licensing-creative-provenance.md`  
**Statut :** Architecture de gouvernance proposée ; politiques juridiques par marché à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Permettre à MIRACraft de conserver et transmettre les informations relatives à l'origine, aux droits et aux conditions d'utilisation des contenus utilisés dans les projets. Le système ne décide pas à la place d'un juriste si un contenu est légalement utilisable. Il conserve les déclarations, licences, preuves et restrictions connues, et empêche qu'une information inconnue soit présentée comme une autorisation acquise.

## 2. Distinguer les notions

| Notion | Sens dans MIRACraft |
|---|---|
| Creator | Personne qui a créé ou contribué à une création |
| Rights holder | Personne/entité déclarée comme titulaire de droits |
| Account owner | Personne ou organisation administrant le compte/espace |
| Project owner | Responsable déclaré du projet dans MIRACraft |
| License | Conditions d'utilisation accordées par une source |
| Permission | Autorisation technique ou contractuelle enregistrée |
| Attribution | Mention exigée ou demandée par une licence/source |
| Provenance | Historique de l'origine et des transformations d'un élément |
| Usage context | Usage visé : privé, client, commercial, public, redistribution, etc. |

Être propriétaire d'un projet ou d'un compte ne prouve pas automatiquement la propriété des droits sur chaque image, police, modèle, texte, musique ou ressource intégrée.

## 3. Sources possibles d'un contenu

- Création native par un utilisateur.
- Import depuis un fichier fourni par l'utilisateur.
- Ressource provenant d'une bibliothèque MIRACraft.
- Ressource tierce sous licence ou autorisation.
- Ressource achetée auprès d'un fournisseur.
- Contenu généré ou transformé par un modèle IA.
- Contenu partagé par un autre membre ou une organisation.
- Contenu dérivé d'un ou plusieurs éléments sources.

La source doit être enregistrée sans inférer un statut juridique à partir du seul nom de fichier, de la présence sur Internet ou d'une sortie de modèle.

## 4. Modèle `RightsRecord`

Champs conceptuels : `rights_record_id`, `resource_id`, `resource_version_id`, `origin_type`, `creator_refs`, `rights_holder_refs`, `source_ref`, `license_ref`, `license_version_or_snapshot`, `attribution_text`, `allowed_uses`, `restricted_uses`, `territories`, `valid_from`, `valid_until`, `redistribution_allowed`, `derivative_allowed`, `commercial_use_allowed`, `embedding_allowed`, `proof_refs`, `declared_by`, `verification_status`, `reviewed_at` et `dispute_ref`.

Les champs inconnus restent `unknown` ou null selon leur sémantique ; aucune valeur positive par défaut ne doit être inventée.

## 5. Statuts de confiance

Proposition de statuts :

- `unknown` : informations insuffisantes.
- `user_asserted` : déclaration fournie par l'utilisateur, non vérifiée indépendamment.
- `evidence_attached` : pièce ou référence attachée, sans conclusion juridique automatique.
- `reviewed` : revue documentée selon une procédure interne identifiée.
- `restricted` : certains usages sont interdits ou limités.
- `expired` : autorisation/contrat arrivé à échéance selon les données enregistrées.
- `revoked` : autorisation révoquée ou retirée selon une source connue.
- `disputed` : contestation en cours ; usage à bloquer ou mettre en attente selon policy.

`reviewed` n'est pas une garantie légale universelle. La procédure et son périmètre doivent être affichés.

## 6. Provenance et lineage

Chaque dérivé doit référencer les versions de ses sources et l'opération, le moteur, le modèle ou le processeur ayant contribué à sa création. Conserver les relations `derived_from`, `transformed_by`, `embedded_in`, `licensed_from`, `imported_from` et `published_as` lorsque pertinentes.

Une transformation ne supprime pas automatiquement les restrictions héritées d'une source. Si plusieurs sources sont combinées, le résultat porte les références de toutes les sources et la politique doit résoudre les usages les plus restrictifs ou signaler un conflit.

## 7. Contenu généré par IA

Pour une génération, conserver lorsque disponibles : provider, modèle/version, date, route, paramètres significatifs, politique applicable, ressources sources référencées et avertissements fournisseur. Ne pas présenter une génération comme libre de droits, exclusive, non similaire à une œuvre existante ou juridiquement validée sans base indépendante.

L'utilisateur peut revendiquer ses contributions et fournir des preuves ; MIRACraft distingue ces déclarations des conditions imposées par les fournisseurs et de la titularité légale qui peut dépendre de la juridiction.

## 8. Licences de ressources

Les ressources de stock, polices, templates, plugins, assets tiers et fichiers importés peuvent avoir des règles différentes : attribution, nombre d'utilisateurs, usage commercial, modification, redistribution, incorporation dans un produit, usage client, durée et territoire.

Le Resource System doit pouvoir associer une licence à une version de ressource et un contexte d'utilisation. La plateforme ne doit pas supposer qu'une licence autorisant l'utilisation dans un projet autorise la redistribution du fichier source.

## 9. Rights Preflight

Avant export, publication, livraison ou partage public, le système peut construire une liste des contenus utilisés et vérifier les champs de droits connus contre le profil d'utilisation demandé.

Résultats possibles : `clear_under_declared_policy`, `warning`, `blocked`, `unknown`, `review_required`. Le résultat indique les règles vérifiées, les sources, les éléments inconnus et la date. Il ne doit pas être présenté comme un avis juridique.

Les workflows Publishing & Delivery peuvent exiger un statut minimal. Un simple clic d'acceptation ne transforme pas une licence inconnue en licence connue.

## 10. Takedown, contestation et recours

Prévoir un processus de signalement, examen, restriction temporaire proportionnée, conservation des preuves, réponse, recours et restauration si la demande est rejetée. La portée d'une action (asset, artifact, publication, compte ou organisation) doit être explicite. Les obligations légales de retrait et les délais nécessitent une politique juridique par marché.

## 11. Gouvernance et audit

Les changements de rights records, licences, attribution, restrictions, décisions de modération et exceptions sont historisés. Les accès aux documents justificatifs sont restreints. Une exception doit avoir auteur, motif, scope, durée et décideur.

## 12. Critères d'acceptation

- `RIGHTS-001` Une ressource peut avoir un RightsRecord versionné.
- `RIGHTS-002` Source, créateur déclaré et rights holder sont des notions distinctes.
- `RIGHTS-003` Une donnée inconnue n'est jamais transformée en autorisation implicite.
- `RIGHTS-004` Les droits peuvent être attachés à une version précise de ressource.
- `RIGHTS-005` Les dérivés conservent les références de provenance.
- `RIGHTS-006` Une combinaison de sources conserve toutes les dépendances connues.
- `RIGHTS-007` Les droits déclarés par l'utilisateur sont étiquetés comme tels.
- `RIGHTS-008` Les paramètres de génération et le provider sont conservés lorsque disponibles et permis.
- `RIGHTS-009` Les restrictions de redistribution sont distinctes des restrictions d'utilisation.
- `RIGHTS-010` Les licences expirées ou révoquées sont détectables.
- `RIGHTS-011` Le Rights Preflight identifie ses règles, sources et inconnues.
- `RIGHTS-012` Une sortie `unknown` ne peut pas être affichée comme clearance.
- `RIGHTS-013` Les exceptions sont limitées dans le temps et auditées.
- `RIGHTS-014` Un signalement peut être relié à une ressource ou publication précise.
- `RIGHTS-015` Un recours et sa décision sont conservés.
- `RIGHTS-016` L'export peut produire un manifeste de provenance et d'attribution.
- `RIGHTS-017` Les documents justificatifs sont protégés par permissions.
- `RIGHTS-018` Le système peut bloquer une action externe selon une policy de droits.

## 13. Décisions ouvertes

Règles juridiques par pays, rôle contractuel de MIRACraft, responsabilité des utilisateurs et organisations, politique sur les outputs IA, types de licences supportés, fournisseurs de stock/polices, niveau de vérification, procédure de retrait, délai de recours, formulaires et équipe de review.

## 14. Références internes

`14-asset-resource-management.md`, `20-22` Publishing & Delivery, `27-model-gateway-ai-governance.md`, `31-security-privacy-trust-architecture.md` et `42-platform-admin-support-trust-operations.md`.

## Référentiels de provenance et limites

- W3C PROV-O peut servir de vocabulaire d'échange pour les relations d'origine, d'activité et d'agent ; MIRACraft peut garder un modèle métier plus simple.
- C2PA Content Credentials 2.5 est pertinent lorsqu'un livrable média doit transporter des assertions de provenance signées et vérifiables. Une signature établit l'intégrité d'une assertion selon un modèle de confiance ; elle ne prouve pas automatiquement que le contenu est vrai ou que les droits sont juridiquement acquis.
- SPDX/CycloneDX sont des formats de nomenclature logicielle et de composants ; ils ne remplacent pas le RightsRecord métier des images, polices, musiques et autres médias.

## Référentiels industriels applicables

W3C PROV-O ; C2PA Content Credentials 2.5 en option pour la provenance de médias ; SPDX/CycloneDX pour la composition logicielle, non pour remplacer les droits médias.

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.


---

## Source : `specs/42-platform-admin-support-trust-operations.md`

# MIRACraft — Platform Administration, Support & Trust Operations

**Document :** `42-platform-admin-support-trust-operations.md`  
**Statut :** Architecture opérationnelle proposée ; organisation de support et politiques internes à décider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Permettre à MIRACraft d'administrer le service, accompagner les utilisateurs, traiter les incidents et gérer les abus sans créer un accès général et invisible aux créations privées. Les outils internes suivent les mêmes principes de moindre privilège, de traçabilité et d'isolation que les fonctions destinées aux clients.

## 2. Trois plans d'administration

| Plan | Acteurs | Responsabilité |
|---|---|---|
| Organization Admin | Owner/Admin d'une organisation cliente | Gérer membres, Workspaces, politiques et accès de son organisation |
| Workspace/Project Admin | Responsables autorisés d'un espace ou projet | Gérer membres, ressources, workflow et paramètres locaux |
| MIRACraft Operations Admin | Personnel interne autorisé | Opérer la plateforme, sécurité, support et service |

Les droits d'un plan ne donnent pas automatiquement accès au contenu du plan inférieur ou d'un autre tenant. L'administration technique de l'infrastructure n'est pas assimilée à un droit métier de consulter les projets.

## 3. Console d'administration interne

Modules conceptuels :

- Tenant/organization registry et état du compte.
- Membership, invitations et révocations.
- Entitlements, quotas et consommation agrégée.
- Model provider routes et politiques autorisées.
- Job/workflow health et files bloquées.
- Storage, usage, rétention et incidents de ressources.
- Connectors/extensions et révocation.
- Security events, abuse cases et takedown queue.
- Support cases et diagnostic autorisé.
- Audit log et gestion des accès privilégiés.

Toute fonction est réservée à des rôles internes explicitement définis. Les données sensibles sont masquées par défaut.

## 4. Support sans accès implicite au contenu

Le support doit pouvoir diagnostiquer principalement à partir de métadonnées techniques, traces filtrées, codes d'erreur et diagnostics fournis par l'utilisateur.

Un `DiagnosticBundle` est généré par demande explicite ou policy claire. Il liste avant envoi les éléments inclus : version application, navigateur/runtime, job IDs, erreurs, configuration non sensible et logs filtrés. Captures, documents, prompts, assets et commentaires privés ne sont jamais inclus par défaut.

## 5. Support access / break-glass

Si l'examen du contenu privé est réellement nécessaire :

1. expliquer la raison et le périmètre à l'utilisateur ;
2. obtenir le consentement explicite, sauf exception légale/sécurité documentée ;
3. attribuer un ticket, un intervenant et une durée ;
4. limiter lecture/écriture et document/tenant concernés ;
5. masquer les champs non nécessaires ;
6. journaliser les consultations et actions ;
7. révoquer automatiquement l'accès à l'expiration ;
8. rendre l'accès consultable selon la politique de transparence.

Le mode break-glass est réservé aux urgences de sécurité ou de continuité, avec motif, approbation renforcée (deux personnes lorsque possible), alerting immédiat, durée très courte et revue post-incident. Il n'est pas un moyen de support courant.

L'impersonation silencieuse est interdite. Toute session assistée doit être explicitement signalée, limitée et auditable.

## 6. Support case lifecycle

`opened → triaged → waiting_for_user | investigating → workaround_proposed → resolved → closed` avec `reopened` possible. Un case référence produit/version, tenant, sévérité, catégorie, pièces explicitement fournies, consentements, owner, timeline, resolution et postmortem si incident majeur.

## 7. Abuse & Trust Operations

Traiter spams, comptes compromis, harcèlement, partage illégal, abus de quotas, uploads malveillants, extensions dangereuses, violation de droits et contenus publics signalés. Les décisions possibles (warning, limitation, quarantine, suspension, removal) doivent être proportionnées, justifiées, révisables et alignées avec les obligations contractuelles/légales.

Ne pas appliquer une modération punitive automatique uniquement à partir d'un score IA. Les classificateurs peuvent prioriser une revue ; les actions à fort impact nécessitent une règle déterministe ou une intervention humaine selon policy.

## 8. Incident communication

Associer chaque incident client-visible à un statut, périmètre, impact, actions et heure de prochaine mise à jour si disponible. Distinguer incident confirmé, dégradation suspectée et maintenance planifiée. Les communications ne doivent pas divulguer d'informations sur d'autres tenants.

## 9. Account lifecycle et données

Prévoir procédures de fermeture, export, transfert d'espace, départ d'un membre, récupération d'accès, suppression et conservation réglementaire. Un départ d'employé ne doit pas supprimer automatiquement les créations appartenant à une organisation ; un compte personnel ne doit pas être transféré sans règle/consentement explicite.

## 10. Critères d'acceptation

- `OPS-001` Les rôles internes et rôles clients sont séparés.
- `OPS-002` L'accès administrateur technique n'accorde pas un accès contenu implicite.
- `OPS-003` Les dashboards internes masquent les données sensibles par défaut.
- `OPS-004` Un DiagnosticBundle affiche les éléments exacts avant envoi.
- `OPS-005` Les documents et prompts privés sont exclus des diagnostics par défaut.
- `OPS-006` Un accès support au contenu est limité, motivé et audité.
- `OPS-007` L'accès break-glass possède expiration et revue post-incident.
- `OPS-008` L'impersonation silencieuse est impossible.
- `OPS-009` Les sessions support sont visibles et attribuables.
- `OPS-010` Les décisions d'abuse/takedown ont une raison et un recours défini.
- `OPS-011` Un score de modèle seul ne déclenche pas une sanction à fort impact.
- `OPS-012` Les incidents exposent un statut et un périmètre vérifiables.
- `OPS-013` Les demandes d'export/suppression sont traçables.
- `OPS-014` Les actions internes sont enregistrées dans un audit séparé de l'activité créative.
- `OPS-015` Un membre quitté peut être révoqué sans détruire les contenus d'organisation.
- `OPS-016` Les procédures de support ont owner, sévérité et résolution documentés.

## 11. Décisions ouvertes

Niveaux de support, SLA, canaux et langues, effectifs/horaires, politique break-glass, consentement et exceptions légales, rétention des tickets, processus d'abuse review, modération de contenu partagé/public, procédure d'appel, support premium et statut public.

## 12. Références internes

`01-platform-foundation.md`, `13-collaboration-platform.md`, `31-security-privacy-trust-architecture.md`, `32-observability-reliability-operations.md`, `33-usage-metering-entitlements-billing.md` et `41-ip-rights-licensing-creative-provenance.md`.

## Garde-fous de réalisation

- Les rôles d'administration et les contrôles de moindre privilège doivent exister dès les premières fonctions multi-tenant. La console interne complète, le support 24/7 et les workflows d'abus avancés peuvent être livrés progressivement.
- Le mode break-glass n'est pas une permission permanente : il exige motif, scope, durée, traçabilité et revue après utilisation.


---

## Source : `specs/43-collaboration-presence-realtime-sync.md`

# MIRACraft — Collaboration : présence et édition en temps réel

**Document :** `43-collaboration-presence-realtime-sync.md`  
**Type :** Spécification de sous-domaine  
**Statut :** Dérivée de la spécification `13-collaboration-platform.md` ; périmètre architectural proposé, décisions techniques à enregistrer séparément  
**Document parent :** [`13-collaboration-platform.md`](./13-collaboration-platform.md)  
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3


**Responsable du domaine :** rôle à désigner avant implémentation

## Objet et limites

Décrire comment plusieurs personnes voient la présence des autres, éditent un même document, synchronisent les modifications et récupèrent une session après une coupure. Le document traite les interactions de présence comme des données temporaires et les modifications acceptées comme des opérations durables.

Cette spécification complète le document parent. Elle ne crée pas un service déployable distinct par défaut. Les responsabilités décrites peuvent être implémentées comme modules internes du monolithe modulaire initial. Les choix de technologie restent soumis aux ADR indiqués dans le registre des décisions.

## Contenu repris et règles de lecture

Le contenu ci-dessous est extrait de la spécification parent afin de réduire sa taille et de rendre les sujets autonomes. Les critères d'acceptation communs restent dans le document parent lorsqu'ils y sont déjà déclarés ; ils ne sont pas dupliqués ici.

## 3. Presence & Session Management

### 3.1. Presence

Le système de présence fournit des informations temporaires aux collaborateurs autorisés :

- utilisateurs présents dans un document ;
- état de connexion ;
- curseur et sélection lorsque le moteur sait les exposer ;
- zone de travail ou contexte actif ;
- indicateur de saisie ou d'activité.

Les données de présence ne constituent pas l'historique permanent du document. Elles sont éphémères et leur durée de vie doit être bornée.

### 3.2. Sessions

Le Session Management doit gérer :

- ouverture et fermeture de session collaborative ;
- reconnexion ;
- expiration ;
- changement ou révocation des permissions ;
- invalidation des sessions devenues non autorisées ;
- état des participants et des connexions.

Un utilisateur révoqué ne doit plus recevoir de mises à jour du document après prise en compte de la révocation par le système.

## 4. Realtime Collaborative Editing

### 4.1. Deux canaux logiques

**Presence Channel :** transporte les informations temporaires de présence, de curseur, de sélection et d'activité.

**Document Synchronization Channel :** transporte les opérations persistantes acceptées par le moteur et enregistrées durablement.

La séparation logique doit être conservée même si une même infrastructure de transport est utilisée.

### 4.2. Contrat de synchronisation

Chaque moteur doit déclarer via son `Studio Collaboration Adapter` :

- les types d'opérations synchronisables ;
- les règles de validation ;
- les dépendances et préconditions ;
- les opérations fusionnables ;
- les conflits possibles ;
- sa stratégie de résolution ;
- les opérations qui requièrent confirmation ou verrouillage temporaire ;
- les mécanismes de reprise et de récupération.

### 4.3. Stratégie de concurrence

**Proposition :** stratégie hybride par moteur et type d'opération. Ne pas imposer CRDT ou OT universellement.

Pour la première conception, étudier un journal d'opérations durable, un ordonnancement cohérent des changements acceptés et une résolution sémantique fournie par le moteur.

Cas à couvrir :

- modifications indépendantes pouvant être fusionnées ;
- modification concurrente de la même propriété ;
- texte édité simultanément ;
- changement d'un composant dont dépendent d'autres éléments ;
- changements concurrents dans un parcours de produit ;
- modifications de la même scène ou des mêmes images clés.

### 4.4. Soft locks

Un moteur peut demander un verrouillage temporaire souple sur un objet, un composant ou une zone sensible. Le verrou avertit les autres collaborateurs ; il ne bloque pas systématiquement toute édition.

Le moteur doit préciser quand le verrou est nécessaire, sa durée, son expiration et le comportement en cas de déconnexion.

### 4.5. Reconnexion et modifications en attente

Le système doit détecter les opérations non confirmées, reprendre une session et présenter clairement les modifications en attente ou en conflit. Aucune opération ne doit être indiquée comme durablement enregistrée avant confirmation de sa persistance.

Le mode hors ligne complet reste **à décider**. Les contrats doivent néanmoins éviter de l'exclure par construction.


---

## Source : `specs/44-collaboration-comments-review-handoff-history.md`

# MIRACraft — Collaboration : commentaires, validation et transmission

**Document :** `44-collaboration-comments-review-handoff-history.md`  
**Type :** Spécification de sous-domaine  
**Statut :** Dérivée de la spécification `13-collaboration-platform.md` ; périmètre architectural proposé, décisions techniques à enregistrer séparément  
**Document parent :** [`13-collaboration-platform.md`](./13-collaboration-platform.md)  
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3


**Responsable du domaine :** rôle à désigner avant implémentation

## Objet et limites

Décrire les interactions qui encadrent le travail partagé : commentaires ancrés dans les documents, demandes de révision, décisions d’approbation, transfert de responsabilité et historique des contributions. Les autorisations et modèles d'organisation restent définis dans le document parent.

Cette spécification complète le document parent. Elle ne crée pas un service déployable distinct par défaut. Les responsabilités décrites peuvent être implémentées comme modules internes du monolithe modulaire initial. Les choix de technologie restent soumis aux ADR indiqués dans le registre des décisions.

## Contenu repris et règles de lecture

Le contenu ci-dessous est extrait de la spécification parent afin de réduire sa taille et de rendre les sujets autonomes. Les critères d'acceptation communs restent dans le document parent lorsqu'ils y sont déjà déclarés ; ils ne sont pas dupliqués ici.

## 3. Comments & Annotations

### 3.1. Capacités

Un fil de commentaires doit prendre en charge :

- auteur et horodatage ;
- contenu et réponses ;
- mentions de collaborateurs ;
- état ouvert ou résolu ;
- cible native ;
- version ou révision de référence ;
- pièces jointes ou références de ressources si autorisées ;
- droits de lecture et de réponse.

### 3.2. Ancrage sémantique et spatial/temporel

Chaque annotation doit distinguer :

1. **Ancrage sémantique** : identifiant stable de l'objet, du composant, du nœud ou de l'élément ciblé.
2. **Ancrage spatial ou temporel** : coordonnées, zone visuelle, intervalle temporel ou position lorsque cela est pertinent.

Exemples par studio :

| Studio | Cibles potentielles |
|---|---|
| Graphic | objet, calque, artboard, zone du canvas |
| Brand | logo, variante, couleur, typographie, composant de marque |
| Product Design | écran, composant, nœud de parcours, propriété |
| Animation | scène, calque, personnage, intervalle temporel, image clé |

### 3.3. Évolution des cibles

Un déplacement ne doit pas rompre un ancrage sémantique stable. Si une cible est supprimée ou fusionnée, le commentaire est conservé et marqué comme orphelin ou à remapper. Le système ne doit pas supprimer silencieusement la discussion.

## 4. Review & Approval

### 4.1. Principe

Une revue porte sur une révision précise et immuable du document, et non sur un projet dont le contenu pourrait évoluer pendant la revue.

### 4.2. Cycle proposé

`Draft → Submitted → InReview → Approved | ChangesRequested | Rejected`

Après des changements, une nouvelle révision peut être soumise. L'approbation d'une révision ne s'étend pas automatiquement aux versions ultérieures.

### 4.3. Entités conceptuelles

`ReviewRequest` : projet, document, révision soumise, demandeur, réviseurs assignés, échéance éventuelle, statut.

`ReviewDecision` : demande, réviseur, décision, commentaires, horodatage, révision examinée.

### 4.4. Modes d'approbation à supporter

- approbation par un réviseur ;
- approbations successives ;
- approbations multiples selon une règle configurable.

Le mécanisme exact de quorum, de délégation et de validation obligatoire est **à décider** avec les besoins organisationnels.

## 5. Handoff & Work Transfer

### 5.1. Objectif

Transmettre un travail, une responsabilité, un projet ou un document entre personnes, équipes, Workspaces ou studios, en préservant la provenance, les dépendances, les permissions et les limites de conversion.

### 5.2. Types de transfert

| Mode | Comportement |
|---|---|
| `SharedReference` | Le destinataire travaille avec une ressource source partagée et toujours référencée |
| `Copy` | Une copie indépendante est créée |
| `Fork` | Une nouvelle branche de travail garde une relation avec la source |
| `CrossStudioTransfer` | Le moteur destinataire adapte la ressource ou le document à son propre modèle natif |

Ces modes sont une proposition de contrat. Leur disponibilité dépendra des capacités de chaque moteur et des autorisations.

### 5.3. Cycle proposé

`Prepared → Sent → Accepted → InProgress → Completed`

États alternatifs : `Declined`, `Cancelled`, `NeedsInformation`, `Expired`.

### 5.4. Handoff Manifest

Chaque transmission doit documenter au minimum :

- identifiant du transfert ;
- projet, document et révision source ;
- émetteur et destinataire ;
- mode de transfert ;
- ressources et dépendances incluses ;
- instructions et critères d'achèvement ;
- permissions accordées ;
- statut et horodatages ;
- pertes ou conversions éventuelles.

### 5.5. Responsabilité et propriété

La transmission d'une responsabilité ne transfère pas automatiquement la propriété juridique ou commerciale du projet. Propriété, responsabilité opérationnelle et accès doivent rester distincts.

## 6. Operation, Undo & Revision History

### 6.1. Historique à trois niveaux

| Mécanisme | Rôle |
|---|---|
| `Operation History` | Détail des opérations persistantes et attribution à leur auteur |
| `Version History` | Révisions cohérentes et récupérables du document |
| `Activity Feed` | Événements significatifs destinés aux collaborateurs |

Les événements d'audit de sécurité sont complémentaires et ne remplacent aucun de ces niveaux.

### 6.2. Undo collaboratif

L'annulation d'un utilisateur ne doit pas supprimer les modifications d'un autre collaborateur. Le moteur doit pouvoir produire une opération compensatoire ou refuser l'annulation avec une explication si l'inversion n'est plus valide.

Distinguer :

- `Undo` : inversion d'une opération éligible ;
- `Redo` : réapplication d'une opération annulée ;
- `Restore Revision` : restauration d'un état complet antérieur ;
- `Fork` : création d'une branche de travail indépendante.

### 6.3. Snapshots

Les snapshots servent à accélérer la récupération et la restauration. Leur fréquence dépend de la taille du document, du volume d'opérations et des exigences de récupération. Les règles chiffrées restent à définir.

## 7. Notifications, activité et audit

### 7.1. Notifications

Événements possibles : invitation, mention, commentaire, réponse, demande de revue, décision, handoff, partage, changement de rôle ou révocation.

Les utilisateurs devront pouvoir configurer les catégories, canaux et fréquences. Les préférences de notification ne doivent pas neutraliser les alertes de sécurité obligatoires.

### 7.2. Activity Feed

Le flux d'activité expose les changements pertinents pour l'utilisateur selon ses permissions. Il ne doit pas divulguer le contenu de ressources qu'il n'est plus autorisé à consulter.

### 7.3. Audit

Tracer notamment : changements de permissions, transfert de propriété lorsqu'il sera défini, accès sensibles, révocations, décisions d'approbation et actions d'agents. Les politiques de conservation et d'export d'audit restent à spécifier.

## 8. Collaboration des Workflow Definitions

Une Workflow Definition est un document collaboratif versionné. Selon les permissions, elle peut recevoir des commentaires, des révisions, une revue et un historique de modifications via Collaboration Platform.

Les modifications concurrentes portent sur les identifiants de nœuds, les transitions, les bindings et les propriétés structurées, pas uniquement sur les positions visuelles du canvas. Un Run est distinct de sa définition et reste attaché à une Workflow Version immuable ; les décisions humaines pendant un Run sont enregistrées comme événements ou Human Tasks, sans réécrire rétroactivement le graphe exécuté.

Voir `17-creative-workflow-automation-engine.md` et `18-creative-workflow-runtime-governance.md`.

## Intégration Quality Assurance

Les findings QA peuvent être transformés en commentaires ou tâches de revue, mais un finding technique et un commentaire humain restent deux objets distincts. Review & Approval peut exiger un Quality Report lié à la révision soumise. Une décision d'approbation ne transforme pas les contrôles échoués en `pass` ; une exception autorisée reste explicitement enregistrée. Les rapports et preuves sont soumis aux permissions de la révision et du projet.


---

## Source : `specs/45-resource-ingestion-versioning-storage.md`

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


---

## Source : `specs/46-resource-interoperability-rights-adapters.md`

# MIRACraft — Ressources : interopérabilité, droits et adapters

**Document :** `46-resource-interoperability-rights-adapters.md`  
**Type :** Spécification de sous-domaine  
**Statut :** Dérivée de la spécification `14-asset-resource-management.md` ; périmètre architectural proposé, décisions techniques à enregistrer séparément  
**Document parent :** [`14-asset-resource-management.md`](./14-asset-resource-management.md)  
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3


**Responsable du domaine :** rôle à désigner avant implémentation

## Objet et limites

Décrire comment les moteurs réutilisent ou transforment une ressource, déclarent les pertes, respectent les permissions et transmettent les informations de provenance et de droits. Aucun format natif universel ni conversion sans perte n’est présumé.

Cette spécification complète le document parent. Elle ne crée pas un service déployable distinct par défaut. Les responsabilités décrites peuvent être implémentées comme modules internes du monolithe modulaire initial. Les choix de technologie restent soumis aux ADR indiqués dans le registre des décisions.

## Contenu repris et règles de lecture

Le contenu ci-dessous est extrait de la spécification parent afin de réduire sa taille et de rendre les sujets autonomes. Les critères d'acceptation communs restent dans le document parent lorsqu'ils y sont déjà déclarés ; ils ne sont pas dupliqués ici.

## 3. Dérivation et conversion inter-studios

### 3.1. Modes de réutilisation

- **Reference :** le projet consomme une ressource partagée et versionnée.
- **Copy :** une copie indépendante est créée.
- **Derivative :** une nouvelle ressource conserve sa relation avec la source.
- **Conversion :** un moteur produit une représentation ou structure adaptée à ses capacités.
- **Embed :** une représentation est intégrée au document natif ; la relation de provenance doit rester disponible si le format le permet.

Ces modes ne sont pas interchangeables. Le contrat de chaque moteur doit expliquer les différences et les conséquences sur l'éditabilité.

### 3.2. Déclaration des pertes

Avant une conversion ou un transfert, le moteur doit pouvoir déclarer :

- propriétés conservées ;
- propriétés transformées ;
- propriétés aplaties ;
- données perdues ;
- dépendances remplacées ou non résolues ;
- fidélité estimée ou limites connues.

Ne pas afficher une conversion comme « sans perte » si elle ne conserve pas toutes les informations sémantiques du document source.

### 3.3. Exemples entre les quatre studios

**Graphic → Brand**

- Une forme ou un logo peut être référencé comme source visuelle.
- Brand peut l'intégrer dans un `Brand Asset` et créer des variantes ou règles d'usage.
- La version source reste traçable ; les règles de marque ne sont pas inférées automatiquement comme vérités sans validation.

**Brand → Graphic**

- Graphic peut consommer logos, palettes, tokens, polices et règles de marque autorisés.
- Les références de marque peuvent rester liées et afficher une notification lorsqu'une version évolue.
- Le graphiste choisit d'adopter une mise à jour, de conserver la version épinglée ou de créer une copie.

**Graphic → Animation**

- Une illustration ou un personnage peut être transmis avec ses calques, groupes et ressources disponibles.
- Animation évalue ce qui est exploitable pour le rigging et la scène.
- Les aplatissements, regroupements ou pertes de structure sont présentés avant l'acceptation du transfert.

**Brand → Product Design**

- Les tokens, typographies, logos, couleurs et composants de marque peuvent alimenter un système de design produit.
- Le Product Design Engine crée ses propres objets et liaisons de composants ; il ne modifie pas le document natif Brand.

**Product Design → Graphic**

- Des exports ou références d'écrans et de composants peuvent être utilisés dans des supports graphiques.
- Les objets convertis en images aplaties ne sont pas présentés comme des composants Product Design encore éditables.

**Animation → Graphic**

- Des images, séquences rendues, éléments de scène ou ressources sources peuvent être réutilisés selon le format exporté.
- Une séquence rendue n'est pas équivalente à la scène d'animation native.

## 4. Contrat `Resource Adapter` des moteurs

Chaque moteur expose un adaptateur permettant au Resource Management System de connaître ses besoins et ses capacités.

### 4.1. Capacités requises

Le contrat doit déclarer :

- identifiants et version du moteur ;
- types de ressources consommés et publiés ;
- formats et versions acceptés ;
- représentations préférées pour l'aperçu et l'édition ;
- opérations de validation et de normalisation ;
- capacités de référence, d'incorporation, de copie et de dérivation ;
- règles de gestion de versions et mises à jour ;
- dépendances nécessaires au rendu et à l'export ;
- capacité à produire des miniatures, proxies ou aperçus ;
- limitations et pertes connues lors des conversions.

### 4.2. Interface conceptuelle

```text
ResourceAdapter
├── describeCapabilities()
├── validateResource(resource, version)
├── resolveRepresentation(resource, version, purpose)
├── importResource(resource, version, options)
├── exportResource(nativeObject, options)
├── createDerivative(source, transform)
├── enumerateDependencies(document)
├── resolveDependencies(document)
├── compareResourceVersions(from, to)
└── assessUpdateImpact(document, resourceUpdate)
```

Les noms sont conceptuels. Ils ne constituent pas une API imposée ni un choix de langage.

### 4.3. Responsabilités du moteur

Le moteur reste responsable de la signification métier de la ressource, de sa compatibilité réelle avec le document natif, de la conversion sémantique et de l'application d'une mise à jour à son document.

Le Resource Management System gère l'identité, les versions, les droits, le stockage, les références, les représentations et le graphe de dépendances.

## 5. Droits, confidentialité et sécurité des ressources

### 5.1. Permissions distinctes

Le modèle d'accès doit pouvoir distinguer au minimum :

- découvrir une ressource ;
- lire ses métadonnées ;
- voir un aperçu ;
- télécharger le contenu source ;
- utiliser ou référencer la ressource dans un document ;
- modifier les métadonnées ;
- créer une nouvelle version ;
- partager ou transférer ;
- archiver ou supprimer.

Les autorisations effectives dépendent du sujet, du périmètre, de la ressource, du projet consommateur et des politiques applicables.

### 5.2. Fichiers non fiables

Les fichiers importés sont des entrées non fiables. Le pipeline doit appliquer des contrôles adaptés au format et ne pas exécuter de contenu actif lors de la simple prévisualisation. Les archives, documents avec macros, polices, SVG et formats complexes exigent des règles spécifiques.

### 5.3. Données privées et métadonnées sensibles

Certaines métadonnées peuvent révéler des informations privées (auteur, emplacement, EXIF, noms internes, chemins ou commentaires). Le pipeline doit définir ce qui est conservé, visible, supprimé ou expurgé selon le type et les préférences applicables.

### 5.4. Agents IA

Un agent ne peut rechercher, lire, télécharger ou utiliser que les ressources accessibles à l'utilisateur ou au processus initiateur et explicitement autorisées pour la tâche. Les contenus des ressources sont des données, pas des instructions de gouvernance. Les métadonnées de provenance et de droits ne doivent pas être ignorées par l'agent.

## 6. Scénarios de validation transversaux

### 6.1. Bibliothèque personnelle vers projet

Un créateur importe une image, vérifie ses métadonnées, l'organise dans sa bibliothèque puis la référence dans un projet Graphic. Le projet conserve la version utilisée. Le renommage de l'asset ne casse pas la référence.

### 6.2. Brand vers Product Design

Un Brand Designer publie une nouvelle version d'une palette et de tokens typographiques. Un projet Product Design utilise la version précédente. Le système détecte la nouvelle version, montre les consommateurs concernés et propose une mise à jour contrôlée ; aucune interface ne change automatiquement avant validation du moteur ou du concepteur.

### 6.3. Graphic vers Animation

Un illustrateur transmet un personnage composé de plusieurs calques. Animation inspecte les éléments et dépendances disponibles, indique les éléments conservés et les transformations requises, puis crée une structure exploitable pour le rigging. Le document Graphic source demeure inchangé.

### 6.4. Police avec droits inconnus

Une police importée ne possède pas d'information de licence vérifiable. MIRACraft conserve le statut `Unknown` ou `NeedsReview`, rend l'information visible et applique la politique définie pour son utilisation dans un livrable partagé ou public. Le système ne déclare pas la police libre d'utilisation.

### 6.5. Suppression d'une ressource référencée

Un utilisateur demande la suppression d'une image encore utilisée par deux projets. Le système identifie les références, explique les conséquences et propose archivage, remplacement ou détachement selon ses permissions. Les projets ne perdent pas l'image sans action explicite.

## 7. Utilisation des ressources par les workflows

Un workflow manipule les ressources par identifiants et références de versions explicites, et non par chemins physiques de stockage ni par copie implicite des blobs. Chaque étape qui consomme ou publie une ressource doit déclarer les permissions, versions, représentations, provenance et droits requis.

Une transformation ou dérivation de ressource passe par le Resource Adapter du moteur et le Resource Processing Pipeline lorsque nécessaire. Un changement de version ne met pas silencieusement à jour les consommateurs. Les références aux ressources dans un Workflow Run doivent rester résolubles ou être signalées comme manquantes/restreintes.

Voir les spécifications 17 et 19 pour les artifacts et les flux inter-studios.

## 8. Droits et provenance dans les exports et livraisons

Lorsqu'une ressource est incluse dans un Artifact Build ou un Package, son identifiant, sa version, sa provenance et les métadonnées de droits connus doivent être résolus et référencés. Le système distingue explicitement droits déclarés, restrictions connues et statut inconnu.

Une ressource dont les droits sont inconnus ne doit pas être présentée comme libre de droits. Le Preflight Validator peut signaler, bloquer ou exiger une confirmation selon la politique de l'espace. L'inclusion d'une ressource dans un package ne transfère pas ses droits juridiques au destinataire.

Le Publishing & Delivery System consomme les données du Resource Management System sans devenir propriétaire de leurs métadonnées de provenance. Voir les spécifications 20 à 22.

## Intégration Quality Validation

Les validators peuvent vérifier la disponibilité, l'intégrité, les versions, les représentations, la provenance et les métadonnées de droits d'une ressource. Ils doivent distinguer `unknown`, `missing`, `restricted`, `expired` et `valid` selon les données disponibles. Une métadonnée présente ne constitue pas une certification juridique. Une mise à jour de ressource doit identifier les documents consommateurs et déclencher les validations pertinentes sans modifier silencieusement leurs références épinglées.


---

## Source : `specs/47-design-system-component-authoring.md`

# MIRACraft — Design Systems : modèle et création de composants

**Document :** `47-design-system-component-authoring.md`  
**Type :** Spécification de sous-domaine  
**Statut :** Dérivée de la spécification `15-design-system-component-management.md` ; périmètre architectural proposé, décisions techniques à enregistrer séparément  
**Document parent :** [`15-design-system-component-management.md`](./15-design-system-component-management.md)  
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3


**Responsable du domaine :** rôle à désigner avant implémentation

## Objet et limites

Décrire comment les utilisateurs définissent des composants réutilisables, leur structure, leurs propriétés, variantes, états, slots et règles de mise en page. Le format de tokens et le modèle de composants sont distincts ; le format DTCG ne définit pas à lui seul un système complet de composants.

Cette spécification complète le document parent. Elle ne crée pas un service déployable distinct par défaut. Les responsabilités décrites peuvent être implémentées comme modules internes du monolithe modulaire initial. Les choix de technologie restent soumis aux ADR indiqués dans le registre des décisions.

## Contenu repris et règles de lecture

Le contenu ci-dessous est extrait de la spécification parent afin de réduire sa taille et de rendre les sujets autonomes. Les critères d'acceptation communs restent dans le document parent lorsqu'ils y sont déjà déclarés ; ils ne sont pas dupliqués ici.

## 3. Component Definition Model

### 3.1. Structure minimale

Une définition de composant doit déclarer :

- identifiant et nom stables ;
- description et catégorie ;
- version de schéma ;
- structure interne sous forme de Component Parts ;
- propriétés typées et valeurs par défaut ;
- axes de variantes et valeurs autorisées ;
- états et transitions applicables ;
- slots et contraintes de contenu ;
- règles de layout et contraintes ;
- références de tokens et ressources ;
- règles d'accessibilité ;
- documentation et exemples ;
- compatibilité moteur/studio ;
- statut et provenance.

### 3.2. Component Parts et arbre de composition

Les composants peuvent être composés de parties internes et de sous-composants. Chaque partie doit posséder un identifiant stable lorsque des commentaires, des overrides, des tests ou des liaisons de propriétés doivent la cibler.

L'arbre doit être validé contre les règles de composition : types de slots, enfants autorisés, limites d'imbrication, dépendances et éventuelles contraintes cycliques.

### 3.3. Propriétés

Chaque propriété déclare au minimum :

- nom et identifiant ;
- type ;
- valeur par défaut ;
- caractère requis ou facultatif ;
- valeurs autorisées ou bornes ;
- visibilité dans l'inspecteur ;
- éventuelle liaison à un token ;
- comportement lors d'une migration.

Types de propriétés proposés : texte, booléen, nombre, dimension, couleur, enum, référence de ressource, token, slot, contenu, action déclarative et propriété composée.

Les propriétés interactives ne doivent pas permettre l'exécution arbitraire de code non contrôlé dans un document.

### 3.4. Variantes

Les variantes sont définies par des axes nommés, et non par des copies indépendantes :

```text
Button
├── size: compact | regular | large
├── emphasis: primary | secondary | tertiary
├── surface: dark | light
└── icon: none | leading | trailing | icon-only
```

Cet exemple décrit un composant utilisateur générique. Il ne définit pas les boutons internes de MIRACraft : leurs règles sont dans `16-miracraft-visual-foundation.md`.

Les combinaisons invalides doivent être détectées. Le système ne doit pas générer toutes les combinaisons possibles si certaines sont interdites.

### 3.5. États

Les états sont distincts des variantes : `default`, `hover`, `pressed`, `focus`, `disabled`, `loading`, `selected`, `error` ou états propres au composant.

Chaque état doit déclarer sa condition d'entrée, son comportement, ses effets visuels et sa sémantique d'accessibilité. Les états ne doivent pas être indiqués par la seule couleur.

### 3.6. Slots

Un slot expose une zone contrôlée où l'instance peut recevoir un contenu, une ressource ou un sous-composant autorisé. Il déclare les types acceptés, cardinalités et règles de fallback.

### 3.7. Component Instance

Une instance doit conserver :

- l'identifiant de définition ;
- la release ou version de définition utilisée ;
- les valeurs des propriétés ;
- les variantes sélectionnées ;
- les overrides locaux autorisés ;
- les liaisons de tokens ;
- les références de parties internes nécessaires ;
- l'état de migration éventuel.

Une instance ne doit pas perdre silencieusement ses liens lorsqu'une définition est mise à jour.

## 4. Layout, responsive et contraintes

Proposition d'architecture : le système doit pouvoir décrire les contraintes utiles à un composant sans imposer le même moteur de layout à tous les studios.

Il peut déclarer :

- règles d'alignement et de distribution ;
- dimensions fixes, minimales ou maximales ;
- contraintes de redimensionnement ;
- comportement de contenu ;
- règles de wrapping ;
- breakpoints ou conditions de conteneur ;
- contraintes de composition et d'imbrication.

Product Design peut interpréter ces règles dans son moteur d'interface. Graphic peut en interpréter une partie pour des éléments de composition. Animation peut consommer des dimensions et styles compatibles. Chaque adapter indique ce qu'il prend en charge.

Aucune liste universelle de breakpoints n'est encore imposée.

## 5. Accessibilité et qualité des composants

Les définitions doivent pouvoir documenter :

- rôle sémantique ;
- nom accessible ;
- ordre de focus ;
- comportement clavier ;
- états perceptibles ;
- contraintes de contraste ;
- alternatives aux informations uniquement chromatiques ;
- réduction des mouvements ;
- taille minimale des cibles lorsque pertinente.

Le système peut fournir des validations automatiques, mais il doit distinguer :

1. règle vérifiée automatiquement ;
2. avertissement nécessitant un jugement ;
3. propriété non vérifiable par le moteur.

Il ne doit jamais déclarer une conformité complète sur la base d'un contrôle partiel.

## 6. Component Preview & Validation

Un composant doit pouvoir être prévisualisé :

- avec différentes propriétés ;
- dans chaque variante et état ;
- dans les modes disponibles ;
- à différentes tailles et contraintes ;
- avec les contenus de slots représentatifs ;
- avec les dépendances résolues ou manquantes clairement signalées.

Le Preview Runtime doit être isolé du document de production. Tester une variante ne doit pas modifier les instances réelles.

Les validations doivent couvrir les types, tokens, propriétés, slots, cycles de composition, dépendances, règles d'accessibilité déclarées et compatibilité des adapters.

## 7. Modèles d'exemple

### 7.1. Token

```json
{
  "id": "token_color_surface_primary",
  "name": "surface.primary",
  "type": "color",
  "value": "#FFFFFF",
  "group": "surface",
  "description": "Surface principale du produit utilisateur",
  "status": "draft"
}
```

Cet exemple appartient à un Design System utilisateur fictif. Il ne définit pas la palette MIRACraft et n'autorise pas l'ajout de cette couleur à l'identité de la plateforme.

### 7.2. Component Definition

```json
{
  "id": "component_button",
  "name": "Button",
  "schema_version": 1,
  "properties": [
    {"id": "label", "type": "string", "required": true},
    {"id": "disabled", "type": "boolean", "default": false}
  ],
  "variant_axes": {
    "size": ["compact", "regular", "large"],
    "emphasis": ["primary", "secondary"]
  },
  "states": ["default", "hover", "pressed", "focus", "disabled"],
  "slots": ["leading", "trailing"],
  "token_bindings": ["button.surface", "button.text", "button.border"]
}
```

Ce schéma est illustratif. Le contrat final doit être validé avec les adapters et le modèle natif de Product Design.

## 8. Exigences de qualité

Le système doit garantir :

- identité stable des tokens, définitions et instances ;
- résolution déterministe des alias et modes ;
- typage et validation des propriétés ;
- détection des cycles et références cassées ;
- releases immuables ;
- compatibilité de schémas documentée ;
- détection d'impact des changements ;
- migrations explicites et récupérables ;
- aperçu isolé des documents de production ;
- provenance et permissions conservées ;
- déclarations honnêtes des capacités de chaque adapter.


---

## Source : `specs/48-design-system-library-release-integration.md`

# MIRACraft — Design Systems : bibliothèques, versions et intégrations

**Document :** `48-design-system-library-release-integration.md`  
**Type :** Spécification de sous-domaine  
**Statut :** Dérivée de la spécification `15-design-system-component-management.md` ; périmètre architectural proposé, décisions techniques à enregistrer séparément  
**Document parent :** [`15-design-system-component-management.md`](./15-design-system-component-management.md)  
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3


**Responsable du domaine :** rôle à désigner avant implémentation

## Objet et limites

Décrire comment les systèmes de design sont partagés, publiés, versionnés, consommés par les quatre studios, modifiés sans casser leurs utilisateurs et exportés. Une bibliothèque versionnée ne devient pas un magasin public ou une marketplace par défaut.

Cette spécification complète le document parent. Elle ne crée pas un service déployable distinct par défaut. Les responsabilités décrites peuvent être implémentées comme modules internes du monolithe modulaire initial. Les choix de technologie restent soumis aux ADR indiqués dans le registre des décisions.

## Contenu repris et règles de lecture

Le contenu ci-dessous est extrait de la spécification parent afin de réduire sa taille et de rendre les sujets autonomes. Les critères d'acceptation communs restent dans le document parent lorsqu'ils y sont déjà déclarés ; ils ne sont pas dupliqués ici.

## 3. Bibliothèques et publication

Les bibliothèques peuvent être personnelles, liées à un projet, à un Workspace ou à une organisation. Une bibliothèque peut exposer des tokens seuls, des composants seuls ou un ensemble cohérent.

Cycle de vie proposé :

`Draft → In Review → Published → Deprecated → Archived`

Une publication crée une release immuable. Les consommateurs peuvent :

- épingler une release précise ;
- suivre une branche de release selon une politique explicite ;
- différer une mise à jour ;
- accepter une migration proposée ;
- détacher une instance si le moteur autorise cette opération.

Les consommateurs ne sont jamais modifiés silencieusement par une publication.

### 3.1. Versioning

Proposition : utiliser un versioning sémantique pour les releases, sous réserve d'une politique de compatibilité :

- major : rupture de compatibilité ou migration nécessaire ;
- minor : ajout compatible ;
- patch : correction ne modifiant pas le contrat consommateur.

Un changement visuel peut être techniquement compatible tout en étant significatif pour l'utilisateur. Le changelog doit donc distinguer compatibilité structurelle et impact visuel.

## 4. Dépendances et propagation des changements

Le système maintient un graphe entre :

- tokens et alias ;
- composants et parties ;
- variantes et slots ;
- ressources ;
- bibliothèques et releases ;
- instances et documents natifs ;
- écrans, prototypes et règles associées lorsque le moteur expose ces relations.

Lorsqu'une source change, MIRACraft doit identifier les consommateurs et classer l'impact : compatible, visuel, comportemental, structurel ou bloquant.

Une MigrationPlan doit présenter :

- version source et version cible ;
- consommateurs affectés ;
- changements proposés ;
- propriétés à convertir ;
- éléments supprimés ou renommés ;
- erreurs ou pertes potentielles ;
- possibilité de rollback ;
- validation requise.

Les politiques sont configurables : rester épinglé, proposer une migration, appliquer après validation ou détacher. Aucune mise à jour destructive n'est automatique.

## 5. Intégration avec les quatre studios

### 5.1. Brand Studio

Brand Studio reste propriétaire du Brand Identity System. Il peut publier des valeurs sélectionnées vers un User-Created Design System : palette, rôles de couleurs, typographies, motifs, logos et ressources. La publication est explicite et conserve la provenance.

Un système de marque peut fournir plusieurs identités ou sous-marques. Le Design System consommateur décide comment mapper ces valeurs à ses tokens sémantiques.

### 5.2. Product Design Studio

Product Design est le principal environnement de composition et de consommation des composants d'interface. Il relie les exigences, flows, écrans, instances de composants, prototypes et versions du Design System.

Une mise à jour de composant doit permettre d'identifier les écrans et prototypes affectés, d'afficher les différences et de valider la migration.

### 5.3. Graphic Studio

Graphic peut consommer des tokens, styles typographiques, palettes, ressources et composants compatibles. Il garde la structure de ses documents, calques, objets, tracés et règles de composition. L'adapter doit déclarer les propriétés qu'il peut interpréter et celles qu'il ignore.

### 5.4. Animation Studio

Animation peut consommer des ressources, styles, couleurs, typographies et composants visuels compatibles. Les rigs, scènes, timelines, keyframes et transitions restent natifs au moteur. Un composant d'interface interactif n'est pas automatiquement un objet d'animation.

## 6. Contrat d'intégration des moteurs

Chaque adapter de studio doit déclarer :

- types de tokens consommables ;
- catégories de composants prises en charge ;
- propriétés interprétées ;
- variantes et états reconnus ;
- slots et règles de composition supportés ;
- limitations d'import et d'export ;
- transformations avec ou sans perte ;
- règles d'identité stable des instances ;
- validations propres au moteur.

L'absence d'une capacité doit être explicite. Un adapter ne doit pas prétendre prendre en charge un composant s'il ne peut en préserver les propriétés essentielles.

## 7. Opérations et capacités exposées

Exemples de capacités :

- `design-system.create` ;
- `design-system.token.create/update/alias` ;
- `design-system.mode.create/update` ;
- `design-system.component.create/update` ;
- `design-system.component.variant.add` ;
- `design-system.component.preview` ;
- `design-system.component.validate` ;
- `design-system.library.create` ;
- `design-system.library.release` ;
- `design-system.dependency.inspect` ;
- `design-system.migration.propose/validate/apply` ;
- `design-system.instance.detach` ;
- `design-system.export`.

Chaque opération déclare permissions, préconditions, validation, effets sur les dépendances, stratégie d'annulation et événement d'audit.

Les agents peuvent proposer ou effectuer ces opérations uniquement dans le cadre de leurs permissions. Une publication, migration globale ou suppression d'une définition doit respecter la politique d'approbation configurée.

## 8. Collaboration et gouvernance

Le domaine réutilise la Collaboration Platform : membres, rôles, commentaires, revue, validation, historique, notifications et partage.

Les permissions doivent distinguer au minimum :

- lire le système ;
- utiliser une bibliothèque ;
- créer une branche de travail ;
- modifier les sources ;
- demander une revue ;
- approuver ;
- publier une release ;
- administrer les permissions ;
- déprécier ou retirer une bibliothèque.

Utiliser un composant ne donne pas automatiquement le droit de modifier sa définition source. Les releases publiées sont identifiables, et leurs changements de licence ou de disponibilité doivent déclencher une analyse d'impact.

## 9. Import, export et code handoff

Le domaine doit permettre l'import/export via des adapters. Les formats seront sélectionnés sur la base des besoins et de tests de fidélité ; aucun format externe unique n'est imposé dans cette phase.

Tout import doit signaler :

- propriétés non reconnues ;
- tokens manquants ;
- références externes non disponibles ;
- composants convertis en éléments non éditables ;
- pertes de comportement ou de structure.

Le code handoff est une sortie possible, pas la source de vérité du Design System. Les documents natifs et leurs contrats structurés restent la référence. Les cibles de génération et leur niveau de fidélité sont à décider.

## 10. Sécurité et droits

- Contrôler l'accès au niveau du système, de la bibliothèque, de la release et de la définition si nécessaire.
- Séparer les bibliothèques des organisations.
- Ne pas exposer les tokens ou ressources référencées sans permission.
- Conserver licences, auteurs et provenance lorsqu'ils sont disponibles.
- Valider les imports et isoler tout comportement exécutable provenant de sources externes.
- Auditer publications, changements de permission, migrations et retraits.
- Préserver les documents consommateurs en cas de retrait d'une bibliothèque : signaler les dépendances et appliquer une politique de rétention explicite.

## 12. Utilisation des Design Systems dans les workflows

Les workflows peuvent consommer des tokens, composants, bibliothèques et releases publiées par Design System & Component Management. Une étape doit référencer une release précise ou une politique explicite de résolution ; elle ne doit pas consommer silencieusement une version courante qui changerait pendant l'exécution.

La publication d'une release de Design System peut produire un événement utilisable comme trigger. Toute migration ou mise à jour d'un projet consommateur passe par le moteur concerné, l'Operation System et, lorsque requis, une validation humaine. Le Workflow Engine ne modifie pas directement les définitions de tokens ou de composants.

## 13. Publication des Design System Releases dans les livrables

Un export ou package qui utilise des tokens, composants ou bibliothèques externes doit référencer les releases exactes utilisées. Les releases immuables servent à reconstruire ou expliquer le livrable et à identifier les dépendances qui doivent être incluses, converties ou laissées comme références.

Un package de handoff peut inclure une release ou une représentation consommable du Design System lorsque les permissions et licences l'autorisent. La livraison d'un rendu visuel n'accorde pas automatiquement le droit de redistribuer la bibliothèque source ou ses composants. Voir les spécifications 20 à 22.

## Intégration Quality Assurance

Les Design Systems utilisateurs exposent des règles validables : références de tokens, valeurs typées, contraintes de composants, variantes, états, slots, dépendances et compatibilité de releases. Le QA peut détecter les références invalides, les overrides non autorisés, les composants obsolètes ou les incohérences par rapport aux règles explicites. Les jugements sur la beauté ou la qualité intrinsèque d'un système restent hors d'une certification automatique. Les palettes des utilisateurs restent libres ; les règles chromatiques OLED/logo s'appliquent uniquement au Platform Design System de MIRACraft.


---

## Source : `specs/49-workflow-designer-and-authoring.md`

# MIRACraft — Workflow Designer et création assistée

**Document :** `49-workflow-designer-and-authoring.md`  
**Type :** Spécification de sous-domaine  
**Statut :** Spécification complémentaire ; décisions techniques ouvertes selon les ADR liés  
**Document parent :** [`17-creative-workflow-automation-engine.md`](./17-creative-workflow-automation-engine.md)  
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3


**Responsable du domaine :** rôle à désigner avant implémentation

## Objet et limites

Définir l’expérience et les règles qui permettent à un utilisateur de créer, modifier, réutiliser et partager un workflow, avec assistance IA facultative. L’éditeur visuel reste un moyen d’éditer un modèle de workflow typé ; il ne devient pas un langage de programmation général.

Ce document précise un sous-domaine. Il ne signifie pas qu'il doit être déployé comme un service indépendant. L'implémentation initiale peut rester un module du monolithe modulaire tant qu'une mesure ne justifie pas une séparation. Les critères d'acceptation restent dans le document parent, sauf mention contraire.

## Dépendances

Voir le document parent, les contrats d'API/événements applicables et les ADR du `DECISION-REGISTER.md`.

## Contenu détaillé

## 6. Workflow Designer — expérience fonctionnelle

### 6.1 Capacités attendues

Le Workflow Designer permet de :

- créer une définition vide ou partir d'un template ;
- sélectionner des nœuds dans un catalogue filtrable ;
- relier les étapes et configurer les transitions ;
- configurer triggers, entrées, sorties et bindings ;
- consulter les schémas d'entrée/sortie d'une capacité ;
- définir branches, attentes, erreurs, reprises et approbations ;
- valider statiquement le graphe ;
- visualiser les dépendances entre studios et services ;
- exécuter un test contrôlé ou un dry run lorsque les étapes le permettent ;
- publier une version immuable ;
- consulter les Runs et inspecter les résultats étape par étape.

### 6.2 Vue graphique et vues détaillées

La vue canvas présente le graphe et ses transitions. Un panneau de propriétés permet de configurer le nœud sélectionné. Une vue structurée peut exposer les entrées, mappings, règles et erreurs sans imposer de modifier le graphe visuel.

La lisibilité et la compréhension doivent rester prioritaires sur l'accumulation de nœuds ou d'effets visuels.

### 6.3 Validation avant publication

Une définition ne peut être publiée si elle contient une erreur bloquante : binding incompatible, capacité indisponible, permission manquante, cycle non borné, trigger invalide ou chemin de sortie non géré.

Les avertissements non bloquants doivent être affichés et justifiés. Les erreurs doivent identifier le nœud, le champ et la cause.

### 6.4 Dry Run et test

Le dry run permet de valider les mappings et le contrôle de flux sans exécuter les effets irréversibles. Si un nœud n'est pas simulable, le système l'indique clairement.

Un test réel utilise un environnement, des projets et des ressources explicitement choisis. Il ne doit pas envoyer des notifications externes ou publier des livrables en production sans confirmation prévue par la politique.

### 6.5 Debugging

L'utilisateur peut inspecter pour chaque étape : état, durée, tentative, entrées masquées selon les permissions, sorties, erreurs, logs utiles, coûts et opérations associées.

Les secrets, données privées non nécessaires et contenus sensibles ne doivent pas apparaître dans les traces de diagnostic.

## 7. Templates, réutilisation et partage

Les workflows peuvent être :

- personnels ;
- partagés au sein d'un Workspace ;
- publiés pour une organisation ;
- proposés comme templates réutilisables ;
- éventuellement distribués dans un catalogue ou marketplace à l'avenir.

Un template ne transporte pas les secrets ou autorisations de son créateur. Lorsqu'il est importé, ses connexions, credentials, ressources et scopes sont reconfigurés par le nouvel utilisateur ou administrateur.

Une sous-partie de workflow peut être encapsulée dans un Subworkflow versionné. Les dépendances de version doivent être visibles.

La publication d'un Workflow Version est immuable. Toute modification crée une nouvelle version. Un Run en cours reste attaché à la version avec laquelle il a démarré.

## 8. AI-assisted Workflow Design

### 8.1 Usages autorisés

Agent Intelligence peut :

- transformer un brief en brouillon de workflow ;
- proposer l'ordre des étapes ;
- recommander des capacités compatibles ;
- préparer des mappings ;
- détecter des étapes manquantes ou des risques ;
- expliquer une erreur ou un échec ;
- proposer une version modifiée à partir d'un workflow existant.

### 8.2 Limites

- L'agent ne publie pas silencieusement un workflow.
- L'agent ne peut pas ajouter une capacité non déclarée par un moteur ou service.
- L'agent ne peut pas contourner les permissions ou les validations.
- L'agent ne doit pas rendre un workflow plus permissif que la politique de l'organisation.
- Toute modification d'une définition existante passe par la collaboration et le versioning de cette définition.
- Les nœuds générés doivent être validés comme les nœuds créés manuellement.

### 8.3 Explication et provenance

Le système doit pouvoir indiquer quelles étapes ont été suggérées par l'IA, quelles décisions ont été modifiées par l'utilisateur et quelle version a été publiée. L'origine IA n'accorde pas de privilège particulier.


---

## Source : `specs/50-publishing-data-lifecycle-governance.md`

# MIRACraft — Publishing : données, cycle de vie et gouvernance

**Document :** `50-publishing-data-lifecycle-governance.md`  
**Type :** Spécification de sous-domaine  
**Statut :** Spécification complémentaire ; décisions techniques ouvertes selon les ADR liés  
**Document parent :** [`20-publishing-delivery-foundation.md`](./20-publishing-delivery-foundation.md)  
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3


**Responsable du domaine :** rôle à désigner avant implémentation

## Objet et limites

Décrire les enregistrements, les états et les contrôles nécessaires pour préparer et remettre des livrables. La production des fichiers reste dans les profils et moteurs d’export ; les destinations et leurs connecteurs restent dans la spécification 22.

Ce document précise un sous-domaine. Il ne signifie pas qu'il doit être déployé comme un service indépendant. L'implémentation initiale peut rester un module du monolithe modulaire tant qu'une mesure ne justifie pas une séparation. Les critères d'acceptation restent dans le document parent, sauf mention contraire.

## Dépendances

Voir le document parent, les contrats d'API/événements applicables et les ADR du `DECISION-REGISTER.md`.

## Contenu détaillé

## 5. Modèle conceptuel des données

### 5.1 OutputProfile

Un profil déclare comment un moteur ou un système prépare une sortie.

Champs conceptuels :

- `profile_id`, `profile_version_id` ;
- `studio_id`, `engine_id` et version compatible ;
- nom, description et catégorie d'usage ;
- schéma des paramètres ;
- formats ou types d'outputs demandés ;
- contraintes dimensionnelles, temporelles ou de qualité lorsqu'elles s'appliquent ;
- dépendances requises ;
- contrôles preflight associés ;
- déclaration de fidélité et limites ;
- statut, propriétaire, scope et permissions.

Une version publiée d'un profil est immuable. Modifier un profil produit une nouvelle version.

### 5.2 PreflightReport

Le rapport est lié à une demande, une révision source, un profil et un ensemble de versions de dépendances.

Il contient :

- état global : `passed`, `passed_with_warnings` ou `blocked` ;
- contrôles exécutés et versions des validateurs ;
- erreurs bloquantes ;
- avertissements ;
- recommandations et actions possibles ;
- références aux ressources ou objets concernés ;
- date et identité de l'initiateur ;
- identifiants de corrélation.

Un rapport est un résultat de contrôle à un instant donné ; il ne garantit pas que les entrées ne changeront jamais. Un nouveau build doit réévaluer ses préconditions.

### 5.3 ArtifactBuild

Un build doit posséder au minimum :

- `build_id`, `project_id`, `document_id`, `studio_id` ;
- `source_revision_id` ;
- `profile_version_id` ;
- versions du moteur, renderer et processeurs pertinents ;
- références épinglées vers les dépendances ;
- paramètres normalisés ;
- demandeur et acteur d'exécution ;
- état, progression lorsque disponible, timestamps ;
- `preflight_report_id` ;
- artifacts produits ;
- avertissements, erreurs, logs expurgés et coûts éventuels ;
- idempotency key et correlation ID.

Un build doit pouvoir être retracé jusqu'aux entrées exactes qui l'ont produit.

### 5.4 Artifact

Un artifact est une sortie immuable référencée par un identifiant logique.

Métadonnées conceptuelles :

- `artifact_id`, `artifact_type`, MIME type si applicable ;
- taille, checksum et algorithme de checksum ;
- emplacement physique opaque ;
- build source et ordre dans le package ;
- métadonnées techniques déclarées ;
- classification et sensibilité ;
- date de création et politique de rétention ;
- provenance et droits connus hérités ou déclarés ;
- état de disponibilité.

L'URL ou le chemin temporaire de téléchargement n'est pas l'identifiant de l'artifact et ne doit pas devenir public par défaut.

### 5.5 PackageManifest

Un package contient une liste explicite d'artifacts et de métadonnées.

Le manifeste précise :

- package ID et version ;
- projet et révisions sources ;
- fichiers inclus et chemins logiques ;
- checksums ;
- ressources et versions référencées ;
- profils et versions de build ;
- notices de droits et attribution disponibles ;
- éléments omis, convertis ou aplatis ;
- instructions ou readme éventuel ;
- règles d'accès et de rétention.

Le package ne doit pas inclure les secrets, les données internes non autorisées ou les fichiers temporaires par défaut.

### 5.6 Publication et PublicationRelease

`Publication` représente la relation durable entre un contenu et une destination. `PublicationRelease` représente une version immuable publiée.

Une release référence :

- artifacts/package exacts ;
- publication et destination ;
- visibilité et métadonnées ;
- build et révision source ;
- état déclaré par le connecteur ;
- identifiant distant fourni par la destination ;
- dates, acteur et audit ;
- avertissements et limites de retrait.

Une nouvelle mise à jour crée une nouvelle release ou une nouvelle version distante selon les capacités de la destination. Le système ne suppose pas que toutes les destinations supportent les versions ou le rollback.

### 5.7 Delivery et DeliveryItem

`Delivery` représente une remise à des destinataires identifiés.

Il référence :

- projet ou contexte source ;
- émetteur ;
- destinataires et leurs scopes d'accès ;
- package/artifacts exacts ;
- révision source ;
- date d'envoi et date d'expiration éventuelle ;
- restrictions de consultation et téléchargement ;
- état de remise et accusés disponibles ;
- commentaires ou décisions éventuels ;
- preuve d'audit.

`DeliveryItem` référence chaque artifact, format, version et autorisation incluse dans la remise.

La propriété légale des créations et le transfert des droits ne sont jamais déduits du simple fait de livrer un fichier.

## 6. Parcours et cycles de vie

### 6.1 Export

1. L'utilisateur choisit un projet/document et une révision.
2. Il sélectionne un profil et les paramètres disponibles.
3. Le système résout les ressources et versions dépendantes.
4. Le Preflight Validator produit un rapport.
5. L'utilisateur traite les blocages et examine les avertissements.
6. Le build est lancé via le moteur et le Background Execution Runtime.
7. Les artifacts sont vérifiés, enregistrés et exposés selon les permissions.
8. L'utilisateur télécharge ou réutilise les résultats.

### 6.2 Publication

1. Sélection d'un artifact/package déjà construit ou demande d'un nouveau build.
2. Choix d'une destination autorisée et de sa visibilité.
3. Vérification des capacités, droits, politiques et contraintes de la destination.
4. Prévisualisation de la publication et confirmation requise.
5. Envoi via le Destination Adapter.
6. Enregistrement de l'identifiant distant et du résultat.
7. Suivi de la publication, de ses versions, mises à jour et possibilités de retrait.

### 6.3 Delivery

1. Sélection des livrables et des révisions exactes.
2. Définition du ou des destinataires.
3. Choix des éléments accessibles : aperçu, téléchargement, package ou document éditable si autorisé.
4. Application des permissions, restrictions et éventuelles dates d'expiration.
5. Preflight et création du package.
6. Confirmation de remise.
7. Envoi de l'accès ou du package.
8. Suivi des événements : envoyé, consulté, téléchargé, accepté ou refusé, uniquement si ces états sont vérifiables.
9. Mise à jour, expiration ou révocation selon les règles et capacités disponibles.

### 6.4 États proposés

**ArtifactBuild :** `queued`, `preflighting`, `blocked`, `building`, `packaging`, `succeeded`, `partial`, `failed`, `cancel_requested`, `cancelled`, `expired`.

**Publication :** `draft`, `preflight`, `ready`, `publishing`, `published`, `update_pending`, `failed`, `withdraw_requested`, `withdrawn`, `unknown_remote_state`.

**Delivery :** `draft`, `preflight`, `ready`, `sending`, `sent`, `partially_sent`, `viewed`, `downloaded`, `accepted`, `changes_requested`, `rejected`, `expired`, `revocation_requested`, `revoked`, `failed`.

Les états `viewed`, `downloaded`, `accepted` et `revoked` ne peuvent être utilisés que si le canal ou la destination fournit une preuve suffisante. L'ouverture d'un lien ne prouve pas que le contenu a été lu ou accepté.

## 7. Sécurité, droits et gouvernance

- Permissions distinctes pour créer un export, exécuter un build, télécharger, publier, livrer, modifier une publication et retirer un contenu.
- Revalidation des droits sur le projet, le document, les ressources, les Design System releases et la destination au moment de chaque action sensible.
- Respect des scopes de Workspace, organisation, projet et destinataire.
- Les secrets de destination sont conservés dans un service de secrets et uniquement référencés par identifiant opaque.
- Aucun secret, token, credential ou URL signée durable ne doit être inscrit dans un package, export, log, template ou rapport.
- Les destinations externes sont accessibles via des connecteurs approuvés avec allowlist, authentification, protection contre SSRF, anti-rejeu et limites de débit.
- Les téléchargements utilisent des accès temporaires ou médiés, soumis aux permissions, sans exposer les emplacements physiques.
- Les informations de droits inconnues restent explicitement inconnues ; un administrateur peut exiger une preuve ou bloquer une publication selon la politique de son espace.
- Les actions publiques ou externes doivent afficher leur audience et demander une confirmation selon la politique.
- Les notifications et reçus ne doivent pas révéler à d'autres membres des liens privés ou métadonnées auxquelles ils n'ont pas accès.
- Le système doit pouvoir auditer qui a demandé, approuvé, construit, publié, livré, consulté ou retiré un contenu lorsque l'information est disponible.

## Quality Report et Preflight

Publishing & Delivery peut exiger un Quality Report lié à la révision source avant un build, une publication ou une livraison. Cette exigence ne fusionne pas le QA avec le Preflight : le Quality Report évalue la création selon un profil ; le Preflight vérifie l'adéquation technique de l'export, de ses dépendances et de la destination. Les deux résultats doivent rester consultables séparément et être rattachés aux révisions exactes.


---

## Source : `specs/51-platform-technical-stack.md`

# MIRACraft — Socle technique et frontières d'exécution

**Document :** `51-platform-technical-stack.md`  
**Statut :** Supabase retenu dans le périmètre ADR-028 ; frameworks et moteurs soumis aux ADR/POC  
**Revue documentaire :** 2026-12-03 — révision technique v1.7  
**Type :** Spécification technique de plateforme  
**Décisions liées :** ADR-019, ADR-028, ADR-030

## 1. But

Définir un socle Web-first capable de servir quatre studios spécialisés, en réutilisant Supabase pour les services backend communs et en séparant le rendu créatif des opérations serveur courtes.

## 2. Décisions et propositions

### Décisions prises par le propriétaire

- Supabase est le backend managé principal pour Auth, PostgreSQL, RLS, Storage, Realtime, Edge Functions et Queues/pgmq, dans les limites de l'ADR-028.
- La première plateforme est le Web.
- Capacitor viendra ensuite uniquement pour iOS et Android.
- Electron est différé pour le client desktop.

### Propositions qui restent à prouver

- React + TypeScript + Vite pour l'application Web et le shell des studios.
- CanvasKit/Skia comme candidat de rendu Graphic.
- Paper.js comme candidat de géométrie vectorielle.
- PixiJS comme candidat de preview Animation.
- libvips/Sharp et FFmpeg dans des workers conteneurisés.
- React Flow pour les diagrammes et parcours Product Design.
- Penpot intégré ou éditeur UI natif pour les écrans et prototypes.

Une technologie n'est pas acceptée simplement parce qu'elle apparaît dans cette spécification. Les ADR et POC déterminent les décisions finales.

## 3. Architecture logique

```text
WEB APP — React + TypeScript + Vite (candidats)
  ├── Shared Application Shell
  ├── Graphic Studio
  ├── Brand Studio
  ├── Animation Studio
  └── Product Design Studio
          │
          └── Supabase JS client + publishable key
                    │
                    ▼
SUPABASE — backend managé retenu
  ├── Auth
  ├── PostgreSQL + RLS + SQL/RPC + migrations
  ├── Storage
  ├── Realtime: Broadcast + Presence
  ├── Edge Functions: actions courtes
  └── Queues / pgmq: dispatch des traitements
                    │
                    ▼
WORKERS SÉPARÉS — ajoutés selon les besoins
  ├── Image worker: libvips/Sharp
  ├── Render worker: documents, PDF, exports
  ├── Video worker: FFmpeg et muxing
  └── AI/ML worker: segmentation ou calcul spécialisé
```

Ce diagramme définit des responsabilités, pas un nombre imposé de services. Un premier worker conteneurisé peut traiter plusieurs familles de jobs avec des limites CPU/RAM distinctes. Séparer les workers uniquement lorsque les dépendances, charges ou exigences d'isolation le justifient.

## 4. Socle applicatif

| Couche | Technologie | Statut et responsabilité |
|---|---|---|
| Application Web | React + TypeScript + Vite | Proposition pour le shell et les éditeurs ; ADR-019/POC à conclure |
| Client backend | `@supabase/supabase-js` | Intégration Auth, Data API, Storage et Realtime |
| Authentification | Supabase Auth | Retenu dans ADR-028 |
| Base de données | Supabase PostgreSQL | Retenu dans ADR-028 |
| Autorisation | RLS + tables MIRACraft de membership/access | Exigence de sécurité, test obligatoire |
| Stockage | Supabase Storage | Retenu dans ADR-028 ; versions métier gérées par MIRACraft |
| Temps réel | Supabase Realtime | Retenu comme transport initial ; flux de collaboration à mesurer |
| Fonctions serveur | Supabase Edge Functions | Retenu pour les actions compatibles avec les limites du runtime |
| File | Supabase Queues/pgmq | Retenue dans le périmètre ADR-028 ; workers idempotents obligatoires |
| Traitements lourds | Workers conteneurisés externes | Nécessaires pour rendu, média, vidéo et calcul spécialisé |
| Mobile ultérieur | Capacitor | Décision de plateforme : iOS et Android après validation Web |
| Desktop ultérieur | Electron | Différé après Web et mobile |

NestJS, Drizzle, BullMQ et Valkey ne sont pas le socle initial. Ils peuvent être réévalués uniquement si un besoin mesuré dépasse les capacités retenues ou si un service spécialisé devient nécessaire.

## 5. Supabase : frontières à respecter

### 5.1 Auth, clés et RLS

- Le client Web utilise une clé publishable `sb_publishable_…` et le JWT utilisateur.
- Une clé secret `sb_secret_…` reste côté serveur et ne doit jamais entrer dans un bundle navigateur ou mobile.
- Les clés `sb_publishable_…` et `sb_secret_…` constituent le modèle de clés à utiliser pour les nouveaux environnements. Les clés legacy `anon` et `service_role` restent un sujet de migration documenté par Supabase ; ne pas créer de nouvelles intégrations dépendantes de ces anciennes clés.
- `sb_publishable_…` est publique et s'utilise côté client avec le JWT de session utilisateur. `sb_secret_…` est une clé serveur privilégiée qui contourne RLS : elle ne doit jamais apparaître dans le navigateur, Capacitor, Electron, une variable `VITE_`/`NEXT_PUBLIC_`, un log ou un artefact distribué.
- Dans les Edge Functions utilisant les nouvelles clés, les clés de projet sont transmises dans l'en-tête `apikey`, pas comme `Authorization: Bearer`. Pour les fonctions utilisateur, utiliser `@supabase/server` avec `auth: 'user'` ; pour les appels machine/serveur, `auth: 'secret'` uniquement lorsqu'un accès privilégié est réellement nécessaire. Si `verify_jwt = false` est utilisé avec les nouvelles clés, le wrapper `@supabase/server` ou une validation applicative explicite doit obligatoirement protéger chaque fonction ; ne jamais désactiver la vérification sans remettre une authentification dans le handler.
- Toute table exposée via la Data API doit avoir RLS et des privilèges minimaux.
- Les entités `Organization`, `Workspace`, `Team`, `Membership`, `Project` et `AccessGrant` restent des modèles MIRACraft. Le rôle ne doit pas être déduit d'un champ libre modifiable par l'utilisateur.
- Les schémas internes non destinés au client ne sont pas exposés à la Data API.
- Ne jamais utiliser `user_metadata` pour l'autorisation ; l'utilisateur peut la modifier. `app_metadata` est géré côté serveur, mais les claims JWT ne sont pas instantanément rafraîchis après un changement de rôle. Pour les révocations sensibles, relire la membership en base.
- RLS et GRANT Data API sont testés séparément. Toute table exposée est protégée par RLS ; les vues exposées utilisent `security_invoker = true` sur PostgreSQL 15+.
- Les politiques UPDATE utilisent `USING` + `WITH CHECK`. Les fonctions `SECURITY DEFINER` sont rares, dans un schéma non exposé, avec `search_path` fixé et noms de schémas qualifiés.
- Les politiques Storage pour `upsert` demandent INSERT, SELECT et UPDATE ; tester séparément upload initial et remplacement.

### 5.2 Base et migrations

PostgreSQL conserve les données métier structurées : projets, documents, opérations, révisions, permissions, commentaires, reviews, jobs et métadonnées de ressources. Les documents natifs utilisent des schémas versionnés propres aux moteurs ; ils ne sont pas aplatis dans un modèle universel.

Les migrations SQL versionnées via Supabase CLI constituent la source de vérité. `supabase init` crée `config.jsonc` avec CLI 3.4.0+ ; `config.toml` reste valide pour les projets existants. La version CLI doit être épinglée dans le dépôt et la CI. Le Dashboard ne doit pas devenir une deuxième source de schéma. Générer les types TypeScript à partir du schéma et tester les migrations localement avant staging.

### 5.3 Edge Functions et authentification des handlers

Utiliser Edge Functions pour les actions serveur courtes : webhooks, appels fournisseur, vérification d'accès, création de jobs, génération de liens temporaires et orchestration légère.

Pour les nouvelles clés publishable/secret, préférer le SDK officiel `@supabase/server` dans les Edge Functions : `withSupabase({ auth: 'user' }, handler)` pour une action appelée par une personne connectée ; `withSupabase({ auth: 'secret' }, handler)` pour une fonction appelée par un worker ou un backend de confiance. Le contexte utilisateur fournit un client soumis à RLS ; le contexte secret fournit un client privilégié qui contourne RLS.

La configuration `verify_jwt = false` est nécessaire dans le parcours documenté des nouvelles clés, car le contrôle intégré historique comprend les anciennes clés JWT, pas le nouveau format. Cette valeur ne constitue pas une authentification : chaque fonction doit être enveloppée par `@supabase/server` avec le bon mode `auth`, ou par une validation applicative équivalente explicitement testée. Les clés de projet sont envoyées dans `apikey` ; le JWT de session utilisateur reste le jeton d'identité lorsqu'une fonction agit au nom d'un utilisateur. Les variables `SUPABASE_PUBLISHABLE_KEYS` et `SUPABASE_SECRET_KEYS` sont des objets JSON indexés par nom, pas de simples chaînes.

Ne pas utiliser `sb_secret_…` systématiquement pour les workers : il contourne RLS et accorde un pouvoir élevé. Le POC doit justifier chaque utilisation privilégiée ; si un worker n'a besoin que d'un sous-ensemble d'actions, préférer des RPC/contrats restreints et un contrôle serveur explicite.

Les limites hébergées documentées au 3 décembre 2026 comprennent 256 MB de mémoire, 2 secondes de CPU par isolate et un temps mural maximum de 150 s sur Free / 400 s sur les plans payants. Les fonctions Node nécessitant le multithreading, notamment libvips/Sharp, ne sont pas prises en charge dans cet environnement. Ces limites excluent le rendu principal, l'encodage vidéo, le traitement photo lourd et l'inférence GPU des Edge Functions.

### 5.4 Realtime

- Presence sert aux états temporaires des collaborateurs et à la présence dans un document ; ne pas y stocker l'historique.
- Broadcast sert aux curseurs, sélections, événements collaboratifs à diffuser et notifications de révision sur des canaux privés autorisés.
- Postgres Changes peut servir aux changements de tables moins fréquents ; ne pas l'utiliser par défaut pour chaque mouvement de curseur ou modification à haute fréquence.
- Les opérations confirmées et les révisions restent durables dans PostgreSQL. Un message Realtime n'est jamais une preuve de sauvegarde.
- Si le POC montre que Broadcast ne suffit pas pour une édition continue complexe, évaluer un serveur de collaboration spécialisé derrière le contrat commun avant d'imposer CRDT/OT à tous les moteurs.

### 5.5 Storage et versions

Les binaires restent dans Supabase Storage ; PostgreSQL conserve les IDs, métadonnées, empreintes, références de version et dépendances. Utiliser des chemins immuables par version métier (`asset_id/version_id/original.ext`). Utiliser TUS/resumable pour les fichiers supérieurs à environ 6 MB ou sur réseau instable.

Ne pas dépendre du versioning S3 Supabase comme système de version métier : la documentation consultée indique que le protocole S3 ne prend pas actuellement en charge ses sémantiques de versioning, et le versioning objet reste soumis à des limites de disponibilité.

Les URLs signées sont des jetons bearer : une URL déjà créée n'est pas révocable individuellement et peut rester utilisable jusqu'à expiration ; les réponses en cache CDN doivent aussi être prises en compte. Le TTL et `cacheControl` doivent être adaptés à la sensibilité, et les URLs signées ne sont pas conservées comme identifiants permanents dans les documents.

### 5.6 Queues et workers

Supabase Queues/pgmq transporte les références de jobs. La table métier `jobs` reste la source de l'état, du progrès et du résultat. Les messages peuvent redevenir visibles après expiration de leur fenêtre de visibilité si le worker ne les acquitte pas ; chaque worker doit donc être idempotent.

Le message transporte un `job_id`, une clé d'idempotence et des références à une révision et des ressources immuables. Le worker vérifie les autorisations nécessaires, produit un artifact, persiste son état et acquitte/ archive le message après le commit métier.

## 6. Organisation des données

Modèle logique à confirmer par migrations et POC RLS :

- `public` : vues ou tables explicitement exposées via Data API ;
- `app` : utilisateurs applicatifs, organisations, workspaces, teams et memberships ;
- `creative` : projets, documents, opérations, révisions et snapshots ;
- `assets` : ressources, versions, représentations et dépendances ;
- `collaboration` : commentaires, reviews, handoffs et présence persistante si nécessaire ;
- `jobs` : état métier des traitements ;
- `audit` : événements de sécurité et actions privilégiées.

Ces noms sont une proposition de découpage logique, pas une obligation de créer plusieurs schémas si le POC montre que cela complique inutilement RLS et migrations.

## 7. Frontières de calcul

| Type de travail | Exemples | Runtime proposé |
|---|---|---|
| Interaction immédiate | Canvas, sélection, zoom, preview | Navigateur et GPU local selon capacités |
| Action serveur courte | Autoriser une commande, webhook, création de job | SQL/RPC ou Edge Function |
| Traitement image CPU | Miniature, conversion, proxy, tuiles | Worker libvips/Sharp conteneurisé |
| Rendu documentaire | PDF, export haute résolution | Worker de rendu dédié si nécessaire |
| Rendu vidéo | Montage, encodage, muxing | Worker FFmpeg isolé |
| IA/ML lourde | Segmentation, traitement image/vidéo | Worker CPU/GPU ou fournisseur externe derrière adapter |
| Temps réel | Présence, curseurs, événements de document | Supabase Realtime, puis serveur dédié si preuve nécessaire |

## 8. Plateformes

1. Web d'abord : application utilisable dans les navigateurs cibles, sans runtime natif obligatoire.
2. Mobile ensuite : Capacitor pour iOS et Android ; plugins Swift/Kotlin uniquement pour les accès natifs qui le nécessitent.
3. Desktop plus tard : Electron ; activer isolation de contexte, sandbox, Node Integration désactivée dans le renderer et IPC restreint.

Le moteur doit détecter les capacités WebGL2, WebGPU, WebCodecs, mémoire et codecs. Il ne doit jamais supposer que la même capacité existe sur tous les navigateurs, WebViews ou appareils.

## 9. Critères d'acceptation

- `PLT-001` Un client non authentifié ne lit aucune donnée privée.
- `PLT-002` Un membre accède uniquement aux ressources autorisées de ses espaces.
- `PLT-003` Un non-membre ne peut lire ni les tables, ni les objets Storage, ni les canaux Realtime privés d'une autre organisation.
- `PLT-004` Une clé secret ne se trouve dans aucun bundle client ni log.
- `PLT-005` Les migrations versionnées reproduisent le même schéma local et staging.
- `PLT-006` Un job relu ou rejoué ne produit pas deux artifacts métier.
- `PLT-007` Une Edge Function ne réalise pas de rendu lourd ou d'encodage vidéo.
- `PLT-008` La révocation d'un membre bloque les nouveaux accès authentifiés ; les limites des liens signés préexistants sont documentées et testées.
- `PLT-009` Les événements Realtime ne transportent ni blobs privés ni secrets.
- `PLT-010` Les coûts, latences, erreurs et volumes Storage/Realtime/Queues sont mesurés avant montée en charge.
- `PLT-011` Le worker reprend après interruption et termine ou signale explicitement le job.
- `PLT-012` Le Web fonctionne sans Capacitor ni Electron.

## 10. Références primaires

- Supabase secure data et clés : https://supabase.com/docs/guides/database/secure-data
- Migration publishable/secret keys : https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
- Supabase Edge Function limits : https://supabase.com/docs/guides/functions/limits
- RLS : https://supabase.com/docs/guides/database/postgres/row-level-security
- Realtime Broadcast vs Postgres Changes : https://supabase.com/docs/guides/realtime/subscribing-to-database-changes
- Supabase Queues / pgmq : https://supabase.com/docs/guides/queues/pgmq
- Storage S3 compatibility : https://supabase.com/docs/guides/storage/s3/compatibility
- Resumable uploads : https://supabase.com/docs/guides/storage/uploads/resumable-uploads
- Storage signed URLs : https://supabase.com/docs/guides/storage/serving/downloads
- Storage Smart CDN : https://supabase.com/docs/guides/storage/cdn/smart-cdn

---

**Limite :** le choix Supabase est retenu par l'utilisateur dans le périmètre ADR-028. Les performances, quotas, coûts, régions, coûts de stockage et capacité Realtime adaptés à MIRACraft doivent être établis par POC sur le plan et les régions effectivement sélectionnés.

## Sources Supabase

- New API keys and Edge Function auth (`@supabase/server`) : https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
- Edge Function limits : https://supabase.com/docs/guides/functions/limits


---

## Source : `specs/52-graphic-engine-technical-design.md`

# MIRACraft — Architecture technique du Graphic Engine

**Document :** `52-graphic-engine-technical-design.md`  
**Statut :** Architecture cible détaillée ; renderer et composants soumis aux POC  
**Revue documentaire :** 2026-12-03 — révision technique v1.7  
**Type :** Spécification technique de moteur créatif  
**Parent canonique :** `06-graphic-engine.md`  
**Décisions liées :** ADR-019, ADR-028, ADR-029, ADR-030

## 1. Mission et ambition

Construire un studio visuel capable de couvrir à terme la composition graphique, le dessin vectoriel, la conception de logos, les documents éditoriaux et la retouche photo non destructive. Les créations cibles comprennent flyers, affiches, cartes, CV, brochures, posts/carrousels sociaux, présentations, illustrations, logos et documents multipages.

L'ambition à long terme est de réunir l'étendue de capacités de Photoshop et Illustrator dans un environnement pilotable simplement par un agent. Cela ne signifie pas que CanvasKit, Fabric ou une autre bibliothèque fournit cette parité ; MIRACraft doit construire les modèles, outils et workflows manquants et les prouver par étapes.

## 2. Principe directeur : document natif indépendant du renderer

`GraphicDocument` est la source de vérité. Il ne doit pas dépendre du format interne de Fabric.js, Paper.js, PixiJS ou CanvasKit.

Le document comprend au minimum :

- metadata : ID, version de schéma, unités, dimensions, espace colorimétrique, profil de sortie et métadonnées ;
- pages/artboards : formats, orientation, marges, fonds et ordre ;
- groupes et calques : hiérarchie, visibilité, verrouillage et ordre d'empilement ;
- objets vectoriels : formes, paths, compound paths, symboles, contours, remplissages et dégradés ;
- objets typographiques : texte, styles de caractères/paragraphes, alignements, fontes et texte sur chemin lorsque pris en charge ;
- objets raster : référence d'asset, crop, transformation, résolution source et paramètres de rendu ;
- masques : clipping, opacité et masques raster/vectoriels ;
- pile d'effets : filtres et ajustements ordonnés, paramétrables et non destructifs ;
- références de ressources : ID et version immuable des images, fontes, symboles et autres dépendances.

Les IDs des objets sont stables et générés indépendamment de leur position. Les transformations sont en coordonnées document ; le zoom, le pan, la sélection et les poignées appartiennent à l'état de l'éditeur et ne modifient pas le contenu natif.

## 3. Graphe de scène spatial typé

Un arbre hiérarchique est adapté à la composition spatiale. Il ne faut pas utiliser un type générique de « nœud » pour tout concept créatif.

| Famille | Exemples de types natifs |
|---|---|
| Conteneurs | `Document`, `Page`, `Artboard`, `Layer`, `Group` |
| Vectoriel | `Shape`, `Path`, `CompoundPath`, `Symbol`, `SymbolInstance` |
| Typographie | `TextFrame`, `TextRun`, `ParagraphStyle`, `TextOnPath` |
| Raster | `Image`, `RasterRegion`, `TextureReference` |
| Relations/traitements | `ClipMask`, `OpacityMask`, `AdjustmentLayer`, `EffectStack` |

Les masques et effets peuvent être des relations typées plutôt que des calques de dessin. Les personnages, os, rigs, poses, caméras, pistes et timelines appartiennent à Animation et référencent les objets graphiques par ID ; ils ne sont pas ajoutés à `GraphicDocument` comme des calques ordinaires.

Les présentations conservent un document `SlideDeckDocument` spécifique : diapositives, ordre, masters/layouts et objets graphiques réutilisés. Elles ne sont pas un simple grand artboard.

## 4. Sous-systèmes de l'éditeur

| Sous-système | Ce qu'il doit faire | Bibliothèque candidate |
|---|---|---|
| Document Model | Valider, migrer et sérialiser le modèle natif | Code MIRACraft + schémas versionnés |
| Scene/Composition Graph | Résoudre hiérarchie, transformations et dépendances visuelles | Code MIRACraft |
| Interaction Layer | Sélection, poignées, outils, raccourcis, snapping et hit testing | Code MIRACraft ; Fabric en comparatif seulement |
| Vector Geometry | Paths Bézier, édition de points, union/intersection/soustraction | Paper.js en POC ; PathOps via binding seulement si prouvé |
| Renderer | Dessiner paths, texte, images, masques et effets | CanvasKit/Skia candidat principal du POC |
| Raster/Photo Pipeline | Filtres, masques, blending, proxy, tuiles et export source | Code MIRACraft + libvips dans worker |
| Typography | Font loading, shaping, mesure, paragraphes et fallback | API navigateur/Skia évaluées ; HarfBuzz si un besoin démontré |
| Export | PNG/JPEG/WebP, SVG, PDF et PPTX via modèles spécifiques | Exporters MIRACraft + PptxGenJS candidat |

## 5. Choix de rendu : ce que les bibliothèques font réellement

### 5.1 CanvasKit / Skia — candidat principal du POC

CanvasKit est une compilation WebAssembly de Skia. La documentation officielle décrit une surface WebGL liée à un canvas HTML, ainsi que des APIs de dessin pour paths, texte, images et paint.

CanvasKit n'est pas un éditeur professionnel : il ne fournit pas le document MIRACraft, les calques métier, l'interface d'outils, la sélection, le hit testing, l'historique, l'Operation System, la collaboration, les profils de documents ou le pipeline complet d'export. Ces capacités appartiennent à MIRACraft.

Le premier POC cible WebGL2. WebGPU n’est pas un prérequis de production pour CanvasKit ; il ne sera retenu que si le binding et le chemin matériel de la version ciblée le démontrent. WebGPU/Graphite ne sera pas un prérequis. Les objets WASM créés par `new` ou certaines fonctions `make*` doivent être libérés explicitement ; le POC mesure les fuites et la durée de vie de mémoire.

### 5.2 Paper.js — candidat pour les paths

Paper.js expose des opérations de chemin documentées : `unite`, `intersect`, `subtract`, `exclude` et `divide`, ainsi que l'édition de segments Bézier. Il est candidat pour les opérations booléennes de logos et la géométrie vectorielle.

Paper.js ne devient pas le document natif ni le renderer global. Les conversions entre son modèle et les paths MIRACraft doivent préserver la géométrie, les règles de remplissage et les courbes utiles.

### 5.3 Fabric.js — comparatif de l'interaction

Fabric.js fournit une surface objet/canvas, des transformations et des capacités d'import/export. Il sera comparé pour la couche d'interaction et le coût d'un éditeur initial. Il ne sera pas empilé automatiquement avec CanvasKit ; le POC décidera si son apport justifie un deuxième modèle ou si une interaction MIRACraft est préférable.

### 5.4 PixiJS — pas le renderer Graphic par défaut

PixiJS est candidat pour le preview d'Animation et les scènes 2D animées. Sa documentation v8 recommande WebGL/WebGL2 en production et indique WebGPU comme expérimental. Il ne remplace pas la géométrie précise des logos, l'éditeur vectoriel ni le modèle photo Graphic.

### 5.5 PathOps et SkSL

Skia expose PathOps en C++ (union, intersection, différence, XOR). Cela ne prouve pas que ces appels sont disponibles dans le binding JavaScript CanvasKit ciblé. Le POC doit vérifier les APIs exposées sur la version verrouillée ; sinon, Paper.js ou un binding WASM minimal est comparé.

SkSL est le langage de shaders de Skia. La disponibilité des runtime effects dans CanvasKit doit être vérifiée dans le binding exact. Les effets non couverts peuvent utiliser un adapter de rendu différent ; ne pas inventer une API absente.

## 6. Pipeline photo non destructif

Les fonctions photo prioritaires demandées sont : détourage du sujet, masques vectoriels, réglages colorimétriques/filtres, modes de fusion et textures procédurales.

Le fichier source original est immuable. Le document stocke les paramètres et références : recadrage, masque, réglages, filtre, ordre des effets et mode de fusion. L'aperçu utilise un proxy, des niveaux de résolution et/ou des tuiles. L'export rejoue la recette sur la source haute résolution ou ses tuiles.

Le traitement doit séparer :

1. **Import** : valider type, dimensions, métadonnées et taille ; calculer une empreinte ; conserver le fichier source.
2. **Préparation** : créer thumbnail, proxy et tuiles dans un worker.
3. **Édition** : appliquer la pile non destructive dans le renderer actif.
4. **Détourage** : demander un masque via un `SegmentationAdapter`, puis permettre à l'utilisateur de le corriger manuellement.
5. **Export** : rejouer la recette sur la meilleure source disponible et signaler les opérations non prises en charge.

libvips/Sharp sert aux transformations d'image serveur, conversions et traitements batch dans un worker conteneurisé. Il ne remplace pas le moteur de retouche interactif et n'est pas exécuté dans Supabase Edge Functions.

Le choix de modèle de segmentation est séparé du moteur : modèle local navigateur, plugin natif mobile plus tard, worker CPU/GPU ou fournisseur externe. Les licences de code et de poids du modèle sont auditées séparément.

## 7. Effets et composition

La pile d'effets doit définir un identifiant, un type, une version d'implémentation, un ordre, des paramètres typés, un état actif, un espace colorimétrique et les dépendances nécessaires.

Le premier catalogue photo couvre les réglages de base, les filtres, les modes de fusion requis, les masques et textures. Les pinceaux avancés, sélection précise, retouche locale complexe, RAW, ICC/CMYK et prépresse professionnel nécessitent des lots et POC dédiés ; ils ne sont pas fournis automatiquement par Skia ou libvips.

## 8. Interface sémantique pour l'agent

L'agent ne transmet pas de pixels, de matrices complètes ni des milliers de coordonnées brutes. Il appelle des commandes métier typées, cible des IDs stables et décrit les relations voulues. Le moteur calcule les coordonnées et les chemins exacts.

Exemples de commandes :

- `document.create_from_template`, `artboard.add`, `artboard.resize` ;
- `text.add`, `text.style.update`, `text.fit_to_frame` ;
- `image.place`, `image.crop`, `subject.remove_background` ;
- `mask.vector.apply`, `effect.adjustment.add`, `effect.update` ;
- `path.create`, `path.boolean`, `path.node.update` ;
- `layout.align`, `layout.distribute`, `layout.apply_grid` ;
- `export.request`.

Chaque commande définit : schéma d'entrée/sortie, cible, préconditions, portée, permissions, limites, opération créée, preuve de résultat, possibilité d'annulation et comportement d'erreur. L'agent reçoit un contexte compact (structure sélectionnée, rôles sémantiques, dimensions, contraintes et IDs utiles), pas le document complet à chaque requête.

Les positions sont exprimées par relation quand c'est possible : ancrage à une grille, alignement sur un autre objet, marge, distribution, conteneur et priorité. Les coordonnées absolues restent disponibles pour l'édition précise, mais ne constituent pas le langage principal de l'agent.

L'agent prépare un plan d'opérations ; le moteur vérifie et calcule le résultat ; l'utilisateur peut prévisualiser, accepter, refuser ou ajuster. Aucune commande de l'agent ne contourne Operation System, l'historique ou les permissions.

## 8.1 Moteur de règles de composition et d'édition

Les règles qui peuvent être vérifiées mathématiquement sont implémentées comme fonctions déterministes, et non laissées uniquement au jugement du modèle IA : grilles, marges, alignements, distribution, contraintes de taille, zones de sécurité, hiérarchie typographique déclarée, contraste selon le profil choisi et cohérence des variantes.

Les choix esthétiques (équilibre optique, originalité, caractère, style, harmonie) peuvent être proposés par l'agent et évalués par heuristiques, mais ne sont pas des vérités universelles. Le nombre d'or et les règles des tiers sont des outils facultatifs, jamais des règles obligatoires de qualité.

Le moteur de logo doit vérifier la géométrie, les intersections, les contours, les variantes et les tailles de test. L'originalité juridique, la disponibilité d'une marque et la qualité artistique finale nécessitent des validations externes/humaines.

## 8.2 Séparation des responsabilités du noyau

- Le modèle `GraphicDocument` reste la source native et comprend vectoriel, raster, texte, masques et piles d'effets dans un graphe spatial typé.
- Le graphe de rendu est une projection optimisée, reconstruisible et remplaçable ; il n'est pas la source de vérité.
- L'éditeur fournit outils, sélection, hit testing, poignées, snapping, guides, viewport et raccourcis.
- Le moteur géométrique résout les courbes et opérations booléennes.
- Le renderer dessine le résultat ; il ne définit pas à lui seul les capacités de l'éditeur.

Cette séparation permet de tester CanvasKit/Skia, Fabric ou un autre renderer sans réécrire le document et les règles métier.

## 9. Formats et familles de création

Flyer, affiche, carte, CV, publication sociale, carrousel, brochure et document éditorial utilisent les mêmes primitives avec des presets adaptés. Les logos demandent des paths propres, des variantes et des tests de lisibilité. Les documents de présentation utilisent `SlideDeckDocument`. PptxGenJS est un candidat pour générer le PPTX depuis ce modèle, pas l'éditeur de diapositives.

## 10. Critères de POC et d'acceptation

- `GFXT-001` Le document natif reste indépendant du renderer.
- `GFXT-002` Les textes, formes, images, groupes et calques survivent au cycle sauvegarde/fermeture/réouverture.
- `GFXT-003` Le pan/zoom ne modifie pas les coordonnées document.
- `GFXT-004` Une modification non destructive peut être ajustée ou retirée.
- `GFXT-005` Les opérations booléennes produisent un chemin exportable et éditable.
- `GFXT-006` Les effets preview et export sont comparés sur les mêmes fixtures.
- `GFXT-007` La mémoire CPU/WASM/GPU est mesurée sur une session longue.
- `GFXT-008` Les grandes images ne sont pas toutes chargées en pleine résolution dans la mémoire GPU.
- `GFXT-009` L'export utilise une révision exacte et des versions d'assets épinglées.
- `GFXT-010` Les éléments aplatis ou perdus par un export sont signalés.
- `GFXT-011` Les opérations de l'agent deviennent des objets natifs éditables.
- `GFXT-012` Les fonctions photo obligatoires sont évaluées séparément, pas déduites du simple rendu Skia.
- `GFXT-013` Le POC compare CanvasKit et Fabric.js sur les mêmes fixtures et conserve les résultats bruts.
- `GFXT-014` Les fonctions PathOps et runtime SkSL ne sont déclarées disponibles que si elles sont exécutables via le binding ciblé.

## 11. Ordre de réalisation

1. Prouver le modèle natif, le round-trip et les opérations de base.
2. Comparer renderer et interaction sur les fixtures communes.
3. Construire les documents vectoriels/éditoriaux et outils de logo.
4. Ajouter le pipeline photo non destructif et le détourage avec correction.
5. Étendre les fonctions photo professionnelles selon les tests et les retours utilisateurs.
6. Ajouter les types de documents spécialisés (slides, multipages, etc.) avec leurs propres modèles.

## 12. Références techniques

- CanvasKit : https://docs.skia.org/docs/user/modules/canvaskit/
- CanvasKit quickstart et durée de vie WASM : https://skia.org/docs/user/modules/quickstart/
- Skia PathOps C++ : https://github.com/google/skia/blob/main/include/pathops/SkPathOps.h
- SkSL : https://docs.skia.org/docs/user/sksl/
- Paper.js PathItem : https://paperjs.org/reference/pathitem/
- Fabric.js : https://github.com/fabricjs/fabric.js
- PixiJS renderers : https://pixijs.com/8.x/guides/components/renderers
- libvips : https://www.libvips.org/

---

**Limite :** CanvasKit est le candidat principal du POC, pas un renderer de production déjà choisi. Aucun chiffre de 60 FPS, de taille mémoire ou de parité avec Photoshop/Illustrator n'est affirmé sans benchmark MIRACraft.


---

## Source : `specs/53-brand-engine-technical-design.md`

# MIRACraft — Architecture technique du Brand Engine

**Document :** `53-brand-engine-technical-design.md`  
**Statut :** Architecture métier proposée ; réutilisation du Graphic Engine retenue comme principe, détails soumis au POC  
**Revue documentaire :** 2026-12-03 — révision technique v1.7  
**Type :** Spécification technique de moteur métier  
**Parent canonique :** `07-brand-engine.md`  
**Décisions liées :** ADR-024, ADR-028, ADR-029

## 1. But

Permettre de concevoir une identité de marque de bout en bout : comprendre le besoin, explorer des directions, créer des logos, construire un langage visuel, décliner les applications, produire une charte et publier un kit de marque versionné.

Brand est un moteur métier. Il ne duplique pas le moteur graphique : l'utilisateur ouvre ou crée les éléments visuels dans Graphic Engine, tandis que Brand gère leur sens, leurs relations, leurs règles, leurs versions et leurs usages.

## 2. Principe d'architecture

- `BrandDocument` contient les données propres à l'identité et à sa stratégie.
- Les logos, icônes, motifs et applications graphiques sont des `GraphicDocument` ou des références à leurs objets/versions.
- Les ressources (polices, photos, illustrations, textures) sont gérées par Asset & Resource Management.
- Les tokens et composants réutilisables sont gérés par Design System & Component Management.
- Une `BrandRelease` rassemble des références immuables vers les versions approuvées.

Brand ne possède pas un second renderer vectoriel ni un second pipeline de retouche photo.

## 2.1 Frontière avec Graphic et le système de conception

Brand ne crée pas de deuxième moteur de dessin. Le logo est créé et édité comme `GraphicDocument` avec les outils vectoriels et typographiques du Graphic Engine. Brand gère le brief, la signification, les variantes, les règles d'usage, les releases et les dépendances.

Une commande d'agent comme `brand.logo.create_concept` doit produire un brief de dessin et un plan de commandes Graphic ; `graphic.path.create`, `graphic.path.boolean` et les opérations de texte sont exécutées par Graphic. Les objets Brand référencent le document et les versions exactes plutôt que de recopier une géométrie propriétaire.

Les règles de palette, de typographie et de composants sont publiées via Design System Management. Une release ne modifie pas silencieusement les documents déjà créés : le gestionnaire de dépendances signale les consommateurs et propose une migration.

## 3. Modèle de données métier

| Entité | Responsabilité |
|---|---|
| `BrandProject` | Cycle de vie du travail de marque |
| `BrandBrief` | Besoin, public, contexte, contraintes et objectifs |
| `ResearchSource` | Source d'information et date de collecte |
| `BrandObservation` | Fait observé provenant d'une source |
| `BrandHypothesis` | Hypothèse à confirmer, non présentée comme un fait |
| `BrandPositioning` | Positionnement, promesse et différenciation décidés |
| `CreativeDirection` | Piste visuelle et justification |
| `LogoSystem` | Logo master, variantes et règles d'utilisation |
| `BrandPalette` | Couleurs, rôles et combinaisons |
| `TypographySystem` | Familles, styles et hiérarchie typographique |
| `VisualLanguage` | Motifs, iconographie, photographie et formes |
| `BrandApplication` | Applications : carte, affiche, social, présentation, etc. |
| `BrandGuideline` | Règles et exemples de bonne/mauvaise utilisation |
| `BrandRelease` | Ensemble approuvé, versionné et publiable |

Le modèle doit distinguer les informations saisies, les observations sourcées, les hypothèses, les suggestions IA et les décisions approuvées par l'utilisateur.

## 4. Capacités du Brand Studio

### 4.1 Brief et stratégie

Recueillir activité, public, contexte concurrentiel, objectifs, contraintes, personnalité souhaitée, valeurs, usages, langues et supports. L'agent peut aider à structurer et questionner le brief, mais ne doit pas présenter une étude de marché ou une recherche utilisateur comme réalisée sans sources réelles.

### 4.2 Direction créative

Créer plusieurs pistes distinctes et comparables : intention, mots-clés, références autorisées, moodboard, palettes candidates, typographies candidates, formes et règles visuelles. Chaque piste doit conserver ses choix et sa justification afin que l'utilisateur puisse comparer et sélectionner.

### 4.3 Logo de A à Z

- Explorer des concepts de symbole et de logotype.
- Construire le dessin avec les outils vectoriels du Graphic Engine.
- Éditer les points, courbes, épaisseurs, remplissages et géométrie.
- Exécuter les opérations booléennes via les capacités géométriques du Graphic Engine.
- Créer les variantes horizontale, verticale, symbole seul, monochrome, inversée et petites tailles.
- Vérifier lisibilité, contraste, proportions et zones de protection selon des règles configurées.
- Conserver le logo comme document vectoriel éditable, pas uniquement comme image générée ou SVG aplati.

Une image générée peut servir de référence ou de point de départ, mais la livraison d'un logo vectoriel éditable exige une reconstruction et une validation des chemins.

### 4.4 Système de marque

Construire palettes, rôles de couleurs, typographies, iconographie, style photographique, motifs, grilles, espacements, illustrations et règles d'application. Les couleurs d'une marque utilisateur sont indépendantes de la palette de l'interface MIRACraft.

### 4.5 Applications et guidelines

Créer des supports en réutilisant Graphic Engine : papeterie, cartes, affiches, réseaux sociaux, présentations, bannières, documents et premières règles d'interface. Générer une charte qui décrit la version publiée et les assets utilisés.

## 5. Intégration technique

| Besoin | Système propriétaire |
|---|---|
| Éditer un logo et une composition | Graphic Engine |
| Stocker les fichiers et versions | Asset & Resource Management + Supabase Storage |
| Enregistrer le brief et le modèle Brand | Supabase PostgreSQL, schéma versionné |
| Gérer couleurs/tokens/composants | Design System & Component Management |
| Créer les propositions IA | Agent Runtime + Model Gateway |
| Exécuter les modifications visuelles | Operation System + Graphic Engine |
| Générer les documents de charte | Publishing & Delivery + workers d'export |

Un objet Brand référence une révision de `GraphicDocument` et des versions d'assets précises. Il ne copie pas silencieusement le contenu et ne modifie pas le modèle graphique.

## 6. Versions et dépendances

Une `BrandRelease` est immuable. Elle référence les versions exactes du logo, des palettes, des fontes, des motifs, des applications et des règles approuvées. Quand une ressource change, le système identifie les applications et documents dépendants. Il propose une mise à jour ou une migration ; il ne réécrit pas automatiquement les créations consommateurs.

## 7. Commandes sémantiques proposées à l'agent

Exemples de capacités, non API finale :

- `brand.brief.extract_requirements`
- `brand.direction.create_candidates`
- `brand.logo.create_concept`
- `brand.logo.open_in_graphic_editor`
- `brand.palette.propose`
- `brand.typography.propose_pairing`
- `brand.application.create_from_release`
- `brand.guideline.generate`
- `brand.release.prepare`

Les commandes génèrent des objets et opérations typés. Le dessin réel est exécuté par Graphic Engine. L'agent ne certifie pas l'originalité juridique d'un logo ni la disponibilité d'une marque.

## 8. Critères d'acceptation

- `BRDT-001` Un projet Brand conserve brief, stratégie, pistes, règles, applications et releases liés.
- `BRDT-002` Chaque logo variant référence un master et un document Graphic source.
- `BRDT-003` Une release publiée est immuable et peut être restaurée.
- `BRDT-004` Un changement de logo/palette indique les applications impactées.
- `BRDT-005` Les licences de fonte et ressources ont un statut explicite, y compris inconnu.
- `BRDT-006` Les règles automatiques ne s'exécutent que si elles sont mesurables et configurées.
- `BRDT-007` Les suggestions IA restent distinctes des faits et décisions approuvées.
- `BRDT-008` Brand fonctionne avec le même Graphic Engine que Graphic Studio, sans moteur de rendu dupliqué.
- `BRDT-009` Un logo livré comme vectoriel conserve des chemins modifiables et un export testé.
- `BRDT-010` La génération de charte indique les versions de toutes les ressources utilisées.

## 9. POC requis

1. Créer un brief de marque et différencier sources, observations et hypothèses.
2. Proposer trois directions créatives, en conserver une et la modifier.
3. Construire un logo vectoriel dans Graphic Engine et produire ses variantes.
4. Créer une palette et un système typographique.
5. Décliner une carte et un visuel social en utilisant la même release.
6. Modifier la palette, mesurer les dépendances et n'appliquer les mises à jour qu'après validation.
7. Exporter une charte et un kit de marque depuis les versions épinglées.

## 10. Risques et limites

- Un logo raster vectorisé automatiquement peut contenir trop de points ou des contours incorrects ; prévoir nettoyage et édition.
- Les suggestions de noms, slogans et symboles n'impliquent pas de vérification juridique.
- Les polices et assets tiers ont des licences séparées de celles des bibliothèques.
- La cohérence visuelle automatique doit être mesurée sur des règles explicites ; ne pas réduire le jugement de direction artistique à un score générique.

## 11. Références

- Graphic Engine : `52-graphic-engine-technical-design.md`
- Asset Management : `14-asset-resource-management.md`, `45-resource-ingestion-versioning-storage.md`
- Design Systems : `15-design-system-component-management.md`, `47-design-system-component-authoring.md`, `48-design-system-library-release-integration.md`
- Interopérabilité : `10-studio-interoperability.md`

---

**Limite :** Brand Engine est spécifié comme moteur métier qui réutilise Graphic. Le parcours complet est à prouver par POC avant d'ouvrir la construction de toutes les fonctionnalités avancées.


---

## Source : `specs/54-animation-engine-technical-design.md`

# MIRACraft — Architecture technique de l'Animation Engine

**Document :** `54-animation-engine-technical-design.md`  
**Statut :** Architecture cible phasée ; renderer, timeline et outils soumis aux POC  
**Revue documentaire :** 2026-12-03 — révision technique v1.7  
**Type :** Spécification technique de moteur créatif  
**Parent canonique :** `09-animation-engine.md`  
**Décisions liées :** ADR-025, ADR-028, ADR-030

## 1. Mission

Construire progressivement un mini-studio d'animation capable de créer :

- animations de logo et motion design ;
- vidéos promotionnelles et contenus pour réseaux sociaux ;
- scènes animées 2D manga/cartoon ;
- personnages articulés, poses, expressions et lip-sync ;
- épisodes, séquences, scènes et plans d'un film d'animation ;
- effets visuels, caméra, audio, compositing et rendu final.

L'ambition finale est un environnement de production structuré. Le premier lot utilisable commence par les animations de logo et vidéos courtes, mais le modèle de projet ne doit pas empêcher d'organiser une série ou un film complet.

## 2. Structure native de production

Un projet Animation peut suivre cette hiérarchie :

```text
AnimationProject
├── Production (Film | Series | MotionDesign)
├── Season? 
│   └── Episode?
│       └── Sequence
│           └── Scene
│               └── Shot
│                   ├── SceneGraph
│                   ├── Camera
│                   ├── Timeline
│                   ├── Tracks
│                   └── Audio
├── CharacterLibrary
├── AssetReferences
└── RenderProfiles
```

Season/Episode sont facultatifs pour un logo motion ou une courte vidéo. Le modèle conserve une relation claire entre projet, séquences, scènes et plans.

## 3. Ne pas fusionner les modèles Graphic et Animation

Graphic fournit des ressources et documents spatiaux : paths, formes, textes, images, groupes et calques. Animation référence des IDs/version d'objets graphiques et leur applique un contexte de temps, de pose ou de déformation.

Animation possède ses structures propres : `AnimationScene`, `Shot`, `Rig`, `Bone`, `Control`, `Pose`, `Timeline`, `Track`, `Keyframe`, `Camera`, `AudioClip`, `Effect` et `CompositeLayer`.

Un personnage conçu dans Graphic n'est pas automatiquement articulé. Le transfert vers Animation passe par une étape d'import/adaptation où l'utilisateur ou l'agent définit les parties, pivots, hiérarchie et contrôles nécessaires.

## 4. Sous-systèmes du moteur

| Sous-système | Responsabilité |
|---|---|
| Production Manager | Films, séries, épisodes, séquences, scènes et plans |
| Scene Graph | Objets et transformations spatiales de la scène animée |
| Character System | Personnages, parties, expressions et bibliothèques |
| Rigging | Os, pivots, contrôleurs et hiérarchie articulée |
| Deformation | Mesh warp et déformations locales, selon capacités POC |
| Timeline | Pistes, clips, durée, timebase et frame rate |
| Keyframe/Interpolation | Valeurs clés, courbes d'interpolation et easing |
| Camera | Plans, cadrage et mouvements de caméra |
| FX | Particules, lignes de vitesse, trames, impacts et effets procéduraux |
| Compositing | Ordre des couches, masques, blending et passes de rendu |
| Audio | Import, pistes, synchronisation et prévisualisation |
| Render/Export | Preview, rendu image par image, encodage et muxing |

Le modèle de film et la timeline sont des objets natifs MIRACraft. Un outil externe peut exécuter une partie du travail, mais ne doit pas devenir la source de vérité du projet sans décision spécifique.

## 5. Rendu et composants open source

### 5.1 PixiJS comme candidat de preview

PixiJS est un renderer 2D GPU candidat pour afficher les scènes, sprites, textures, transformations, filtres et particules. La documentation v8 recommande WebGL/WebGL2 comme renderer stable de production et indique WebGPU comme expérimental. PixiJS ne fournit pas à lui seul une timeline de production, un système de rig complet, le modèle de film ou l'éditeur visuel.

### 5.2 Graphic Engine comme source des assets

Les illustrations, personnages, arrière-plans et éléments vectoriels peuvent être créés ou nettoyés dans Graphic. Animation les référence par ID/version et les adapte à son propre scene graph. Les conversions doivent déclarer les structures perdues.

### 5.3 Outils d'interchange

OpenTimelineIO peut être évalué pour échanger des informations de montage avec d'autres outils. Il n'est pas le document natif Animation et ne couvre pas à lui seul le rigging, les FX, les formes, les contraintes ou les modèles de personnages.

Motion Canvas peut servir de laboratoire pour des animations vectorielles générées par code et des templates promotionnels ; il ne remplace pas un éditeur visuel général.

OpenToonz est une référence et une possible voie d'interopérabilité pour l'animation dessinée, mais c'est une application native, pas un package React à intégrer dans la WebView.

## 5.4 Choix du renderer et du pipeline de production

PixiJS v8 est le candidat de preview temps réel pour sprites, scènes 2D, filtres et particules. Le POC vise WebGL/WebGL2 pour le chemin stable documenté ; WebGPU reste optionnel et n'est pas requis pour la première livraison. Le moteur de données, le rig, la timeline, la caméra et les FX restent du code MIRACraft.

Le renderer de preview n'est pas le moteur de production. Les rendus reproductibles utilisent un `RenderJob` qui épingle la révision, les versions d'assets, le timebase, le profil, les polices et les versions des outils. Le traitement et l'encodage sont effectués par un worker externe, avec FFmpeg comme candidat de référence.

WebCodecs peut accélérer certains exports locaux lorsque le navigateur expose un codec adapté ; il ne produit pas seul le conteneur MP4/WebM. Un muxer tel que Mediabunny est nécessaire et sa licence MPL-2.0 doit être prise en compte. L'export local ne doit jamais devenir l'unique voie de sortie.

Le pipeline FX conserve les paramètres typés et leur version. Les effets procéduraux (trames, lignes de vitesse, particules, impacts, grain, cel shading) doivent rester éditables et être évalués en preview et en rendu final. Les effets qui ne disposent pas d'un rendu export déterministe ne sont pas déclarés prêts à produire.

## 6. Pipeline temporel et exécution

- Le temps est stocké avec une timebase explicite, un frame rate rationnel et une unité définie.
- Les keyframes sont associées à des propriétés typées et à un objet cible stable.
- Les interpolations sont versionnées et reproductibles.
- Les prévisualisations utilisent des proxies lorsque nécessaire.
- Les `RenderJob` épinglent révision source, assets/version, profil, frame rate, renderer et versions des outils.
- Les jobs longs sont asynchrones via Supabase Queues et workers séparés.
- L'annulation, la reprise et les retries produisent des états explicites ; un job rejoué ne duplique pas les artifacts.

## 7. FX manga/cartoon et déformation

Les FX procéduraux prioritaires à étudier comprennent screentones, grain, cel shading, speed lines, particules, impacts, onomatopées, ombres et motion blur. Les paramètres sont des données éditables, pas des images aplaties lorsque le rendu peut être reconstruit.

Le rigging doit distinguer :

- pivot et transformations hiérarchiques simples ;
- skeleton/bones et contrôleurs ;
- mesh deformation/warp ;
- morph targets pour expressions et bouche ;
- lip-sync assisté à partir d'un audio ou d'un texte, avec correction humaine.

Le premier POC doit commencer par la hiérarchie de transformations et quelques keyframes. Mesh warp et morphing facial avancés sont des lots séparés, car ils demandent des outils de manipulation, des algorithmes et des tests spécifiques.

## 8. Export vidéo

FFmpeg dans un worker conteneurisé est le chemin de rendu/encodage serveur à évaluer. Les builds et codecs réellement utilisés doivent être contrôlés : FFmpeg est LGPL par défaut dans sa configuration habituelle, mais des composants/options GPL peuvent changer la licence du build.

WebCodecs fournit des primitives d'encodage/décodage de frames et chunks, mais ne construit pas seul un conteneur MP4/WebM. Un muxer, tel que Mediabunny, doit être ajouté et les codecs réels vérifiés pour chaque navigateur/appareil. L'export local est une optimisation facultative après POC, pas le seul chemin de livraison.

## 9. Intégration Supabase et plateformes

Supabase PostgreSQL conserve projets, documents, révisions, références d'assets, jobs et métadonnées de rendu. Supabase Storage conserve médias sources et rendus. Une Edge Function autorisée crée un job et retourne rapidement son ID ; le worker FFmpeg/rendering effectue le travail puis enregistre l'artifact et le statut. Realtime diffuse uniquement des événements d'avancement et de révision aux membres autorisés.

Le Web est la première plateforme ; Capacitor iOS/Android vient ensuite. Electron est différé pour desktop. La disponibilité GPU, les codecs, la mémoire et les API locales sont détectées à l'exécution.

## 10. Phasage fonctionnel

1. Motion design : logo, formes, texte, images, transitions, keyframes et audio simple.
2. Vidéo promotionnelle : scènes/plans, caméra simple, timeline multi-pistes et export contrôlé.
3. Storyboard/animatic : épisodes, séquences, scènes, plans, références et durée.
4. Character animation : parties, pivots, rig et contrôleurs simples.
5. Advanced 2D : mesh warp, morphing, expressions, FX procéduraux et synchronisation labiale.
6. Film/series pipeline : gestion de production, réutilisation de personnages, rendu par lots, audio et compositing avancé.

## 11. Commandes sémantiques destinées aux agents

Exemples :

- `animation.project.create`
- `animation.sequence.add`
- `animation.scene.add`
- `animation.shot.add`
- `animation.asset.import_graphic_reference`
- `animation.character.rig.prepare`
- `animation.timeline.track.add`
- `animation.keyframe.set`
- `animation.camera.move`
- `animation.fx.apply_preset`
- `animation.render.request`

Les agents manipulent une intention et des paramètres de haut niveau ; le moteur vérifie les cibles, les timecodes, les dépendances et les limites du projet.

## 12. Critères techniques

- `ANIT-001` Un projet peut contenir série, saison, épisode, séquence, scène et plan, ou un motion design simple.
- `ANIT-002` Les temps et framerates sont stockés dans une timebase explicite.
- `ANIT-003` Le preview ne remplace pas le rendu final.
- `ANIT-004` Timeline et keyframes restent éditables après réouverture.
- `ANIT-005` Une source importée de Graphic conserve ses références et déclare les pertes de structure.
- `ANIT-006` Un RenderJob épingle révision, dépendances, profils et versions des outils.
- `ANIT-007` Le rendu long ne bloque pas l'éditeur.
- `ANIT-008` L'annulation et les retries ont un état réel et idempotent.
- `ANIT-009` Le rendu audio/vidéo est vérifié par mesure, y compris synchronisation.
- `ANIT-010` Les capacités de rigging et de dessin sont activées seulement quand leur modèle natif et tests sont présents.
- `ANIT-011` WebCodecs est utilisé uniquement si le navigateur expose un encodeur compatible et un muxer validé.
- `ANIT-012` Le build FFmpeg embarqué/exécuté est associé à une configuration et une revue de licence conservées.

## 13. Références

- PixiJS renderers : https://pixijs.com/8.x/guides/components/renderers
- FFmpeg licensing : https://ffmpeg.org/legal.html
- WebCodecs processing concepts : https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API/Video_processing_concepts
- Mediabunny formats/codecs : https://mediabunny.dev/guide/supported-formats-and-codecs
- OpenTimelineIO : https://github.com/AcademySoftwareFoundation/OpenTimelineIO
- Motion Canvas : https://motioncanvas.io/
- OpenToonz : https://opentoonz.github.io/e/

---

**Limite :** le premier lot ne prétend pas produire un long métrage complet. Le modèle et les contrats préparent cette ambition ; chaque capacité avancée exige son propre POC.


---

## Source : `specs/55-product-design-engine-technical-design.md`

# MIRACraft — Architecture technique du Product Design Engine

**Document :** `55-product-design-engine-technical-design.md`  
**Statut :** Architecture cible proposée ; choix Penpot/natif ouvert après POC  
**Revue documentaire :** 2026-12-03 — révision technique v1.7  
**Type :** Spécification technique de moteur métier  
**Parent canonique :** `08-product-design-engine.md`  
**Décisions liées :** ADR-026, ADR-028, ADR-030

## 1. But

Permettre de passer d'une idée à un produit numérique défini, conçu et prototypé, en maintenant les liens entre besoins, preuves, exigences, parcours, écrans, composants et validations.

Le studio n'est pas seulement un éditeur d'écran : il associe un espace de définition produit à un environnement UX/UI et de prototypage.

## 2. Deux espaces liés

### 2.1 Product Definition Workspace

- brief et problème à résoudre ;
- objectifs, public, contraintes et contexte ;
- sources de recherche et observations ;
- hypothèses et questions ouvertes ;
- exigences fonctionnelles et non fonctionnelles ;
- use cases, scénarios et critères d'acceptation ;
- architecture de l'information ;
- décisions produit et risques.

Les informations doivent être qualifiées : observation provenant d'une source, hypothèse, décision humaine ou suggestion IA. L'agent ne doit jamais affirmer avoir interrogé des utilisateurs ou validé une hypothèse sans preuve réelle.

### 2.2 UX/UI Design Workspace

- diagrammes et user flows ;
- wireframes ;
- écrans UI ;
- composants, variantes et Design System ;
- contraintes de layout et responsive ;
- interactions, états et navigation ;
- prototypes cliquables ;
- validation et handoff.

## 2.3 Progression de la définition au prototype

La progression doit rester traçable, mais ne doit pas être un tunnel rigide :

`Brief → Sources & Research → Observations/Hypotheses → Requirements → Use Cases → Information Architecture → User Flows/Diagrams → Wireframes → UI Screens → Components → Prototype → Validation → Handoff`.

Les équipes peuvent revenir sur une étape ; le système identifie les artefacts qui dépendent de l'élément changé et signale ceux qui doivent être révisés. Il ne les réécrit pas silencieusement.

Chaque contenu porte une provenance : fourni par l'utilisateur, extrait d'une source, observé auprès d'un utilisateur réel, hypothèse, décision humaine ou suggestion IA. Une sortie de modèle n'est jamais étiquetée comme résultat de recherche utilisateur sans données collectées.

## 3. Modèle de données natif

Entités principales à détailler par schémas versionnés :

`ProductProject`, `ProductBrief`, `ResearchSource`, `ResearchObservation`, `Hypothesis`, `Requirement`, `UseCase`, `AcceptanceCriterion`, `InformationArchitecture`, `UserFlow`, `Diagram`, `Wireframe`, `UIScreen`, `UIComponentRef`, `DesignSystemRef`, `Interaction`, `Prototype`, `ValidationRun`, `DecisionRecord` et `HandoffPackage`.

La relation source → observation → exigence → cas d'usage → flow → écran → interaction → test doit être traçable. Un changement d'exigence signale les éléments potentiellement touchés sans les réécrire automatiquement.

## 4. Architecture des surfaces et choix de briques

| Surface | Modèle propriétaire | Brique candidate | Limite |
|---|---|---|---|
| Brief, exigences et décisions | Documents structurés MIRACraft | UI Web standard | Pas un simple chatbot ou document libre |
| Diagrammes et user flows | Graphes natifs nodes/edges | React Flow / xyflow | Pas un éditeur de maquettes UI |
| Wireframes et UI | `UIScreen` avec arbre de composants et contraintes | POC Penpot ou éditeur natif | Le choix est ouvert |
| Prototype | Graphe d'états et interactions déclaratives | Runtime DOM/CSS MIRACraft | Pas de JavaScript utilisateur arbitraire dans le shell principal |
| Assets | Références vers ressources et versions | Asset Management | Les composants restent versionnés |
| Handoff | Package de spécifications, tokens, assets et états | Publishing & Delivery | Ne pas réduire l'écran à un screenshot |

React Flow (`@xyflow/react`) est adapté aux graphes interactifs et diagrammes. Il ne fournit pas les frames, auto-layout, composants UI, propriétés CSS ou responsive d'un outil de maquette.

## 5. Modèle d'écran UI

Si la voie native est retenue, `UIScreen` doit rester distinct de `GraphicDocument` :

- arbre de composants UI ;
- frames et contraintes de layout ;
- auto-layout/stack/grid ;
- tokens et références de Design System ;
- variantes et propriétés ;
- breakpoints et règles responsive ;
- états, interactions et navigation prototype ;
- référence de version des composants utilisés.

Le rendu des écrans et le prototype utilisent DOM/CSS lorsque les comportements Web, le responsive et l'accessibilité réels sont requis. Le Graphic Engine fournit des assets et primitives visuelles, mais une UI responsive n'est pas un dessin canvas.

## 6. Penpot : application à intégrer, pas package React

Penpot est une application complète et auto-hébergeable, avec son propre frontend, backend et architecture de stockage ; la documentation décrit un frontend ClojureScript/React, backend Clojure/JVM et PostgreSQL. Son dépôt est sous MPL-2.0.

Il peut accélérer le travail UI, mais ne remplace pas le Product Definition Workspace. Le POC doit couvrir SSO, mapping utilisateurs/équipes, projets, permissions, assets, versioning, API/webhooks, navigation, export, sauvegarde et continuité du parcours. Il ne faut pas le traiter comme un composant que l'on importe directement dans React.

La voie native doit être comparée avec le même scénario complet. La décision ADR-026 reste ouverte : Penpot derrière un adapter ou un éditeur UI natif MIRACraft.

## 7. Prototype Runtime

Les prototypes doivent exécuter des interactions déclaratives : navigation, clic, formulaire, validation, overlay, focus, scroll, état et responsive. Aucun code arbitraire fourni par un utilisateur ne doit s'exécuter dans le shell principal. Si une extension de comportement est plus tard nécessaire, elle doit être isolée et validée par le modèle de sécurité des extensions.

## 8. Intégration Supabase

Les briefs, exigences, flows, écrans, prototypes et révisions sont stockés dans Supabase PostgreSQL ; les captures, fontes, icônes et médias sont référencés depuis Storage. Les droits d'accès sont appliqués par RLS et les opérations passent par les commandes validées du Operation System. Realtime diffuse présence, commentaires et états de révision, pas le document UI complet à chaque frappe.

## 9. Commandes sémantiques proposées

- `product.brief.create`
- `product.requirement.add`
- `product.use_case.create`
- `product.user_flow.create`
- `product.diagram.node.add`
- `product.wireframe.create`
- `product.screen.compose`
- `product.component.bind`
- `product.prototype.interaction.add`
- `product.prototype.validate`
- `product.handoff.prepare`

Chaque action précise sa source et son niveau de confiance. Les recommandations IA restent distinguées des résultats de recherche utilisateur réels.

## 10. Critères techniques

- `PDT-001` Un brief peut référencer des sources et différencier observation/hypothèse/suggestion.
- `PDT-002` Une exigence peut être reliée à un ou plusieurs use cases et flows.
- `PDT-003` Un diagramme est éditable en tant que graphe natif.
- `PDT-004` Une UI screen est un arbre éditable, non une image seule.
- `PDT-005` Les composants conservent la référence à la release de bibliothèque source.
- `PDT-006` Les prototypes déclaratifs s'exécutent sans code arbitraire dans le shell principal.
- `PDT-007` Le prototype peut être lié à ses tests/états et révisions.
- `PDT-008` Le handoff rend visibles les éléments non vérifiés et les dépendances.
- `PDT-009` Si Penpot est retenu, l'identité, permissions, projet et export sont couverts par des tests d'intégration.
- `PDT-010` Un changement d'exigence peut afficher les artefacts liés qui doivent être revus.
- `PDT-011` Un flow est éditable indépendamment d'une maquette d'écran.
- `PDT-012` Les observations de recherche utilisateur disposent d'une source traçable ou sont explicitement étiquetées comme hypothèses.

## 11. POC et choix

1. Définir un brief de produit réaliste.
2. Relier deux exigences à des use cases et à un user flow React Flow.
3. Créer un wireframe, puis un écran UI responsive.
4. Ajouter un prototype cliquable avec plusieurs états.
5. Comparer Penpot intégré et éditeur natif sur ce même parcours.
6. Tester l'identité, les permissions, l'export, la sauvegarde et la traçabilité.

La vitesse de conception d'un écran isolé ne suffit pas pour choisir. Le coût d'intégration complet, la continuité de l'expérience et la facilité de maintenance doivent être mesurés.

## 12. Références

- React Flow / xyflow : https://reactflow.dev/ et https://github.com/xyflow/xyflow
- Penpot architecture : https://help.penpot.app/technical-guide/developer/architecture/
- Penpot source/licence : https://github.com/penpot/penpot
- Supabase RLS : https://supabase.com/docs/guides/database/postgres/row-level-security

---

**Limite :** l'architecture du Product Definition Workspace est définie ; la décision entre Penpot intégré et éditeur UI natif reste à prendre après POC.


---

## Source : `specs/56-supabase-backend-integration.md`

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


---

## Source : `specs/57-graphic-scene-rendering-and-photo-pipeline.md`

# MIRACraft — Graphe de scène, rendu GPU et pipeline photo

**Document :** `57-graphic-scene-rendering-and-photo-pipeline.md`  
**Statut :** Architecture cible proposée ; renderer et fonctions photo soumis aux POC  
**Revue documentaire :** 2026-12-03 — révision technique v1.7  
**Type :** Spécification technique spécialisée  
**Parents :** `06-graphic-engine.md`, `52-graphic-engine-technical-design.md`  
**Décisions :** ADR-029

## 1. Objectif

Définir comment un document Graphic rassemble vectoriel, texte et raster, comment le navigateur le rend, et comment les opérations photo restent éditables sans détruire les sources.

## 2. Trois modèles à séparer

### 2.1 Document spatial

`GraphicDocument` décrit les pages, artboards, calques, groupes, formes, paths, texte, images, symboles et références de ressources. Il est indépendant des bibliothèques de dessin.

### 2.2 Graphe de rendu

Le renderer construit une projection interne optimisée à partir du document : ordre de composition, transformations, surfaces, caches, masques et effets. Cette projection peut être détruite et reconstruite ; elle n'est pas la source de vérité.

### 2.3 État de l'éditeur

Le viewport, zoom, pan, sélection, poignée active, outil courant, focus et surbrillance sont des états de session. Ils ne sont pas enregistrés comme contenu créatif, sauf préférence utilisateur explicitement persistée.

## 2.4 Portée de l'unification

Le graphe spatial unifié permet à un même document Graphic de contenir objets vectoriels, texte, photos, masques, calques de réglage et effets. Il ne signifie pas qu'un seul arbre générique doit aussi contenir la timeline, le rig ou tous les concepts de film d'Animation. Animation référence les objets Graphic et construit sa structure temporelle propre.

Le renderer reçoit une projection du document spatial ; l'éditeur, le système de commandes, la géométrie et l'historique restent indépendants. Cette séparation évite de lier les documents natifs à CanvasKit, Paper.js ou PixiJS.

## 3. Pipeline de rendu

1. Charger la révision du document et les références de ressources.
2. Charger les représentations autorisées (proxy, tuiles, fontes, SVG/bitmap).
3. Construire ou mettre à jour le graphe de rendu.
4. Calculer transformations, styles, masques, opacités, blending et effets.
5. Dessiner via l'adapter renderer actif.
6. Effectuer le hit testing et transformer les interactions en commandes natives.
7. Confirmer la commande via Operation System et synchroniser la vue depuis la révision confirmée.

Le POC doit comparer CanvasKit/Skia et l'alternative Fabric.js sur les mêmes fixtures et interactions. Paper.js est évalué pour la géométrie, pas comme renderer global. PixiJS reste un candidat de scène animée. Ne pas empiler ces bibliothèques sans mesurer le coût de conversion, les doublons de modèles et la cohérence du rendu.

## 4. Rendu vectoriel et précision

Le modèle doit permettre chemins Bézier, segments, points de contrôle, règles de remplissage, contours, extrémités, jonctions, pointillés, dégradés linéaires/radiaux/coniques lorsque le backend actif les prend en charge, transformations, symboles et chemins composés. Le document stocke la géométrie mathématique ; le renderer choisit l'algorithme de dessin et le niveau de précision adapté au zoom.

Les opérations booléennes doivent produire un path natif éditable. Skia C++ PathOps existe, mais son exposition dans CanvasKit doit être prouvée. Paper.js expose les méthodes booléennes en JavaScript et constitue une alternative documentée.

Le zoom ne modifie pas la géométrie. Le renderer doit gérer l'anti-aliasing et le snapping sans arrondir définitivement les coordonnées natives.

## 5. Raster et mémoire

- Conserver l'original dans Supabase Storage sous un chemin/version immuable.
- Générer une miniature et un proxy d'édition.
- Utiliser niveaux de résolution et/ou tuiles pour les grandes images.
- Garder les transformations et effets sous forme de paramètres versionnés.
- Borner les caches CPU/GPU et libérer les objets WASM/GL quand ils ne sont plus utilisés.
- Rejouer la pile sur la source haute résolution lors de l'export.

Les mipmaps améliorent le sampling GPU ; elles ne remplacent pas la stratégie de tuiles ni la conservation de l'original.

## 6. Pipeline de retouche photo

La première portée inclut :

1. détourage du sujet par un `SegmentationAdapter`, puis correction manuelle du masque ;
2. masques de découpe vectoriels sur les images ;
3. réglages de luminosité, contraste, saturation, température/teinte et filtres ;
4. modes de fusion ciblés ;
5. textures procédurales telles que grain, trames et overlays ;
6. export final depuis la source/les tuiles haute résolution.

Les réglages sont enregistrés comme un graphe d'effets non destructifs : `effect_id`, type/version, ordre, paramètres, masque éventuel, espace colorimétrique et dépendances. Le résultat preview et le rendu export doivent être comparés.

Le choix du moteur de segmentation n'est pas figé. Le POC compare qualité, correction manuelle, latence, coût, confidentialité, licence du code et licence des poids. Les APIs natives mobiles ne seront envisagées qu'après la livraison Web et vérifiées par plateforme ; une API disponible sur Android ne prouve pas sa disponibilité sur iOS ou Web.

## 7. Shaders et effets procéduraux

SkSL est associé à Skia ; les runtime effects doivent être testés dans le binding CanvasKit exact. Si le binding n'expose pas le mécanisme, utiliser un adapter de shader WebGL ou un autre filtre derrière l'abstraction renderer. Les effets importants ne doivent pas être définis uniquement sous forme de pixels aplatis.

La première bibliothèque d'effets doit être limitée aux effets effectivement testés. Chaque effet expose des paramètres documentés, des limites et une stratégie d'export.

## 8. Export et cohérence

Le rendu preview peut utiliser proxies et caches ; l'export doit utiliser la révision exacte du document, les versions d'assets épinglées et les paramètres de rendu. Les formats et capacités doivent être déclarés par profil : PNG/JPEG/WebP, SVG, PDF et, pour le document de présentation distinct, PPTX.

Un export signale l'aplatissement, la fonte manquante, l'effet non pris en charge, le profil couleur absent ou toute perte de structure connue.

## 9. Critères

- `SCN-001` Le modèle natif ne dépend d'aucune bibliothèque de rendu.
- `SCN-002` Chaque type de nœud est versionné et validé.
- `SCN-003` Les références d'assets et leurs versions restent stables.
- `SCN-004` Les effets peuvent être ajustés et désactivés sans détruire la source.
- `SCN-005` Les outils booléens créent un path natif.
- `SCN-006` Le renderer libère correctement les ressources WASM/GPU.
- `SCN-007` Les grandes images utilisent proxy/tiles au lieu de charger toutes les sources en mémoire GPU.
- `SCN-008` Les sorties d'export annoncent les limites et pertes.
- `SCN-009` Les opérations IA produisent des éléments éditables.
- `SCN-010` Le modèle graphique n'absorbe pas les rigs et timelines du domaine Animation.
- `SCN-011` Le masque de détourage peut être corrigé manuellement sans recalculer la source.
- `SCN-012` La comparaison preview/export utilise la même pile d'effets et la même révision source.

## 10. POC requis

- Fixture vectoriel : artboards, paths, texte, gradients, strokes, boolean operations et SVG.
- Fixture mixte : texte + vecteur + photo + masks + blending + filtres.
- Image source volumineuse : proxy, tuiles, zoom, mémoire et export.
- Session longue : ouverture, manipulation, undo/redo, fermeture/réouverture et suivi de mémoire WASM/GPU.
- Détourage : plusieurs images, masques, retouche manuelle et évaluation qualité.
- Mesure sur navigateur desktop et appareil mobile représentatif ; aucune promesse de 60 FPS sans seuil et appareil définis.

## 11. Sources

- CanvasKit : https://docs.skia.org/docs/user/modules/canvaskit/
- CanvasKit quickstart et `delete()` des objets WASM : https://skia.org/docs/user/modules/quickstart/
- Skia PathOps : https://github.com/google/skia/blob/main/include/pathops/SkPathOps.h
- SkSL : https://docs.skia.org/docs/user/sksl/
- Paper.js PathItem : https://paperjs.org/reference/pathitem/
- Supabase Storage : https://supabase.com/docs/guides/storage
- libvips : https://www.libvips.org/

---

**Limite :** ce document définit les mécanismes nécessaires. Leur faisabilité et leur performance sur les appareils ciblés restent à établir par POC ; aucune parité avec Photoshop ou Illustrator n'est prétendue à ce stade.


# Décisions d’architecture


---

## Source : `adr/ADR-019.md`

# ADR-019 — Application web et chargement des studios

- **Statut :** Partiellement accepté : Web-first via ADR-030 ; React/TypeScript/Vite reste proposé jusqu'au POC frontend
- **Date de recherche :** 2026-12-02
- **Décideur :** à désigner
- **Documents liés :** 51-platform-technical-stack; 52–55

> **Décision v1.5 :** voir ADR-030. Web d’abord, Capacitor ensuite pour iOS/Android, Electron plus tard pour desktop.

## Contexte

MIRACraft est une application SaaS web avec plusieurs éditeurs interactifs lourds. Le shell (compte, projets, navigation, ressources) est commun ; chaque studio a ses propres outils et dépendances.

## Options

| Option | Gains | Coûts et risques |
|---|---|---|
| **React + TypeScript + Vite, SPA modulaire** | Chargement des studios à la demande ; écosystème UI large ; types partagés avec NestJS ; peu de conventions cachées. | Le SEO des éditeurs n'est pas un objectif ; l'équipe doit définir les conventions de routage, cache et état. |
| Framework SSR full-stack | Utile pour pages publiques indexables et rendu serveur. | Ajoute une couche serveur de présentation qui n'apporte pas de gain évident aux surfaces d'édition ; risque de confondre application publique et éditeur. |
| Microfrontends | Déploiement indépendant possible. | Duplication de dépendances, contrats et styles ; complexité d'auth, navigation et état partagé avant un besoin démontré. |
| Desktop natif au départ | Accès système et fichiers locaux. | Multiplie packaging, mises à jour et support ; ne répond pas au lancement SaaS web. |

## Proposition

Prendre React + TypeScript + Vite comme baseline de POC. Garder un seul shell et des packages par studio chargés à la demande. Ajouter une application marketing séparée uniquement si les besoins SEO le justifient. Ne pas accepter microfrontends ou desktop au démarrage.

## Preuves exigées

- Les 4 routes de studio sont chargées indépendamment ; ouvrir Graphic ne télécharge pas l'éditeur Animation.
- Deux surfaces d'édition peuvent coexister dans le shell sans collision de raccourcis, état ou focus.
- Tests clavier/accessibilité, navigation, erreurs de chargement et retour à un document sauvegardé.
- Build reproductible et mesure du poids initial du shell et de chaque studio.

## Conséquences

Le shell et les contrats sont partagés, mais les éditeurs peuvent employer des bibliothèques distinctes. Cette décision ne fixe pas le choix des moteurs canvas.

## Déclencheur de révision

Revoir si le produit exige un client desktop, des modules tiers isolés ou des déploiements de studios indépendants.


---

## Source : `adr/ADR-020.md`

# ADR-020 — Backend modulaire et processus d'exécution

- **Statut :** Supersédé — conservé pour historique
- **Date de recherche :** 2026-12-02
- **Décideur :** à désigner
- **Documents liés :** 01, 05, 28, 29, 51

> **État v1.5 :** Supersédé par ADR-028 : NestJS n’est plus le backend généraliste par défaut. Les services Supabase sont utilisés en premier ; un service applicatif dédié reste possible après preuve.

## Contexte

La plateforme doit appliquer des règles de sécurité, transactions, accès projets, opérations documentaires, jobs et orchestration IA. Les moteurs médias et GPU ne doivent pas bloquer les requêtes interactives.

## Options

| Option | Gains | Coûts et risques |
|---|---|---|
| **NestJS + TypeScript, monolithe modulaire** | Modules, injection, validation et tests structurés ; cohérence de langage avec le frontend ; extraction future possible. | Cadre plus prescriptif ; impose de contrôler les imports et cycles entre domaines. |
| Fastify + modules maison | Serveur HTTP léger et moins de conventions. | Il faut construire/maintenir conventions, injection, validation, structure de modules et gouvernance des dépendances. |
| Microservices immédiatement | Isolation et déploiements par domaine. | Coûts d'observabilité, réseau, transactions distribuées, déploiement et tests ; trop tôt sans mesures de charge ou équipes séparées. |

## Proposition

Évaluer NestJS en monolithe modulaire. Les appels synchrones restent des appels de modules typés. Les événements et jobs sont utilisés pour les effets asynchrones. Les workers CPU/GPU/médias sont des processus séparés quand le profil de charge ou de sécurité l'exige ; ce n'est pas un microservice par module métier.

## Preuves exigées

- Dépendances de modules documentées, aucun cycle non justifié.
- Tests d'intégration des frontières et des permissions.
- Profilage d'un job image et d'un job vidéo hors du processus API.
- Déploiement, rollback et migrations testés dans un environnement de staging.

## Conséquences

Une seule unité métier simplifie les transactions et le développement initial. L'extraction ultérieure dépendra des métriques, pas d'une règle de style.

## Déclencheur de révision

Extraire un worker ou un domaine si contention CPU/GPU, isolation de sécurité, montée en charge ou cadence d'équipe le justifie.


---

## Source : `adr/ADR-021.md`

# ADR-021 — Base relationnelle et accès aux données

- **Statut :** Supersédé — conservé pour historique
- **Date de recherche :** 2026-12-02
- **Décideur :** à désigner
- **Documents liés :** 01, 30, 31, 51

> **État v1.5 :** Supersédé par ADR-028 : PostgreSQL reste le moteur relationnel, mais la base initiale est fournie par Supabase. Les migrations SQL/Supabase CLI sont la source de vérité ; Drizzle n’est pas requis au départ.

## Contexte

Utilisateurs, organisations, projets, droits, opérations, révisions, commentaires, jobs et facturation ont des relations et doivent être transactionnels. Les fichiers lourds ne doivent pas être stockés comme blobs dans les tables métier.

## Options

| Option | Gains | Coûts et risques |
|---|---|---|
| **PostgreSQL 18.7 + Drizzle** | Version maintenue, relationnel/JSONB, transactions, contraintes et SQL explicite ; version 18 soutenue jusqu'en novembre 2030 selon la politique officielle. | Le choix du pooling, RLS, sauvegardes, index JSONB et migrations doit être testé. |
| PostgreSQL 19.0 immédiatement | Major courant depuis le 19 novembre 2026 ; nouveautés récentes. | Version toute récente au moment de la conception ; vérifier hébergeur, extensions, drivers, outils backup et retours avant standardisation. |
| Base documentaire NoSQL principale | Souplesse pour objets JSON. | Relations, permissions et transactions multi-entités plus difficiles à exprimer ; risque de dupliquer des données liées. |
| Autre SQL managé | Peut simplifier l'exploitation selon fournisseur. | Dépendance fournisseur et extensions spécifiques à évaluer ; les contrats SQL doivent rester portables si nécessaire. |

## Proposition

Prendre PostgreSQL 18.7 comme candidat prudent et Drizzle comme couche TypeScript légère, en gardant les migrations et requêtes critiques inspectables en SQL. PostgreSQL 19 reste une option à comparer avant le verrouillage de production. Stocker les métadonnées et références en base ; binaires en stockage objet.

## Preuves exigées

- Tests d'isolation entre organisations (lecture, écriture, jointures, jobs et accès indirects).
- Tests transactions concurrentes, contraintes et migrations.
- Backup/restore réel et test de restauration ponctuelle.
- Benchmark des requêtes projets, recherche, opérations et révisions.
- Validation du support PostgreSQL 18 par l'hébergeur choisi.

## Conséquences

Le relationnel conserve les liens et contraintes ; JSONB peut accueillir des parties de document versionnées, mais ne doit pas servir de fourre-tout non gouverné. Les binaires restent hors base.

## Déclencheur de révision

Réviser le major PostgreSQL, la stratégie de partitionnement ou le schéma de stockage quand les mesures et contraintes d'hébergement le justifient.


---

## Source : `adr/ADR-022.md`

# ADR-022 — Stockage objet, jobs et workers médias

- **Statut :** Supersédé — conservé pour historique
- **Date de recherche :** 2026-12-02
- **Décideur :** à désigner
- **Documents liés :** 05, 14, 20–22, 28, 51

> **État v1.5 :** Supersédé par ADR-028 : Supabase Storage et Supabase Queues/pgmq sont la première option. Les traitements lourds restent dans des workers séparés ; BullMQ/Valkey sont différés.

## Contexte

Les sources graphiques, images, fonts sous licence, audio, vidéos, proxies, exports et snapshots peuvent être volumineux. Les rendus et conversions prennent du temps et peuvent être relancés après incident.

## Options

| Option | Gains | Coûts et risques |
|---|---|---|
| **Stockage objet managé S3-compatible + BullMQ/Valkey** | Pas de cluster de stockage à opérer ; URLs temporaires ; pipeline jobs TypeScript ; workers indépendants de l'API. | La compatibilité S3 varie par fournisseur ; BullMQ peut retraiter un job ; idempotence et contrôle d'accès obligatoires. |
| SeaweedFS auto-hébergé | Contrôle et API S3 ; option si contrainte de souveraineté ou coût mesuré. | Exploitation cluster, réplication, surveillance, capacité et récupération deviennent notre responsabilité. |
| PostgreSQL pour tous les binaires | Transactions et sauvegarde centralisées. | Croissance DB, sauvegardes et I/O pénalisantes pour gros médias ; ne pas y stocker les sources lourdes. |
| Stockage local du serveur | Très simple pour POC local. | Non adapté à plusieurs instances, aux déploiements et à la résilience. |

## Proposition

Démarrer avec un stockage objet managé derrière un adapter S3. Utiliser BullMQ + Valkey comme candidat pour jobs Node/TypeScript. Les jobs sont « au moins une fois » dans certains cas : le worker doit être idempotent, vérifier les inputs et empêcher un double artifact/livraison. Les traitements FFmpeg/libvips/GPU tournent dans des processus ou conteneurs isolés, pas dans l'event loop HTTP.

## Preuves exigées

- Upload multipart, checksum, version immuable, URL signée et suppression contrôlée.
- Crash worker avant/après commit puis retry sans double artifact.
- Annulation, reprise, limite CPU/mémoire/durée et DLQ selon la queue choisie.
- Export d'une ressource, restauration et vérification d'empreinte.
- Revue de licence des binaires FFmpeg, codecs et processors.

## Conséquences

Le système objet est la source des binaires ; PostgreSQL garde les métadonnées et états ; la queue n'est jamais la source de vérité des projets.

## Déclencheur de révision

Passer à SeaweedFS ou autre stockage auto-hébergé uniquement sur exigence de contrôle, coût mesuré ou besoin géographique démontré.


---

## Source : `adr/ADR-023.md`

# ADR-023 — Interaction, géométrie et rendu Graphic

- **Statut :** Proposé — précisé par ADR-029
- **Date de recherche :** 2026-12-02
- **Décideur :** à désigner
- **Documents liés :** 06, 14, 20–25, 52, TECHNICAL-POC-PLAN

> **Précision v1.5 :** le graphe de scène natif est typé ; CanvasKit/Skia, Paper.js, Fabric.js et PixiJS sont comparés par responsabilité et non empilés automatiquement. Voir `57-graphic-scene-rendering-and-photo-pipeline.md`.

## Contexte

Graphic doit réunir composition de pages, objets vectoriels, images raster, texte, calques, masques, effets, documents multi-pages et présentations. Aucune bibliothèque candidate ne couvre à elle seule la promesse complète d'un logiciel de classe Photoshop/Illustrator.

## Options

| Option | Ce qu'elle apporte | Ce qu'elle ne fournit pas / risque |
|---|---|---|
| **Fabric.js** | Manipulation d'objets canvas, contrôle, groupe, transformations, filtres, brosses et I/O JSON/SVG. | Son JSON ne doit pas devenir le document natif ; ne livre pas un éditeur raster professionnel ni tous les outils vectoriels pro. |
| **Paper.js** | Scene graph vectoriel, chemins et courbes Bézier. | Plus spécialisé géométrie/path ; outils document, raster, présentation et collaboration à construire. |
| **PixiJS** | Rendu GPU performant pour scènes denses et preview. | Pas un éditeur de document avec outils page, texte, calques, propriétés et historique ; WebGPU est encore expérimental dans les docs consultées. |
| **CanvasKit/Skia** | API bas niveau dessin, path, texte et surface accélérée via WebAssembly. | Il faut construire interactions, hit testing, modèle et outils ; complexité C++/WASM et bundles. |
| **Renderer entièrement maison** | Contrôle précis du comportement et des performances. | Coût élevé et risque de reconstruire des primitives déjà disponibles. |

## Proposition

Garder `GraphicDocument` MIRACraft comme source de vérité. Faire un POC Fabric.js comme candidat d'interaction, Paper.js seulement pour les cas d'édition path, et mesurer PixiJS/CanvasKit comme alternatives de rendu si Fabric ne passe pas les mesures. Ne pas intégrer les quatre. Traiter le raster editing avancé comme sous-système planifié, pas comme capacité déjà acquise.

## Critères

Manipulation, précision des transformations, paths, texte, groupes, import, hit testing, pan/zoom, stabilité du modèle après sauvegarde, undo, mémoire, latence, collaboration et exports.

## Preuves exigées

Fixtures identiques, tests de documents denses, latence p50/p95, mémoire après session, round-trip native document, comparaison export et review licence des versions exactes.

## Conséquences

Les objets, pages et opérations restent portables si l'adapter canvas est remplacé. La couche d'interaction sera choisie après mesure, pas sur la seule richesse d'une démo.

## Déclencheur de révision

Si le premier moteur exige brosses, masques, blending ou documents gigapixel avant la sortie, créer un POC raster dédié et réévaluer le calendrier.


---

## Source : `adr/ADR-024.md`

# ADR-024 — Réutiliser le Graphic Engine dans Brand

- **Statut :** Proposé — à confirmer par POC
- **Date :** 2026-12-02
- **Décideur :** à désigner
- **Documents liés :** 06, 07, 14–16, 52, 53

## Contexte

Brand doit gérer une identité comme un système cohérent : brief, pistes, logos, variantes, palette, typographie, règles, applications, guidelines et releases. Il doit permettre de dessiner les logos et supports sans maintenir un deuxième moteur de canvas.

## Options

| Option | Gains | Coûts et risques |
|---|---|---|
| **Brand Model + Graphic Engine partagé** | Une seule surface de dessin ; mêmes objets, export, calques et opérations ; Brand ajoute les relations et règles métier. | Les besoins de Brand doivent être traduits dans les capabilities du Graphic Engine et dans des vues spécialisées. |
| Moteur graphique distinct pour Brand | Peut optimiser une surface centrée logo/guide. | Duplique sélection, texte, vectoriel, export, undo, collaboration et bugs ; divergence de documents. |
| Brand comme générateur de fichiers statiques | MVP superficiellement plus simple. | Pas de réédition avancée, de variantes reliées ou d'applications cohérentes ; ne satisfait pas la vision du studio. |

## Proposition

Retenir le modèle métier Brand natif et déléguer le dessin au Graphic Engine. Une `BrandRelease` immuable référence les versions exactes des logos, variantes, palettes, fontes, règles et applications. Elle peut publier des tokens/assets vers Product Design sans copier silencieusement les sources.

## Preuves exigées

Créer un logo dans Graphic, le référencer dans Brand, publier deux variantes, modifier une source dans une nouvelle version et afficher les usages impactés. Utiliser une BrandRelease dans un flyer et un prototype UI.

## Conséquences

La qualité du Brand Studio dépend du Graphic Engine. Il faut traiter Brand comme workflow métier et gouvernance de marque, pas comme un deuxième canvas.

## Déclencheur de révision

Revoir uniquement si un besoin métier propre à Brand ne peut pas être couvert par les capacités graphiques communes sans les déformer.


---

## Source : `adr/ADR-025.md`

# ADR-025 — Preview, timeline et rendu de l'Animation Engine

- **Statut :** Proposé — non accepté
- **Date de recherche :** 2026-12-02
- **Décideur :** à désigner
- **Documents liés :** 09, 28, 54, TECHNICAL-POC-PLAN

## Contexte

La cible inclut motion design, vidéos promotionnelles et production de films d'animation en séries/épisodes/scènes/plans. Le premier lot doit être réaliste : motion design/vidéo courte, sans renoncer au modèle film.

## Options

| Option | Gains | Coûts et risques |
|---|---|---|
| Canvas 2D seul | Démarrage simple et API web disponible. | Peut atteindre les limites sur scènes nombreuses, effets et preview ; mesures nécessaires. |
| **PixiJS + modèle/timeline natifs** | Preview WebGL, scène 2D et textures ; contrôle total des données, pistes, keyframes et rigs. | MIRACraft doit construire la timeline, les outils, le scene graph métier et les renders. |
| Motion Canvas | TypeScript code-first, animations vectorielles et preview temps réel ; MIT. | Ne remplace pas un éditeur visuel de scènes/timeline ; utile comme générateur ou template, pas comme cœur utilisateur sans preuve. |
| Theatre.js | Runtime d'animation et editor/studio visuel. | Licence par package : core Apache-2.0, Studio AGPL-3.0 ; risque de copyleft si l'éditeur Studio est intégré au SaaS. |
| OpenToonz comme moteur embarqué | Référence réelle de production 2D. | Application desktop C++, pas package web ; intégration d'un autre système et analyse des composants tiers. |

## Proposition

Évaluer PixiJS comme preview, garder le modèle de timeline natif, utiliser FFmpeg pour encodage et OpenTimelineIO seulement pour l'interchange éditorial futur. Inclure Motion Canvas dans un petit POC comparatif pour les animations code-first. Ne pas embarquer Theatre.js Studio ni OpenToonz dans le cœur SaaS sans décision juridique et architecture dédiée.

## Preuves exigées

Timeline 10 secondes avec 3 pistes et 100 keyframes ; même fixture dans preview et rendu final ; synchronisation audio ; charge de scènes ; reproductibilité des jobs ; comparaison de coûts ; SBOM et configuration exacte FFmpeg.

## Conséquences

Le moteur reste indépendant des outils d'export. La timeline et le modèle natif sont notre responsabilité, ce qui protège la possibilité d'évoluer vers épisodes, plans, personnages et rigs.

## Déclencheur de révision

Après validation du POC motion design et avant de développer storyboard/animatic et rigging.


---

## Source : `adr/ADR-026.md`

# ADR-026 — Éditeur UI Product Design : Penpot ou surface native

- **Statut :** Proposé — non accepté
- **Date de recherche :** 2026-12-02
- **Décideur :** à désigner
- **Documents liés :** 08, 15, 29, 30, 55, TECHNICAL-POC-PLAN

## Contexte

Product Design combine Product Definition (brief, recherches, besoins, exigences, use cases) et conception UX/UI (flows, wireframes, maquettes, composants, prototype et handoff). React Flow couvre les diagrammes, pas les maquettes.

## Options

| Option | Gains | Coûts et risques |
|---|---|---|
| **Penpot auto-hébergé derrière un adapter** | Éditeur UI/SVG existant ; composants, layouts et prototypes déjà disponibles ; MPL-2.0. | Application complète avec frontend ClojureScript/React et backend Clojure/JVM/PostgreSQL ; SSO, projets, assets, permissions, webhooks, backups, mises à jour et coûts de maintenance à intégrer. |
| **Surface UI native fondée sur les primitives Graphic** | Expérience intégrée, document et collaboration sous contrôle MIRACraft ; alignement avec modèles natifs. | Il faut développer contraintes, auto-layout, composants, variantes, responsive, interactions et runtime prototype ; effort important. |
| Penpot comme outil externe avec import/export | Réduction de l'intégration initiale. | Expérience fragmentée ; pertes de données et incohérence de projet à contrôler. |

## Proposition

Réaliser un POC Penpot et un POC natif sur le même parcours. Ne pas traiter Penpot comme un package React. Choisir en fonction du coût total et de la continuité utilisateur, pas seulement de la vitesse pour dessiner un écran.

## Preuves exigées

SSO, utilisateurs/équipes, permissions, création/retour d'un projet, API/objets, webhooks, commentaire, assets/tokens, export, backup/restore, mise à jour, mapping des révisions et coût opérationnel. Le chemin natif doit démontrer frames, contraintes, composants, prototype et round-trip.

## Conséquences

Si Penpot est retenu, il devient un système externe derrière adapter, pas un nouveau moteur MIRACraft incorporé au même runtime. Si natif, réutiliser les primitives Graphic mais créer un modèle UI spécialisé.

## Déclencheur de révision

Décider avant la construction de l'éditeur UI complet ; réévaluer après POC et tests avec des designers.


---

## Source : `adr/ADR-027.md`

# ADR-027 — Model Gateway et orchestration IA

- **Statut :** Proposé — non accepté
- **Date de recherche :** 2026-12-02
- **Décideur :** à désigner
- **Documents liés :** 04, 26–28, 31, 51–55

## Contexte

Les agents doivent comprendre les demandes et préparer des opérations autorisées. Les modèles peuvent changer, leurs prix/limites aussi, et les modèles d'image/vidéo ont des licences distinctes de leurs bibliothèques d'inférence.

## Options

| Option | Gains | Coûts et risques |
|---|---|---|
| **Adapter MIRACraft vers un provider initial** | Contrôle simple, surface réduite, plus facile à tester. | Migration à écrire si le fournisseur change ; plusieurs APIs à maintenir si plusieurs providers arrivent rapidement. |
| LiteLLM OSS Gateway derrière adapter | Normalisation d'appels, routage et suivi de coûts multi-fournisseurs ; noyau OSS MIT. | Fonctions Enterprise séparées ; ajoute un service à exploiter ; comportements/protocoles des providers ne sont pas tous identiques. |
| Framework multi-agent complet au démarrage | Délégation et outils avancés. | Plus d'états, traces, coûts et comportements difficiles à déboguer ; pas nécessaire avant d'avoir des tâches répétitives prouvées. |
| ComfyUI dans le cœur | Prototypage visuel de workflows de diffusion. | GPL-3.0 et couplage à un outil/graphes particuliers ; ne pas intégrer au cœur SaaS sans stratégie de licence. |

## Proposition

L'orchestrateur reste une logique métier MIRACraft : contexte, plan, autorisations, budgets, validation et suivi des opérations. Démarrer avec un provider principal et un adaptateur maison ; ajouter LiteLLM si le multi-provider, le routage et le suivi justifient son exploitation. Garder génération image/vidéo dans des workers isolés. Diffusers peut être évalué, mais la licence des checkpoints et données reste indépendante.

## Preuves exigées

Même tâche sur un provider principal et fallback ; coût/latence ; limites utilisateur/organisation ; sortie JSON validée par schéma ; refus d'outil non autorisé ; absence de secrets dans logs ; version/modèle/prompt et provenance enregistrés ; revue de licence du modèle.

## Conséquences

Les modèles ne modifient jamais directement les documents. Ils produisent des propositions structurées qui passent par permissions, Operation System et moteur natif.

## Déclencheur de révision

Ajouter une orchestration plus complexe seulement lorsque plusieurs tâches inter-agents répétables et mesurées dépassent les capacités du planner interne.


---

## Source : `adr/ADR-028.md`

# ADR-028 — Supabase comme plateforme backend managée

- **Statut :** Accepté dans le périmètre défini par le propriétaire du produit ; POC d'intégration obligatoire
- **Date :** 2026-12-03
- **Décideur :** propriétaire de MIRACraft
- **Documents liés :** 01, 28–31, 43, 45, 51, 56

## Contexte

MIRACraft a besoin d'authentification, de données relationnelles, de stockage de fichiers, de temps réel, de fonctions serveur et de files de tâches. Maintenir immédiatement un backend complet et plusieurs services spécialisés ajouterait une charge d'exploitation avant que les quatre moteurs soient prouvés.

## Décision

Utiliser Supabase comme plateforme backend managée pour Auth, PostgreSQL, RLS, Storage, Realtime, Edge Functions et Supabase Queues/pgmq dans le périmètre initial.

Ne pas construire en parallèle un backend NestJS généraliste pour reproduire ces capacités. La logique métier peut résider dans SQL/RPC et Edge Functions courtes. Un service long-running ne sera ajouté que pour un besoin mesuré (workers médias, renderer, IA/GPU ou serveur collaboratif spécialisé).

Les binaires lourds et les traitements créatifs restent séparés : Storage garde les fichiers ; des workers conteneurisés traitent les tâches longues. Les Edge Functions ne sont pas le moteur de rendu. Supabase Edge Functions sont limitées à des actions courtes et doivent respecter les quotas du plan ; le POC mesure les limites effectives et le coût.

## Options considérées

| Option | Décision | Motif |
|---|---|---|
| Supabase comme backend managé + workers ciblés | **Retenu** | Couvre les besoins backend communs et évite plusieurs services initiaux |
| Supabase + NestJS complet dès le départ | Non retenu au départ | Duplication des APIs, sessions, validation et logique CRUD ; à revoir si une frontière métier l'exige |
| Backend auto-construit complet | Non retenu au départ | Charge d'exploitation non nécessaire avant POC |

## Répartition

- Auth/identité : Supabase Auth.
- Client Web : `@supabase/supabase-js` avec clé publishable et JWT utilisateur.
- Edge Function user-facing : `@supabase/server` avec `auth: 'user'`; la fonction utilise le client RLS-scoped (`ctx.supabase`).
- Edge Function appelée par un worker/service : `@supabase/server` avec `auth: 'secret'` uniquement si un privilège serveur est nécessaire (`ctx.supabaseAdmin` contourne RLS). La clé secret n'est jamais distribuée côté client.
- Les nouvelles clés de projet sont transportées dans l'en-tête `apikey`, pas dans `Authorization: Bearer`. Si `verify_jwt = false` est configuré pour ce parcours, l'authentification doit être effectuée par `@supabase/server` ou une validation explicite dans chaque handler ; ne jamais désactiver le contrôle sans authentifier le handler.
- Données métier : PostgreSQL Supabase avec RLS et migrations SQL versionnées.
- Fichiers : Supabase Storage ; versions métier gérées par MIRACraft.
- Présence et diffusion : Supabase Realtime Broadcast/Presence.
- Fonctions courtes : Supabase Edge Functions.
- Jobs : Supabase Queues/pgmq au départ.
- Rendu, médias et IA lourde : processus de traitement séparés qui consomment les jobs.

## Conditions de réussite

- RLS testé pour les organisations, workspaces, membres, invités et utilisateurs révoqués.
- Pas de clé secrète dans le client.
- Mutations du document protégées par le Operation System.
- Edge Functions limitées à des actions compatibles avec leurs quotas.
- Jobs idempotents même lorsqu'un message est relu.
- Storage et Realtime respectent les mêmes scopes d'autorisation que PostgreSQL.
- Local development et migrations reproductibles avec Supabase CLI épinglé ; nouvelle initialisation CLI 3.4.0+ avec `config.jsonc` ou format TOML existant.
- Les fonctions user/machine utilisent le bon mode `@supabase/server`; un appel sans jeton utilisateur ou avec un `apikey` non autorisé échoue. Une clé secret ne se retrouve jamais dans les bundles.
- RLS, GRANT Data API, vues, fonctions privilégiées, Storage upsert et sessions révoquées passent les tests négatifs.
- Les URLs signées et le cache CDN ont une stratégie explicite ; aucune révocation instantanée individuelle n'est promise.
- Le versioning Storage Public Alpha est facultatif et ne remplace pas le versioning métier MIRACraft.

## Conséquences

NestJS, Drizzle, BullMQ et Valkey ne sont pas des dépendances initiales obligatoires. Ils restent des options de remplacement/extension, pas le socle. Supabase devient une dépendance fournisseur importante ; les modèles de documents et les opérations restent indépendants, et le stockage utilise des références et chemins documentés pour faciliter la portabilité.

## Déclencheur de révision

Réviser si les limites de Supabase, les coûts, les besoins de charge, l'isolation réglementaire ou le temps réel ne passent pas les POC. Une migration doit être motivée par des mesures, pas par une préférence abstraite.


---

## Source : `adr/ADR-029.md`

# ADR-029 — Architecture du renderer Graphic et du graphe de scène

- **Statut :** Proposé — à décider après POC
- **Date :** 2026-12-03
- **Décideur :** à désigner
- **Documents liés :** 06, 52, 57, TECHNICAL-POC-PLAN-v1.6

## Contexte

Graphic doit réunir vectoriel, texte, raster, masques, effets et documents éditoriaux. CanvasKit/Skia, Fabric.js, Paper.js et PixiJS ne fournissent pas les mêmes responsabilités. Les empiler tous augmenterait le coût d'intégration et les conversions de modèles.

## Options

| Option | Apporte | Limites |
|---|---|---|
| Fabric.js comme canvas central | Manipulation d'objets et outils de base déjà disponibles | Le rendu et le modèle d'objets restent ceux de Fabric ; raster pro et moteur métier à construire |
| CanvasKit/Skia + interactions MIRACraft | Rendu 2D WebGL2, paths, texte et images ; document natif maîtrisé | Outils, hit testing, historique et opérations restent à développer ; complexité WASM et gestion mémoire |
| PixiJS comme renderer Graphic et Animation | Rendu 2D GPU et API de scène commune | N'est pas un éditeur graphique ou photo professionnel ; texte/vectoriel/exports nécessitent des sous-systèmes supplémentaires |
| Combinaison complète de CanvasKit + Paper + Pixi + Fabric | Chaque brique semble couvrir une partie | Risque de doubles modèles, conversions, synchronisation et dépendances multiples ; non retenu sans preuves |

## Proposition à tester

- `GraphicDocument` natif MIRACraft.
- GraphicDocument indépendant des bibliothèques ; graphe spatial unique pour vecteur, raster, texte, masques et effets.
- CanvasKit/Skia comme candidat de rendu Graphic WebGL2/WASM, à comparer à Fabric.js sur les mêmes fixtures.
- Paper.js comme candidat de géométrie et d'opérations booléennes vectorielles ; les conversions doivent préserver les chemins natifs.
- PixiJS comme candidat de preview Animation, pas renderer Graphic par défaut. WebGL/WebGL2 est le chemin de production documenté ; WebGPU est expérimental à la date de revue.
- libvips/Sharp pour traitements image serveur dans un worker, non pour le canvas interactif ou Edge Functions.
- Les rigs/timelines restent dans Animation et référencent les objets Graphic par ID/version ; pas d'arbre universel fusionnant temps et espace.

Le choix final doit suivre le POC sur des fixtures identiques. Skia C++ PathOps ne doit pas être considéré comme exposé dans CanvasKit tant que le binding de la version ciblée n'est pas démontré. WebGPU n'est pas la cible de base du premier renderer.

## Preuves obligatoires

Round-trip du document natif, sélection/hit testing, manipulation, courbes, boolean paths, texte, import SVG, raster+vector combinés, filtres et masques, export, mémoire WASM/GPU, performance sur appareils définis, comportement en WebView mobile futur, licence et coût de maintenance. Ajouter un POC d'import/export SVG en round-trip, un test de stabilité du renderer après ouverture/fermeture répétée, et la preuve que les appels PathOps exigés sont réellement exposés par le binding CanvasKit choisi.

## Conséquences

Les moteurs et opérations MIRACraft restent indépendants du renderer. Une couche adapter est requise. Les performances 60 FPS ou la parité Photoshop/Illustrator ne sont pas promises avant mesure.

## Garde-fou d'intégration

Le POC ne doit pas empiler CanvasKit, Fabric.js, Paper.js et PixiJS comme quatre couches concurrentes du même document. CanvasKit/Skia est le candidat de dessin ; Paper.js est évalué uniquement pour la géométrie booléenne/paths ; Fabric.js sert de comparatif pour l'interaction ; PixiJS est évalué pour le preview Animation. Toute combinaison retenue doit prouver la conversion sans perte, les performances et la maintenance.


---

## Source : `adr/ADR-030.md`

# ADR-030 — Ordre de livraison des plateformes

- **Statut :** Accepté — décision produit
- **Date :** 2026-12-03
- **Décideur :** propriétaire de MIRACraft
- **Documents liés :** 00, 36, 38, 51

## Décision

L'ordre de réalisation est :

1. **Web en premier** : application React/TypeScript accessible par navigateur ; c'est la première porte d'entrée et la référence fonctionnelle.
2. **Mobile ensuite** : emballer le cœur Web avec Capacitor pour iOS et Android, puis ajouter des plugins natifs Swift/Kotlin seulement pour les capacités qui en ont besoin.
3. **Desktop après** : créer le client Electron lorsque la valeur desktop est justifiée par les usages et les POC.

Capacitor n'est pas utilisé pour le client desktop. Electron n'est pas introduit avant la validation de la version Web et du client mobile.

## Conséquences

Les studios et moteurs doivent séparer les APIs navigateur des accès natifs au système de fichiers, caméra, mémoire, notifications et partage. Les capacités GPU et codec sont détectées à l'exécution ; aucun moteur ne suppose WebGPU ou un codec présent sur tous les appareils.

## Conditions

- La version Web reste utilisable sans runtime natif.
- Les plugins Capacitor sont optionnels et possèdent un fallback Web quand cela a du sens.
- Les performances sont mesurées sur appareils mobiles réels avant l'ouverture de la livraison mobile.


# Playbooks


---

## Source : `playbooks/agent-spec-to-implementation.md`

# Playbook — Transformer une spécification en tranche de développement

- **Déclencheur :** une spécification est approuvée pour implémentation et les décisions bloquantes sont prises.
- **Résultat attendu :** un lot de tâches limité qu'un agent ou développeur peut construire et vérifier sans inventer les règles métier.
- **Responsable :** développeur/agent d'implémentation ; validation par le responsable produit/technique.
- **Participants :** responsable du moteur, QA, sécurité ou design selon le périmètre.
- **Entrées :** spécification, critères, ADR, contrats, fixtures et accès nécessaires.
- **Sorties :** code, tests, rapport d'exécution, références de preuve et documentation mise à jour.

## Prérequis

- Spécification lue intégralement, statut identifié et documents dépendants ouverts.
- ADR bloquants identifiés ; aucune décision technique manquante n'est supposée.
- Critères d'acceptation, données d'exemple et scénarios d'erreur disponibles.

## Procédure

1. Identifier le parcours utilisateur et le résultat observable.
2. Extraire les exigences et conserver leurs identifiants ; ne pas inventer de critères.
3. Lister les dépendances : document natif, opérations, permissions, ressources, jobs, événements et interfaces.
4. Vérifier les décisions ; si un ADR bloquant est ouvert, préparer les options avant le code.
5. Dessiner une tranche verticale comprenant point d'entrée, logique, données, moteur et test.
6. Écrire le plan de test : nominal, erreur, permissions, reprise et migration si applicable.
7. Implémenter le minimum utile ; laisser les capacités différées de côté.
8. Exécuter les tests et conserver code retour, environnement, versions et rapports.
9. Mettre à jour spécification, changelog, liens vers code, tests et limites connues.
10. Vérifier que le moteur reste propriétaire du document natif et que l'IA ne contourne pas Operation System.

## Vérification finale

Chaque exigence de la tranche possède un statut `pass`, `fail`, `blocked`, `not-tested` ou `not-applicable` avec une preuve ou une raison.

## Retour arrière / reprise

Pour une migration ou une mutation de données, appliquer la procédure de rollback documentée. Si aucun rollback fiable n'existe, arrêter avant l'effet irréversible et demander validation explicite.

## Escalade et arrêt sûr

Arrêter si l'implémentation exige une permission implicite, une conversion avec perte non déclarée, une décision ouverte irréversible ou un comportement non spécifié touchant propriété/données.


---

## Source : `playbooks/architecture-document-review.md`

# Playbook — Revoir une spécification ou une architecture

- **Déclencheur :** création ou modification d'une spécification, d'un contrat, d'un modèle natif ou d'une frontière de module.
- **Résultat attendu :** décision `keep`, `simplify`, `split`, `merge`, `defer`, `rewrite` ou `remove`, avec justification et actions assignées.
- **Responsable :** architecte ou référent du domaine ; approbation par Product Owner pour les décisions de périmètre.
- **Participants :** développeur du domaine, designer/PM concerné, sécurité ou opérations si le changement les touche.
- **Entrées :** document source, parent, dépendances, ADR, cas d'usage, référentiels applicables.
- **Sorties :** document corrigé, décision, ADR si nécessaire, mise à jour du changelog et preuves.

## Prérequis

- Accès aux sources primaires et aux documents liés.
- Une copie/version contrôlée des fichiers à modifier.
- Identité du lecteur et résultat utilisateur attendus.

## Procédure

1. Lire le document source, son parent, ses dépendances et les ADR associés.
2. Nommer le problème utilisateur ou le besoin d'ingénierie résolu ; si aucun n'existe, proposer suppression ou différé.
3. Vérifier si la responsabilité, les données, le cycle de vie ou l'interface sont réellement distincts des autres domaines.
4. Comparer avec les mécanismes existants du produit et les pratiques industrielles utiles ; ne retenir un standard que pour sa partie applicable.
5. Vérifier le statut et la version sur la source primaire ; enregistrer la date et l'édition.
6. Rechercher une solution plus simple : fonction interne avant API, module avant service, registre statique avant plugin, table relationnelle avant base spécialisée, mono-agent avant multi-agent.
7. Identifier les cas d'échec, permissions, isolation, coût récurrent, effets irréversibles et limites de compatibilité.
8. Classer chaque énoncé : retenu, proposé, à décider, différé, implémenté avec preuve ou remplacé.
9. Écrire les critères observables et leur méthode de vérification ; ne pas présenter une exigence comme un test passé.
10. Créer ou actualiser un ADR uniquement si le choix est coûteux, risqué, externe, difficile à inverser ou modifie plusieurs frontières.
11. Mettre à jour parent/enfant, index, glossaire, changelog et références.
12. Exécuter `python tools/verify_docs.py` et résoudre les erreurs bloquantes.

## Vérification finale

- Le lecteur peut-il identifier quoi faire, avec quelles entrées et quel résultat ?
- Le document dit-il ce qui est hors périmètre et ce qui reste ouvert ?
- Existe-t-il une option plus simple offrant le même résultat ?
- Chaque critère renvoie-t-il à un test ou à une revue déterminable ?

## Retour arrière / reprise

Si une réécriture retire une exigence nécessaire ou crée une référence cassée, restaurer la dernière version contrôlée, corriger le changement et enregistrer la différence dans le changelog.

## Escalade et arrêt sûr

Arrêter la revue et ouvrir un ADR si les sources se contredisent, si le choix touche la propriété des données, les permissions, la sécurité, une migration irréversible ou un coût majeur non estimé.


---

## Source : `playbooks/open-source-component-selection.md`

# Playbook — Sélectionner et intégrer une brique open source

- **Statut :** procédure opérationnelle
- **Lecteur :** développeur, architecte ou responsable de domaine
- **Déclencheur :** ajout, remplacement, fork ou mise à jour majeure d'une dépendance
- **Sortie :** décision documentée, inventaire de licence et preuve de test

## 1. Décrire le besoin

1. Nommer la tâche utilisateur ou technique à améliorer.
2. Décrire le comportement attendu et son volume représentatif.
3. Lister les contraintes de latence, mémoire, formats, sécurité et exploitation.
4. Identifier ce qui peut être développé avec le socle déjà présent.
5. Définir un test d'acceptation avant de télécharger la dépendance.

## 2. Vérifier la source du code

- Utiliser le dépôt officiel ou le site du mainteneur.
- Vérifier l'activité et les releases, les avis de sécurité et les issues bloquantes.
- Lire le README, le fichier de licence, les dossiers `third_party`, les plugins et les modèles téléchargés.
- Ne pas se contenter du badge de licence affiché sur GitHub.
- Vérifier si le paquet open source dépend d'un service hébergé ou d'une fonction commerciale.

## 3. Vérifier le droit d'usage

1. Enregistrer l'expression SPDX de la version réelle.
2. Contrôler les dépendances transitives et les fichiers tiers.
3. Distinguer bibliothèque permissive, LGPL, GPL, AGPL, MPL et composants propriétaires.
4. Décrire le mode d'utilisation : lien/bibliothèque, exécutable séparé, modification, distribution binaire, SaaS réseau.
5. Pour toute obligation non évidente, demander une revue juridique avant adoption.
6. Les poids IA, datasets, polices, photos, sons, templates et plugins doivent avoir un registre de droits séparé.

## 4. Construire un prototype de comparaison

- Utiliser le même jeu de données et le même environnement pour tous les candidats.
- Mesurer les critères définis avant l'essai.
- Tester les erreurs, fichiers invalides, volumétrie et dégradation.
- Tester la sauvegarde/réouverture et les formats d'échange si le candidat touche aux documents.
- Ne pas confondre démo visuelle et test de non-régression.

## 5. Choisir ou refuser

Enregistrer dans un ADR : options, critères, mesures, limites, licence, coûts d'exploitation, verrouillage, solution de sortie et responsable. Une dépendance n'est acceptée que si son gain dépasse le coût de maintenance qu'elle introduit.

## 6. Intégrer derrière une frontière claire

- Définir un adapter MIRACraft si la bibliothèque ne doit pas devenir notre modèle natif.
- Ne pas exposer directement son format de sérialisation comme document canonique sans ADR.
- Épingler la version et verrouiller le fichier de dépendances.
- Ajouter tests de contrat, sécurité et performance.
- Générer/mettre à jour le SBOM et les notices.
- Documenter comment désinstaller ou remplacer le composant.

## 7. Mise à jour et retrait

À chaque mise à jour majeure, recontrôler licence, API, CVE, compatibilité et métriques. Si le projet est archivé, si le mainteneur arrête la maintenance ou si le coût d'exploitation devient trop élevé, activer une évaluation de remplacement. Ne pas continuer à utiliser un composant abandonné uniquement parce qu'il est déjà intégré.

## 8. Preuve minimale à conserver

- dépôt et version ;
- date de revue ;
- licence principale et exceptions ;
- liste des dépendances critiques ;
- résultat du prototype ;
- décision ADR ;
- SBOM et notices ;
- personne ayant approuvé l'intégration.


---

## Source : `playbooks/release-readiness-review.md`

# Playbook — Revoir la préparation d'une release

- **Déclencheur :** promotion d'une version vers un environnement partagé ou de production.
- **Résultat attendu :** décision `go`, `go with conditions` ou `no-go`, fondée sur des preuves.
- **Responsable :** release owner ; décision avec responsable technique et représentant produit.
- **Participants :** QA, sécurité, opérations, données et support selon le changement.
- **Entrées :** commit/tag, rapports CI, migrations, résultats sécurité, changements et notes de version.
- **Sorties :** décision signée, liste des risques/conditions, plan de rollback et enregistrement release.

## Prérequis

Les preuves sont accessibles ; environnement et scope de la release sont identifiés ; un responsable peut arrêter la promotion.

## Procédure

1. Vérifier que version, commit et dépendances sont identifiables.
2. Examiner tests unitaires, intégration, contrat, parcours et migrations.
3. Vérifier que les résultats de sécurité et dépendances sont traités ou explicitement acceptés.
4. Vérifier SBOM et provenance de build lorsque prévus par le niveau de risque.
5. Contrôler la sauvegarde et la procédure de restauration appropriées au domaine.
6. Vérifier feature flags et rollback ; un flag ne remplace pas un contrôle d'accès.
7. Examiner observabilité et alertes des parcours touchés.
8. Évaluer coût et capacité des traitements lourds.
9. Lire notes de version et limites connues.
10. Faire approuver les migrations et effets externes irréversibles.

## Vérification finale

La décision est `go`, `go with conditions` ou `no-go`. Toute condition possède un responsable, une échéance et un moyen de preuve.

## Retour arrière / reprise

Le plan doit indiquer déclencheur, acteur, étapes, données impactées et validation de restauration. Si un rollback de données est impossible, définir une migration corrective et un garde-fou avant promotion.

## Escalade et arrêt sûr

Bloquer la release en cas de faille critique non acceptée, migration non récupérable, perte de données, autorisation non testée sur un parcours sensible ou absence de preuve pour une revendication de conformité.


---

## Source : `playbooks/specification-value-gate.md`

# Playbook — Décider si une spécification ou un système mérite d'exister

- **Déclencheur :** proposition d'un nouveau domaine, module, moteur, service, mécanisme ou document.
- **Résultat attendu :** décision `keep`, `merge`, `simplify`, `defer` ou `remove`, avec gain attendu, coût évité et preuve nécessaire.
- **Responsable :** Product Owner pour la valeur ; architecte pour les frontières ; responsable du domaine pour l'exécution.
- **Entrées :** besoin utilisateur, architecture existante, métriques ou retours disponibles, standards pertinents et coûts estimés.
- **Sorties :** fiche courte de décision, modification de la spécification et ADR si nécessaire.

## Procédure

1. Décrire le résultat utilisateur ou opérationnel en une phrase sans nommer la solution.
2. Identifier qui utilise la capacité, dans quel parcours et à quelle fréquence attendue (si connue).
3. Décrire le coût actuel ou le problème si la capacité n'existe pas ; distinguer fait, hypothèse et intuition.
4. Chercher si une capacité existante couvre déjà le besoin ; vérifier les doublons de données, responsabilité, API et cycle de vie.
5. Comparer au moins une solution plus simple : fonction, module, tâche de fond, règle manuelle ou intégration existante.
6. Déterminer le plus petit résultat qui peut être livré et mesuré.
7. Définir un critère d'acceptation et la preuve qui permettra de l'évaluer.
8. Identifier le coût de construction, d'exploitation, de support, de sécurité et de migration.
9. Décider : conserver, fusionner, simplifier, différer ou supprimer.
10. Si différé, noter le déclencheur concret qui permettra de réexaminer le sujet.

## Questions d'arrêt

- Aucun utilisateur ou rôle ne peut être nommé.
- Aucun problème ou gain n'est observable.
- Le besoin est déjà couvert sans défaut démontré.
- La sophistication coûte plus qu'une solution simple sans avantage mesuré.
- Les droits, données ou effets secondaires sont impossibles à contrôler.

## Preuves à conserver

Cas utilisateur, mesure de départ, retour utilisateur, benchmark, test de prototype, estimation de coût ou référence externe primaire. Un avis de modèle ne constitue pas une preuve indépendante.


---

## Source : `playbooks/standards-review.md`

# Playbook — Vérifier et appliquer un standard ou une pratique externe

- **Déclencheur :** une spécification cite un standard, une recommandation, une API normative ou un pattern d'architecture.
- **Résultat attendu :** référence confirmée, version datée, périmètre d'application, limites et exigences/tests MIRACraft associés.
- **Responsable :** architecte ou spécialiste du domaine ; revue sécurité/légale si nécessaire.
- **Entrées :** nom exact, numéro/édition, source primaire, document MIRACraft et besoin que la référence doit couvrir.
- **Sorties :** ligne dans `INDUSTRY-STANDARDS-REGISTER.md`, mapping dans la spécification et date de prochaine revue.

## Procédure

1. Classer la référence : norme formelle, spécification technique, RFC/BCP, recommandation, modèle, pattern ou pratique communautaire.
2. Ouvrir la source primaire (ISO, IEC, W3C, IETF, OMG, OWASP, NIST ou propriétaire officiel).
3. Relever le numéro exact, l'édition, la date de publication et le statut : publié, confirmé, en révision, brouillon, retiré ou remplacé.
4. Vérifier les errata, versions suivantes et projets de remplacement lorsque la source les affiche.
5. Extraire uniquement les parties qui répondent au besoin MIRACraft ; ne pas recopier la norme ni supposer l'ensemble de ses exigences.
6. Transformer les obligations retenues en exigences et tests concrets, avec identifiants.
7. Noter les limites : ce que la référence ne prouve pas et les exceptions du produit.
8. Vérifier qu'une option plus simple ou une pratique non normative couvre le besoin sans perte importante.
9. Mettre à jour le registre et la spécification avec la date de consultation et le lien source.
10. Définir un déclencheur de revue : nouvelle édition, statut modifié, nouvelle fonctionnalité ou changement de risque.

## Arrêt sûr

Ne pas déclarer conformité si seuls les liens ont été lus. Pour toute certification, obligation légale ou interprétation de licence, définir le périmètre exact et obtenir une revue compétente.


---

## Source : `playbooks/studio-engine-mvp-slice.md`

# Playbook — Définir et livrer le MVP d'un studio

- **Déclencheur :** un studio est prioritaire et son premier cas d'usage doit être rendu utilisable.
- **Résultat attendu :** une personne termine une création simple, la sauvegarde, la rouvre, la modifie et l'exporte sans perdre le modèle natif.
- **Responsable :** Product Owner et responsable du moteur ; revue par architecte et utilisateur cible.
- **Participants :** développeur moteur, designer, QA ; sécurité si import, code ou partage.
- **Entrées :** fiche studio, contrat commun, cas d'usage, fichier(s) de test et décisions bloquantes.
- **Sorties :** périmètre MVP, modèle natif minimal, opérations exposées, tests et limites.

## Prérequis

- Lire la fiche du studio, le contrat commun, Operation System, ressources, QA et ADR liés.
- Nommer le type de document natif choisi pour la tranche.
- Définir un jeu de fichiers/documents de test représentatif et dont les droits sont connus.
- Lister fonctions incluses, différées et explicitement hors périmètre.

## Procédure

1. Décrire le cas utilisateur et le livrable final en une phrase.
2. Définir le document natif minimal : objets, relations, identifiants stables et version de schéma.
3. Décrire interactions indispensables et états d'erreur du studio.
4. Déclarer les opérations natives utiles et leurs préconditions.
5. Faire créer une création manuellement avant d'ajouter l'assistance IA.
6. Sauvegarder, fermer et rouvrir le document ; comparer sa structure et non seulement l'aperçu.
7. Tester les opérations d'annulation réellement supportées.
8. Ajouter l'import/export d'un petit nombre de formats seulement, puis tester les fichiers réels.
9. Ajouter permissions, audit et validation sur les points du parcours qui le nécessitent.
10. Mesurer performances et mémoire sur des documents représentatifs ; ne pas inventer de seuil sans besoin.
11. Faire essayer le parcours par un utilisateur cible et noter les blocages observés.
12. Mettre à jour la fiche moteur, critères et ADR si une décision technique change.

## Vérification finale — Definition of Done

- Parcours utilisable de bout en bout dans l'environnement indiqué.
- Structure native conservée après fermeture/réouverture.
- Opérations traçables et erreurs visibles.
- Exports déclarent fidélité et limites.
- Tests et preuves attachés aux critères.
- Fonctions différées non présentées comme disponibles.

## Retour arrière et arrêt sûr

Ne pas promouvoir une migration de schéma, conversion ou suppression qui ne peut pas être récupérée. Arrêter si le premier périmètre exige la parité complète d'un logiciel de référence sans prototype et fixtures qui le prouvent.


---

## Source : `playbooks/supabase-first-backend-setup.md`

# Playbook — Mettre en place le backend Supabase de MIRACraft

## Résultat attendu

Un développeur peut démarrer le backend en local, appliquer les migrations, connecter un client Web, tester RLS, importer un asset, créer une tâche de fond et recevoir son état sans exposer de secret.

## Préconditions

- Node.js/pnpm versions définies dans le dépôt.
- Supabase CLI version épinglée.
- Docker Desktop, Podman ou runtime compatible avec l'API Docker.
- Projet Supabase dev séparé du staging/production.

## Structure de dépôt proposée

```text
supabase/
  config.jsonc  # créé par supabase init avec CLI 3.4.0+ ; TOML existant accepté
  migrations/
  functions/
    create-project/
    submit-document-operation/
    create-media-job/
    storage-webhook/
  tests/
    rls/
    rpc/
    edge/
apps/
  web/
packages/
  document-schemas/
  studio-contracts/
services/
  media-worker/
  render-worker/
```

Les workers peuvent être regroupés dans un service conteneurisé au début ; les dossiers décrivent les responsabilités, pas obligatoirement des déploiements distincts.

## Étapes

1. Lire `supabase --version` et `supabase --help`. Épingler la version réellement utilisée dans le dépôt et la CI ; ne pas supposer la disponibilité d'une commande récente.
2. Exécuter `supabase init`. Avec CLI 3.4.0+, vérifier `supabase/config.jsonc`. Un dépôt existant peut conserver `config.toml`. Ne pas garder plusieurs configurations concurrentes ; valider avec `supabase config validate` lorsque la version CLI l'expose.
3. Démarrer l'environnement local avec `supabase start`, noter les URLs et clés locales et vérifier que le Dashboard local et PostgreSQL répondent.
4. Créer les migrations avec `supabase migration new <nom-descriptif>`. Définir d'abord les tables minimales `organizations`, `workspaces`, `memberships`, `projects` et `documents`. Ne pas éditer le schéma de production depuis le Dashboard sans reporter ensuite le changement dans une migration versionnée.
5. Activer RLS sur chaque table exposée par la Data API. Vérifier séparément les GRANT/permissions de schéma et de table : RLS filtre les lignes, il ne rend pas une table inaccessible à lui seul.
6. Écrire des politiques fondées sur les relations de membership et les scopes projet/workspace. Prévoir les cas owner, membre, invité, non-membre et membre révoqué. Pour UPDATE, tester `USING` et `WITH CHECK` ; une policy SELECT compatible est également nécessaire pour que l'UPDATE puisse cibler la ligne.
7. Configurer Supabase Auth et le client Web avec la clé publishable `sb_publishable_…`. Le JWT de session identifie l'utilisateur ; la clé de projet est envoyée dans `apikey`. Ne jamais utiliser `user_metadata` pour décider des permissions.
8. Créer une Edge Function utilisateur utilisant `@supabase/server` avec `withSupabase({ auth: 'user' }, handler)`. Tester un appel sans session, un appel avec session et un accès refusé par RLS ; vérifier que le handler utilise le client RLS-scoped fourni par le SDK.
9. Configurer le parcours de nouvelles clés conformément à la documentation Supabase. Si `verify_jwt = false` est nécessaire parce que l'authentification est effectuée par `@supabase/server`, le wrapper doit être présent dans le handler. `verify_jwt = false` seul n'authentifie aucun appel et constitue un défaut de sécurité.
10. Ne créer une Edge Function machine utilisant `withSupabase({ auth: 'secret' }, handler)` que si une opération exige réellement un privilège serveur. Prouver que la clé `sb_secret_…` reste uniquement dans l'environnement serveur/worker et que le nombre d'opérations qui contournent RLS est limité et audité.
11. Créer les buckets privés et les policies `storage.objects`. Tester les droits de lecture, création, remplacement et suppression. Un `upsert` Storage exige INSERT, SELECT et UPDATE ; vérifier les trois chemins.
12. Tester l'upload standard pour petits fichiers et TUS/resumable pour les fichiers de plus de 6 MB ou les connexions instables. Créer une nouvelle version métier avec un chemin immuable ; ne pas dépendre du versioning objet Public Alpha comme source de vérité.
13. Implémenter une mutation documentaire via RPC SQL ou Edge Function : vérifier membership, permission, `base_revision`, préconditions et clé d'idempotence, puis enregistrer atomiquement l'opération et la nouvelle révision. Interdire l'écrasement arbitraire du document par le client.
14. Créer la file Supabase Queues/pgmq et la table métier `jobs`. Le message doit référencer un `job_id` et des identifiants de versions d'entrée, pas contenir un document complet ou un média.
15. Démarrer un worker conteneurisé minimal. Il lit le job, vérifie droits/versions/checksums, exécute une opération bornée, écrit l'artifact et met à jour l'état du job.
16. Simuler un arrêt après écriture de l'artifact mais avant acquittement du message. Faire redélivrer le message et vérifier qu'une clé d'idempotence évite le doublon d'artifact et les effets métier dupliqués.
17. Publier un événement via Realtime Broadcast privé seulement après le commit PostgreSQL. Tester un abonné autorisé, un non-membre, une révocation d'accès et une reconnexion ; conserver Presence pour les états temporaires.
18. Repartir d'une base locale vide, appliquer toutes les migrations, exécuter les tests RLS/RPC/Edge/Storage/Queues/Realtime et vérifier que le même schéma est obtenu dans l'environnement de staging.

## Règles de sécurité

- Utiliser la clé publishable (`sb_publishable_…`) dans le client ; les clés secret (`sb_secret_…`) restent côté serveur. Les clés legacy `anon`/`service_role` sont à traiter comme un chemin de compatibilité/migration ; les nouvelles intégrations utilisent le modèle publishable/secret documenté par Supabase. Ne pas affirmer une date de retrait non confirmée par une annonce officielle actuelle.
- Aucune clé secret (`sb_secret_…` ou ancienne `service_role`) dans le frontend, les logs, les fixtures ou les captures.
- Tester les URLs signées : elles sont des bearer tokens, ne sont pas révocables individuellement et peuvent rester servies par le CDN selon le cacheControl ; définir TTL/cache par sensibilité et la procédure de retrait urgent.
- Pour le nouveau modèle de clés, utiliser `@supabase/server` (`auth: 'user'` pour l'utilisateur, `auth: 'secret'` pour une identité machine privilégiée). `verify_jwt = false` n'est jamais suffisant en soi : le wrapper ou une validation explicite doit authentifier l'appel.
- La clé projet `sb_publishable_…` ou `sb_secret_…` passe dans `apikey`; le JWT utilisateur reste le jeton d'identité dans `Authorization` lorsqu'il est requis. Ne jamais placer une clé projet dans `Authorization: Bearer`.
- Ne jamais utiliser `user_metadata` pour les permissions ; l'utilisateur peut la modifier. `app_metadata` est serveur, mais son contenu dans le JWT peut rester obsolète jusqu'au refresh. Pour les vérifications de membership et révocations qui doivent prendre effet rapidement, relire les tables MIRACraft.
- Les vues exposées utilisent `security_invoker = true` sur PostgreSQL 15+ ; les fonctions `SECURITY DEFINER` sont minimisées, non exposées, avec `search_path` sûr et noms qualifiés.
- Les politiques UPDATE incluent `USING` et `WITH CHECK`. Les tests couvrent les cas membre/non-membre, rôle insuffisant et utilisateur révoqué.
- Les policies `storage.objects` vérifient upload initial et upsert : ce dernier demande INSERT, SELECT et UPDATE.
- Ne pas autoriser de mise à jour brute d'un document qui contourne l'Operation System.
- Signer les URLs temporaires ; ne pas rendre public un bucket privé pour faciliter le développement.

## Preuves à conserver

Commit, versions CLI/SDK, migrations, sortie des tests RLS, test d'upload/reprise, logs non sensibles du worker, preuve du retry idempotent, coût et limites observées.

## Conditions d'arrêt

Arrêter le POC si l'isolation RLS n'est pas prouvée, si le secret apparaît dans le bundle client, si un job rejoué crée un artifact en double ou si les migrations ne reproduisent pas le même schéma.

## Références Supabase à garder à jour

- [CLI config formats](https://supabase.com/docs/guides/local-development/cli/config-formats)
- [RLS et sécurité des vues](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Storage access control](https://supabase.com/docs/guides/storage/security/access-control)
- [Object Versioning](https://supabase.com/docs/guides/storage/buckets/object-versioning) — Public Alpha, non requis pour le versioning métier MIRACraft.
- [New API keys and `@supabase/server` Edge auth](https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys) — suivre le modèle d'authentification des handlers.


---

## Source : `playbooks/vertical-slice-delivery.md`

# Playbook — Livrer une tranche verticale vérifiable

- **Déclencheur :** un parcours prioritaire est choisi pour un studio ou un domaine transversal.
- **Résultat attendu :** un utilisateur réalise un parcours complet, de l'entrée au résultat sauvegardé, rouvert et contrôlé.
- **Responsable :** Product Owner et responsable du domaine ; validation par QA et utilisateur cible.
- **Entrées :** cas d'usage, document natif, fixtures, critères, décisions prises et environnement de test.
- **Sorties :** tranche utilisable, résultats de tests, mesures, limites et décision sur le prochain incrément.

## Prérequis

- Un seul cas d'usage et un seul résultat livrable ont été choisis.
- Les permissions, données de test et dépendances sont disponibles.
- La version du schéma et les formats testés sont identifiés.

## Procédure

1. Définir l'utilisateur, le contexte, le document d'entrée et le résultat attendu.
2. Lister précisément les fonctions incluses, différées et hors périmètre.
3. Épingler une révision source et les ressources de test.
4. Implémenter le point d'entrée utilisateur le plus simple.
5. Implémenter le modèle natif et les opérations ; ne pas conserver seulement un rendu aplati si le besoin exige l'édition.
6. Ajouter la sauvegarde, la fermeture et la réouverture ; comparer la structure attendue.
7. Ajouter Undo/Redo uniquement pour les opérations dont l'inversion est définie et testée.
8. Ajouter les permissions et l'isolation sur le parcours.
9. Ajouter import/export seulement si le cas d'usage en dépend ; préciser les pertes.
10. Exécuter les tests d'acceptation, d'erreur et de reprise.
11. Mesurer les caractéristiques qualité pertinentes avant de fixer un seuil.
12. Faire essayer la tranche à un utilisateur cible et consigner les blocages.

## Vérification finale

Le parcours est terminé sans intervention non prévue ; le document reste éditable après réouverture ; les permissions sont respectées ; les résultats et limites sont prouvés.

## Retour arrière / reprise

Si la sauvegarde, la migration ou l'export corrompt le document, ne pas promouvoir la tranche ; restaurer la fixture/snapshot contrôlé et corriger l'opération.

## Escalade

Si le parcours nécessite une capacité différée, réduire le cas ou faire approuver explicitement l'extension de périmètre.


# Templates


---

## Source : `templates/ADR-TEMPLATE.md`

# ADR-XXX — Titre de la décision

- **Statut :** Proposé / Accepté / Remplacé
- **Date :** AAAA-MM-JJ
- **Décideur :** à renseigner
- **Documents liés :** liens relatifs

## Contexte et problème

Quel problème concret doit être résolu ? Quelles contraintes sont établies ?

## Options examinées

| Option | Avantages | Inconvénients / risques | Coût de mise en œuvre et d'exploitation |
|---|---|---|---|
| A | | | |
| B | | | |

## Critères de décision

Définir des critères mesurables ou vérifiables.

## Décision

Quelle option est choisie ? Pourquoi ?

## Conséquences

- Positives :
- Négatives :
- Risques acceptés :
- Migration / rollback :

## Preuves requises

Prototype, benchmark, tests, source officielle ou contrainte utilisateur.

## Suivi

Owner, date de révision et conditions qui déclenchent une nouvelle décision.


---

## Source : `templates/ARCHITECTURE-SPEC-TEMPLATE.md`

# [Domaine] — Spécification d'architecture

- **Type :** Architecture / domaine / intégration
- **Statut :** Proposé / Retenu / À décider
- **Owner :**
- **Documents liés :**
- **Standards applicables :** version et périmètre précis

## 1. But et lecteurs
## 2. Portée et hors périmètre
## 3. Contexte et acteurs
## 4. Exigences et résultats attendus
## 5. Responsabilités et frontières
## 6. Blocs de construction
## 7. Flux d'exécution représentatifs
## 8. Données, contrats et versioning
## 9. Sécurité, confidentialité et erreurs
## 10. Exigences de qualité et mesures
## 11. Critères d'acceptation et tests
## 12. Risques, options et décisions ouvertes
## 13. Glossaire et références

Règle : garder uniquement les sections utiles au lecteur. Une spécification enfant doit référencer son parent et ne pas créer de module déployable par implication.


---

## Source : `templates/PLAYBOOK-TEMPLATE.md`

# Playbook — [Résultat opérationnel]

- **Déclencheur :**
- **Résultat attendu :**
- **Responsable :**
- **Participants :**
- **Fréquence / contexte :**
- **Risques :**

## Prérequis

Accès, outils, données, sauvegarde, autorisations.

## Entrées et sortie attendue

## Procédure

| Étape | Action | Résultat observable / preuve | Arrêt si… |
|---|---|---|---|
| 1 | | | |

## Vérification finale

## Retour arrière / reprise

## Escalade

## Historique des révisions


---

## Source : `templates/REQUIREMENT-TEMPLATE.md`

# REQ-XXX — Titre orienté résultat

- **Statut :** Proposé / Retenu / Implémenté avec preuve / Remplacé
- **Priorité :** Must / Should / Could / Won't (pour cette version)
- **Source :** problème, utilisateur ou contrainte
- **Owner :** à renseigner
- **Dépendances :** IDs ou documents

## Exigence

Quand **[contexte/précondition]**, **[acteur]** peut / le système fait **[un comportement]**, et le résultat observable est **[résultat]**.

## Justification

Quel gain utilisateur ou quelle obligation cette exigence apporte-t-elle ?

## Critère d'acceptation

- Given / Étant donné :
- When / Lorsque :
- Then / Alors :

## Vérification

Test automatisé, test d'intégration, test manuel, mesure ou revue ; préciser la preuve attendue.

## Limites et cas d'erreur

Décrire les cas non pris en charge et les erreurs attendues.


---

## Source : `templates/TEST-PLAN-TEMPLATE.md`

# Plan de test — [Comportement / domaine]

- **Exigences source :**
- **Version application/moteur :**
- **Environnement :**
- **Données de test :**
- **Exécutant et date :**

| Test ID | Préconditions | Étapes | Résultat attendu | Résultat réel | Statut | Preuve |
|---|---|---|---|---|---|---|
| | | | | | not-tested | |

Statuts autorisés : `pass`, `fail`, `blocked`, `not-tested`, `not-applicable`.
