# Cible Graphic Studio — « Photoshop + Illustrator », avec une mesure

**Date :** 2026-12-14
**Statut :** proposition de cadrage soumise au propriétaire — ne vaut pas décision
**Portée :** Graphic Studio (les deux moteurs demandés : image matricielle et dessin vectoriel)
**Décisions liées :** ADR-037 (documents structurés, moteur léger), ADR-038 (studio visuel unifié)
**Mesure associée :** `src/studio/graphic-capability.ts` (contrat), `src/studio/graphic-capability.test.ts` (tableau de bord exécuté par `npm test`)

---

## 1. Revue des deux livraisons de recherche

Le travail décrit (corpus de 65 références, puis inventaire de 115 outils) n'est pas dans ce
dépôt : la branche `feat/creative-poster-adr-finalization` et les commits `6a07127` / `e50dfce`
n'ont pas été poussés. La revue porte donc sur ce qui est décrit, pas sur le code.

### Ce qui est utile

- Le constat « aucun framework open source ne couvre la chaîne » est exact et vérifiable.
- La lecture des licences (MPL, AGPL, non-OSI, commercial) est le bon réflexe, et les exclusions
  nommées (Ultralytics AGPL, ComfyUI GPL, tldraw non-OSI, APCA sous brevet) sont justes.
- Trois briques sont effectivement les bonnes : `sharp` (image), `resvg`/`Satori` (rendu),
  `pdf-lib` (assemblage). Elles restent dans la cible ci-dessous.

### Ce qui est du bruit

- **65 références collectées, 0 capacité livrée.** Un corpus d'affiches Pinterest ne dit rien de ce
  que le produit sait produire. Ce n'est pas une étape : c'est une activité.
- **115 outils, 43 « recommandés ».** Un catalogue de 115 lignes n'est pas une décision
  d'architecture ; c'est une liste de courses. Aucune ligne ne dit *quand* l'outil entre, ni *ce
  qu'il remplace*, ni *comment on vérifie qu'il a apporté quelque chose*.
- **Le budget de 10 Mo / la CI Rust / le WASM** ont déjà été arbitrés par ADR-037. Réouvrir un
  inventaire d'outils sans rouvrir cet arbitrage, c'est contourner une décision existante.

### Ce qui est dangereux

`PosterRecipeV1` compile **3 effets sur 10** (`offset-copy`, `shadow`, `repeat`) et **déclare** les
7 autres non compilés (`outline`, `gradient`, `grain`, `halftone`, `blend`, `warp`, `texture`).
C'est honnête dans la forme, mais l'effet produit est un mirage : un « compilateur de recettes de
3 effets » présenté comme la réponse à « n'importe quel visuel » alors que le document sous-jacent
ne porte ni rotation, ni opacité, ni dégradé, ni courbe, ni masque. On obtient des recettes que
l'éditeur n'est pas capable d'éditer — exactement l'inverse de la promesse agent-first.

**Conclusion de la revue :** garder le catalogue comme *liste de briques sous contrôle*, et jeter la
prétention. Une recherche ne vaut que si elle change une ligne du contrat de capacité (§3).

---

## 2. Ce que « Photoshop + Illustrator » veut dire ici

### Définition opérationnelle

Trois couches, pas deux logiciels :

| Couche | Ce qu'elle doit garantir | Référence mentale |
|---|---|---|
| **Noyau vectoriel** | formes exactes, typographie tenue, composition maîtrisée, édition point par point | Illustrator |
| **Noyau pixel** | image traitée sans destruction, masques, réglages, recadrage | Photoshop |
| **Sortie** | le fichier livrable est correct : résolution, fond perdu, polices, PDF honnête | chaîne graphiste |

L'agent ne remplace aucune des trois : il propose des opérations, le moteur les exécute, le
document reste éditable (ADR-037).

### Ce qu'on refuse, explicitement

Ces fonctions représentent l'essentiel du code de Photoshop et **aucun** des livrables demandés
(affiche, carte, post, étiquette, bannière, couverture, livre, retouche photo) :

- moteur de pinceau avancé, formes dynamiques, simulation de peinture ;
- 3D, vidéo, animation image par image, audio ;
- développement RAW, HDR 32 bits, gestion complète de profils CMJN avec épreuvage écran ;
- Liquify, contenu génératif, retouche neuronale intégrée ;
- édition collaborative temps réel sur le même document.

Les refuser par écrit vaut mieux que les promettre : c'est ce qui distingue une cible d'un slogan.

---

## 3. La cible mesurable

Le contrat est dans `src/studio/graphic-capability.ts`. **31 capacités**, chacune avec :

- une couche (`vector`, `pixel`, `output`, `agent`) et une priorité (`P0` = sans elle le livrable est
  faux ou refusé par un imprimeur, `P1` = possible mais artisanal, `P2` = confort) ;
- les livrables qu'elle sert (8 familles) ;
- ce que le document doit porter pour que ce soit vrai (`requires`) ;
- **au moins un test qui la prouve** (`evidence`).

Le statut n'est pas une opinion : il est calculé en lisant les titres de tests réellement présents
dans le dépôt. Une capacité sans preuve est `planned`, jamais `proven`.

### Ce que les livrables doivent garantir pour être « corrects »

| Livrable | Critères non négociables |
|---|---|
| Affiche (A3/A2) | 297×420 mm, fond perdu 3 mm, 300 dpi effectifs, polices embarquées, zone de sécurité 5 mm, texte ≥ contraste AA, images ≥ 300 dpi à la taille placée |
| Carte / invitation | format exact au mm, fond perdu, marges de sécurité, texte non rogné |
| Post social | dimensions du registre (26 formats), zone sûre, texte lisible à 30 % de réduction |
| Étiquette / packaging | fond perdu, zone de collage, texte légal non rogné, contraste |
| Bannière / couverture web | zone de sécurité de la plateforme (ex. YouTube 1546×423), poids maîtrisé |
| Couverture de livre / ebook | épaisseur de dos cohérente avec le nombre de pages, fond perdu, 300 dpi |
| Livre / brochure | pagination, gabarit, veuves et orphelines, polices embarquées |
| Retouche photo | import normalisé (EXIF, ICC), réglages non destructifs, recadrage, masque alpha |

### État mesuré au 2026-12-14 (sortie de `npm test`)

```
Capacités Graphic : 8/31 prouvées · 0 partielles · 23 manquantes
Couverture P0 : 32 %

Affiche                  bloqué  7/22 P0
Carte / invitation       bloqué  7/16 P0
Post social              bloqué  6/13 P0
Étiquette / packaging    bloqué  7/15 P0
Bannière / couverture web bloqué  6/11 P0
Couverture de livre      bloqué  7/21 P0
Mise en page livre       bloqué  6/14 P0
Retouche photo           bloqué  1/6 P0

Manques P0 par couche :
  vector   vector.bezier, vector.mask, vector.group, vector.history,
           type.paragraph, type.fit, type.embed
  pixel    pixel.import, pixel.adjust, pixel.crop, pixel.mask
  output   out.raster, out.print, out.dpi-guard, out.multisize
  agent    aucun
```

Lecture honnête : **la boucle agent est prête, le moteur ne l'est pas.** L'agent sait demander ; le
document ne sait pas porter ce qu'il demande. Tant que ce tableau ne bouge pas, toute nouvelle
recherche est une diversion.

---

## 4. Ce qui a été livré dans cette passe (la boucle est fermée)

Pour prouver que la mesure fonctionne et qu'elle n'est pas de la décoration :

1. **`src/studio/graphic-render.ts`** — noyau de rendu pur, hors JSX : rotation autour du centre,
   opacité bornée, dégradé linéaire/radial avec arrêts ordonnés. Testable sans navigateur, donc
   vérifiable par l'agent et par la CI.
2. **Modèle et schéma** — `CanvasObject` gagne `rotation`, `opacity`, `gradient` (optionnels : aucun
   document existant ne change, aucune migration).
3. **Éditeur et export** — l'artboard émet les `<defs>` de dégradé ; comme l'export SVG clone cet
   artboard, le dégradé sort du studio sans chemin de code parallèle.
4. **`graphic-capability.ts` + test** — 3 capacités passent de `planned` à `proven` (8/31 au lieu de
   5/31), et le tableau ci-dessus est régénéré à chaque exécution des tests.

Ce n'est pas « Photoshop ». C'est la première brique posée **dans le bon ordre** : on mesure, puis
on livre, puis la mesure bouge.

---

## 5. Étapes, avec critère de sortie numérique

Chaque étape est refusée si son critère n'est pas atteint. Pas de « ça avance bien ».

| # | Étape | Critère de sortie (vérifiable) |
|---|---|---|
| **M1** | Noyau vectoriel vrai : Bézier éditable, groupes/calques, masque d'écrêtage, contour avancé, historique réversible | les 7 capacités `vector`/`type` P0 manquantes passent `proven` ; **8/8 livrables** ont toutes leurs P0 vectorielles ; hash SVG stable sur les 26 formats du registre |
| **M2** | Typographie tenue : paragraphe (césure, interlignage, approche), ajustement mesuré, polices embarquées | **0 débordement** mesuré sur 26 formats × 3 langues ; toute police d'export est embarquée ou vectorisée (test qui échoue sinon) |
| **M3** | Sortie imprimeur : fond perdu, traits de coupe, zone de sécurité, garde 300 dpi, rastérisation au DPI | 26 formats × 3 contrôles d'impression verts ; PDF d'impression déclaré `unverified` sans preuve tierce (aucune conformité PDF/X affirmée) |
| **M4** | Noyau pixel : import normalisé, réglages non destructifs, recadrage, masque alpha | **6/6 P0 photo** `proven` ; une photo importée et retouchée est réouverte identique après sauvegarde |
| **M5** | Multi-format et agent : un document → 26 formats par ancrages, l'agent exploite les capacités | 1 document → 26 déclinaisons sans redessin manuel ; l'agent ne peut proposer une opération que si le document la porte (schéma) |

Budget indicatif : M1–M2 sont le cœur de valeur (l'« Illustrator ») ; M3 est court et supprime un
risque commercial (un imprimeur qui refuse le fichier) ; M4 est l'« Photoshop » utile ; M5 est la
promesse agent.

---

## 6. La décision qui bloque tout le reste : le moteur

| Option | Ce qu'on gagne | Ce qu'on paie | Recommandation |
|---|---|---|---|
| **A. Étendre SVG/DOM** (statu quo amélioré) | déterministe, exportable, lisible par l'agent, zéro dépendance lourde, compatible ADR-037 | pixel lent en JS, limites sur les très gros documents | **retenue pour M1–M3** |
| **B. Scène Skia/CanvasKit** (`@grida/canvas-wasm`, CanvasKit) | raster rapide, vector et pixel dans le même moteur, qualité de rendu | 5–10 Mo WASM, CI Rust, réécriture de l'éditeur, sort de l'esprit « document structuré » | **à garder en réserve** |

**Seuil de bascule chiffré** (pour ne pas rouvrir le débat à chaque sprint) : on passe à B si, à
M4, une opération pixel sur 4000×4000 px dépasse **1,5 s** dans le navigateur, **ou** si l'écart de
rendu entre le navigateur et le rendu serveur dépasse **2 %** de pixels sur un même document.

**Décision à prendre maintenant :** `src/canvas/PosterCanvas.tsx` (691 lignes, calques, outils,
intégration Grda) est **orphelin** — plus aucune route ne l'utilise et `@grida/canvas-wasm` n'est
plus installé. Il faut choisir : le supprimer (et assumer A) ou le rebrancher (et assumer B). Le
laisser en place coûte de la clarté et donne l'illusion d'une capacité qui n'existe pas.

---

## 7. Où l'inventaire open source sert vraiment

Uniquement quand une brique sert une capacité P0 du §3. Tout le reste est reporté.

| Capacité | Brique | Mode d'intégration |
|---|---|---|
| `out.raster` | `resvg` (SVG → PNG au DPI) ou rasterisation navigateur | service |
| `pixel.import` / `pixel.adjust` | `sharp` (orientation EXIF, resize, ICC) | service |
| `type.embed` | `fontkit` / `opentype.js` + sous-ensemble | navigateur + service |
| `vector.bezier` / `vector.mask` | géométrie interne (aucune brique ne remplace le modèle) | noyau propriétaire |
| `out.print` | `pdf-lib` (pages, fond perdu, repères) | service |
| `pixel.cutout` (P1) | `rembg` | sidecar Python, contrat JSON |
| `type.fit` | mesure de glyphes (`fontkit`) + règle de réduction | noyau propriétaire |

Ce qui reste hors périmètre de cette passe, et pourquoi : `PosterStyleDNA`, vision par VLM, OCR de
références. Ces briques supposent un document capable de porter le résultat. Aujourd'hui, il ne le
peut pas. Elles reviennent après M2, pas avant.

---

## 8. Trois décisions demandées au propriétaire

1. **Moteur** : on assume l'option A (étendre SVG/DOM) pour M1–M3, ou on rouvre ADR-037 pour aller
   vers B ? Conséquence immédiate : le sort de `src/canvas/PosterCanvas.tsx`.
2. **Impression réelle** : les livrables imprimés (affiche, carte, étiquette, livre) doivent-ils
   être « prêts imprimeur » (M3 obligatoire) ou « bons à l'écran, PDF non vérifié » (M3 reporté) ?
3. **Retouche photo** : le périmètre M4 (réglages, recadrage, masque, détourage) suffit-il, ou
   faut-il viser la retouche professionnelle (réglages locaux, clone/heal, calques de réglage) —
   auquel cas M4 double de volume ?

Tant que ces trois points ne sont pas tranchés, aucune capacité supplémentaire ne sera ajoutée au
contrat : on ne mesure pas une cible qu'on n'a pas choisie.
