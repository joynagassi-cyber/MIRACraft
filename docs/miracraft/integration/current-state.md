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

P2.3 — masques d’écrêtage (`clip`), partiel. Revue adverse passée : un défaut réel corrigé, deux
trous de sémantique comblés, une faiblesse de mesure nommée.

- **Défaut corrigé** (`80c32b6`, revue) : la forme d’écrêtage restait dans la liste de peinture. Elle
  se voyait et captait le clic. `paintedObjects()` retire les identifiants consommés comme masque ;
  `pageObjects()` reste intact pour l’éditeur.
- **Sémantique de visibilité, comblée ici** : un masque **masqué** ne découpe plus (c’est le seul
  moyen de désactiver un écrêtage depuis le document) ; un objet **masqué** ne consomme plus sa forme
  (sinon masquer la cible faisait disparaître le masque, sans rien pour le découper). Les deux règles
  sont dans `resolveClip` **et** `maskSourceIds` : elles doivent rester alignées.
- **Mesure honnête** : la parité compare les moteurs **entre eux**. Trois renderers d’accord sur une
  image fausse donnent 0,000 %. Un test compare désormais l’image à l’**intention** : dans le masque
  la couleur de la cible, hors du masque le fond. C’est lui qui aurait attrapé le masque peint.

## Preuve

- `npm test` : 387 tests, 0 échec ; `lint` 0, `tsc -b` 0, `build` 0.
- Sondes au pixel sur la scène de revue (cible 160×160 en `#2255aa`, masque 60×60 en noir) :
  `(70,70)` → `34,85,170` (cible), `(140,140)` → `255,255,255` (fond, découpé), clic `(70,70)` →
  `target`, scène `target` seul.
- Preuves négatives : en revenant à `pageObjects()` le masque se repeint et le clic tombe sur le
  masque ; en retirant les règles de visibilité, 2 tests tombent (16 pass / 2 fail).
- Parité mesurée : formes 0,000 %, dégradés 0,000 %, courbes 0,000 %, masques 0,162 %, texte 3,044 %.
- Capacités : **15/32 `proven`**, couverture P0 **57 %**.

## Manque

- Masques alpha et de luminance (P2.4/P4), export PDF (aucun écrivain PDF), panneaux de calques et de
  masque. Sans panneau, le masque est **inatteignable à l’écran** : ni sélectionnable, ni désactivable
  autrement qu’en éditant le document.
- Plume multi-clics, import SVG dans l’interface, insertion/suppression de point à l’écran.
- `vector.stroke`, typographie, image, impression non prouvés.
- Décision humaine ouverte : assumer ou corriger les 3,044 % de parité texte.

## Prochaine unité

P2.4 — modes de fusion et isolation de groupe : `CanvasObject.blendMode` → `saveLayer` Skia,
`mix-blend-mode` + `isolation: isolate` en SVG, capacité `vector.blend`, outil `edit.blend`. C’est aussi
ce qui rend possibles les masques alpha. Gate du plan : un mode non séparable doit donner le même pixel
des deux côtés, mesuré — et un test d’intention en plus, parce que la parité ne voit pas une image
fausse si les trois moteurs s’accordent.

## Tenue

- `npm run state:check` : dit si cette page ment (capacités, champs obligatoires, sections vides).
- `npm run state:write` : recalcule les capacités mesurées et remet la date à jour.
- `npm run verify:agent` affiche cet état en tête de sa sortie : un agent qui prouve son travail le
  lit sans le chercher.
