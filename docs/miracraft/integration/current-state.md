---
branche: arena/71621722-miracraft
pr: 18
pr-etat: OPEN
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

P2.3 toujours partiel, mais deux défauts de fond sont tombés : le coût quadratique (contre-revue
externe, `bc5b9fa`) et la **perte de document** qu'il a mise au jour.

- **Coût** : `resolveClip` reconstruisait l'index des objets à chaque appel, comme `hiddenObjectIds`
  recalculait la visibilité. Un index et un ensemble par page désormais (`indexObjects`,
  `resolveClipFrom`, `paintedObjects(page, hidden)`), enveloppes conservées pour les appelants.
  `npm run bench:scene` rejoue la mesure : 8× d'objets coûtaient 26×, ils coûtent 5×.
- **Plafond du format** : le schéma refuse plus de **2 000 objets par page** (et 2 000 enfants par
  groupe). Ce n'était écrit nulle part, l'éditeur ne s'arrêtait pas, et un document au-delà devenait
  illisible au rechargement — puis était **remplacé** par un projet neuf : la démonstration écrasait
  les octets du client. Constaté dans un vrai Chromium sur 2 001 objets. Corrigé : `MAX_PAGE_OBJECTS`
  exporté par le schéma, trois points d'insertion refusent au plafond avec un message, et un contenu
  illisible n'est **plus jamais réécrit** (`loadWorkspaceDocuments` rend `writable: false`).
- La mesure de bench au-delà de 2 000 objets est étiquetée : elle décrit une page que le produit
  refuse.

## État de la PR

PR #17 **fusionnée** le 2026-12-18 (`e81e979`). La branche a continué d'avancer après la fusion : le
travail postérieur (`f348ae6`, `25e1f69`) est porté par la **PR #18**. Ce champ est vérifié contre
l'API (`state:check` interroge `gh`), parce que la page a déjà annoncé « non fusionnée » après la
fusion.

## Preuve

- `npm test` : 400 tests, 0 échec ; `lint`, `tsc -b`, `build` 0 ; `state:check` cohérent.
- `bench:scene` : 250 → 2 000 objets (le plafond du schéma), `buildScene` 5 → 31 ms, `paintPlan`
  0,4 → 1,5 ms. Au-delà de 2 000, la page n'est pas relisible : `--beyond` mesure la pente et marque
  ces lignes hors schéma.
- Chromium réel, 2 001 objets : stockage **identique** après chargement et clic (394 825 octets,
  titre conservé) ; à 2 000 objets, l'écriture a toujours lieu et les 2 000 objets survivent.
- Parité mesurée inchangée : formes 0,000 %, dégradés 0,000 %, courbes 0,000 %, masques 0,162 %,
  texte 3,044 %. Capacités 15/32, P0 57 %.

## Manque

- **Rien n'avertit l'utilisateur dans l'atelier** quand l'écriture est bloquée : le bandeau existe
  dans `App.tsx`, pas dans `StudioWorkspace`. Un projet illisible reste non réparable depuis
  l'interface : il faut un export/import de secours ou un écran de récupération.
- Glisser un objet sur une page de 2 000 objets : une tâche longue de 105 ms a été observée pendant
  la tentative, mais le glissement n'a pas démarré (objet non sélectionné), donc **rien n'est
  attribué**. À instrumenter avant d'affirmer un coût par image.
- Panneau de calques et de masque, masques alpha/luminance, écrivain PDF, décision texte 3,044 %.

## Prochaine unité

P2.4 — modes de fusion et isolation de groupe : `CanvasObject.blendMode` → `saveLayer` Skia,
`mix-blend-mode` + `isolation: isolate` en SVG, capacité `vector.blend`, outil `edit.blend`. Gate du
plan : un mode non séparable doit donner le même pixel des deux côtés, mesuré — et un test d'intention
en plus, parce que la parité ne voit pas une image fausse si les trois moteurs s'accordent. Prévoir le
même plan de peinture pour l'éditeur dès le premier jour, pas au troisième tour de revue.

## Tenue

- `npm run state:check` : dit si cette page ment (capacités, champs obligatoires, sections vides).
- `npm run state:write` : recalcule les capacités mesurées et remet la date à jour.
- `npm run verify:agent` affiche cet état en tête de sa sortie : un agent qui prouve son travail le
  lit sans le chercher.
