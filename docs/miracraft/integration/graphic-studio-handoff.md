# Passation — moteur Graphic (Skia)

**Date** : 2026-12-12 · **Branche** : `arena/71621722-miracraft` · **PR** : #17
**Public** : l'agent qui reprend, avec un environnement plus complet (notamment **un navigateur**).

Ce document ne raconte pas l'intention, il raconte l'état. Il dit ce qui est **mesuré**, ce qui est
**construit mais jamais exécuté**, et ce qui reste à faire, dans l'ordre imposé par les dépendances.

Sources de vérité, dans cet ordre :

| Fichier | Ce qu'il contient |
|---|---|
| `src/studio/graphic-plan.ts` | 32 tâches / 8 phases, chacune avec cibles, capacités, outils, critère de sortie, dépendances |
| `src/studio/graphic-capability.ts` | 32 capacités produit, statut **calculé** à partir des tests présents |
| `src/studio/graphic-stack.ts` | décision technologique par capacité + registre des dépendances d'exécution |
| `docs/.../adr/ADR-039.md` | décision moteur Skia + deux amendements mesurés |
| `docs/.../integration/graphic-studio-architecture.md` | 4 couches, frontières des modules, ce qui meurt |
| `docs/.../integration/graphic-model-licenses.md` | licences des poids, épinglées par SHA-256 |

---

## 1. Ce qui est fait, testé, poussé

État vérifié au dernier commit : **393 tests / 0 échec**, `lint` 0, `build` 0, `tsc -b` 0,
`verify_docs_v1_7.py` 0 erreur, `sbom` conforme. **15/32 capacités `proven`**, couverture P0 **57 %**
(objectif de sortie de phase 1 : ≥ 20/32 — **non atteint** : les capacités manquantes sont des
fonctions de moteur P2+ (masques, typographie, image, impression), pas du câblage).

Deux preuves ont été **exécutées** cette fois dans un vrai Chromium (2026-12-18) :
`npm run verify:artboard` (rendu moteur, contrôlé par zone) et `npm run verify:interaction`
(sélection, déplacement, redimensionnement, rotation, annulation sur le vrai `StudioWorkspace`).

### Phase P0 — close

| Tâche | Fichiers | Preuve exécutée |
|---|---|---|
| P0.1 scène pure | `studio/scene/scene.ts`, `build-scene.ts` | 7 tests : pureté vérifiée par non-mutation de l'entrée, déterminisme du JSON, page inconnue refusée |
| P0.2 rendu serveur | `studio/scene/render-skia.server.ts` | PNG à la taille et au DPI de la page (200×120 @300 dpi → 625×375), objets invisibles sans effet, dégradé réellement interpolé |
| P0.3 banc de parité | `parity/pixel-diff.ts`, `decode-png.server.ts` | écart mesuré, seuil 2 %, dimensions incompatibles = erreur |
| P0.4 rapport 3 formats | `parity/parity-report.ts` | 3 formats réels à la taille de livraison, verdict à trois états |

**Parité mesurée** (scène identique, même police, 400 × 300) :

| Contenu | Écart | Pixels | Écart max/canal |
|---|---|---|---|
| Formes, rotation, opacité | 0,000 % | 0 / 120 000 | 1 |
| Dégradés linéaire + radial | 0,000 % | 0 / 120 000 | 1 |
| Texte (48 px, 2 lignes) | 3,044 % | 3 653 / 120 000 | 238 |

Le texte échoue au seuil de 2 % pour une cause **identifiée** : deux builds Skia n'ont pas le même
gamma d'anticrénelage. Cadre d'encre identique au pixel (`[34,49,399,152]`), quantité d'encre à
moins de 2 %. D'où le critère scindé (2 % géométrie / 5 % + égalité structurelle sur le texte) et la
hiérarchie écrite : **le rendu serveur fait autorité, l'aperçu est une approximation contrôlée**.

**Rapport de parité, formats de livraison** :

| Format | Écart | Structure | Verdict | Serveur / navigateur |
|---|---|---|---|---|
| Affiche 2480 × 3508 @ 300 dpi | 0,247 % | ok | conforme | 132 / 334 ms |
| Post carré 1080 × 1080 @ 150 dpi | 0,457 % | ok | conforme | 21 / 37 ms |
| Bannière 1920 × 1080 @ 96 dpi | 0,598 % | ok | conforme | 41 / 59 ms |

### Phase P1 — partielle

| Tâche | État | Détail |
|---|---|---|
| P1.1 CanvasKit paresseux | **fait** | import dynamique, test structurel sur la source ; WASM hors de l'entrée (2,81 Mio gzip à part, chunk JS 118 Ko, entrée +13 Ko) |
| P1.2 rendu navigateur | **fait** | `render-canvaskit.ts`, mesuré contre le serveur |
| P1.3 artboard + repli SVG | **fait et vu dans un navigateur** | `artboard-surface.ts` (7 tests), `workspace/SceneArtboard.tsx`, bascule « Moteur » dans `StudioWorkspace.tsx` ; texte absent au premier regard → corrigé (police embarquée) |
| P1.4 interaction | **branchée et prouvée à l'écran, sur 5 formats + tactile** | `hit-test.ts`, `handles.ts` (14 tests), `gesture.ts` (4 tests), `SelectionOverlay.tsx`, câblage pointeur dans `StudioWorkspace.tsx` ; `npm run verify:interaction` |

Trois rendus sortent désormais de la **même** scène : serveur (skia-canvas), navigateur (CanvasKit),
SVG (`sceneToSvg`, le seul sans WASM ni réseau — 4 SVG validés par un parseur XML).

---

## 2. La preuve navigateur — faite, regardée, corrigée (2026-12-18)

Le job CI `Artboard navigateur (CanvasKit réel)` était vert, et il ne prouvait presque rien : le
canvas « passait » (> 1000 px non-fond, > 8 couleurs) alors que **le texte n'était pas dessiné**.
Mesure : 61 693 px d'encre, 548 couleurs, mode `engine` — et zéro glyphe, titre compris. Un canvas
sans texte pèse ~45 % de l'encre d'un canvas avec texte : aucun seuil global ne pouvait le voir.

**Cause** : CanvasKit n'écrit rien sans `Typeface`, sans erreur. **Correctif** : la police est
embarquée dans le dépôt (`engines/mira-engine-figcraft-wasm/fonts/DejaVuSans-subset.ttf`, 226 glyphes,
34 780 octets, Bitstream Vera/DejaVu), chargée par `scene/typeface.ts`, et `render-canvaskit.ts`
**déclare** désormais les nœuds texte qu'il n'a pas pu dessiner (`skippedText`) au lieu de les taire.
`SceneArtboard` refuse alors le mode moteur et bascule sur le repli SVG qui, lui, affiche le texte.

État mesuré après correctif (`npm run verify:artboard`, Chromium 156, capture
`artifacts/artboard-engine.png`) :

| Contrôle | Mesure | Seuil |
|---|---|---|
| zone `graphic-title` | 17 267 px d'encre | ≥ 2 000 |
| zone `graphic-caption` | 5 322 px d'encre | ≥ 500 |
| zone `graphic-shape` | 548 couleurs distinctes, `70,206,250` → `45,133,249` | ≥ 32 couleurs et haut ≠ bas |
| canvas entier | 84 282 px d'encre, 946 couleurs | ≥ 1 000 / ≥ 8 |

Le contrôle par zone est la correction du défaut de méthode : **un ratio global ne contrôle rien**.
Le dégradé n'est pas dans la démo produit (l'ellipse y est en aplat) : la page de vérification lui en
applique un, sinon la preuve navigateur ne couvrirait pas les dégradés.

**Preuve négative exécutée** : en retirant la `Typeface` du rendu, le smoke sort 1 avec
`zone de texte graphic-title : 0 px d’encre` et `graphic-caption : 0 px d’encre` — les deux zones
tombent, alors que les anciens seuils (1 000 px, 8 couleurs) restaient verts.

### Interaction à l'écran (P1.4)

`npm run verify:interaction` monte le **vrai** `StudioWorkspace` (`/interaction-check.html`, dépôt
local, ni Supabase ni compte) et envoie de vrais pointeurs. Mesure du dernier passage :

| Geste | Attendu | Mesuré |
|---|---|---|
| clic sur l'ellipse | 9 poignées | 9 |
| glissement du corps (+40, +25 px écran) | `cx` 770 → 849 | 849 |
| poignée `se` (+60, +60) | `rx` 140 → 199, coin NO fixe | 199, coin NO 709 → 709 |
| poignée `rotate` (à droite du centre) | 90° ± 4 | 90° |
| `Ctrl+Z` ×3 | géométrie d'origine | `cx 770, cy 640, rx 140, ry 140, 0°` |
| document | 2 objets texte toujours là | 2 |

Trois défauts réels ont été payés pour arriver là, tous corrigés :

1. **Le repère change sous le geste.** Sélectionner ouvre le panneau de propriétés, l'artboard se
   réajuste : `getScreenCTM` passe de 0,158 à 0,508 entre le `pointerdown` et le `pointermove`. Un
   déplacement calculé entre un point mémorisé et un point reconverti plus tard saute de −154 px.
   Corrigé : le geste ancre les coordonnées **client** et compare deux relevés du même instant.
2. **Le glissement natif tue le geste.** Passer sur un `<text>` avec le bouton enfoncé démarre un
   drag-and-drop HTML : Chromium émet `pointercancel` (à `0,0`) et le geste meurt au premier pas.
   Corrigé : `onDragStart` annulé sur l'artboard, et `pointercancel` **annule** désormais le geste au
   lieu de le valider.
3. **Les poignées doivent suivre la rotation.** `handlePositions` renvoie la boîte alignée sur les
   axes ; pour un objet tourné, ce n'est pas sa forme. `rotatedHandlePositions`,
   `hitRotatedHandle` et `resizeRotatedNode` travaillent dans le repère local (coin opposé fixe
   vérifié à 1e-9 près sous 30°).

### Interaction sur les cinq formats et au doigt

Le 2026-12-12, `verify:interaction` ne se contente plus d'un format : il **choisit** chaque preset
dans le popover de format (comme un utilisateur : déclencheur `.mc-dimensions-pill`, puis bouton
« Appliquer »), vérifie le `viewBox` obtenu, puis rejoue le geste de déplacement et son annulation sur
ce format. Un second passage ouvre un contexte `hasTouch` et envoie de vrais `Input.dispatchTouchEvent`
via CDP.

| Preset | `viewBox` attendu | `viewBox` mesuré | Glissement | Annulation |
|---|---|---|---|---|
| Carré | 0 0 1080 1080 | 0 0 1080 1080 | suivi | exacte |
| Post portrait | 0 0 1080 1350 | 0 0 1080 1350 | suivi | exacte |
| Story | 0 0 1080 1920 | 0 0 1080 1920 | suivi | exacte |
| Affiche | 0 0 2480 3508 | 0 0 2480 3508 | suivi | exacte |
| Paysage | 0 0 1920 1080 | 0 0 1920 1080 | suivi | exacte |

Les cinq formats sont **ceux du code** (`src/workspace/StudioWorkspace.tsx`, `formatPresets`) : il
n'existe pas de registre de 26 formats dans le dépôt, et un test qui en présuppose 26 échoue.

**Sept passages rouges pour un seul geste**, tous dus au script, aucun au produit — la trace est
gardée parce qu'elle dit comment travailler ici :

1. `presets : 0 boutons trouvés` — la liste vit dans un popover fermé : il faut cliquer son
   déclencheur.
2. `artboard 1080×1350 au lieu de 1920×1080` — un preset ne remplit que le brouillon : c'est
   `applyDimensions` (« Appliquer ») qui redimensionne. Le popover resté ouvert interceptait aussi le
   glissement.
3. `exit code 1` sans annotation — une exception Playwright sortait avant l'émission des `::error::`.
4. `innerText` en attente 30 s — lu avant de rouvrir le popover.
5. même message — une **seconde** occurrence de `innerText` vivait hors du bloc protégé.
6. `ReferenceError: result is not defined` — le `catch` complétait un objet déclaré plus loin.
7. `textContent` en attente — les dimensions attendues étaient relues **après** « Appliquer », quand
   le popover est fermé. C'est l'état DOM consigné dans l'annotation (`presets: 0, popover: false,
   viewBox: 0 0 1920 1080`) qui l'a désigné : les formats étaient déjà corrects.

Règle qui en sort : **toute exception devient une annotation, et l'annotation porte l'état du DOM**
(nombre de nœuds, `aria-expanded`, `viewBox`). Sans ça, la CI bridée ne rend qu'« exit code 1 ».

### Chemins réels (P2.1) — faits le 2026-12-18

Le `kind: 'path'` du document ne porte plus un triangle implicite : il porte des **commandes**.

**Décision de modèle, à ne pas défaire par confort.** Les commandes sont stockées en coordonnées
**unitaires** (0–1 dans la boîte de l'objet), pas en coordonnées document. Conséquence : déplacer ou
redimensionner un objet ne réécrit **aucune** commande — `x/y/width/height` restent la seule vérité
géométrique, et tous les chemins de code existants (panneau, agent, gestes) continuent de marcher sans
être touchés. Contrepartie assumée : un point glissé hors de la boîte dépasse la boîte (elle n'est pas
recalculée), et l'épaisseur de trait ne suit pas l'échelle de la boîte.

| Élément | État | Preuve |
|---|---|---|
| Lecture SVG `M L H V C S Q T Z`, absolu + relatif + répétitions implicites + réflexion `S`/`T` | fait | `path.test.ts` (aller-retour identique sur 6 chemins) |
| Arcs `A/a` | **refusés** avec position, jamais approximés | `path.test.ts` |
| Boîte exacte (extrema de la dérivée, pas l'enveloppe des poignées) | fait | `M 0 0 C 0 200 100 200 100 0` → hauteur 150, pas 200 |
| Quadratique → cubique | conversion exacte (élévation de degré) | écart < 1e-9 sur 5 abscisses |
| Édition : déplacer un point, déplacer une poignée, insérer (de Casteljau), supprimer | fait, pur | `path-editor.test.ts` (7 tests) |
| Rendu serveur / CanvasKit / SVG | les trois consomment les mêmes commandes | parité **0,000 %** sur « courbes » |
| Hit-test | aplatit puis teste l'intérieur (chemin fermé rempli) ou la distance au trait | `hit-test.test.ts` |
| Points à l'écran | dessinés et **glissables** | `verify:interaction` (glissement réel) |
| Poignées de courbe à l'écran | dessinées et glissables **dans le code**, pas encore prouvées au navigateur : la plume ne produit qu'un triangle, donc aucune courbe à saisir | `path-editor.test.ts` (pur) |

Mesure navigateur du 2026-12-18 (`npm run verify:interaction`, étape 8, sur la page 1920 × 1080
laissée par l'étape des formats) : la plume crée `M 1382 1079 L 1670 841 L 1958 1079 Z` (3 points,
**0 `<polygon>`**), le glissement du point 0 donne `M 1464.1987 1133.7991 L 1670 841 L 1958 1079 Z`
— les deux autres points sont intacts —, et deux `Ctrl+Z` retirent le chemin.

**Défaut réel trouvé en chemin, et corrigé** : les outils (forme, texte, **tracé**) ne créaient rien
dans la page. `handleCanvasClick` exige `event.target === event.currentTarget`, or le `<rect>` de fond
capturait le clic. Le fond est passé en `pointerEvents="none"`. Sans ce correctif, la plume était
morte à l'écran alors que tous les tests passaient.

**Ce que P2.1 ne fait pas encore** : pas d'outil plume multi-clics (la plume pose le chemin par défaut),
pas d'import SVG dans l'interface (le lecteur existe, il n'est branché nulle part), pas d'insertion ni
de suppression de point à l'écran (les opérations sont pures et testées, sans bouton), pas de
`vector.stroke` (tirets, extrémités, épaisseur variable) — la capacité reste `planned`.

### Calques et document v2 (P2.2) — faits le 2026-12-18

L'arbre de calques existe dans le document, et la migration v1 → v2 est **explicite**.

**Décision de modèle, à ne pas défaire par confort.** L'arbre ne porte **que des références**
(`{ kind: 'object', id }` ou un groupe avec `children`) : la géométrie reste dans `page.objects`,
seul endroit où elle s'écrit. Conséquence : les 26 sites d'édition de `StudioWorkspace` n'ont pas été
touchés, et un objet absent de l'arbre reste peint — une référence perdue n'efface pas un dessin.
L'ordre de peinture, lui, vient de l'arbre (`pageObjects`), plus de l'ordre du tableau.

**Migration, et ce que « pas de réécriture silencieuse » veut dire ici.** `parseGraphicDocument`
accepte v1 et v2 et **conserve la version d'origine** : charger un v1 le laisse v1. `migrateV1ToV2`
est une fonction séparée qui rend un rapport (`idsPreserved`, `orderPreserved`, comptes) ; elle n'est
appelée nulle part automatiquement. C'est la seule façon de tenir le gate sans mentir : tant que
personne ne l'appelle, aucun document utilisateur n'est réécrit.

| Élément | État | Preuve |
|---|---|---|
| Types `LayerNode`, `page.layers?`, schéma Zod v2 (récursif) | fait | `graphic-document.test.ts` + `migrate-v1-v2.test.ts` |
| Ordre de peinture par l'arbre, profondeur d'abord | fait | `layers.test.ts` |
| Groupe masqué → sous-arbre entier retiré | fait | `layers.test.ts` |
| Grouper des objets (place du premier groupé, ordre relatif conservé) | fait, pur, sans interface | `layers.test.ts` (11 tests) |
| Migration v1 → v2 sans perte : ids, ordre, géométrie | fait | `migrate-v1-v2.test.ts` |
| Rendu identique **au bit près** après migration | fait | SHA-256 du PNG serveur identique avant/après |
| Duplication de projet/page : références réécrites vers les nouveaux ids | fait | `remapLayerIds` + `layers.test.ts` |

**Ce que P2.2 ne fait pas encore** : aucun panneau de calques à l'écran (grouper n'est appelable que
depuis le code), pas de déplacement d'objet entre groupes ni de réordonnancement à la souris, pas de
`saveLayer` Skia (l'isolation de groupe appartient à P2.4), pas de transformation portée par le groupe.
Conséquence assumée : `vector.group` est `proven` sur le **document et le rendu**, pas sur l'**édition**.

### Masques d'écrêtage (P2.3) — partiel, le 2026-12-18

Le document ne porte qu'une **référence** (`object.mask.objectId`). La scène en porte un contour
**absolu, rotation comprise** : rectangle → 4 segments, ellipse → 4 cubiques (kappa 0,5523), chemin →
ses commandes projetées dans sa boîte. Décision à ne pas défaire : **aucune transformation de canevas**
n'est utilisée pour poser le masque, donc les trois moteurs consomment exactement les mêmes nombres —
c'est ce qui rend la parité mesurable au lieu d'être espérée.

| Élément | État | Preuve |
|---|---|---|
| Résolution et géométrie du masque (rect, ellipse, chemin, rotation) | fait, pur | `mask.test.ts` |
| Référence cassée : `MASK_SELF`, `MASK_MISSING`, `MASK_CYCLE` | refusée, jamais ignorée | `mask.test.ts` |
| Rendu serveur (`ctx.clip`) et CanvasKit (`clipPath Intersect`) | fait | parité **0,162 %** |
| SVG : `<clipPath>` + `<g clip-path>`, pas de bitmap | fait | `mask.test.ts` |
| Hit-test : pas de sélection hors masque | fait | `mask.test.ts` |
| Masque alpha et de luminance | **non fait** : exigent `saveLayer` (P2.4) et une rastérisation (P4) | — |
| Export PDF | **non prouvé** : aucun écrivain PDF dans le code, seulement le rapport d'export | — |
| Panneau de masque à l'écran | absent : le masque se pose par le document | — |

Reste 0,162 % d'écart, tous sur le bord du masque (écart max 20, 194 pixels) : anticrénelage du bord,
pas un décalage de géométrie. Ne pas « corriger » en adoucissant le seuil.

**Défaut trouvé en exerçant le rendu, pas en relisant** (revue adverse, `80c32b6`) : la forme
d'écrêtage restait dans la liste de peinture — elle se voyait et captait le clic. `paintedObjects()`
la retire de la peinture, `pageObjects()` reste intact pour l'éditeur. Deux règles de visibilité
complètent, et doivent rester alignées entre `resolveClip` et `maskSourceIds` : un masque **masqué**
ne découpe plus ; un objet **masqué** ne consomme plus sa forme (sinon le masque disparaît sans rien
pour le découper).

**L'éditeur est une deuxième surface, pas un détail.** `StudioWorkspace` dessine objet par objet dans
son propre SVG : il peignait la forme d'écrêtage et ne découpait pas la cible, donc l'écran contredisait
l'artboard. `paintPlan(page)` (`src/studio/scene/paint-plan.ts`) est la seule source : objets peints +
contour d'écrêtage par cible ; l'éditeur le consomme, un masque cassé s'annonce dans la barre du
canevas. Preuve : `npm run verify:editor-mask`, dans `verify:agent` — sème le document avant chargement
(`addInitScript` sur `miracraft.workspace.documents.v1`, sinon l'app réécrit le stockage au démontage)
et mesure le vrai `StudioWorkspace` dans Chromium, au DOM **et** au pixel. Toute nouvelle règle de
rendu doit passer par ce plan, sinon elle n'existera que dans l'artboard.

**Leçon de mesure, plus utile que le défaut** : la parité compare les moteurs **entre eux**. Trois
renderers d'accord sur une image fausse donnent 0,000 %. Un test compare maintenant l'image à
l'intention (dans le masque = couleur de la cible, hors du masque = fond) : c'est le seul type de test
qui aurait vu le masque peint. À répliquer pour chaque capacité de rendu, pas seulement pour les
masques.

### Comment relancer, et ce que ça ne prouve pas

```bash
npm run verify:artboard      # Vite + Chromium → artifacts/artboard-engine.png + .json
npm run verify:interaction   # Vite + Chromium → artifacts/interaction-after.png + .json
```

`CHROMIUM_PATH=/chemin/vers/chromium` force un binaire ; sinon `/usr/bin/chromium` puis le Chromium
de Playwright sont essayés (`scripts/smoke/chromium.mjs`).

Ce que ces smokes ne prouvent pas : la conformité esthétique, la parité de rendu (c'est
`parity.test.ts`, 0,000 % / 0,000 % / 0,000 % / 3,044 %), la rotation au doigt (le passage tactile ne
rejoue que sélection, glissement et annulation), ni les 26 formats — le smoke couvre les **5 presets
qui existent**, pas un catalogue qui reste à écrire.

**Duplication connue, non résolue** : le chemin livré écrit dans le document par `updateObject`
(historique, révision, état de sauvegarde), alors que `scene/apply-transform.ts` propose la même
mutation en pur (`applyNodeTransform` / `restoreObject`, 18 tests) — **sans être appelé par
l'application**. Les deux doivent converger ; en l'état, une régression de `apply-transform.ts` ne
casserait pas l'éditeur, et inversement. C'est le premier nettoyage à faire avant P2.

---

## 3. Ce qui n'est pas commencé, dans l'ordre imposé

L'ordre vient de `graphic-plan.ts` (`dependsOn`), pas d'une préférence. **Ne pas sauter P2 pour aller
à P7** : retirer une dépendance dont un module dépend encore casse le build pour rien.

1. ~~P1.3/P1.4 à l'écran~~ — **fait le 2026-12-18**, prouvé par `npm run verify:interaction`. Reste
   ouvert : le même gate sur les **26 formats** (le smoke n'en couvre qu'un), le tactile, et le clavier
   (flèches) — rien de tout cela n'est mesuré.
2. **P2 vectoriel** — ~~P2.1 Bézier réels~~ **fait le 2026-12-18** (voir plus haut ; reste : plume
   multi-clics, import SVG, insertion/suppression de point à l'écran, `vector.stroke`). ~~P2.2 calques +
   migration document v1→v2~~ **fait le 2026-12-18** (reste : panneau de calques, réordonnancement,
   déplacement entre groupes). ~~P2.3 masques~~ **partiel le 2026-12-18** (écrêtage seul ; alpha,
   luminance et PDF restent). P2.4 modes de fusion, P2.5 opérations booléennes (aucune bibliothèque
   retenue : à écrire ou à arbitrer, voir `graphic-stack.ts`).
3. **P3 typographie** — paragraphe mesuré, césure, police embarquée dans le PDF, **et la tâche qui
   doit clore ou assumer l'écart de 3,04 % sur le texte** (P3.2).
4. **P4 image**, **P5 couleur/impression** (ICC CMJN manquant : aucun profil redistribuable inventorié,
   c'est un blocage ouvert), **P6 modèles** (5 modèles à épingler, 3 bloqués juridiquement),
   **P7 déclinaisons** (26 formats, retrait de `three`, `@grida/canvas-wasm`, `PosterCanvas.tsx`).

---

## 3 bis. Travailler avec cette CI depuis un environnement bridé

Les logs d'Actions et les artefacts sont inaccessibles depuis certains environnements (les URL de
stockage `results-receiver` et `blob.core.windows.net` ne sont pas dans les hôtes autorisés). Ce qui
**passe** : `api.github.com`. D'où deux conventions à garder :

```bash
# état d'un job, étape par étape
gh api repos/<owner>/<repo>/actions/jobs/<job-id> --jq '.steps[] | "\(.name) → \(.conclusion)"'
# cause d'un échec : les tests émettent des commandes ::error::, qui deviennent des annotations
gh api repos/<owner>/<repo>/check-runs/<id>/annotations --jq '.[] | .message'
```

C'est ainsi que les deux défauts suivants ont été trouvés et corrigés en CI, pas en local :
une police `sans-serif` résolue différemment selon la machine (les tests de parité comparaient deux
polices, pas deux moteurs — corrigé par `fontPath`), et un faux positif ESLint sur `FontLibrary.use`.

## 4. Pièges mesurés — ne pas les redécouvrir

| Piège | Ce qui se passe | Ce qu'il faut faire |
|---|---|---|
| `canvaskit-wasm` 0.42 `Paint.setColor` | son propre `.d.ts` documente 0–1, la réalité est **0–255** : passer 0–1 donne un pixel à la valeur 1 et 99 % d'écart de parité | envoyer des octets (`colorFromCss`) |
| `Path.moveTo/addPoly` | n'existent pas en 0.42 | `Path.MakeFromCmds([MOVE_VERB, x, y, …])` |
| Texte sans typeface | CanvasKit n'écrit **rien**, sans erreur | toujours fournir une `Typeface`, sinon déclarer `non-mesuré` |
| Ratio de pixels | aveugle aux petits éléments : un titre absent sur une affiche = 0,2 % | contrôle par zone (`checkTextRegions`) |
| `getScreenCTM` en cours de geste | sélectionner ouvre le panneau, l'artboard se réajuste, le facteur passe de 0,158 à 0,508 : un déplacement mémorisé saute de −154 px | ancrer les coordonnées **client** et comparer deux relevés du même instant |
| Drag natif sur `<text>` | un glissement avec bouton enfoncé sur du texte déclenche le drag-and-drop HTML → `pointercancel` à `0,0`, le geste meurt au premier pas | `onDragStart` annulé sur l'artboard ; `pointercancel` **annule** le geste |
| `handlePositions` sur objet tourné | renvoie la boîte alignée sur les axes, pas la forme | `rotatedHandlePositions` / `resizeRotatedNode` dans le repère local |
| Playwright + relayout | une `boundingBox()` prise avant un clic qui réajuste la page est périmée : on « clique » à côté et le test échoue sans raison apparente | relire la boîte **après** l'action qui change la mise en page |
| `skia-canvas` polices | dépend de Fontconfig ; `sans-serif` résout ici, ailleurs non | police explicite (`FontLibrary.use`) pour toute comparaison |
| `skia-canvas` image | `new Image()` + `src = Buffer` est **synchrone** | utilisable dans un rendu sync |
| `<rect>` de fond de l'artboard | capturait le clic : `handleCanvasClick` exige `target === currentTarget`, donc forme/texte/tracé ne créaient **rien** dans la page | `pointerEvents="none"` sur le fond |
| `SkiaContext` (skia-canvas) | le type exporté n'inclut pas `bezierCurveTo`/`quadraticCurveTo`, le runtime si | cast structurel local (`CurveContext`), commenté |
| CanvasKit courbes | `Path.moveTo`/`bezierCurveTo` absents en 0.42 | `MakeFromCmds([MOVE_VERB, …, CUBIC_VERB, c1x, c1y, c2x, c2y, x, y, CLOSE_VERB])` |
| Chemins en coordonnées document | oblige à réécrire les commandes à chaque déplacement/redimensionnement, donc à instrumenter tous les points d'écriture | stocker en unitaire (0–1 dans la boîte) |
| `node --test` | ne charge pas les `.tsx` | tester la logique pure, pas les composants |
| Dépôt shallow | après un reset, `git push` échoue « fetch first » | `git diff --name-only origin/main <commit>` puis `--force-with-lease` |
| `npm ci` | fonctionne (vérifié le 2026-12-12) — la consigne inverse du briefing était périmée | `npm ci` |
| Chromium | `libnspr4`/`libnss3` absents | environnement avec navigateur, ou libs système |

---

## 5. Cartographie des fichiers

```
src/studio/
  scene/scene.ts               types de scène (5 primitives, peintures, transformations)
  scene/build-scene.ts         document → scène, pur et déterministe
  scene/render-skia.server.ts  rendu de référence (skia-canvas), PNG au DPI
  scene/render-canvaskit.ts    rendu navigateur (CanvasKit), chargement paresseux
  scene/artboard-surface.ts    stratégie engine/svg + sceneToSvg + écran ↔ page
  scene/hit-test.ts            qui est sous le curseur (rotation défaite)
  scene/handles.ts             neuf poignées, redimensionnement à ancre fixe, repère local si rotation
  scene/gesture.ts             session de geste : origine figée, recalcul, libellé d'historique
  scene/apply-transform.ts     geste → nouveau document, annulation = conservation
  scene/typeface.ts            police embarquée → `Typeface` CanvasKit (échec explicite)
  scene/path.ts                lecture/écriture SVG, boîte exacte, aplatissement, projection unitaire
  scene/path-editor.ts         points et poignées : déplacer, insérer (de Casteljau), supprimer
  parity/pixel-diff.ts         écart mesuré (pur, sans dépendance)
  parity/decode-png.server.ts  PNG → RGBA
  parity/parity.test.ts        les 3 mesures publiées à chaque exécution
  parity/parity-report.ts      rapport formats réels, verdict à trois états
src/workspace/SceneArtboard.tsx   composant (moteur + repli SVG visible), charge la police
src/workspace/SelectionOverlay.tsx  cadre tourné + 9 poignées (ne calcule rien)
src/workspace/PathAnchorOverlay.tsx points d'ancrage et poignées de courbe (ne calcule rien)
src/dev/artboard-check.tsx        page de vérification du rendu (publie les zones à contrôler)
src/dev/interaction-check.tsx     page de vérification de l'interaction (vrai StudioWorkspace)
scripts/smoke/artboard-browser-smoke.mjs
scripts/smoke/interaction-browser-smoke.mjs
artboard-check.html · interaction-check.html
```

## 6. Commandes

```bash
npm ci                                               # le lockfile est verrouillé et à jour
npm test                                             # 393 tests
npm run lint && npx tsc -b && npm run build
npm run check:registry && npm run sbom
python3 docs/miracraft/architecture/v1.7/tools/verify_docs_v1_7.py
node --test src/studio/parity/parity.test.ts          # affiche les 3 mesures de parité
node --test src/studio/parity/parity-report.test.ts   # affiche le tableau des 3 formats
CHROMIUM_PATH=/usr/bin/chromium npm run verify:artboard      # rendu moteur, contrôlé par zone
CHROMIUM_PATH=/usr/bin/chromium npm run verify:interaction   # gestes réels sur le vrai workspace
```

## 7. Ce qui reste à décider (humain, pas agent)

1. **Écart texte 3,04 %** : clore par un rasteriseur unique, ou l'assumer dans ADR-039.
2. **ICC CMJN** : aucun profil redistribuable inventorié — bloque tout l'axe couleur/impression.
3. **BiRefNet, LaMa, MI-GAN** : bloqués juridiquement, décision écrite nécessaire.
4. **LGPL libvips** (via `sharp`) : acceptable ou non pour un déploiement donné.
5. **`preview.parity` à 5 % sur le texte** : est-ce la promesse produit, ou faut-il viser l'égalité ?
