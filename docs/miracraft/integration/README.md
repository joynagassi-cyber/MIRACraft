# Intégration des moteurs — dossier de travail

**Statut :** stratégie active V1 = ADR-037/ADR-038 (validation formelle du propriétaire en attente) ; ADR-031 supersédé et conservé pour l'historique ; POC headless FigCraft conservé sans engagement de réintégration ; transport Web non validé
**Dernière revue :** 2026-12-11
**Propriétaire :** architecture produit MIRACraft

Ce dossier contient les documents de la stratégie active (ADR-037, ADR-038) et les documents
historiques de l'option FigCraft (ADR-031), conservés pour les preuves et l'historique. La V1
active n'utilise pas FigCraft/WASM : elle repose sur des documents structurés Graphic (SVG) et
Product Design (DOM), avec un Brand System transversal.

## Documents

| Document | Rôle |
|---|---|
| [ADR-031](../architecture/v1.7/adr/ADR-031.md) | Décision historique : FigCraft socle, PhotoCraft raster, VectorCraft vecteur ; supersédé par ADR-037 |
| [ADR-037](../architecture/v1.7/adr/ADR-037.md) | **Stratégie active V1** : agent-first, documents structurés, Graphic SVG, Product Design DOM |
| [engine-gateway.md](engine-gateway.md) | Contrat historique de l'option FigCraft, conservé pour les preuves |
| [project-format.md](project-format.md) | Conteneur historique `.miracraft` de l'option FigCraft |
| [d-pater.md](d-pater.md) | Composition d'affiches déterministe, score et porte qualité ; hors chemin critique V1 |
| [verification-2026-12-04.md](verification-2026-12-04.md) | Faits vérifiés, corrections et points non vérifiés |
| [poc/FIGCRAFT-HEADLESS-POC.md](poc/FIGCRAFT-HEADLESS-POC.md) | Preuve headless : compilation, scénario complet, exports, réserves |
| [v0-baseline-2026-12-05.md](v0-baseline-2026-12-05.md) | Contrôles de départ rejoués : TS, Render, gateway Rust, docs, SBOM |
| [supabase-projects.md](supabase-projects.md) | Schéma Supabase des projets, RLS, rejeu des 18 contrôles |
| [v1-wasm-plan.md](v1-wasm-plan.md) | Plan historique de l'option WASM FigCraft, hors chemin critique |
| [v1-agent-first-plan.md](v1-agent-first-plan.md) | **Plan V1 actif (ADR-037)** : boucle agentique, documents Graphic SVG et Product Design DOM, opérations ciblées, FigCraft hors chemin critique |
| [mvp-pillars-validation-2026-12-11.md](mvp-pillars-validation-2026-12-11.md) | **Validation MVP du 2026-12-11** : recette navigateur Brand + Graphic + Product Design, corrections et réserves |
| [private-beta/README.md](private-beta/README.md) | **Audit de préparation à la bêta privée** : 15 captures, 3 piliers, défauts corrigés, risques résiduels et recommandation GO conditionnel |
| [product-design-acceptance.md](product-design-acceptance.md) | **Recette du 2026-12-11** : base technique Product Design acceptée comme checkpoint, acceptation fonctionnelle du Jalon 2 non prononcée |
| [pd-cor-01-intent-fidelity.md](pd-cor-01-intent-fidelity.md) | **PD-COR-01** : fidélité à l'intention, analyse déterministe et blueprints lecture/rendez-vous/budget ; implémenté, **accepté le 2026-12-11** |
| [pd-cor-01-final-review.md](pd-cor-01-final-review.md) | **Recette complémentaire PD-COR-01** : 3 domaines, hors périmètre, reformulation, projet ; 2 écarts relevés puis corrigés par R1 |
| [pd-cor-01-r1.md](pd-cor-01-r1.md) | **PD-COR-01-R1** : continuité de l'intention entre clarifications, drapeaux `needs_review` sur les dépendants et résolution explicite ; implémenté, recetté, **PD-COR-01 accepté** |
| [pd-corrections.md](pd-corrections.md) | Suivi des corrections Product Design ; `PD-COR-02` implémenté, non accepté |
| [pd-cor-02-validation-versioning.md](pd-cor-02-validation-versioning.md) | **PD-COR-02** : exécutions versionnées, historique immuable, `validation_stale`, attestations humaines liées aux révisions ; implémenté, **non accepté** |
| [ADR-038](../architecture/v1.7/adr/ADR-038.md) | **Décision fonctionnelle active** : studio visuel unifié Graphic + Brand, modèles distincts, Brand System transversal, releases immuables |

## Amendement 2026-12-11 — ADR-037 et ADR-038 actifs

Pour la première version utile, FigCraft/WASM, PhotoCraft et VectorCraft sont **hors chemin
critique**. La priorité est de valider la boucle `décrire → l'agent crée un document structuré →
l'utilisateur ajuste → l'agent reprend sans écraser` sur deux documents natifs :

- **Graphic** : `GraphicDocumentV1`, rendu/édition SVG, exports SVG et PNG ; export PDF non livré ;
- **Product Design** : `ProductProjectV1` (famille `ProductDocumentV1`), rendu/édition HTML/CSS/React ; export limité au handoff JSON, exports HTML/PNG/PDF non livrés.

Les documents restent la source de vérité ; l'agent produit des opérations ciblées sur des objets à
identifiants stables. Les étapes FigCraft ci-dessous sont **historiques** : elles ne sont ni la
cible long terme ni le chemin critique, et leur réintégration n'est pas engagée.

ADR-038 est la décision fonctionnelle : le Hub conserve deux portes d'entrée (Brand, Graphic) qui
ouvrent le même environnement de création, avec un mode actif visible et des workflows distincts.
Les modèles métier restent distincts (`BrandSystemV1`, `GraphicDocumentV1`). Le Brand System est un
service de ressources transversal consommé par Graphic et Product Design ; ses releases sont
immuables (snapshot + empreintes). Les modes `pinned` / `follow-latest` / `selective` restent conçus,
mais l'implémentation initiale se limite à `pinned` et à l'application explicite d'une nouvelle
release. Aucune mise à jour de marque n'est silencieuse.

M0–M2 n'imposent **aucun fournisseur LLM** : l'agent est simulé et les opérations déterministes. Le
fournisseur et la clé serveur sont choisis à M3.

La recette d'acceptation Product Design du 2026-12-11 est consignée dans
[`product-design-acceptance.md`](product-design-acceptance.md). La base technique est acceptée comme
checkpoint ; l'acceptation fonctionnelle du Jalon 2 n'est pas prononcée. La chaîne d'artefacts est
complète, mais une demande naturelle produisait encore le scénario fixe « Carnet d'apprentissage ».
La validation automatique reste `inconclusive` par construction à cause de `PD-HUMAN-001`, qui exige
une revue humaine.

PD-COR-01 est implémenté à la suite de cette recette : l'agent simulé extrait désormais le domaine,
les utilisateurs et les fonctionnalités, puis génère un projet contextualisé pour la lecture, les
rendez-vous ou le budget. Une demande incomplète déclenche une clarification ; un domaine hors
périmètre est refusé sans projet artificiel. **PD-COR-01 est accepté dans son périmètre depuis le
2026-12-11** ; le Jalon 2 reste non accepté. Détail : [`pd-cor-01-intent-fidelity.md`](pd-cor-01-intent-fidelity.md). La recette complémentaire
[`pd-cor-01-final-review.md`](pd-cor-01-final-review.md) a relevé deux écarts, corrigés par
**PD-COR-01-R1** : la clarification reprend désormais le contexte du tour précédent, et les
dépendances d'une exigence modifiée sont signalées `needs_review` sans réécriture ; une édition
humaine ne lève plus le drapeau, seule une résolution explicite le fait. La recette
ciblée est consignée dans [`pd-cor-01-r1.md`](pd-cor-01-r1.md).

**PD-COR-02** est implémenté et testé techniquement : chaque validation conserve sa révision
évaluée, son empreinte et son historique ; un run ou une attestation humaine devient explicitement
périmé lorsque la révision métier progresse. Détail : [`pd-cor-02-validation-versioning.md`](pd-cor-02-validation-versioning.md).
PD-COR-02 n'est pas accepté et ne prononce pas l'acceptation du Jalon 2.

La validation MVP du 2026-12-11 est consignée dans
[`mvp-pillars-validation-2026-12-11.md`](mvp-pillars-validation-2026-12-11.md) : Brand, Graphic et
Product Design sont validés techniquement de bout en bout par une recette navigateur, avec un agent
simulé. Les exports Graphic SVG/PNG sont livrés ; l'export PDF, les exports Product HTML/PNG/PDF et
les e2e Playwright restent ouverts. ADR-037 et ADR-038 restent en attente de validation formelle.

L'audit de préparation à la bêta privée du 2026-12-11 est consigné dans
[`private-beta/README.md`](private-beta/README.md) : 15 captures, deux Brand, quatre demandes
Graphic, trois projets Product, exports, persistance et clarification. Il recommande un **GO
conditionnel** pour une bêta fermée et un **NO-GO** pour une bêta ouverte. Les défauts bloquants
corrigés incluent le contraste des boutons d'action, la synchronisation du canvas Brand, la
lisibilité du rail de pages et les libellés de release exposés. ADR-037 et ADR-038 restent actifs
avec validation formelle en attente.

## Frontière — option historique FigCraft (ADR-031)

```
MIRACraft Experience (React/TS)
  interface unique, canevas, panneaux, assets, agent
        │
MiraEngineGateway (contrat JSON versionné, hors processus)
        │
  ┌─────┴──────────┬──────────────────┐
FigCraft        PhotoCraft         VectorCraft
composition     raster             vecteur
```

Les interfaces d'origine ne sont pas intégrées. Chaque moteur conserve ses dépendances, son verrouillage craft-libs et son document natif.

## Ordre d'exécution — historique (hors chemin critique)

> Cette séquence décrit l'option FigCraft. Le plan actif de la V1 est
> [`v1-agent-first-plan.md`](v1-agent-first-plan.md) (M0–M3).

| Étape | Résultat | Critère de sortie | État |
|---|---|---|---|
| 1 | Compiler FigCraft sans son interface | créer, modifier, enregistrer, rouvrir et exporter via un host CLI ; aucune dépendance egui | **fait** (POC) |
| 2 | Construire l'interface MIRACraft autour du moteur | affiche éditable créée sans ouvrir FigCraft | à faire |
| 3 | Raccorder PhotoCraft | image raster importée, modifiée, enregistrée dans le projet | à faire |
| 4 | Raccorder VectorCraft | illustration créée et modifiée dans le même projet | à faire |
| 5 | Construire D-PATER | variantes générées, scorées, corrigées, éditables | à faire |
| 6 | Valider le parcours commercial | A4 impression et 1080 × 1350, exports PNG/SVG/PDF, réouverture | à faire |

## Preuves bloquantes avant l'étape 3

- **Bindings headless PhotoCraft et VectorCraft.** Les deux moteurs compilent en WASM avec leur UI egui. Aucun binding moteur documenté n'existe. Il faut une preuve de création/édition/export sans UI avant de promettre leur raccordement.
- **Export inter-moteurs.** FigCraft exporte sa composition, pas les documents liés. La recomposition à la résolution cible et le rapport de pertes doivent être démontrés.

Tant que ces deux preuves ne sont pas obtenues, les étapes 3 et 4 restent des hypothèses de calendrier.

## Ce qui change dans la baseline v1.7 (état historique et actif)

- Sous ADR-031 (historique), le document de composition était le document natif FigCraft. Sous
  ADR-037 (actif), le document Graphic V1 est un `GraphicDocumentV1` SVG.
- Les ADR-023 et ADR-029 (sélection du renderer Graphic) sont remplacés pour Graphic par ADR-037
  (Graphic SVG) ; ADR-031 est supersédé.
- ADR-011 est amendé : un document natif par moteur, un conteneur MIRACraft dans l'option
  historique.
- ADR-019, ADR-028, ADR-030 et ADR-034 restent valides.
- Les spécifications 02, 06, 12, 30, 52, 53 et 57 portent une note d'alignement ADR-037/ADR-038.

## Règles de travail

- Ne pas créer de workspace Cargo commun aux trois moteurs.
- Ne pas exposer les interfaces d'origine, même en iframe.
- Ne pas exposer les 697 commandes FigCraft telles quelles.
- Ne pas promettre d'undo atomique inter-moteurs avant sa spécification.
- Ne pas modifier les documents natifs hors du moteur propriétaire.
- Toute mise à jour upstream exige un test de compatibilité et une mise à jour du manifeste.
