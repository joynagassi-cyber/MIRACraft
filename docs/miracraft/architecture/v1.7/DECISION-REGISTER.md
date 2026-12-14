# MIRACraft — Registre des décisions d’architecture (ADR)

**Statut global :** ADR-037 et ADR-038 sont les décisions **actives de la V1** ; leur validation formelle par le propriétaire est en attente et elles ne sont pas déclarées « Accepté ». ADR-031 est **supersédé comme stratégie technique active** et conservé pour l'historique et les preuves POC. ADR-028 et ADR-030 restent acceptés dans leur périmètre explicite ; ADR-034 reste accepté et applicable à la V1. Les ADR-020 à ADR-022 sont supersédés par ADR-028 et conservés pour l'historique.  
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
| ADR-023 | Canvas, géométrie et rendu du Graphic Engine | Avant le choix du renderer Graphic | Remplacé pour Graphic par ADR-031 puis ADR-037 (Graphic SVG) | 06, 52 |
| ADR-024 | Réutilisation du Graphic Engine dans Brand | Avant l'implémentation des surfaces graphiques Brand | Amendé par ADR-038 : environnement et composants partagés, modèles distincts | 06, 07, 53 |
| ADR-025 | Preview, timeline, rendu et encodage Animation | Avant le premier moteur d'animation | Proposé | 09, 28, 54 |
| ADR-026 | Penpot intégré ou éditeur Product Design natif | Avant l'éditeur UI Product Design | Proposé | 08, 15, 55 |
| ADR-027 | Model Gateway, génération et runtime IA | Avant appels IA en production | Proposé | 26, 27, 28, 52–55 |
| ADR-028 | Supabase backend managé | Avant POC backend et première donnée privée | Accepté dans le périmètre explicite ; POC obligatoire | 01, 28–31, 43, 45, 51, 56 |
| ADR-029 | Renderer Graphic et graphe de scène | Avant le choix du renderer Graphic | Remplacé pour Graphic par ADR-037 (Graphic SVG) ; historique conservé | 06, 52, 57 |
| ADR-030 | Ordre de livraison des plateformes | Avant l'architecture multi-plateforme | Accepté : Web → Capacitor iOS/Android → Electron desktop | 00, 36, 38, 51 |
| ADR-031 | FigCraft socle, PhotoCraft raster, VectorCraft vecteur | Historique uniquement | Supersédé comme stratégie active par ADR-037 ; preuves POC conservées sans réintégration | 02, 06, 52, 56, 57 |
| ADR-032 | Transport WASM FigCraft | Historique/futur, hors chemin critique | Proposé uniquement si l'option FigCraft est réactivée | 02, 06, 52, 57 |
| ADR-033 | Journal append-only et undo par moteur | Historique/futur, hors chemin critique | Proposé — option historique, hors chemin critique depuis ADR-037 | 03, 13, 30, 43, 44 |
| ADR-034 | Assets adressés par contenu | Accepté — applicable à la V1 | SHA-256, provenance, licence, refcount | 14, 41, 45, 46 |
| ADR-035 | Cache d'aperçus | Historique/futur, hors chemin critique | Proposé | 05, 14, 21, 28 |
| ADR-036 | Gel prototype et import one-way | Accepté historiquement, hors chemin critique | Gel applicable ; import vers FigCraft non engagé | 06, 30, 52 |
| ADR-037 | Architecture V1 agent-first | Actif V1 — validation formelle en attente | Documents structurés, Graphic SVG, Product Design DOM, FigCraft hors chemin critique | 00, 03, 04, 06–08, 12, 16, 19, 26, 27, 36, 51–53, 55 |
| ADR-038 | Studio visuel unifié Graphic + Brand | Actif — validation formelle en attente | Environnement partagé, modèles distincts, Brand System transversal, releases immuables | 07, 10, 14–16, 47, 48, 53 |

## ADR techniques v1.4

Les ADR 019–027 sont proposés, pas acceptés. Les documents de proposition technique décrivent les options et critères ; les ADR conservent les preuves et l'approbation finale.

## Ordre conseillé

Pour la V1 active, suivre ADR-037 puis ADR-038 : la séquence ci-dessous décrit l'instruction des options historiques et ne doit pas être lue comme le chemin critique actuel.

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
| ADR-029 | Renderer Graphic et graphe de scène | Remplacé pour Graphic par ADR-037 (Graphic SVG) ; historique conservé | Décision historique : CanvasKit/Skia, Paper.js, Fabric.js et PixiJS comparés par rôle ; remplacée pour Graphic par un document SVG (Fabric.js en première intention) |
| ADR-030 | Ordre des plateformes | Accepté | Web d'abord, Capacitor iOS/Android ensuite, Electron desktop après |

ADR-020 à ADR-022 sont conservés pour historique et supersédés par ADR-028. NestJS, Drizzle, BullMQ et Valkey ne sont pas des dépendances du socle initial.


## Révision v1.6 — Supabase et moteurs

- ADR-028 reste accepté dans son périmètre ; exigences RLS/Data API grants, user_metadata, SECURITY DEFINER, signed URL/cache, object versioning alpha et CLI config.jsonc précisées.
- ADR-029 est remplacé pour Graphic par ADR-037 : document SVG, Fabric.js en première intention, SVG natif/SVG.js en repli ; CanvasKit et Paper.js ne sont plus candidats. PixiJS reste un candidat de preview pour Animation.
- ADR-030 reste accepté : Web, puis Capacitor iOS/Android, puis Electron desktop.
- Mediabunny est corrigé en MPL-2.0 dans le catalogue actuel.
- ADR-019 React/TypeScript/Vite demeure proposé jusqu'au POC frontend ; ADR-025 à ADR-027 demeurent ouverts selon le registre ; ADR-024 est amendé par ADR-038.


## Révision technique v1.7 — précisions de l'ADR-028

La décision Supabase comprend aussi les frontières d'authentification suivantes : `@supabase/server` avec `auth: 'user'` pour les fonctions exécutées au nom d'un membre ; `auth: 'secret'` uniquement pour les fonctions machine privilégiées ; project keys dans `apikey`, JWT utilisateur distinct ; aucun `verify_jwt = false` sans validation explicite du handler. Les workers média restent hors Edge Functions.

Les détails et preuves attendues sont dans `specs/56-supabase-backend-integration.md`, `playbooks/supabase-first-backend-setup.md` et `TECHNICAL-POC-PLAN-v1.7.md`.

## Révision v1.7 — ADR-031 : socle FigCraft et moteurs spécialisés (2026-12-04, supersédé le 2026-12-11)

| ADR | Sujet | Statut | Décision |
|---|---|---|---|
| ADR-031 | FigCraft socle, PhotoCraft raster, VectorCraft vecteur | Supersédé comme stratégie active par ADR-037 ; historique conservé | Décision historique : composition sur le document natif FigCraft ; raster et vecteur conservent leurs documents natifs ; interface unique MIRACraft ; frontière `MiraEngineGateway` JSON versionnée ; conteneur `.miracraft` ; D-PATER déterministe |

- ADR-037 supersède ADR-031 : FigCraft, PhotoCraft et VectorCraft ne sont ni la cible long terme ni le chemin critique. Les forks, commits épinglés et preuves POC restent conservés sans engagement de réintégration.
- ADR-023 et ADR-029 sont **remplacés pour Graphic** : ADR-031 les avait remplacés par le renderer FigCraft ; ADR-037 retient un document Graphic SVG. Un POC de performance et de fidélité n'est plus le chemin critique.
- ADR-011 est **amendé** : un document natif par moteur, un conteneur MIRACraft qui possède les identifiants et les migrations de projet.
- ADR-019, ADR-028 et ADR-030 restent valides.
- Les spécifications 02, 06, 12, 30, 52, 53 et 57 portent une note d'alignement ADR-037/ADR-038 (2026-12-11).
- Preuve disponible : `docs/miracraft/integration/poc/FIGCRAFT-HEADLESS-POC.md` — `figcraft-engine` compile sans egui, scénario complet création/sauvegarde/réouverture/exports en 602 ms, décision **GO WITH RESERVES**.
- Risques bloquants restants : bindings headless PhotoCraft et VectorCraft, export inter-moteurs, undo atomique multi-moteurs, poids des trois modules WASM.

## Révision v1.7 — ADR-032 à ADR-036 (2026-12-05)

| ADR | Sujet | Statut | Décision |
|---|---|---|---|
| ADR-032 | Transport WASM FigCraft → navigateur | Proposé — option historique, hors chemin critique depuis ADR-037 | Crate `mira-engine-figcraft-wasm` réutilisant le `Gateway`, Web Worker, JSON par message, blobs en `ArrayBuffer` transférable, polices embarquées, feature flag ; budgets figés avant mesure ; repli worker Rust same-origin si G1 est NO-GO |
| ADR-033 | Journal et undo | Proposé — option historique, hors chemin critique depuis ADR-037 | Undo/redo par moteur via le gateway, sans atomicité inter-moteurs ; journal de projet append-only idempotent pour reprise et audit |
| ADR-034 | Assets | Accepté — applicable à la V1 | Adressage par contenu SHA-256 (`<projectId>/<sha256>.miracraft`), vérification à la lecture, provenance et licence obligatoires avant publication, suppression par référence puis refcount |
| ADR-035 | Cache d'aperçus | Proposé — option historique, hors chemin critique depuis ADR-037 | Clé `(documentId, révision, paramètres, version moteur, profil couleur)` ; l'export ne lit jamais le cache ; cache jetable |
| ADR-036 | Prototype Graphic | Accepté historiquement — hors chemin critique depuis ADR-037 | Gel de `GraphicDocument`/`ArtboardPage` ; import one-way vers `.miracraft` non engagé ; aucune synchronisation retour |

Les ADR-032, 033 et 035 sont des décisions de direction, pas des capacités livrées : aucune mesure
WASM, aucun journal et aucun cache d'aperçus n'existent au 2026-12-05. ADR-034 s'appuie sur le
stockage Supabase vérifié et reste applicable à la V1 ; ADR-036 conserve la règle de gel du
prototype, mais l'import one-way vers FigCraft n'est plus engagé.

## Révision v1.7 — ADR-037 : architecture V1 agent-first (2026-12-10, active le 2026-12-11)

| ADR | Sujet | Statut | Décision |
|---|---|---|---|
| ADR-037 | Architecture V1 agent-first, documents structurés, FigCraft hors chemin critique | Actif V1 — validation formelle du propriétaire en attente | La première version utile valide la boucle décrire → créer → ajuster sur deux documents natifs : Graphic (SVG) et Product Design (HTML/CSS/React). FigCraft/WASM, PhotoCraft et VectorCraft ne sont ni la cible long terme ni le chemin critique. L'agent produit des opérations ciblées sur des objets à identifiants stables, jamais du HTML/SVG brut ni une réécriture complète. |

- ADR-037 **supersède ADR-031** comme stratégie technique active. Les documents historiques, forks
  et preuves POC sont conservés sans engagement de réintégration.
- ADR-032, ADR-033, ADR-035 et ADR-036 sont conservés comme options historiques ou futures ; ils ne
  conditionnent plus la première tranche. ADR-034 reste applicable.
- M0–M2 n'imposent aucun fournisseur LLM : l'agent est simulé et les opérations déterministes. Le
  fournisseur et la clé serveur sont choisis à M3.
- La maquette `miracraft-studios-v5.html` est la référence d'interaction : proposition, accepter ou
  refuser, puis surface de travail du studio.
- Le plan d'exécution est dans
  [`v1-agent-first-plan.md`](../../integration/v1-agent-first-plan.md).

## Révision v1.7 — ADR-038 : studio visuel unifié et Brand System transversal (2026-12-10, actif le 2026-12-11)

| ADR | Sujet | Statut | Décision |
|---|---|---|---|
| ADR-038 | Studio visuel unifié Graphic + Brand et Brand System transversal | Actif — validation formelle du propriétaire en attente | Graphic et Brand partagent un même environnement de création visuelle et des composants d'édition, mais conservent des modèles métier distincts (`BrandSystemV1`, `GraphicDocumentV1`). Le Hub garde deux portes d'entrée, avec un mode actif visible et des workflows distincts. Le Brand System est un service de ressources transversal (tokens, assets, composants, règles, releases) consommé par Graphic, Product Design et Animation. Les releases sont immuables (snapshot + empreintes). Les modes `pinned` / `follow-latest` / `selective` restent conçus ; l'implémentation initiale se limite à `pinned` et à l'application explicite d'une nouvelle release. |

- ADR-038 est la décision fonctionnelle du studio visuel unifié ; ADR-037 reste la stratégie active
  de la V1. ADR-031 est supersédé et n'est plus la cible long terme.
- Le modèle à quatre niveaux est : Brand, Brand System, Creative Project, Creative Document.
- Le plan V1 est aligné : Brand System v1 → document Graphic → écran Product Design.
- Validation technique MVP du 2026-12-11 : recette navigateur Brand + Graphic + Product Design
  (`npm run smoke:mvp-pillars`), avec agent simulé, résolution typographique à la release épinglée,
  édition manuelle/agentique et exports Graphic SVG/PNG. ADR-037 et ADR-038 restent **actifs avec
  validation formelle en attente** ; le Jalon 2 n'est pas accepté fonctionnellement.
- Audit de préparation à la bêta privée du 2026-12-11 : recette `npm run smoke:private-beta`
  (15 captures, deux Brand, quatre demandes Graphic, trois projets Product, exports, persistance,
  clarification), consignée dans [`integration/private-beta/README.md`](../../integration/private-beta/README.md).
  Recommandation **GO conditionnel** pour une bêta fermée, **NO-GO** pour une bêta ouverte ;
  ADR-037 et ADR-038 restent actifs avec validation formelle en attente.
- Polotno reste une référence fonctionnelle et concurrentielle, pas une dépendance technique
  approuvée ; toute intégration exigerait une autorisation commerciale écrite compatible avec
  MIRACraft.
