# MIRACraft — documentation index

## Source de référence

La baseline documentaire principale du produit est [`architecture/v1.7/README.md`](./architecture/v1.7/README.md). Elle contient les 109 fichiers fournis dans l’archive MIRACraft Architecture Foundation v1.7, rangés par rôle :

- `architecture/v1.7/specs/` — spécifications canoniques 00 à 57 ;
- `architecture/v1.7/adr/` — décisions d’architecture ;
- `architecture/v1.7/playbooks/` — procédures de travail ;
- `architecture/v1.7/templates/` et `tools/` — modèles et vérificateurs documentaires.

Les spécifications modulaires sont la source éditable. Le document consolidé est une sortie de lecture générée ; l’instantané versionné est antérieur au 2026-12-11 et porte un avertissement explicite, les sources modulaires faisant foi. Les propositions techniques restent des propositions tant que le statut de l’ADR correspondant ne les accepte pas.

## Stratégie V1 active — architecture agent-first

[ADR-037](./architecture/v1.7/adr/ADR-037.md) définit la **stratégie active de la V1**, centrée sur
la boucle « décrire → l’agent crée un document structuré → l’utilisateur ajuste » (validation
formelle du propriétaire en attente). [ADR-038](./architecture/v1.7/adr/ADR-038.md) est la
**décision fonctionnelle du studio visuel unifié Graphic + Brand** : le Hub conserve deux portes
d’entrée, qui ouvrent le même environnement de création avec un mode actif et des workflows
distincts. Brand et Graphic partagent les composants d’édition mais conservent des modèles métier
distincts (`BrandSystemV1`, `GraphicDocumentV1`).

Les documents V1 sont le Brand System, le document Graphic (SVG) et le document Product Design
(HTML/CSS/React). Les releases Brand sont **immuables** (snapshot et empreintes). M0–M2 utilisent
un **agent simulé** et des opérations déterministes, sans fournisseur LLM imposé ; le choix du
fournisseur intervient à M3. FigCraft/WASM, PhotoCraft et VectorCraft ne sont **ni la cible long
terme ni le chemin critique** ; les forks et preuves POC sont conservés sans engagement de
réintégration. ADR-031 est supersédé comme stratégie active. Plan d’exécution :
[`integration/v1-agent-first-plan.md`](./integration/v1-agent-first-plan.md).

**État au 2026-12-14 :** les tranches Brand/Graphic et Product Design sont implémentées et testées
(`BrandSystemV1`, `GraphicDocumentV1`, releases immuables, agent simulé de campagne, application
explicite d’une release ; `ProductProjectV1`, agent Product Design déterministe, parcours React
Flow, wireframes, écrans DOM/CSS, prototype déclaratif, validation et handoff). La **recette
d’acceptation Product Design** est partielle : base technique acceptée comme checkpoint, acceptation
fonctionnelle non prononcée. Une demande naturelle produisait encore le scénario fixe « Carnet
d’apprentissage » et la continuité agentique restait scriptée. **PD-COR-01** est implémenté pour
corriger la fidélité à l’intention sur trois domaines (lecture, rendez-vous, budget), avec
clarification des demandes incomplètes et refus hors périmètre ; **PD-COR-01 est accepté dans son
périmètre depuis le 2026-12-11**. **PD-COR-01-R1** corrige les deux écarts de la recette complémentaire : la
clarification reprend le contexte du tour précédent, et les dépendants sont signalés
`needs_review` sans réécriture ; une édition humaine ne lève plus le drapeau, seule une résolution
explicite le fait. Détail :
[`integration/pd-cor-01-r1.md`](./integration/pd-cor-01-r1.md). **PD-COR-02** est implémenté et
testé techniquement : validations versionnées, historique immuable, état `validation_stale` et
attestations humaines liées aux révisions ; il reste **non accepté**. Détail :
[`integration/pd-cor-02-validation-versioning.md`](./integration/pd-cor-02-validation-versioning.md).
La V1 complète n’est pas livrée : Operation Bus, agent généralisé, export PDF, exports Product
HTML/PNG/PDF et e2e Playwright restent ouverts. Les exports Graphic SVG et PNG sont livrés, et la
recette navigateur des trois piliers est consignée dans
[`integration/mvp-pillars-validation-2026-12-11.md`](./integration/mvp-pillars-validation-2026-12-11.md).

L’audit de préparation à la bêta privée du 2026-12-11 est consigné dans
[`integration/private-beta/README.md`](./integration/private-beta/README.md) : 15 captures, deux
Brand, quatre demandes Graphic, trois projets Product, exports, persistance et clarification. Il
recommande un **GO conditionnel** pour une bêta fermée et un **NO-GO** pour une bêta ouverte. ADR-037
et ADR-038 restent actifs avec validation formelle en attente ; cet audit ne les déclare pas
acceptés.

## Recherche et développement (R&D)

Le programme de recherche qui alimente cette baseline vit dans [`../research/`](../research/README.md).
Il documente les pratiques professionnelles, les standards, les benchmarks et les analyse techniques,
et produit des **propositions** distinctes des décisions d'architecture. Point d'entrée de reprise :
[`../research/registers/PROGRESS.md`](../research/registers/PROGRESS.md).

- Trois domaines couverts, 43 études : Product Design (`RND-PD-01` à `14`), Graphic & Brand
  (`RND-GB-01` à `14`), Animation (`RND-AN-01` à `14`), chacun avec sa synthèse.
- Point d'entrée : [`../research/PROGRAM-SYNTHESIS-v0.1.md`](../research/PROGRAM-SYNTHESIS-v0.1.md) —
  ce qui est commun aux trois studios, ce qui ne l'est pas, et les décisions à trancher.
- Registres transverses : sources, propositions, hypothèses, questions ouvertes, décisions.
- Le dossier de recherche d'origine (v0.1, 2026-12-12) est archivé et annoté, non réécrit.

Une proposition de recherche ne devient une règle du produit qu'après un ADR accepté ou une mise à
jour de spécification approuvée.
## UX en cours

La découverte UX et le dossier prioritaire Brand Studio sont dans [`ux/README.md`](./ux/README.md). La spécification exploratoire détaille les capacités, vues et états à tester sans les présenter comme validés.

## Historique

[`architecture/archive/architecture-foundation-v0.1.md`](./architecture/archive/architecture-foundation-v0.1.md) est conservé comme document historique ; v1.7 est prioritaire en cas de divergence.

## Maquettes

Les prototypes et références visuelles sont classés sous [`../../design/`](../../design/). Ils documentent des surfaces particulières, pas automatiquement les moteurs ou les parcours qui ne sont pas spécifiés.
