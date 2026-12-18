---
branche: arena/71621722-miracraft
pr: 17
mis-a-jour: 2026-12-12
capacites-prouvees: 13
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

P2.1 — chemins de Bézier réels. Commit `5750b3e`, PR #17 ouverte, non fusionnée.

- `src/studio/scene/path.ts` : lecture et écriture SVG (`M L H V C S Q T Z`, absolu, relatif,
  répétitions implicites, réflexion `S` et `T`), arcs refusés avec leur position, boîte par extrema de
  dérivée, aplatissement, quadratique vers cubique exact, projection unitaire vers document.
- `src/studio/scene/path-editor.ts` : points et poignées, déplacer, insérer par découpe de Casteljau,
  supprimer avec reconnexion.
- Le nœud de scène `polygon` a disparu au profit de `path`. Rendu serveur (`bezierCurveTo`), CanvasKit
  (`CUBIC_VERB`), SVG (`<path d>`) et hit-test (aplatissement) consomment la même géométrie.
- `PathAnchorOverlay.tsx` câblé dans `StudioWorkspace` : points et poignées glissables, commit au
  relâchement, `Ctrl+Z` exact.
- Décision structurante : les commandes sont stockées en coordonnées unitaires de la boîte, donc
  déplacer ou redimensionner ne réécrit aucune commande.
- Défaut trouvé en chemin : le `<rect>` de fond de l'artboard avalait le clic (`handleCanvasClick`
  exige `target === currentTarget`), donc les outils forme, texte et tracé ne créaient rien dans la
  page. Corrigé par `pointerEvents="none"`.

## Preuve

- `npm run verify:agent` : état, types, lint, tests verts ; 350 tests, 0 échec (347 au commit
  `5750b3e`, plus 3 qui gardent cette page).
- Parité : formes 0,000 %, dégradés 0,000 %, courbes 0,000 %, texte 3,044 %.
- `verify:interaction` : 8 étapes vertes, chemin `M 1382 1079 L 1670 841 L 1958 1079 Z`, 3 points,
  0 `<polygon>`, point déplacé sans perte, annulation exacte.
- CI : tous les jobs verts au commit `5750b3e` ; `artifacts/artboard-engine.png` regardé, titre,
  ellipse dégradée et légende en place.

## Manque

- Plume multi-clics, import SVG dans l'interface, insertion et suppression de point à l'écran.
- `vector.stroke` reste `planned`.
- Poignées de courbe non prouvées au navigateur : aucun chemin courbe n'est créable depuis l'interface.
- 13 capacités sur 32 prouvées ; objectif ≥ 20 non atteint.
- Décision humaine ouverte : assumer ou corriger les 3,044 % de parité texte.

## Prochaine unité

Créer une courbe depuis l'interface (outil plume, deux clics), puis prouver ses poignées dans
`verify:interaction`. C'est la seule façon de faire passer la courbe de « logique testée » à
« prouvée au navigateur », et c'est ce qui débloque l'insertion et la suppression de point à l'écran.

## Tenue

- `npm run state:check` : dit si cette page ment (capacités, champs obligatoires, sections vides).
- `npm run state:write` : recalcule les capacités mesurées et remet la date à jour.
- `npm run verify:agent` affiche cet état en tête de sa sortie : un agent qui prouve son travail le
  lit sans le chercher.
