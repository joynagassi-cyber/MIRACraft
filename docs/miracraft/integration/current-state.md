---
branche: arena/71621722-miracraft
pr: 17
mis-a-jour: 2026-12-18
capacites-prouvees: 14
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

P2.2 — arbre de calques et document v2, migration explicite. PR #17 ouverte, non fusionnée.

- `src/studio/scene/layers.ts` : l'arbre ne porte **que des références** (`{ kind: 'object', id }`, ou
  un groupe avec `children`). La géométrie reste dans `page.objects`, seul endroit où elle s'écrit,
  donc les 26 sites d'édition de `StudioWorkspace` n'ont pas bougé. L'ordre de peinture vient de
  `pageObjects(page)` : profondeur d'abord, groupe masqué = sous-arbre entier retiré, objet absent de
  l'arbre **reste peint** (une référence perdue n'efface pas un dessin).
- `src/studio/scene/migrate-v1-v2.ts` : migration pure avec rapport (`idsPreserved`,
  `orderPreserved`, comptes). Elle n'est appelée nulle part automatiquement.
- `src/studio/graphic-document.ts` : schéma Zod v2 (récursif), `parseGraphicDocument` accepte v1 et v2
  et **conserve la version d'origine** — charger un v1 le laisse v1, aucune réécriture silencieuse.
  `graphicDocumentVersion` expose la version lue.
- `repository.ts` : dupliquer un projet ou une page réécrit les références de l'arbre vers les
  nouveaux identifiants (`remapLayerIds`) au lieu de casser les groupes.
- `createGroup` prend la place du premier objet groupé ; grouper des objets non contigus les
  rapproche, comme dans tout éditeur — c'est dit, pas caché.

## Preuve

- `npm test` : 368 tests, 0 échec ; `lint` 0, `tsc -b` 0, `build` 0, `verify_docs_v1_7.py` 0 erreur,
  `check:registry` 0, `sbom` conforme (copyleft = dev seulement).
- Migration sans perte : `idsPreserved` et `orderPreserved` vrais, et le **PNG serveur est identique
  au bit près** avant/après migration (SHA-256).
- `verify:artboard` et `verify:interaction` verts dans un vrai Chromium (moteur, encre par zone,
  chemin créé et édité, annulation).
- Parité inchangée : formes 0,000 %, dégradés 0,000 %, courbes 0,000 %, texte 3,044 %.
- Capacités : **14/32 `proven`**, couverture P0 **52 %**.

## Manque

- Aucun panneau de calques à l'écran : grouper n'est appelable que depuis le code, pas de
  réordonnancement, pas de déplacement d'objet entre groupes. `vector.group` est prouvé sur le
  document et le rendu, pas sur l'édition.
- Pas de `saveLayer` Skia ni d'isolation de groupe : c'est P2.4.
- Plume multi-clics, import SVG dans l'interface, insertion et suppression de point à l'écran.
- `vector.stroke`, `vector.mask`, typographie, image, impression restent non prouvés.
- Décision humaine ouverte : assumer ou corriger les 3,044 % de parité texte.

## Prochaine unité

P2.3 — masques (`clip`, alpha, luminance) : `src/studio/scene/mask.ts`, capacité `vector.mask` et
`pixel.mask`, outil `edit.mask`. Gate du plan : le masque survit à l'export PNG et PDF, jamais aplati
à la volée. Ordre imposé par `graphic-plan.ts`, pas par préférence.

## Tenue

- `npm run state:check` : dit si cette page ment (capacités, champs obligatoires, sections vides).
- `npm run state:write` : recalcule les capacités mesurées et remet la date à jour.
- `npm run verify:agent` affiche cet état en tête de sa sortie : un agent qui prouve son travail le
  lit sans le chercher.
