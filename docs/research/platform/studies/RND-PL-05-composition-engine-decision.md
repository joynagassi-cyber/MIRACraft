# RND-PL-05 — Moteur de composition : qui coupe la ligne

**Document :** `RND-PL-05`  
**Version :** 0.1  
**Statut :** Étude de recherche — instruction de `RND-Q-078`, non décision  
**Date :** 2026-12-14  
**Type :** Étude transverse — décision d'architecture et de dépendances  
**Domaine :** Plateforme transverse (`RND-PL`)  
**Études liées :** `RND-GB-03`, `RND-GB-08`, `RND-GB-14`, `RND-PL-03`  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à `RND-Q-078` — la **décision n° 4** de la synthèse de programme : **quel moteur de
composition pour le flux de texte multipage — moteur maison, bibliothèque existante, ou génération
programmatique de PDF ?**

La synthèse de programme notait que cette question « détermine la faisabilité du Graphic multipage ».
`RND-PL-03` (politique permissive stricte) l'a partiellement cadrée : `satori` (MPL-2.0) est écarté,
et le MPL ne donne de toute façon pas de moteur de flux. `RND-GB-03` a posé le **modèle** (contenu,
composition, sérialisation ; text chains ; overrides) ; cette étude traite de **qui exécute le flux**
et à quel prix.

Hors périmètre : le rendu des primitives non textuelles (→ `RND-GB-08`), la qualité typographique
fine et la césure (→ `RND-GB-04`), l'écriture PDF prépresse (→ `RND-Q-086`).

## 2. Ce que l'architecture et le code exigent déjà

[FAIT] Le modèle `GraphicDocumentV1` est un **modèle de pages fixes** : `pages` (min 1), chacune
`ArtboardPageSchema` avec `objects: z.array(CanvasObjectSchema).max(2000)` ; un objet `text` porte
`text: z.string().max(4000)` et `fontSize`, **sans largeur de bloc, sans césure, sans chaîne de
blocs** (`src/studio/graphic-document.ts`, 101 lignes). Aucune occurrence de `wrap`, `measureText`,
`hyphen` ni `paginat` dans `src/`.

[FAIT] Côté moteur, le gateway Rust FigCraft expose **4096 px** de côté d'aperçu, un export `pdf`
par page via `frames_pdf` (« texte embarqué en police Type0, effets non vectorisables aplatissés »),
et **refuse l'export de plusieurs pages d'un coup** : `export multi-pages non supporté par le
contrat 1.0 : demander une page à la fois`. Une seule police embarquée est déclarée :
`DejaVuSans-subset.ttf`, 34 780 octets, licence Bitstream Vera, `kern`/`liga`, 12 plages Unicode
(`engines/mira-engine-figcraft-wasm/fonts/manifest.json`).

[FAIT] **ADR-037 a suspendu FigCraft** : « FigCraft a été évalué comme candidat sérieux pour le
moteur de composition. Cette piste n'est **ni la cible long terme ni le chemin critique** de
MIRACraft. » La cible retenue pour Graphic est un **document structuré dont le SVG est la
représentation**. Le moteur de composition cible n'est donc pas FigCraft.

[PROPOSITION] Aujourd'hui, **personne ne coupe une ligne** : le modèle est en pages fixes, le
moteur FigCraft est suspendu, la police embarquée est unique et sous-ensemblée à l'ASCII latin. Le
flux de texte multipage est **entièrement à construire**.

## 3. Le problème, décomposé

[FAIT] `RND-GB-03` a établi que le flux multipage n'a pas de solution CSS native (CSS Regions est
retiré), qu'il se décompose en : mesure des glyphes → coupure de lignes → répartition des lignes
entre blocs → orphelins/veuves, et qu'il exige un **moteur déterministe identifié par version**
(`RND-GB-03-C03` : même contenu, même moteur → même hash).

[PROPOSITION] Le « moteur de composition » de `RND-Q-078` recouvre en réalité **quatre fonctions
distinctes**, qui ne se choisissent pas au même endroit :

| Fonction | Rôle | Ce qu'elle exige |
|---|---|---|
| **S1 — shaping et mesure** | Transformer une chaîne en glyphes positionnés et mesurés | Un moteur de shaping réel (OpenType) |
| **S2 — coupure de lignes** | Découper un paragraphe dans une largeur donnée | Algorithme de break (greedy ou Knuth-Plass) |
| **S3 — pagination / chaînage** | Répartir les lignes entre blocs, pages, masters | Le modèle de `RND-GB-03` (text chains) |
| **S4 — écrivain PDF** | Écrire les pages en PDF (pages fixes, polices incorporées) | → `RND-Q-086` |

## 4. Les briques candidates, relevées

[FAIT] Relevé au 2026-12-14 (SRC-078) :

| Brique | Version | Licence | État | Ce qu'elle fait |
|---|---|---|---|---|
| `harfbuzzjs` | 1.6.4 | MIT | — | **S1** — shaping réel (le seul candidat sérieux) |
| `fontkit` | 3.0.0 | MIT | — | lecture/glyphes de polices, pas de shaping complexe complet |
| `opentype.js` | 2.0.2 | MIT | — | contours et métriques, shaping limité |
| `linebreak` | 2.2.0 | MIT | — | **S2** — segments de coupure (UAX #14) |
| `hypher` | 0.2.5 | BSD-3-Clause | — | césure par motifs |
| `pagedjs` | 0.4.3 | MIT | dernière stable **2023-07-06**, bêta 2024-10-04 | **S3** — pagination CSS par navigateur (Paged Media) |
| `typst` (`typst.ts`) | 0.7.0 | Apache-2.0 | 0.8.0-rc4 publié 2026-11-09 | **S1+S2+S3** — composition complète, **langage de balisage propre** |
| `weasyprint` | 70.0 | BSD | — | **S1–S4** — Python, HTML/CSS → PDF ; **hors Node** |
| `puppeteer` | 26.1.0 | Apache-2.0 | — | **S3+S4** — rendu Chromium headless ; lourd, non déterministe par version de navigateur |
| `pdf-lib` | 1.17.1 | MIT | — | **S4** — écrit le PDF, ne compose pas |
| `@react-pdf/renderer` | 4.9.2 | MIT | 2026-11-26 | **S2+S3+S4** — modèle déclaratif React → PDF |

[FAIT] Sont **exclus** par `RND-PL-03` : `satori` (MPL-2.0), `@resvg/resvg-js` (MPL-2.0). Est
**exclu** par sa licence propre : `@vivliostyle/core` (**AGPL-3.0**), l'autre moteur Paged Media.

## 5. Ce que chaque famille de réponse vaut

### 5.1 Bibliothèque de pagination par navigateur (`pagedjs`)

[PROPOSITION] `pagedjs` est MIT et fait S3, mais : sa dernière **stable** date de juillet 2023, il
fonctionne **dans un navigateur** (ou Chromium headless), son résultat dépend donc de la version du
navigateur — ce qui contredit l'exigence de déterminisme **par version de moteur** de `RND-GB-03`,
et son flux vient de CSS, précisément ce que `RND-GB-03` écarte.

### 5.2 Système de composition complet (`typst`, `weasyprint`)

[PROPOSITION] `typst` (Apache-2.0, actif) couvre S1+S2+S3 d'excellente façon, mais c'est un
**langage de balisage** avec sa propre source de vérité : adopter typst comme moteur, c'est faire
de son markup le document — l'inverse du modèle natif « contenu + composition » de `RND-GB-03`, et
une dépendance lourde (WASM) qui dicte le modèle. `weasyprint` est Python, hors de la pile Node/TS
du dépôt, et lié à CSS.

### 5.3 Générateur déclaratif React (`@react-pdf/renderer`)

[PROPOSITION] Actif (4.9.2, novembre 2026), MIT, il gère la coupure de lignes et les sauts de page,
mais il **dépend de React** et impose son propre modèle déclaratif (`<Page>`, `<View>`, `<Text>`) :
là encore le document devient l'arbre React de la bibliothèque, pas notre `GraphicDocumentV1`.

### 5.4 Moteur maison sur briques MIT

[PROPOSITION] Le découpage en S1–S4 montre que **chaque fonction a une brique MIT étroite** :
`harfbuzzjs` (S1, MIT) + `linebreak`/`hypher` (S2, MIT/BSD) pour la mesure et la coupure, le
chaînage S3 **suit le modèle `RND-GB-03` déjà écrit** (il est surtout du code de données), et S4
est hors de cette question (`RND-Q-086`). C'est la seule voie qui **garde le document natif comme
source de vérité** et qui rend le résultat **déterministe par version de moteur** (`RND-GB-03-C03`).

## 6. Le coût du moteur de flux propre, chiffré

[PRATIQUE] Point de comparaison : les modules V1 voisins. `src/studio/graphic-document.ts` = 101
lignes, `src/canvas/model.ts` = 270 lignes, `src/product-studio/product-blueprint.ts` = 675 lignes ;
25 fichiers de test, 166 `test(`.

| Lot | Contenu | Estimation | Base |
|---|---|---|---|
| **C1 — mesure & shaping** | enveloppe `harfbuzzjs` : grouper par script, façonner, mesurer les glyphes, gérer `kern`/`liga` | **~150–250 lignes** + ~15 tests | dépend d'une brique WASM (poids à mesurer) |
| **C2 — coupure de lignes** | break par `linebreak`, césure `hypher`, justification, orphelins/veuves (`RND-GB-04`) | **~200–300 lignes** + ~20 tests | comparable à `canvas/model.ts` |
| **C3 — chaînage / pagination** | text chains du modèle `RND-GB-03`, répartition lignes → blocs → pages, head rules | **~250–350 lignes** + ~30 tests | comparable à `product-blueprint.ts` |
| **Total C1–C3 (sans S4)** | | **~600–900 lignes**, ~65 tests, **2 dépendances MIT/BSD** | |

[PROPOSITION] Ce découpage **isole le risque** : S1 est la seule partie qui exige une brique
externe (HarfBuzz), et S2–S3 sont du code propre testable sans navigateur. Le tout reste très en
deçà de ce qu'un lecteur de flux `pagedjs` ou un système `typst` imposerait en couplage.

## 7. Ce que cette étude recommande

[PROPOSITION] **Option D — moteur de flux propre bâti sur des briques MIT étroites** :

1. **S1 par `harfbuzzjs`** (MIT) — la seule brique de shaping réelle ; sa licence est compatible
   `RND-PL-03` (alors que `satori`/`resvg` sont écartés).
2. **S2 par `linebreak` + `hypher`** (MIT / BSD-3) — ou une implémentation propre pour la césure si
   `hypher` ne satisfait pas `RND-GB-04`.
3. **S3 suit le modèle `RND-GB-03`** (text chains déjà écrits côté recherche) : c'est du code de
   données et d'ordonnancement, pas une brique à acheter.
4. **S4 reste séparé** : `RND-Q-086` (écrivain PDF), pas ce moteur.
5. **Écarter** `pagedjs` (stable 2023, navigateur = pas déterministe par moteur), `typst` (langage
   propre qui devient la source de vérité), `weasyprint` (Python hors pile), `@react-pdf/renderer`
   (dépend de React, impose son modèle), et `@vivliostyle/core` (AGPL).

C'est la réponse à `RND-Q-078` : **ni une bibliothèque de pagination existante, ni un générateur de
PDF programmatique** — un **moteur de flux propre** dont seule la mesure (S1) s'appuie sur une
brique externe ; le chaînage multipage suit le modèle déjà posé par `RND-GB-03`.

## 8. Ce que cette étude ne prouve pas

- **Aucune ligne de moteur n'est écrite** : les estimations sont des ordres de grandeur tirés de la
  taille des modules V1 voisins, pas des mesures.
- Le poids et le coût d'exécution de `harfbuzzjs` (WASM) ne sont ni mesurés ni comparés.
- Le comportement exact de `linebreak`/`hypher` sur les langues du produit (français, anglais) n'a
  pas été testé.
- Les licences sont lues dans les métadonnées npm ; seules celles de `RND-PL-03` ont été lues dans
  le texte.
- Les alternatives hors npm / hors Node (moteurs natifs, services) ne sont pas inventoriées ici.
- Le coût de `typst` ou de `pagedjs` en intégration réelle n'est pas chiffré : le rejet est
  argumenté sur le couplage au modèle, pas sur un banc.

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-PL-05-C01` | Aucune brique de composition externe « complète » (`pagedjs`, `typst`, `@react-pdf/renderer`, `weasyprint`, `@vivliostyle/*`) n'entre dans `package.json` | Revue de dépendances |
| `RND-PL-05-C02` | Le shaping (S1) est isolé derrière une interface unique, remplaçable par une autre brique | Revue d'architecture |
| `RND-PL-05-C03` | Deux compositions du même contenu par la même version de moteur donnent le même hash (`RND-GB-03-C03`) | Test de déterminisme |
| `RND-PL-05-C04` | Le moteur de flux n'importe ni `react-pdf`, ni React, ni DOM | Analyse des imports |

## 10. Questions ouvertes

- `RND-Q-078` — **instruite, pas tranchée** : la réponse recommandée est l'option D (moteur propre
  sur briques MIT étroites ; S1 = `harfbuzzjs`). La décision reste au porteur.
- `RND-Q-130` (nouvelle) : `harfbuzzjs` (WASM) — quelles polices embarquer dans le moteur de
  shaping, et à quel poids (aujourd'hui une seule DejaVu sous-ensemblée) ?
- `RND-Q-084` (moteur géométrique) et `RND-Q-086` (écrivain PDF) restent ouvertes ; cette étude
  fixe seulement leur frontière avec S1–S3.

## 11. Journal des changements

| Date | Version | Changement |
|---|---|---|
| 2026-12-14 | 0.1 | Création. Instruction de `RND-Q-078` : quatre fonctions S1–S4 ; aucune brique complète compatible (licence, couplage ou déterminisme) ; recommandation d'un moteur de flux propre sur briques MIT étroites. |
