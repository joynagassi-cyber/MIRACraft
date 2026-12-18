---
branche: arena/71621722-miracraft
pr: 17
mis-a-jour: 2026-12-18
capacites-prouvees: 15
capacites-total: 32
---

# État courant

Une seule page, pour tous les agents. Elle se lit avant toute tâche et se met à jour avant de rendre
la main. Ce qui n'est pas ici n'engage personne : ni la passation, ni les rapports de tour, ni les
commentaires de PR.

Les deux champs qui comptent sont vérifiés par `src/agents/state.test.ts` : `capacites-prouvees` et
`capacites-total` doivent correspondre au code, sinon `npm test` échoue. Un état périmé ne peut donc
pas être fusionné.

## Dernier incrément

P2.3 — masques d’écrêtage (`clip`), **partiel et dit comme tel**. PR #17 ouverte, non fusionnée.

- `src/studio/scene/mask.ts` : le document ne porte qu’une **référence** (`object.mask.objectId`) ; la
  scène en porte un contour **absolu, rotation comprise** (rectangle → 4 segments, ellipse → 4 cubiques
  kappa 0,5523, chemin → ses commandes projetées). Aucune transformation de canevas à répliquer entre
  moteurs, donc les trois rendus consomment les mêmes nombres.
- Références invalides **refusées** (`MASK_SELF`, `MASK_MISSING`, `MASK_CYCLE`) : un masque perdu ne
  doit pas ressembler à un masque appliqué.
- Rendu serveur : `ctx.clip()` sur le contour. CanvasKit : `clipPath(..., Intersect, true)`.
  SVG : `<clipPath id="clip-…"><path d="…"/></clipPath>` + `<g clip-path>`, jamais un bitmap aplati.
- Hit-test : un objet masqué ne se sélectionne pas hors de son masque.
- Mesure : parité masques **0,162 %** (194 pixels sur 120 000, écart max 20 — bord d’écrêtage
  anticrénelé), sous le seuil de 2 %. Formes, dégradés et courbes restent à 0,000 %, texte 3,044 %.

**Ce que P2.3 ne fait pas, et pourquoi** : masque **alpha** et masque de **luminance** demandent un
`saveLayer` et une rastérisation du masque — c’est P2.4 (modes de fusion) et P4 (image). L’export
**PDF** n’existe pas encore dans le code (seul le rapport d’export existe) : le gate du plan
« le masque survit à l’export PNG et PDF » n’est donc **tenu qu’à moitié** — PNG et SVG oui, PDF non.
`vector.mask` est `proven` sur ce périmètre ; `pixel.mask` reste `planned`. Aucun panneau de masque à
l’écran : le masque se pose par le document, pas par un outil.

## Correctif de revue

La revue adverse a exercé le rendu au lieu de lire le rapport. Trois renderers d'accord sur une
image fausse : `mask.ts` calculait bien l'écrêtage, mais la forme qui découpe restait dans la liste de
peinture. Un rectangle masqué par un carré noir affichait donc **le carré noir**, et un clic dedans
sélectionnait le masque au lieu de l'objet masqué.

- Mesure d'avant : pixel `(140,140)` = `0,0,0` (masque peint), `hitTest` → `masker`.
- Mesure d'après : pixel `(140,140)` = `34,85,170` (la cible), `hitTest` → `target`.
- Correctif : `paintedObjects()` dans `layers.ts` retire de la peinture les identifiants consommés
  comme écrêtage ; `build-scene.ts` l'utilise. `pageObjects()` reste intact pour l'éditeur, qui doit
  continuer de lister le masque.
- Garde-fous : trois tests (forme consommée, sélection de l'objet masqué, auto-référence qui échoue).
  Preuve négative : en revenant à `pageObjects()`, 2 tests tombent.

La parité ne pouvait pas voir ce défaut : elle compare les moteurs entre eux, jamais l'image à
l'intention. C'est l'argument le plus court contre « 0,162 % donc c'est juste ».

## Preuve

- `npm test` : 384 tests, 0 échec ; `lint` 0, `tsc -b` 0, `build` 0.
- Parité mesurée : formes 0,000 %, dégradés 0,000 %, courbes 0,000 %, **masques 0,162 %**, texte 3,044 %.
- Capacités : **15/32 `proven`**, couverture P0 **57 %**.
- Migration v1 → v2 : identifiants, ordre et géométrie conservés ; PNG identique au bit près.

## Manque

- Masques alpha et de luminance (P2.4/P4), export PDF (aucun écrivain PDF), panneau de masque.
- Panneau de calques absent : grouper et masquer ne s’appellent que depuis le code.
- Plume multi-clics, import SVG dans l’interface, insertion/suppression de point à l’écran.
- `vector.stroke`, typographie, image, impression non prouvés.
- Décision humaine ouverte : assumer ou corriger les 3,044 % de parité texte.

## Prochaine unité

P2.4 — modes de fusion et isolation de groupe : `CanvasObject.blendMode` → `saveLayer` Skia,
`mix-blend-mode` + `isolation: isolate` en SVG, capacité `vector.blend`, outil `edit.blend`. C’est aussi
ce qui rend possibles les masques alpha. Gate du plan à lire avant de coder : un mode non séparable
(multiply, screen, overlay) doit donner le même pixel des deux côtés, mesuré.

## Tenue

- `npm run state:check` : dit si cette page ment (capacités, champs obligatoires, sections vides).
- `npm run state:write` : recalcule les capacités mesurées et remet la date à jour.
- `npm run verify:agent` affiche cet état en tête de sa sortie : un agent qui prouve son travail le
  lit sans le chercher.
