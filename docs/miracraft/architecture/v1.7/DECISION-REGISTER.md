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

## Révision v1.7 — ADR-031 : socle FigCraft et moteurs spécialisés (2026-12-04)

| ADR | Sujet | Statut | Décision |
|---|---|---|---|
| ADR-031 | FigCraft socle, PhotoCraft raster, VectorCraft vecteur | Accepté | Composition sur le document natif FigCraft ; raster et vecteur conservent leurs documents natifs ; interface unique MIRACraft ; frontière `MiraEngineGateway` JSON versionnée ; conteneur `.miracraft` ; D-PATER déterministe |

- ADR-023 et ADR-029 sont **remplacés pour Graphic** : le renderer est celui de FigCraft, plus la sélection CanvasKit/Paper/Fabric. Un POC de performance et de fidélité reste obligatoire.
- ADR-011 est **amendé** : un document natif par moteur, un conteneur MIRACraft qui possède les identifiants et les migrations de projet.
- ADR-019, ADR-028 et ADR-030 restent valides.
- Les spécifications 02, 06, 30, 45, 52, 56 et 57 doivent être alignées à leur prochaine révision.
- Preuve disponible : `docs/miracraft/integration/poc/FIGCRAFT-HEADLESS-POC.md` — `figcraft-engine` compile sans egui, scénario complet création/sauvegarde/réouverture/exports en 602 ms, décision **GO WITH RESERVES**.
- Risques bloquants restants : bindings headless PhotoCraft et VectorCraft, export inter-moteurs, undo atomique multi-moteurs, poids des trois modules WASM.

## Révision v1.7 — ADR-032 à ADR-036 (2026-12-05)

| ADR | Sujet | Statut | Décision |
|---|---|---|---|
| ADR-032 | Transport WASM FigCraft → navigateur | Proposé | Crate `mira-engine-figcraft-wasm` réutilisant le `Gateway`, Web Worker, JSON par message, blobs en `ArrayBuffer` transférable, polices embarquées, feature flag ; budgets figés avant mesure ; repli worker Rust same-origin si G1 est NO-GO |
| ADR-033 | Journal et undo | Proposé | Undo/redo par moteur via le gateway, sans atomicité inter-moteurs ; journal de projet append-only idempotent pour reprise et audit |
| ADR-034 | Assets | Accepté | Adressage par contenu SHA-256 (`<projectId>/<sha256>.miracraft`), vérification à la lecture, provenance et licence obligatoires avant publication, suppression par référence puis refcount |
| ADR-035 | Cache d'aperçus | Proposé | Clé `(documentId, révision, paramètres, version moteur, profil couleur)` ; l'export ne lit jamais le cache ; cache jetable |
| ADR-036 | Prototype Graphic | Accepté | Gel de `GraphicDocument`/`ArtboardPage` ; import one-way idempotent vers `.miracraft` avec rapport de pertes ; aucune synchronisation retour |

Les ADR-032, 033 et 035 sont des décisions de direction, pas des capacités livrées : aucune mesure
WASM, aucun journal et aucun cache d'aperçus n'existent au 2026-12-05. ADR-034 et ADR-036
s'appuient respectivement sur le stockage Supabase vérifié et sur la règle de gel du prototype ;
l'import one-way lui-même reste à écrire.

## Révision v1.7 — ADR-037 : architecture V1 agent-first (2026-12-10)

| ADR | Sujet | Statut | Décision |
|---|---|---|---|
| ADR-037 | Architecture V1 agent-first, documents structurés, FigCraft suspendu | Proposé | La première version utile valide la boucle décrire → créer → ajuster sur deux documents natifs : Graphic (SVG) et Product Design (HTML/CSS/React). FigCraft/WASM, PhotoCraft et VectorCraft sont suspendus pour la V1, sans suppression des forks ni des preuves. L'agent produit des opérations ciblées sur des objets à identifiants stables, jamais du HTML/SVG brut ni une réécriture complète. |

- ADR-037 n'annule pas ADR-031 : il en fait une option long terme, hors du chemin critique de la
  première version.
- ADR-032, ADR-033 et ADR-036 restent valides comme options futures ; ils ne conditionnent plus la
  première tranche.
- La maquette `miracraft-studios-v5.html` est la référence d'interaction : proposition, accepter ou
  refuser, puis surface de travail du studio.
- Le plan d'exécution est dans
  [`v1-agent-first-plan.md`](../../integration/v1-agent-first-plan.md).

## Révision v1.7 — ADR-038 : studio visuel unifié et Brand System transversal (2026-12-10)

| ADR | Sujet | Statut | Décision |
|---|---|---|---|
| ADR-038 | Studio visuel unifié Graphic + Brand et Brand System transversal | Proposé | Graphic et Brand partagent un même environnement de création visuelle. Brand construit le Brand System ; Graphic produit des documents multipages/multiformats. Le Brand System est un service de ressources transversal (tokens, assets, composants, règles, releases) consommé par Graphic, Product Design et Animation. Les documents référencent une release avec un mode `pinned` / `follow-latest` / `selective` ; aucune mise à jour silencieuse. |

- ADR-038 ne change pas le moteur : ADR-031 reste la cible long terme, ADR-037 la séquence V1.
- Le modèle à quatre niveaux est : Brand, Brand System, Creative Project, Creative Document.
- Le plan V1 est aligné : Brand System v1 → document Graphic → écran Product Design.
