# MIRACraft — Feuille de route technique des moteurs (V0–V12)

**Version :** réécrite le 2026-12-05 ; réorientée le 2026-12-11
**Remplace :** la feuille de route « quatre moteurs v1.7 » (phases 0–10), périmée pour Graphic.
**Décisions qui gouvernent :** [ADR-037](adr/ADR-037.md) et [ADR-038](adr/ADR-038.md) (actifs V1,
validation formelle en attente). [ADR-031](adr/ADR-031.md) (FigCraft/PhotoCraft/VectorCraft) est
supersédé : cette feuille de route est conservée comme option historique. Backend : ADR-028.
Plateformes : ADR-030.

> **Réorientation 2026-12-11 — ADR-037 et ADR-038 actifs.** Pour la première version utile,
> FigCraft/WASM, PhotoCraft et VectorCraft sont hors chemin critique. La séquence V0–V12 ci-dessous
> n'est plus le plan de livraison actif ; elle est conservée comme option historique, sans engagement
> de réintégration. Le plan V1 agent-first (studio visuel unifié Brand + Graphic, Brand System
> transversal, document Graphic SVG, document Product Design DOM) est dans
> [v1-agent-first-plan.md](../../integration/v1-agent-first-plan.md).

> **Audit bêta privée (2026-12-11).** La recette `npm run smoke:private-beta` couvre Brand, Graphic
> et Product Design avec 15 captures et recommande un **GO conditionnel** pour une bêta fermée, un
> **NO-GO** pour une bêta ouverte. Rapport :
> [private-beta/README.md](../../integration/private-beta/README.md). Cet audit ne réactive pas la
> séquence V0–V12 et ne prononce pas l'acceptation des ADR-037/038.

## Pourquoi cette réécriture

L'ancienne feuille de route construisait un `GraphicDocument` MIRACraft puis choisissait un
renderer (CanvasKit/Skia, Paper.js, Fabric.js) par POC comparatif. ADR-031 (aujourd'hui supersédé)
supprimait cette étape au profit de FigCraft. ADR-037 retient un document `GraphicDocumentV1` SVG et
place FigCraft, PhotoCraft et VectorCraft hors chemin critique. Les phases 1 à 4 de l'ancien document
— « GraphicDocument indépendant du renderer », « POC renderer », « Graphic vectoriel », « Graphic
photo » — ne doivent plus être exécutées. Les phases 5 à 10 sont conservées comme option historique.

## Constats de départ (2026-12-05, vérifiés)

| Élément | État réel |
|---|---|
| Gateway FigCraft natif | 13 tests unitaires + 12 de contrat verts ; binaire stdio ; aller-retour déterministe (PNG/SVG/PDF/figcraft, empreintes identiques sur deux exécutions) |
| Transport navigateur | inexistant — aucun WASM, aucune édition dans le navigateur |
| Conteneur `.miracraft` | pack/unpack, stockage local et Supabase vérifiés |
| Supabase | migration `20261205163858` appliquée, 18 contrôles réels verts, base vide |
| Authentification dans l'interface | absente |
| CI | versionnée en V0 (TS, Render, Rust, docs, SBOM) |
| PhotoCraft / VectorCraft | aucun binding headless prouvé |
| Export inter-moteurs | non prouvé |
| Prototype Graphic | `GraphicDocument` gelé, import one-way à écrire (ADR-036) |

## Principes de livraison (option historique FigCraft)

> Ces principes décrivent l'option moteur historique. La V1 active suit les principes du plan
> agent-first : opérations ciblées, documents structurés, agent simulé en M0–M2.

- Une tranche verticale complète avant d'étendre un moteur.
- Une seule source de vérité par document ; MIRACraft ne désérialise jamais un document natif.
- Commandes curatées uniquement (24 aujourd'hui), jamais les 697 commandes FigCraft.
- Aucun undo atomique multi-moteurs : undo par moteur + journal append-only.
- Aucun LLM ne dessine : D-PATER est déterministe, l'humain accepte les variantes.
- Porte GO/NO-GO avant toute promesse sur PhotoCraft, VectorCraft et l'export inter-moteurs.
- 58 specs exactement ; on amende, on n'ajoute pas.
- Chaque merge : tests, lint, build, registry, vérificateur docs, `--no-ff`, push.

## Vagues

| Vague | Résultat observable | Preuve de sortie | Durée | Dépend de |
|---|---|---|---|---|
| V0 | Le dépôt se livre et se vérifie seul | CI verte sur PR ; build Render depuis clone neuf ; specs alignées ; ADR-032 à 036 | 2 sem. | — |
| V1 | FigCraft édite dans le navigateur | create→edit→preview→export→reopen dans un worker, empreinte identique, mesures | 4 sem. | V0 |
| V2 | Un vrai éditeur Graphic remplace la maquette | A4 20+ objets, 10 min d'édition, sauvegarde/réouverture/export, e2e | 8 sem. | V1 |
| V3 | Comptes et projets cloud réels | 2 comptes isolés, CAS, reprise sur autre appareil, suppression vérifiée | 4 sem. | V2 |
| V4 | Un brief produit des affiches éditables | DP-001 à DP-012, A4 + 1080×1350, plan identique au bit près | 6 sem. | V2 |
| V5 | PhotoCraft traite le raster sans UI | `.pcraft` ouvert/modifié/exporté via gateway ; image liée dans FigCraft | 8 sem. | V2, G2 |
| V6 | VectorCraft traite le vecteur sans UI | tracé créé/édité/booléen/exporté ; aperçu lié | 8 sem. | V2, G3 |
| V7 | Export commercial multi-moteurs | PF-006/007/009 ; A4 300 DPI + social ; rapport de pertes | 5 sem. | V5, V6 |
| V8 | Brand réutilise Graphic | release dans un flyer et un écran ; dépendances révélées | 8 sem. | V2, V3 |
| V9 | Animation motion design | logo motion + promo éditables ; MP4 reproductible | 10 sem. | V2, V3 |
| V10 | Product Design du brief au prototype | brief→exigences→flux→écrans→prototype traçable ; a11y ; handoff | 10 sem. | V2, V3 |
| V11 | Collaboration, publication, échelle | bêta externe ; SLO ; revue sécurité ; facturation sandbox | 12 sem. | V7–V10 |
| V12 | Mobile puis desktop | Capacitor iOS/Android ; Electron isolé ; POC-07 | 8 sem. | V11 |

Chemin critique historique : **V0 → V1 → V2 → V3 → V4 → V5 → V6 → V7**. Cette séquence n'est plus
le chemin critique de la V1 active ; elle décrit l'option FigCraft. Ordre de grandeur historique :
9–12 mois pour le premier parcours commercial, 18–24 mois pour l'ensemble. Le plan actif est
[v1-agent-first-plan.md](../../integration/v1-agent-first-plan.md).

## Détail des vagues

### V0 — Socle de livraison et décisions (2 semaines)

CI GitHub Actions (TS, Render, Rust, docs, SBOM), correction de `render.yaml`/lockfile, épinglage
Node/Rust, ADR-032 transport WASM, ADR-033 journal/undo, ADR-034 assets, ADR-035 cache d'aperçus,
ADR-036 gel/import du prototype, alignement des specs 02/06/30/45/52/56/57, réécriture de la
feuille de route moteurs, alignement de l'état affiché des studios.

**Sortie :** CI verte, déploiement reproductible, décisions écrites, aucune ambiguïté sur les mocks.

### V1 — FigCraft dans le navigateur (4 semaines) — G1

Crate `mira-engine-figcraft-wasm` réutilisant le `Gateway`, sans egui ; worker JSON, file de
requêtes, annulation, `ArrayBuffer` transférable ; polices embarquées et manifeste déterministe ;
surface minimale derrière un flag ; mesures taille, cold start, mémoire et export sur Chrome,
Firefox, Safari et un Android milieu de gamme.

**Sortie :** A4 avec texte, rectangle, image, déplacement/redimensionnement, aperçu, export
PNG/SVG, sauvegarde `.figcraft`, réouverture, empreinte identique.

### V2 — Éditeur Graphic réel (8 semaines)

Remplacer `workspace/StudioWorkspace` par une surface pilotée par le gateway : sélection,
déplacement, resize, rotation, texte, rectangle, ellipse, ligne, polygone, image, tracé ; calques,
pages, plans de travail, guides, alignement, ordre, verrouillage ; undo/redo par moteur + journal ;
autosave CAS et conflit explicite ; pack/unpack `.miracraft` navigateur ; assets adressés par
contenu ; aperçus ; import one-way des projets `GraphicDocument` ; e2e Playwright.

**Sortie :** A4 20+ objets, 10 min d'édition, fermeture/réouverture/exports PNG/SVG/PDF sans perte.

### V3 — Auth et cloud multi-utilisateur (4 semaines) — G5

Supabase Auth dans l'interface, clé publishable uniquement ; liste cloud, création/renommage/
suppression, autosave, CAS, UX de conflit, URLs signées, quotas ; tests négatifs avec deux comptes
et un anonyme ; migration locale→cloud explicite et one-way.

**Sortie :** deux comptes isolés, conflit sans perte, projet sur un autre appareil, suppression
vérifiée en base et dans Storage.

### V4 — D-PATER v1 (6 semaines)

BriefInterpreter, DesignRecipeEngine, LayoutConstraintEngine, TypographyEngine,
VisualAssetAnalyzer local, CompositionVariantEngine (PRNG seedé), CompositionScorer,
DesignQualityGate (débordement, chevauchement, zone de sécurité, contraste 4.5:1, DPI),
CommandPlanner ; UI comparer/accepter/corriger ; tests golden ; aucun réseau ni horloge.

### V5 — PhotoCraft headless (8 semaines) — G2

Spike de 2 semaines : compiler les crates moteur sans egui et exposer les neuf opérations. Sans API
headless atteignable, G2 = NO-GO et le raster reste un asset lié. Si GO : import original,
proxy/tuiles, masques, réglages, filtres, blending, retouche, `.pcraft`, export cible ; aperçu lié
dans FigCraft ; mesures de qualité de masque, écart aperçu/export, RAM/VRAM, taille WASM.

### V6 — VectorCraft headless (8 semaines) — G3

Même méthode : spike headless, puis tracés, Bézier, booléens, contours, effets, import/export SVG,
aperçu lié ; tests de fidélité géométrie/couleurs/épaisseurs/booléens.

### V7 — Orchestration et export commercial (5 semaines) — G4

Journal inter-moteurs append-only (commandes idempotentes, compensation, reprise) ; cycle de vie des
liens ; orchestrateur d'export (résolution cible, aperçus remplacés par les rendus haute
résolution, export FigCraft, rapport de pertes) ; cache d'aperçus indexé par document, révision,
paramètres et version moteur (ADR-035).

### V8 — Brand (8 semaines)

Brief de marque, sources/observations/hypothèses, directions, logo master/variantes, palettes,
typographies, guidelines, `BrandRelease` immuable, graphe de dépendances ; réutilisation dans
Graphic et Product Design ; aucune mise à jour silencieuse.

### V9 — Animation (10 semaines)

Projet/scène/plan, timebase rationnelle, timeline, pistes/clips, keyframes, texte/formes/images,
transitions, audio, caméra simple ; preview PixiJS/WebGL2 ; rendu FFmpeg en worker séparé ; jobs
idempotents, annulation, reprise ; rendu depuis une révision épinglée.

### V10 — Product Design (10 semaines)

Exigences, cas d'usage, hypothèses, flux, diagrammes React Flow (graphes uniquement), wireframes,
écrans, composants, variantes, prototype DOM/CSS natif ; Penpot seulement après POC et ADR-026 ;
responsive, clavier, accessibilité, états.

**État au 2026-12-14 :** tranche M0–M2 livrée techniquement. PD-COR-01 et PD-COR-01-R1
(continuité de clarification, dépendants `needs_review`) sont implémentés et testés. **PD-COR-01 est
accepté dans son périmètre le 2026-12-11 ; le Jalon 2 reste non accepté.** PD-COR-02 (validations
versionnées, historique immuable, `validation_stale`, attestations humaines liées aux révisions) est
implémenté et testé techniquement, **non accepté**. Les exports Graphic SVG et PNG sont livrés ;
l'export PDF, les exports Product HTML/PNG/PDF, l'Operation Bus, l'agent généralisé et les e2e
Playwright restent ouverts. La recette navigateur des trois piliers du 2026-12-11 est consignée dans
`integration/mvp-pillars-validation-2026-12-11.md`.

### V11 — Collaboration, publication, échelle (12 semaines)

Présence/commentaires/review/handoff (specs 43/44), versions/snapshots, recherche (34),
notifications (35), publication (20–22), QA/validation (23–25), metering/billing (33),
admin/support (42), observabilité (32), sécurité (31), accessibilité/i18n (36), IP/provenance (41).

### V12 — Plateformes (8 semaines)

Capacitor iOS/Android après maturité Web ; Electron ensuite avec context isolation, sandbox, Node
integration désactivée, CSP stricte, IPC validé ; POC-07.

## Portes GO/NO-GO

| Porte | Après | Critère GO | Si NO-GO |
|---|---|---|---|
| G1 | V1 | FigCraft WASM tient les budgets taille, cold start, mémoire et polices sur appareils nommés | Repli worker Rust same-origin ou prototype SVG ; ADR |
| G2 | V5 | PhotoCraft headless ouvre/modifie/exporte sans egui | Raster en asset lié, pas de moteur intégré |
| G3 | V6 | VectorCraft headless ouvre/modifie/exporte sans egui | Vecteur en aperçu/asset lié |
| G4 | V7 | Export inter-moteurs fidèle avec rapport de pertes | Limiter les promesses (PDF vectoriel, profils) |
| G5 | V3 | Deux comptes authentifiés isolés, CAS, suppression | Corriger RLS/stockage avant toute bêta |
| G6 | V11 | Bêta externe : sécurité, SLO, coûts, support | Repousser la bêta |

Budgets à figer avant mesure : cold start < 3 s desktop / < 6 s mobile ; module par moteur ≤ 10 Mo
gzip en chargement paresseux ; session 10 min < 1 Go ; aperçu A4 < 200 ms ; export A4 300 DPI
< 10 s ; 60 FPS uniquement sur scène et appareil de référence.

## Hors périmètre engagé

Music, 3D, Code, marketplace/extensions, édition simultanée persistante avant journal et ADR-005,
PDF vectoriel inter-moteurs garanti, mobile/desktop avant maturité Web, offline-first. Chacun exige
un nouvel ADR ou une décision de moteur.

## Correspondance avec l'ancienne feuille de route

| Ancienne phase | Sort |
|---|---|
| Phase 0 — Supabase et application Web minimale | absorbée par V0/V3 |
| Phase 1 — `GraphicDocument` indépendant du renderer | **abandonnée** ; prototype gelé, import one-way (ADR-036) |
| Phase 2 — POC renderer et interaction | **abandonnée** pour Graphic ; remplacée par V1 (transport WASM) |
| Phase 3 — Graphic vectoriel, typographie, documents | remplacée par V2 (éditeur réel) |
| Phase 4 — Graphic photo non destructif | déplacée en V5 (PhotoCraft headless) |
| Phases 5–10 | reprises, réordonnées en V8–V12 |
