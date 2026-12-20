---
branche: arena/71621722-poster-composition
pr: 20
pr-etat: OPEN
mis-a-jour: 2026-12-20
capacites-prouvees: 24
capacites-total: 32
---

# État courant

Une seule page, pour tous les agents. Ce qui reste à faire, dans l'ordre : `backlog.md`. La cible
datée — niveau CreatiPoster avec un LLM générique, **2027-01-29** — est dans `creatiposter-deadline.md`. Elle se lit avant toute tâche et se met à jour avant de rendre
la main. Ce qui n'est pas ici n'engage personne : ni la passation, ni les rapports de tour, ni les
commentaires de PR.

Les deux champs qui comptent sont vérifiés par `src/agents/state.test.ts` : `capacites-prouvees` et
`capacites-total` doivent correspondre au code, sinon `npm test` échoue. Un état périmé ne peut donc
pas être fusionné.

## Dernier incrément

`out.print` prouvée (24/32, P0 96 %) : le fond perdu, la marge de sécurité et les repères de coupe
vivent dans le document et sortent dans le SVG, le PNG et un **PDF d'impression** écrit par le dépôt.

- `print` au modèle et au schéma : `bleed` (0–120 px), `margin` (0–600 px), `marks`. Hors bornes, le
  document est refusé — un fond perdu n'est pas une note de bas de page.
- `src/studio/print/print-spec.ts` : trois boîtes (trim, bleed, safe) et **huit** segments de repère
  qui restent dans le fond perdu. Le fond perdu est borné au quart du plus petit côté.
- Rendu serveur : la toile grandit du fond perdu, le fond de page le prolonge (une coupe à 3 mm ne
  révèle pas de blanc), les repères sont dessinés dans la marge, jamais sur le visuel.
- SVG et PNG : `viewBox` élargi, `<rect>` de fond sur le fond perdu, `<g class="mc-crop-marks">` avec
  huit `<line>` ; le PNG prend la taille du fond perdu.
- **Écrivain PDF** (`src/studio/print/pdf.ts`) : une page, l'image de la page déflatée + masque alpha
  (`/SMask`), des repères **vectoriels**, et les trois boîtes en points PostScript (`MediaBox`,
  `BleedBox`, `TrimBox`). Aucune date, aucun identifiant : deux exports de la même page sont les
  mêmes octets.
- Interface : fond perdu, marge et repères dans le dialogue d'export, bouton « Télécharger le PDF ».

Preuve : l'image déflatée du PDF est comparée **pixel par pixel** au rendu serveur — le dégradé
interpole, la bande masquée est découpée (droite blanche, gauche rouge), le chemin est peint ;
MediaBox/BleedBox/TrimBox sont vérifiées en points à 72 et 300 dpi ; les huit repères sont des
opérateurs `m`/`l`/`S`, pas des pixels ; la table `xref` pointe sur les vrais débuts d'objet. Dans
Chromium, le scénario d'export télécharge les trois fichiers et les relit.

Ce que ce PDF n'est pas : vectoriel pour le texte. La page est rasterisée à la résolution de la page,
le texte n'est donc pas extractible — c'est exactement ce que `type.embed` doit fermer.

`out.multisize` prouvée (23/32, P0 91 %) : un document ancré se décline vers les cinq formats par
calcul, sans recopier une seule coordonnée absolue.

- `anchor` au modèle et au schéma : bord horizontal/vertical (`start`, `center`, `end`, `stretch`),
  marges en **fraction** de la page, et `scale: 'page'` pour que taille, typographie et approche
  suivent le plus petit ratio des côtés. Fractions bornées 0–1, sinon le document est refusé.
- `relayoutPage` (`src/studio/scene/anchors.ts`) rend la page et un **rapport** : objets déplacés,
  redimensionnés, textes remis en lignes, et défauts mesurés (`OUT_OF_PAGE`, `TEXT_OVERFLOW`,
  `FONT_FLOOR`). `declinePage` fait la même chose pour une liste de formats.
- Le texte est **remis en lignes** à sa nouvelle largeur par `fitText`, puis sa hauteur est recalculée :
  un texte ancré ne s'étire pas, il se replie. Un mot insécable trop large est signalé à la taille
  plancher au lieu d'être réduit en silence.
- `composePoster` émet les ancrages : tête en haut à gauche, pied étiré entre marges et accroché en
  bas, accent au bord droit. L'ancrage est **déduit de la géométrie calculée**, jamais l'inverse.
- Interface : l'effet « Nouvelle déclinaison » passe par `relayoutPage` quand la page est ancrée
  (même unité), et prévient quand le rapport contient des défauts. Une page sans ancrage garde
  l'ancien chemin, inchangé.

Preuve : une affiche composée **et** la page de démonstration, déclinées vers les cinq presets,
donnent **0 défaut** dans le rapport et **0 problème** dans `auditPoster` (marge, débordement,
chevauchement, contraste, glyphe) ; décliner à la taille d'origine redonne la même page à ±1 px ;
deux appels sont identiques ; les identifiants, noms, couleurs et textes traversent les formats.
Dans Chromium, « Nouvelle déclinaison » sur la page de démonstration produit 1080 × 1920 avec trois
objets tous dans le cadre (`artifacts/interaction.json`, clé `anchoredVariant`).

`pixel.adjust` prouvée (22/32, P0 87 %) : une pile de réglages ordonnée vit dans le document et
s'applique au calque rastérisé, jamais aux octets de l'image.

- `adjust` au modèle, au schéma et à la scène : une liste ordonnée d'étapes (`exposure`, `contrast`,
  `saturation`, `levels`, `curve`). L'ordre est une donnée — contraste puis niveaux ne donne pas le
  même pixel que l'inverse, et un test le mesure.
- Mathématiques : `exposure` en lumière linéaire (une exposition est un facteur physique) ; les
  autres étapes en sRGB encodé. Chaque étape non chromatique devient une table de 256 entrées
  (`src/studio/image/lut.ts`), et c'est **la même table** que le filtre SVG — pas deux implémentations.
- Rendu serveur : le calque passe par la surface déjà écrite pour le masque — dessin, réglages sur les
  pixels du calque (`getImageData`/`putImageData`), puis masque en `destination-in`, puis composition.
  Un réglage ne peut donc pas déborder du calque, et il ne touche pas l'alpha.
- SVG : un `<filter color-interpolation-filters="sRGB">` par étape, `feComponentTransfer` avec les
  tables du serveur, `feColorMatrix type="saturate"` pour la saturation (mêmes coefficients Rec. 709).
- Validation : une seule implémentation (`validateAdjustments`), appelée par le schéma Zod. Un réglage
  hors bornes rend le document illisible avec son motif, au lieu d'être ignoré au rendu.
- Preuve au pixel : bande rouge sur fond bleu, saturation à −1 → la bande devient grise, le fond reste
  bleu ; bande rouge + masque moitié + saturation à −1 → gauche grise, droite blanche. Sauvegarde JSON
  → `parseGraphicDocument` → rendu : PNG identique octet pour octet, document non réécrit.

`pixel.mask` prouvée (21/32, P0 83 %) : un calque peut porter un masque alpha, et ce masque ne découpe
que lui.

- `alphaMask` au modèle et au schéma (`{ imageData }`, étiré dans la boîte du calque). Le champ `mask`
  existant reste le masque d'écrêtage par un autre objet : deux notions, deux noms.
- Rendu serveur : le calque est rendu dans une surface à sa taille, le masque y est composé en
  `destination-in`, puis la surface est composée sur la page — rotation et opacité déjà appliquées.
- SVG : `<mask maskUnits="userSpaceOnUse" style="mask-type:alpha">` autour du calque ; sans
  `mask-type`, le SVG masquerait par luminance.
- Preuve au pixel : bande rouge 200 × 100, masque opaque à gauche / transparent à droite → gauche
  rouge, droite laissée au fond (blanc, ou bleu quand un fond est dessous).

`pixel.crop` prouvée (20/32, P0 78 %) — et un bug de rendu corrigé au passage : **le rendu serveur
n'avait jamais dessiné une seule image**.

- `cropGeometry` (`src/studio/image/crop.ts`) : la région gardée est normalisée **dans l'image source**
  ; la boîte ne fait que la projeter (`cover`, `contain`, `fill`). Changer les proportions du cadre
  ne change plus ce qu'on garde de la photo ; un recadrage hors bornes est refusé avec ses valeurs.
- Rendu serveur : `decodeImages` décode avant la passe de dessin (`new Image(buffer)` +
  `await image.decode()`), puis `drawImage` sous transformation et écrêtage du cadre. Avant, un
  `Image` non décodé était silencieusement remplacé par un cadre gris : aucune image n'était rendue,
  dans aucun export serveur. Preuve : image témoin moitié rouge / moitié bleue, recadrée sur la
  moitié droite, le pixel de gauche sort **bleu**.
- SVG : `<image>` réelle sous `viewBox` = région gardée, écrêtée au cadre — le repli ne montre plus
  des rectangles gris.

`pixel.import` prouvée (19/32, P0 74 %) : une image qui entre dans le document est mesurée, orientée,
placée à sa taille naturelle — ou refusée avec son motif.

- `planImageImport` (`src/studio/image/import.ts`) lit l'en-tête, applique l'orientation EXIF en
  `rotation` (les trois renderers tournent déjà autour du centre), place l'image à sa taille
  naturelle réduite à 80 % de la page au plus, et refuse `UNSUPPORTED_FORMAT`,
  `MIRRORED_ORIENTATION` (orientations 2/4/5/7, que le rendu ne sait pas retourner) ou `TOO_LARGE`
  avec les dimensions mesurées.
- `handleImageFile` l'utilise : plus de taille arbitraire à 20 % de la page, plus d'import silencieux
  d'un format que le moteur ne sait pas rendre.

`out.dpi-guard` prouvée (18/32, P0 70 %) : un export sait dire, chiffre en main, si une image tient la
résolution de sa taille placée — et marque non conforme l'impression qui ne la tient pas.

- `src/studio/image/ingest.ts` lit les dimensions **dans l'en-tête** (PNG IHDR, JPEG SOF) et
  l'orientation EXIF (tag 0x0112), sans décoder l'image ni ajouter de dépendance. Une photo
  orientation 6 arrive droite : 800×600 devient 600×800.
- `effectiveDpi(pixels, taille placée, dpi de page)` : 1 000 px posés sur 1 200 px à 300 dpi valent
  250 dpi, pas 1 000. Le rapport d'export porte `EXP-RES-001` : conforme, refusé avec le chiffre, ou
  **non vérifié** quand aucune image n'est mesurable — jamais « conforme » par défaut.
- Limite dite : le document de démonstration ne place aucune image, donc l'artefact navigateur sort
  `skipped` / `unverified` (vérifié dans `artifacts/verify/…/export.json`). Les branches conforme et
  refusée sont prouvées par des en-têtes PNG/JPEG construits dans les tests, pas encore à l'écran —
  cela demande `pixel.import`.

`type.paragraph` prouvée (17/32, P0 65 %) : un objet texte peut déclarer `lineHeight`, `letterSpacing`,
`align` et `hyphens`, et **la boîte fait foi** — les lignes sont mises à la mesure, pas à l'œil.

- `layoutParagraph` (`src/studio/scene/paragraph.ts`) coupe à la largeur mesurée, approche comprise,
  aligne chaque ligne dans la boîte, et ne coupe aux césures douces (`U+00AD`) qu'en réservant la
  largeur du trait d'union. Un mot insécable trop large est **signalé** (`overflow: true`), pas rogné.
- `build-scene` calcule les décalages **une fois** avec la table livrée ; les trois renderers
  (CanvasKit, SVG de l'artboard, Skia serveur) les consomment. L'approche passe par `letter-spacing`
  en SVG et par un avancement glyphe par glyphe ailleurs.
- Sans champ de paragraphe déclaré, le rendu historique est conservé à l'identique : parité texte
  inchangée à 3,044 %, formes et dégradés à 0,000 %.

`type.fit` prouvée (16/32, P0 61 %) : l'ajustement du texte à sa boîte est désormais **une seule
implémentation**, testée, et elle dit son échec.

- `fitText` (`src/studio/poster/text-fit.ts`) mesure la largeur glyphe par glyphe, rétrécit par pas de
  5 % jusqu'à tenir, ou refuse avec un motif (`OVERFLOW`, `TOO_MANY_LINES`), la taille retenue et le
  **débordement en pixels**. `composePoster` l'utilise : le message `TITLE_TOO_LONG` porte maintenant
  la mesure au lieu d'une phrase.
- Trois tests de capacité + un test de non-régression (boîte large : ni taille ni lignes changées).
  Parité texte inchangée à 3,044 % : le rendu n'a pas bougé, seule la mesure a été centralisée.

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

PR #17 fusionnée le 2026-12-18 (`e81e979`), PR #18 fusionnée le 2026-12-19 (`1d2d73e`),
**PR #19** le même jour (`4a55dca`, correctif du garde-fou sur `main`) et **PR #21** (`b80ebe9`,
la deadline du 2027-01-29). Le numéro du champ `pr` doit être le dernier, pas un ancien : le
contrôle compare l'état de **ce** numéro, donc un numéro périmé le rend aveugle au lieu de rouge. Ce champ
est vérifié contre l'API : `state:check` interroge `gh` et le job `web` de la CI exécute ce contrôle
avec `GH_TOKEN`. La comparaison est **désactivée sur la branche de base** : sinon `main` resterait rouge
après chaque fusion jusqu'au correctif suivant, et un garde-fou qui crie sur une branche sans PR ne
protège plus rien.

## Preuve

- Le coût d'un clic de sélection est mesuré, et la tâche longue de 105 ms est **retirée** : c'était
  un artefact du serveur de développement. Même harnais, deux runtimes, 6 clics alternés :

  | Clic de sélection | 3 objets | 2 000 objets | tâche longue |
  |---|---|---|---|
  | Vite dev (React dev, `jsxDEV`) | médiane 47 ms | médiane 47-80 ms | jusqu'à 327 ms |
  | build Rollup (production) | médiane 30 ms | médiane 47 ms | **aucune** |

  Le plancher de la sonde est le clic plus deux `requestAnimationFrame`, soit ≈ 33 ms : le coût réel
  marginal de 2 000 objets est donc ≈ 17 ms, un budget d'image, sans à-coup. Le profil CPU en dev
  montre 38 % de `jsxDEV` + `validateProperty` — instrumenter la production n'est pas une option,
  c'est la seule mesure valide.
- Mémoïser les quatre passes (`pageObjects`, `resolveGraphicObjectForRelease` ×2, `paintPlan`) a été
  implémenté puis **retiré** : mesuré en production, 47 ms avant, 48 ms après — aucun effet. Le coût
  est la création des éléments React par objet, pas les dérivations. La piste utile est `memo` sur
  `CanvasObjectView`, qui exige d'abord des rappels stables (`resolveImage`, `onPointerDown`).
- `npm test` : 472 tests, 0 échec ; `lint`, `tsc -b` 0 ; `state:check` cohérent.
- `npm run backlog` : 24/32 capacités prouvées, 8 ouvertes, P0 96 % ; la seule P0 restante est
  `type.embed`.
- `bench:scene` : 250 → 2 000 objets (le plafond du schéma), `buildScene` 5 → 31 ms, `paintPlan`
  0,4 → 1,5 ms. Au-delà de 2 000, la page n'est pas relisible : `--beyond` mesure la pente et marque
  ces lignes hors schéma.
- Chromium réel, 2 001 objets : stockage **identique** après chargement et clic (394 825 octets,
  titre conservé) ; à 2 000 objets, l'écriture a toujours lieu et les 2 000 objets survivent.
- Parité mesurée inchangée depuis le 2026-12-18 : formes 0,000 %, dégradés 0,000 %, courbes 0,000 %,
  masques 0,162 %, texte 3,044 %. Les réglages n'entrent pas dans les scènes de parité : CanvasKit ne
  les rend pas encore, et prétendre l'inverse ferait mentir la mesure.
- **Créer une affiche est désormais une composition mesurée** (`src/studio/poster/`, 2026-12-19) :
  `composePoster` calcule la mise en page depuis la largeur **mesurée** du texte (table des 226 points
  de code du TTF livré, générée par `node scripts/agents/poster-metrics.mjs`), `auditPoster` refuse
  marge, débordement, chevauchement, contraste AA, glyphe absent et texte de remplissage.
  `createGraphicPagesFromIntent` délègue à `composePoster` (mêmes noms d'objets, mêmes tokens, même
  épinglage de release). Mesuré sur six demandes (`npm run proof:poster`, PNG dans
  `artifacts/poster/`) : **25 problèmes de composition avant, 6 après**, et les 6 restants sont tous
  `PLACEHOLDER_TEXT` — débordements, chevauchements, contrastes insuffisants : 0.
  La table ne sous-estime jamais le Skia de référence (pire écart −0,012 %) et le surestime au plus
  de 16,1 % sur les paires crénées (« To ») : l'erreur va dans le sens sûr, celui du retour à la
  ligne précoce. **Piste non vérifiée** pour l'écart texte de 3,044 % : le Skia de référence crène,
  CanvasKit `drawText` non — à mesurer avant toute conclusion.
- **Reste à décider** : le texte de remplissage (« Date et lieu à préciser ») est *imprimé* sur
  l'affiche. Demander la date et le lieu, ou omettre le bloc : décision produit, pas technique.
- **L'atelier dit son état de stockage et sauve les octets** (`npm run verify:workspace-readonly`, CI) :
  contenu illisible → bandeau « Enregistrement suspendu », 42 octets d'origine intacts après un clic,
  et un lien de secours qui télécharge exactement ces 42 octets sous
  `miracraft-stockage-illisible-<date>.json` ; contenu sain → aucun bandeau, aucun lien, écriture
  réelle. Trois preuves négatives exécutées : bandeau masqué → exit 1 (`0 bandeau(x)`), écriture
  forcée → exit 1 (`6 475 octets au lieu de 42`), lien retiré → exit 1 (`0 lien(s) de secours`).

## Manque

- Un projet illisible est **téléchargeable** (`data-recovery-download`, octets identiques) mais pas
  **réparable** : aucun import ne le reprend, aucune correction assistée ne le remet dans le schéma.
  Télécharger déplace le problème, il ne le résout pas : le prochain sujet est un import qui accepte
  un document refusé et pointe l'objet fautif.
- Les réglages et le masque sont prouvés dans le document, au rendu serveur et dans le SVG de repli.
  **CanvasKit ne les applique pas encore** (aperçu navigateur), et aucun panneau ni outil appelable
  par un LLM ne pose `adjust` ou `alphaMask` : le champ existe, le geste manque des deux côtés.
- Un objet **sans ancrage** reste en coordonnées absolues : la déclinaison le signale hors cadre au
  lieu de le déplacer. Les 26 formats du registre n'existent toujours pas, cinq presets oui.
- Masque par luminance, texte non extractible du PDF (raster), décision texte 3,044 %.

## Prochaine unité

**`type.embed` : la dernière P0.** Un texte qui reste du texte dans le fichier produit : conversion
en tracés depuis la police livrée (`DejaVuSans-subset.ttf`) ou sous-ensemble TrueType embarqué, au
choix, avec une preuve sur le binaire — glyphes présents, métriques identiques à la table de mesure,
aucun repli silencieux.

Le texte du PDF d'impression est aujourd'hui une image : c'est le manque que cette unité ferme. Elle
ferme aussi la typographie P0 du jalon M3 (`creatiposter-deadline.md`).

L'objectif a changé le 2026-12-19 : un LLM générique doit produire tous les visuels. Le chemin
critique devient donc la surface d'outils et le texte, pas les panneaux d'interface — le panneau de
calques passe au rang 1 des « reportables » et n'est plus la prochaine unité. Calendrier et jalons :
`creatiposter-deadline.md` (M1 au 2027-01-02).

## Tenue

- `npm run state:check` : dit si cette page ment (capacités, champs obligatoires, sections vides).
- `npm run state:write` : recalcule les capacités mesurées et remet la date à jour.
- `npm run verify:agent` affiche cet état en tête de sa sortie : un agent qui prouve son travail le
  lit sans le chercher.
