# MIRACraft — documentation index

## Source de référence

La baseline documentaire principale du produit est [`architecture/v1.7/README.md`](./architecture/v1.7/README.md). Elle contient les 109 fichiers fournis dans l’archive MIRACraft Architecture Foundation v1.7, rangés par rôle :

- `architecture/v1.7/specs/` — spécifications canoniques 00 à 57 ;
- `architecture/v1.7/adr/` — décisions d’architecture ;
- `architecture/v1.7/playbooks/` — procédures de travail ;
- `architecture/v1.7/templates/` et `tools/` — modèles et vérificateurs documentaires.

Les spécifications modulaires sont la source éditable. Le document consolidé est une sortie de lecture générée. Les propositions techniques restent des propositions tant que le statut de l’ADR correspondant ne les accepte pas.

## Pivot V1 proposé — architecture agent-first

[ADR-037](./architecture/v1.7/adr/ADR-037.md) propose une première version utile centrée sur la
boucle « décrire → l’agent crée un document structuré → l’utilisateur ajuste ». [ADR-038](./architecture/v1.7/adr/ADR-038.md)
précise que **Graphic et Brand partagent un même environnement de création visuelle** et que le
**Brand System est une ressource transversale** consommée par Graphic et Product Design. Les
documents V1 sont le Brand System, le document Graphic (SVG) et le document Product Design
(HTML/CSS/React). FigCraft/WASM est suspendu pour cette première version, sans suppression des forks
ni des preuves. Plan d’exécution :
[`integration/v1-agent-first-plan.md`](./integration/v1-agent-first-plan.md).

## Recherche et développement (R&D)

Le programme de recherche qui alimente cette baseline vit dans [`../research/`](../research/README.md).
Il documente les pratiques professionnelles, les standards, les benchmarks et les analyse techniques,
et produit des **propositions** distinctes des décisions d'architecture. Point d'entrée de reprise :
[`../research/registers/PROGRESS.md`](../research/registers/PROGRESS.md).

- Trois domaines couverts, 42 études : Product Design (`RND-PD-01` à `14`), Graphic & Brand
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
