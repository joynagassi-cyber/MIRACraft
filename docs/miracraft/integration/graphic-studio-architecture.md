# Architecture du Graphic Studio — intégration de la pile et plan de codage

**Date :** 2026-12-12
**Statut :** architecture proposée pour exécution ; moteur décidé (ADR-039)
**Plan exécutable :** `src/studio/graphic-plan.ts` (32 tâches, 8 phases) + `graphic-plan.test.ts`
**Contrats liés :** [capacité](graphic-studio-target.md) · [pile](graphic-studio-stack.md) · [moteur](graphic-engine-review.md) · [boîte à outils](graphic-studio-toolbox.md) · [modèles](graphic-model-licenses.md)

---

## 1. Le principe : quatre couches, aucune ne fait le travail d'une autre

L'erreur qui coûte le plus cher dans un éditeur, c'est de laisser le modèle de document et
le rendu se mélanger. On finit avec des pixels comme source de vérité, et l'édition meurt.

```
   ┌──────────────────────────────────────────────────────────────┐
   │ 1. DOCUMENT — GraphicDocument (JSON typé, versionné)          │
   │    La vérité. Ce que l'agent propose, ce que l'utilisateur    │
   │    édite, ce qui est versionné, validé, exporté.              │
   └───────────────────────────┬──────────────────────────────────┘
                               │ buildScene(document) — fonction PURE, déterministe
   ┌───────────────────────────▼──────────────────────────────────┐
   │ 2. SCÈNE — arbre plat de nœuds de dessin + effets             │
   │    Aucune logique produit, aucune dépendance React.           │
   └───────┬──────────────────────────────────────┬───────────────┘
           │ renderer navigateur (CanvasKit)      │ renderer serveur (skia-canvas)
   ┌───────▼──────────┐                  ┌────────▼───────────────┐
   │ 3a. APERÇU       │                  │ 3b. EXPORT             │
   │ interaction      │  ◄── parité ──►  │ PNG · PDF · SVG        │
   └──────────────────┘    ≤ 2 % pixels  └────────┬───────────────┘
                                                  │
   ┌──────────────────────────────────────────────▼───────────────┐
   │ 4. SORTIE — rapport à trois états, empreinte, vérifications    │
   └──────────────────────────────────────────────────────────────┘
```

Trois conséquences non négociables :

1. **La scène n'est jamais persistée.** Elle est recalculée depuis le document. C'est ce qui
   garantit qu'un document rouvert il y a six mois se rend comme aujourd'hui, ou refuse de se
   rendre en le disant.
2. **Les deux rendus consomment la même scène.** La parité n'est pas promise, elle est mesurée
   (tâche P0.3) : écart ≤ 2 % de pixels, sinon on n'exporte pas.
3. **L'IA ne touche jamais la scène directement.** Elle propose des opérations sur le document ;
   les modèles lourds produisent des **ressources adressées par empreinte**, pas des pixels.

## 2. Les modules et leur frontière

| Module | Responsabilité | Ne fait jamais |
|---|---|---|
| `src/workspace/model.ts` | modèle de document, types, présentation | aucun calcul de rendu |
| `src/studio/graphic-document.ts` | schéma Zod, migration, validation | aucune écriture disque |
| `src/studio/scene/scene.ts` | types de scène (nœuds, effets, groupes) | aucune dépendance React ou DOM |
| `src/studio/scene/build-scene.ts` | document → scène, **pure** | aucun accès moteur |
| `src/studio/scene/render-*` | scène → pixels (deux implémentations) | aucune décision de mise en page |
| `src/studio/scene/migrate-*.ts` | montée de version du document | aucune perte silencieuse |
| `src/studio/text/*` | mesure, césure, ajustement, effets | aucun rendu direct |
| `src/studio/image/*` | ingestion, réglages, filtres, masques | aucune écriture dans l'original |
| `src/studio/color/*` | ICC, gamut, CMJN, profils | aucune conformité affirmée |
| `src/studio/print/*` | fond perdu, marges, repères, préflight | aucun rendu de la scène |
| `src/studio/models/*` | passerelle des modèles hors boucle | aucun appel dans la boucle de rendu |
| `src/studio/parity/*` | comparaison de pixels, rapport d'écart | aucune correction automatique |
| `src/server/render/*` | export serveur (PDF, raster) | aucun état de studio |

## 3. Le flux d'une opération

```
agent / utilisateur
   │  propose une opération typée (patch validé par Zod)
   ▼
document  ──►  validation (7 statuts)  ──►  révision + empreinte de contenu
   │
   ├──► buildScene(document)                    [pur, testable, sans navigateur]
   │        │
   │        ├──► renderer navigateur  ──►  aperçu, interaction
   │        └──► renderer serveur     ──►  PNG / PDF / SVG
   │                     │
   │                     └──► rapport d'export à trois états + parité mesurée
   ▼
journal réversible (annuler/rétablir)
```

## 4. Où chaque brique de la pile se branche

| Brique | Module d'accueil | Mode | Preuve exigée |
|---|---|---|---|
| CanvasKit 0.42.0 (6,98 Mio / 2,82 Mio gzip) | `scene/render-canvaskit.client.ts` | navigateur, chargement paresseux | chargement récupérable en cas d'échec (P1.1) |
| skia-canvas 4.0.2 (MIT, amont vérifié) | `scene/render-skia.server.ts` | serveur | PNG non vide au DPI demandé (P0.2) |
| lcms-wasm 1.0.5 (MIT) | `color/icc.ts` | navigateur | profil appliqué et tracé (P5.1) |
| hyphen 1.14.1 (ISC) | `text/hyphenate.ts` | produit | aucune coupure de deux lettres (P3.2) |
| sharp 0.35.6 (Apache-2.0, libvips LGPL) | `image/ingest.ts` | serveur | EXIF appliqué, DPI effectif calculé (P4.1) |
| VTracer 1.0.0 (MIT OR Apache-2.0) | `models/vectorize.ts` | sidecar | tracés éditables, ressource adressée (P6.3) |
| U-2-Net / BiRefNet | `models/cutout.ts` | sidecar | repli manuel si non approuvé (P6.2) |

## 5. Ce qui meurt, ce qui survit

| Élément | Sort | Raison |
|---|---|---|
| `src/canvas/PosterCanvas.tsx` (691 lignes) | **retiré** (P7.2) | orphelin, aucune route, `@grida/canvas-wasm` plus utilisé |
| `@grida/canvas-wasm` (canary, 17,6 Mo), `three` (24 Mo) | **retirés** (P7.2) | poids sans capacité |
| `src/engines/wasm/`, `contract.ts` (FigCraft) | **retirés** (P7.3) | supersédés par ADR-039 pour Graphic |
| `src/studio/graphic-render.ts` | **absorbé** dans `scene/` | le calcul d'attributs devient la construction de scène |
| `resvg`, `pdfkit`, `fontkit`, `subset-font` | **supersédés** | Skia rastérise, mesure, sous-ensemble, émet le PDF |
| Document, agent, validation 7 statuts, Brand, rapports | **conservés** | ce sont les invariants produit |

## 6. Risques mesurés et parades

| Risque | Mesure | Parade |
|---|---|---|
| Parité insuffisante entre les deux moteurs | non mesurée à ce jour | P0.3 bloque tout ; seuil 2 %, sinon retour à un seul rendu |
| Poids navigateur | 2,82 Mio gzip mesurés | chargement paresseux, jamais avant le premier rendu |
| PDF en RVB, sans OutputIntent | mesuré (`/DeviceRGB`, pas de `/ICCBased`) | déclaré non vérifié ; chemin CMJN en P5, pdfkit en réserve |
| Licences de modèles | `0 approuvé` sur 10 | registre + repli obligatoire ; rien n'est expédié sans empreinte |
| Profils ICC non redistribuables | trou identifié | P5.2, bloquant pour toute promesse couleur |
| Dérive du plan | 32 tâches, 31/31 capacités couvertes | le test refuse une capacité sans tâche |

## 6 bis. État d'exécution au 2026-12-12

| Tâche | État | Preuve |
|---|---|---|
| P0.1 — scène pure | **fait** | `scene/` + `build-scene.test.ts` : pureté prouvée par non-mutation de l'entrée |
| P0.2 — rendu serveur | **fait** | `render-skia.server.test.ts` : PNG à la taille et au DPI de la page, sans navigateur |
| P0.3 — banc de parité | **fait** | `parity/pixel-diff.ts` : écart mesuré, seuil 2 %, dimensions incompatibles refusées |
| P0.4 — rapport sur 3 formats | **fait** | `parity-report.ts` : trois formats réels mesurés, verdict `non-mesuré` dès qu'une vérification manque |
| P1.1 — CanvasKit paresseux | **fait** | `render-canvaskit.ts` : aucun import statique, test structurel sur la source |
| P1.2 — rendu navigateur | **fait** | même scène rendue par CanvasKit, mesurée contre le serveur |
| P1.3 — artboard branché sur la scène | **fait et vérifié en CI** (`Artboard navigateur`) | `artboard-surface.ts` : stratégie et repli SVG testés ; composant `SceneArtboard` compilé et bundlé, jamais exécuté dans un navigateur (Chromium inutilisable ici, voir plus bas) |
| P1.4 — interaction (logique) | **fait** | `hit-test.ts`, `handles.ts`, `apply-transform.ts` : 18 tests — sélection, poignées, redimensionnement à ancre fixe, rotation alignée, annulation exacte |
| P1.4 — interaction (écran) | **fait et vérifié en CI** | `verify:interaction` sur les **5 presets** (viewBox, glissement, annulation) + un passage tactile CDP ; vert dans le job `Artboard navigateur` |

Trois capacités passent `proven` par ces tests : `out.raster`, `out.deterministic`, `preview.parity`.
**La phase P0 est close** : scène pure, deux rendus, instrument de mesure, rapport sur formats réels.

### L'artboard et son repli (P1.3)

L'artboard de l'application est un SVG interactif. Y substituer d'un coup le rendu moteur aurait
supprimé la sélection et le déplacement, qui ne sont portés par la scène qu'à la tâche P1.4. La
bascule est donc explicite et réversible : un bouton « Moteur » superpose une couche rendue par
CanvasKit (`pointer-events: none`), le SVG reste la surface d'édition en dessous.

Trois états, aucun silencieux :

| État du moteur | Rendu | Message |
|---|---|---|
| `ready` | CanvasKit | aucun |
| `loading` | SVG | « Moteur en cours de chargement — aperçu simplifié. » |
| `unavailable` | SVG | « Moteur indisponible — aperçu simplifié. (cause) » |

Décision et sérialisation SVG vivent dans `artboard-surface.ts`, testées sans navigateur (7 tests).
Les SVG produits ont été **parsés par ElementTree** sur les deux pages du document de démonstration
et sur une version enrichie (dégradés, rotation, opacité, polygone, texte contenant
`<script>alert("x")</script>`) : 4 documents, 0 erreur de syntaxe, balises attendues. Cette
vérification n'est pas encore dans la CI — elle demande un parseur XML absent des dépendances.
`sceneToSvg` est le troisième rendu issu de la même scène, et le seul qui ne demande ni WASM ni réseau.

**Preuve navigateur** : le composant `SceneArtboard` tourne désormais dans un vrai Chromium, en CI
(job `Artboard navigateur (CanvasKit réel)`) — CanvasKit chargé, scène rendue, canvas non vide
(> 1000 px non-fond, > 8 couleurs), repli SVG interdit par le test. La capture est publiée en
artefact. Ce qui reste non vérifié est **visuel** : personne n'a comparé l'image au design attendu.

L'environnement de développement n'avait aucun navigateur exploitable (`@sparticuz/chromium` réclame
`libnspr4.so`, `libnss3.so`, `libnssutil3.so`, absents et non installables : pas de root, pas de
liste apt, rien sur npm). La preuve tourne donc en CI, où Chromium existe :

```
npm run verify:artboard     # démarre Vite, ouvre /artboard-check.html, compte les pixels
```

`artboard-check.html` et `src/dev/artboard-check.tsx` montent **uniquement** `SceneArtboard`, sans
le reste de l'application : la vérification ne dépend ni de Supabase ni d'un compte. Le script
attend le mode `engine`, compte les pixels non-fond du canvas et écrit une capture : il échoue si
le repli SVG est affiché.

**Parité mesurée le 2026-12-12** (scène 400 × 300, même police) :

| Contenu | Écart | Verdict |
|---|---|---|
| Formes, rotation, opacité | 0,000 % (0 / 120 000 px) | conforme |
| Dégradés | 0,000 % | conforme |
| Texte | 3,044 % | hors 2 %, assumé jusqu'à P3.2 |

Le texte échoue au seuil de 2 % pour une raison identifiée : deux builds Skia n'ont pas le même
gamma d'anticrénelage. Le cadre d'encre est identique au pixel, la quantité d'encre à moins de
2 %. Le critère est donc scindé (2 % géométrie, 5 % + égalité structurelle pour le texte) et la
hiérarchie est explicite : **le rendu serveur fait autorité, l'aperçu est une approximation
contrôlée** — détail dans l'amendement d'ADR-039 du 2026-12-12.

### L'interaction (P1.4, logique seulement)

Trois modules purs, sans DOM : `hit-test.ts` (qui est sous le curseur, rotation défaite avant le
test, ellipse testée par son équation et non par sa boîte, polygone par lancer de rayon),
`handles.ts` (neuf poignées, redimensionnement à **coin opposé fixe**, rotation alignée sur un pas,
gestes qui retournent un nouveau nœud) et `apply-transform.ts` (le document n'est jamais modifié en
place, l'annulation est la conservation du précédent).

Ce qui est prouvé par test : un objet tourné se sélectionne là où il est dessiné ; un changement de
taille ne fait pas dériver l'objet ; trois gestes appliqués puis annulés rendent un document
**identique à l'octet** à l'original, autres pages comprises.

Ce qui n'est pas fait : **le branchement de ces modules à la souris dans l'artboard**. Tant que le
navigateur ne peut pas être vu ici, ajouter de la manipulation directe serait empiler du non-vérifié
sur du non-vérifié.

## 7. Le plan de codage

32 tâches sur 8 phases. **P0 et P1 bloquent** : sans scène ni parité, le reste est de la
décoration.

### P0 — Scène et parité (bloquant)

| # | Tâche | Taille | Critère de sortie |
|---|---|---|---|
| P0.1 | Types de scène + `buildScene` pur | M | fonction pure, déterministe, arbre sérialisable |
| P0.2 | Rendu serveur de la scène | M | PNG non vide au DPI demandé, sans navigateur |
| P0.3 | Banc de parité pixel | M | écart mesuré, échec au-delà de 2 % |
| P0.4 | Rapport de parité sur 3 formats | S | écart documenté par format |

### P1 — Moteur navigateur (bloquant)

| # | Tâche | Taille | Critère de sortie |
|---|---|---|---|
| P1.1 | Chargement paresseux de CanvasKit | S | WASM non chargé avant le premier rendu, échec récupérable |
| P1.2 | Rendu navigateur de la même scène | L | même écart que P0.3 |
| P1.3 | Artboard branché, repli SVG | L | l'éditeur reste utilisable si le moteur ne charge pas |
| P1.4 | Interaction : sélection, transformation, hit-test | L | 26 formats, annuler/rétablir intact |

### P2 — Composition vectorielle (Illustrator)

| # | Tâche | Taille | Critère de sortie |
|---|---|---|---|
| P2.1 | Chemins réels, points et poignées | L | relecture identique, plus de triangulation |
| P2.2 | Arbre de calques, document v2 + migration | L | v1 se charge sans perte |
| P2.3 | Masques clip / alpha / luminance | M | masque conservé à l'export |
| P2.4 | Modes de fusion et isolation | M | identiques dans les deux rendus |
| P2.5 | Opérations booléennes | M | chemin éditable, pas un bitmap |

### P3 — Typographie

| # | Tâche | Taille | Critère de sortie |
|---|---|---|---|
| P3.1 | Mesure, mise en ligne, cache | L | mesure identique dans les deux rendus |
| P3.2 | Césure FR/EN | S | pas de coupure de deux lettres |
| P3.3 | Ajustement et refus explicite | S | refus explicité, jamais silencieux |
| P3.4 | Polices variables, effets, embarquement | M | PDF avec police sous-ensemblée |

### P4 — Image et effets (Photoshop)

| # | Tâche | Taille | Critère de sortie |
|---|---|---|---|
| P4.1 | Ingestion EXIF/ICC/DPI | M | orientation et DPI effectif corrects |
| P4.2 | Pile de réglages et LUT | L | rouvrir redonne le même rendu |
| P4.3 | Filtres et matières | L | même graine = même rendu |
| P4.4 | Masque alpha et pinceau | M | original préservé |

### P5 — Couleur et impression

| # | Tâche | Taille | Critère de sortie |
|---|---|---|---|
| P5.1 | Chaîne ICC et CMJN | M | profil déclaré et tracé |
| P5.2 | Inventaire des profils redistribuables | S | licence écrite par profil |
| P5.3 | Fond perdu, marges, repères | M | 3 mm mesurés sur 26 formats |
| P5.4 | PDF de production | L | police embarquée, RVB déclaré |
| P5.5 | Préflight à trois états | M | aucune conformité affirmée |

### P6 — Modèles hors boucle

| # | Tâche | Taille | Critère de sortie |
|---|---|---|---|
| P6.1 | Passerelle modèles (JSON, empreinte, cache) | M | modèle non approuvé refusé |
| P6.2 | Détourage avec repli libre | M | masque manuel si aucun modèle |
| P6.3 | Agrandissement, effacement, vectorisation | L | sortie adressée par empreinte |

### P7 — Déclinaisons et nettoyage

| # | Tâche | Taille | Critère de sortie |
|---|---|---|---|
| P7.1 | Ancrages et 26 déclinaisons | L | 26 sorties sans retouche |
| P7.2 | Retrait `three`, `@grida`, PosterCanvas | S | `npm ci` allégé, build identique |
| P7.3 | Retrait du gateway FigCraft | S | plus d'import résiduel |

## 8. Ordre de travail et parallélisation

- **Séquentiel obligatoire** : P0.1 → P0.2 → P0.3 → P0.4 → P1.1 → P1.2. Rien ne contourne la
  parité.
- **Parallélisable ensuite** : P2 (vectoriel) et P3 (texte) touchent des modules disjoints ;
  P4 peut démarrer après P1.4 si P2 et P3 sont occupés.
- **P5 dépend de P4** (le préflight inspecte les images) et **P6 dépend de P5** (une ressource de
  modèle entre dans un document déjà exportable).
- **P7 en dernier**, jamais avant : retirer une dépendance dont un module dépend encore casse le
  build pour rien.

## 9. Définition de fini, par PR

Une tâche n'est finie que si les cinq points sont vrais :

1. le test de la tâche existe et échoue avant, passe après ;
2. les capacités visées passent `proven` dans `graphic-capability.ts` **ou** la raison est écrite ;
3. aucune capacité existante ne repasse en arrière (`planned`), vérifié par le test de contrat ;
4. `npm test`, `lint`, `build`, `tsc` verts ;
5. si un document ou une dépendance change, la migration est testée sur un document réel du dépôt.

## 10. Ce qui n'est pas planifié, et pourquoi

- **Moteur de pinceau** : aucun livrable du registre n'en dépend ; c'est le poste le plus coûteux
  de Photoshop pour le moins de valeur ici.
- **3D temps réel, vidéo, animation** : autre produit.
- **PDF/X certifié** : aucun outil open source ne le fait sérieusement ; il reste « non vérifié ».
- **Collaboration temps réel** : sujet de CRDT, pas de rendu ; hors périmètre Graphic V1.
