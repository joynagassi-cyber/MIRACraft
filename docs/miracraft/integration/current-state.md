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

P2.3 — masques d’écrêtage (`clip`), partiel. Trois tours de contre-revue, trois défauts réels ; le
dernier était une **surface** entière, pas une ligne.

- **La scène** (`80c32b6`, `e1ac9a2`, `12d0425`) : la forme d’écrêtage n’est plus peinte ; un masque
  masqué ne découpe plus ; un objet non peint libère sa forme. La visibilité se lit dans l’arbre
  (`hiddenObjectIds`), pas dans le seul drapeau `visible` : l’interface cache par les calques.
- **L’éditeur** (ce commit) : `StudioWorkspace` a son propre rendu SVG, objet par objet. Il peignait
  la forme d’écrêtage et ne découpait pas la cible — donc l’écran montrait autre chose que l’artboard.
  `paintPlan(page)` (`src/studio/scene/paint-plan.ts`) donne les objets peints et le contour de chaque
  cible ; l’éditeur le consomme. Un masque cassé ne fait pas tomber l’éditeur : il le dit dans la
  barre du canevas, alors que l’artboard échoue bruyamment.
- **Preuve navigateur permanente** : `npm run verify:editor-mask` (dans `verify:agent`) sème un
  document à masque avant chargement et mesure le vrai `StudioWorkspace` dans Chromium.

## Coût de la scène, mesuré

`npm run bench:scene` (min de trois passages, `artifacts/bench-scene.json`). Le build et le plan de
peinture construisaient un index d'objets **par objet** : quadratique, visible à partir de 1 600.

| Objets | `buildScene` avant | après | `paintPlan` avant | après |
|---|---|---|---|---|
| 400 | 13,5 ms | 7,7 ms | 4,6 ms | 0,7 ms |
| 1 600 | 95,1 ms | 27,5 ms | 58,5 ms | 1,4 ms |
| 3 200 | 351,8 ms | 53,4 ms | 268,9 ms | 2,2 ms |

8× plus d'objets coûtait 26× avant, 5× après : la courbe est redevenue linéaire. `indexObjects()` et
`hiddenObjectIds()` se calculent une fois par page, `resolveClipFrom()` et
`paintedObjects(page, hidden)` les reçoivent ; `resolveClip()` et `paintedObjects(page)` restent en
enveloppe pour les tests et les appelants isolés.

## Preuve

- `npm test` : 393 tests, 0 échec ; `lint` 0, `tsc -b` 0, `build` 0 ; `state:check` cohérent.
- Éditeur, Chromium réel : `[data-object-id="probe-masker"]` absent du DOM ; cible enveloppée dans
  `<g clip-path="url(#mc-clip-probe-target)">` avec `M 200 200 L 400 200 L 400 400 L 200 400 Z` ;
  pixel dans le masque `70,206,250` (couleur de la cible), hors du masque mais dans la cible
  `251,252,255` (fond). Avec un masque caché par son groupe : aucun `clip-path`, les deux pixels
  égaux. Preuve négative : ancien câblage → le masque est peint et la cible couvre le fond.
- Parité mesurée : formes 0,000 %, dégradés 0,000 %, courbes 0,000 %, masques 0,162 %, texte 3,044 %.
- Capacités : **15/32 `proven`**, couverture P0 **57 %**.

## Manque

- Masques alpha et de luminance (P2.4/P4), export PDF (aucun écrivain PDF), panneaux de calques et de
  masque. Sans panneau, le masque reste **inatteignable** : on ne peut ni le sélectionner ni le
  désactiver à la souris, et le smoke doit semer le document avant chargement.
- Plume multi-clics, import SVG dans l’interface, insertion/suppression de point à l’écran.
- `vector.stroke`, typographie, image, impression non prouvés.
- Décision humaine ouverte : assumer ou corriger les 3,044 % de parité texte.

## Prochaine unité

P2.4 — modes de fusion et isolation de groupe : `CanvasObject.blendMode` → `saveLayer` Skia,
`mix-blend-mode` + `isolation: isolate` en SVG, capacité `vector.blend`, outil `edit.blend`. Gate du
plan : un mode non séparable doit donner le même pixel des deux côtés, mesuré — et un test d’intention
en plus, parce que la parité ne voit pas une image fausse si les trois moteurs s’accordent. Prévoir le
même plan de peinture pour l’éditeur dès le premier jour, pas au troisième tour de revue.

## Tenue

- `npm run state:check` : dit si cette page ment (capacités, champs obligatoires, sections vides).
- `npm run state:write` : recalcule les capacités mesurées et remet la date à jour.
- `npm run verify:agent` affiche cet état en tête de sa sortie : un agent qui prouve son travail le
  lit sans le chercher.
