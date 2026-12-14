# MIRACraft — Architecture, produit et exécution

**Version documentaire :** 1.7  
**Date :** 3 décembre 2026 ; révision du 11 décembre 2026  
**Statut :** stratégie active V1 = ADR-037/ADR-038 (validation formelle du propriétaire en attente) ; intégration et performance non déclarées en production.  
**Studios V1 :** Brand, Graphic, Product Design. Animation reste un studio futur, hors V1.  
**Backend retenu :** Supabase dans le périmètre ADR-028.  
**Ordre plateforme retenu :** Web → Capacitor iOS/Android → Electron desktop.

## Commencer par ces documents

1. [`ARCHITECTURE-STATUS.md`](./ARCHITECTURE-STATUS.md) — décisions confirmées, propositions et questions ouvertes.
2. [`TECHNICAL-ARCHITECTURE-RECOMMENDATION-v1.7.md`](./TECHNICAL-ARCHITECTURE-RECOMMENDATION-v1.7.md) — architecture technique Supabase-first.
3. [`OPEN-SOURCE-COMPONENT-CATALOG-v1.7.md`](./OPEN-SOURCE-COMPONENT-CATALOG-v1.7.md) — composants candidats, rôles, licences et limites.
4. [`TECHNICAL-POC-PLAN-v1.7.md`](./TECHNICAL-POC-PLAN-v1.7.md) — preuves techniques avant acceptation des moteurs.
5. [`ENGINE-IMPLEMENTATION-ROADMAP-v1.7.md`](./ENGINE-IMPLEMENTATION-ROADMAP-v1.7.md) — option historique FigCraft, hors chemin critique depuis ADR-037.
6. [`TECHNICAL-RESEARCH-SOURCES-v1.7.md`](./TECHNICAL-RESEARCH-SOURCES-v1.7.md) — sources primaires consultées.
7. [`TECHNICAL-DECISION-REVIEW-v1.7.md`](./TECHNICAL-DECISION-REVIEW-v1.7.md) — corrections et arbitrages techniques documentés.
8. [`DECISION-REGISTER.md`](./DECISION-REGISTER.md) — ADR-001 à ADR-038.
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
- `specs/52-graphic-engine-technical-design.md` et `specs/57-graphic-scene-rendering-and-photo-pipeline.md` : document structuré Graphic SVG, rendu, géométrie et photo non destructive ; les passages FigCraft sont historiques et portent une note d'alignement ADR-037.
- `specs/53-brand-engine-technical-design.md` : Brand réutilise Graphic.
- `specs/54-animation-engine-technical-design.md` : motion design, timeline et modèle long format.
- `specs/55-product-design-engine-technical-design.md` : brief, flows, wireframes, UI et prototype.
- `specs/56-supabase-backend-integration.md` : Auth, Postgres/RLS, Storage, Realtime, Edge Functions, Queues et workers.
- [`integration/private-beta/README.md`](../../integration/private-beta/README.md) : audit de préparation à la bêta privée (15 captures, trois piliers, risques résiduels, GO conditionnel).

## Décisions retenues

- ADR-037 est la stratégie active de la V1 : agent-first, documents structurés, Graphic SVG et Product Design DOM ; FigCraft, PhotoCraft et VectorCraft sont hors chemin critique.
- ADR-038 est la décision fonctionnelle du studio visuel unifié Graphic + Brand : deux portes d'entrée, un même environnement, des modèles de document distincts.
- Supabase pour Auth, PostgreSQL/RLS, Storage, Realtime, Edge Functions et Queues/pgmq dans le périmètre ADR-028.
- Web en premier ; Capacitor pour iOS/Android après validation Web ; Electron pour desktop ultérieurement (ADR-030).
- Les documents structurés, opérations et modèles des studios restent sous contrôle de MIRACraft.
- Graphic et Brand partagent l'environnement et les composants d'édition ; leurs modèles métier et documentaires restent distincts (`GraphicDocumentV1`, `BrandSystemV1`).
- Les traitements médias/vidéo/IA lourds s'exécutent hors des Edge Functions.
- La préparation de la bêta privée est auditée par `npm run smoke:private-beta` ; la recommandation est un GO conditionnel pour une bêta fermée, un NO-GO pour une bêta ouverte, sans validation formelle implicite des ADR-037/038.
- L'identité visuelle interne de MIRACraft conserve le fond OLED `#000000` et utilise exclusivement les couleurs du papillon fourni ; les boutons utilisent le gradient conique de ce logo et des surfaces dark/light selon le contexte.

## Décisions techniques encore proposées

- React/TypeScript/Vite comme frontend de départ (POC build, lazy-load et éditeurs).
- Graphic V1 : document SVG édité avec Fabric.js en première intention, ou SVG natif/SVG.js en repli ; CanvasKit et Paper.js ne sont plus candidats. Le renderer FigCraft est historique.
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

ADR-037 et ADR-038 sont **actifs pour la V1**, avec validation formelle du propriétaire en attente. ADR-031 est supersédé comme stratégie active ; les ADR 028, 030 et 034 sont acceptés dans leur périmètre. ADR-029 est remplacé pour Graphic par ADR-037. ADR-020 à ADR-022 sont supersédés par ADR-028 et conservés comme historique. Les autres ADR restent ouverts ou différés selon leur statut. Aucun ADR non formellement accepté n'est une autorisation implicite de construire.

## Vérifier le dossier

Exécuter à partir de cette racine : `python tools/verify_docs.py`. Le script contrôle la numérotation, les métadonnées, les liens Markdown locaux, les identifiants de critères, les blocs de code et la longueur des spécifications. Il ne valide pas la qualité d'un moteur ni la sécurité en production.

Le résultat courant est conservé dans [`VERIFICATION-REPORT-v1.7.json`](./VERIFICATION-REPORT-v1.7.json).


## Architecture technique v1.7 — Supabase, stratégie V1 et option historique

- `TECHNICAL-ARCHITECTURE-RECOMMENDATION-v1.7.md` is the current technical recommendation, aligned with ADR-037/ADR-038.
- `TECHNICAL-DECISION-REVIEW-v1.7.md` records facts checked against official sources, corrections and unresolved choices.
- `OPEN-SOURCE-COMPONENT-CATALOG-v1.7.md` records responsibilities, licences and limitations; Mediabunny is MPL-2.0.
- `TECHNICAL-POC-PLAN-v1.7.md` defines reproducible evidence before accepting renderer/engine ADRs.
- `TECHNICAL-RESEARCH-SOURCES-v1.7.md` records primary documentation.
- `ENGINE-IMPLEMENTATION-ROADMAP-v1.7.md` sequences the historical FigCraft option; it is not the V1 critical path.
- `specs/51`–`57` contain updated stack, studio and Supabase integration details; specs 02, 06, 12, 30, 52, 53 and 57 carry an ADR-037/ADR-038 alignment note.
- Graphic V1 uses SVG with Fabric.js as first intention; FigCraft is historical. Supabase and platform order are user decisions (ADR-028/030).
