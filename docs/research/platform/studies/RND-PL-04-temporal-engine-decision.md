# RND-PL-04 — Moteur temporel : écrire ou louer

**Document :** `RND-PL-04`  
**Version :** 0.1  
**Statut :** Étude de recherche — instruction de `RND-Q-121`, non décision  
**Date :** 2026-12-14  
**Type :** Étude transverse — décision d'architecture et de dépendances  
**Domaine :** Plateforme transverse (`RND-PL`)  
**Études liées :** `RND-AN-06`, `RND-AN-14`, `RND-PL-01`, `RND-PL-03`  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à `RND-Q-121` — la **décision n° 3** de la synthèse de programme : **faut-il accepter une
dépendance commerciale (GSAP) pour gagner du temps sur la timeline, ou écrire un moteur temporel
propre — et à quel coût réel ?**

La synthèse de programme avait écrit que cette question « dépend de la politique de licences
(`RND-Q-095`) ». Celle-ci est instruite depuis `RND-PL-03` : la recommandation y est une **politique
permissive stricte**, qui **exclut GSAP** (« Standard no charge license », pas de fichier de
licence). La question reste ouverte pour une autre raison : **il reste des briques libres qui
offrent une timeline**, et il faut savoir si l'une d'elles dispense encore d'écrire.

Cette étude regarde : le modèle temporel déjà proposé par la recherche (`RND-AN-06`), ce que
l'architecture V1.7 exige, ce que le code contient réellement, et ce que coûterait chaque option.

Hors périmètre : le rendu (→ `RND-AN-08`), les formats d'échange (→ `RND-Q-106`), le rig (→ `RND-Q-103`).

## 2. Ce que la recherche et l'architecture demandent déjà

[FAIT] `RND-AN-06` propose un modèle temporel **propre à MIRACraft** : temps en secondes
**rationnelles** (numérateur/dénominateur), cadence de projet rationnelle (`24000/1001` ou `24/1`),
quatre temps distincts (scène, montage, source, lecture), hiérarchie de nœuds temporels sans état
et indépendante de la cadence d'échantillonnage, interpolation portée par le **segment** avec
poignées normalisées, rotations à tours explicites, vitesse nulle et négative, rendu hors ligne
**sans horloge système** (SRC-072, SRC-073).

[FAIT] L'architecture V1.7 est du même côté. La spec 54 dit que « le modèle de film et la timeline
sont des objets natifs MIRACraft. Un outil externe peut exécuter une partie du travail, mais ne doit
pas devenir la source de vérité du projet sans décision spécifique », et que « PixiJS ne fournit pas
à lui seul une timeline de production, un système de rig complet, le modèle de film ou l'éditeur
visuel » (spec 54 §4–6). La spec 09 range `Timeline`, `Track`, `Keyframe` parmi les sous-systèmes
du moteur d'animation.

[PROPOSITION] Les deux convergent : **la timeline n'est pas une brique qu'on achète, c'est un des
objets natifs du produit**. La seule vraie question est donc : *quelle brique libre peut fournir
l'évaluation temporelle à l'intérieur de ce modèle natif ?*

## 3. Ce que contient réellement le dépôt

[FAIT] Au 2026-12-14 (`2d44136`, après `RND-PL-03`) :

- **aucun code d'animation** : `src/` ne contient **aucune** implémentation de timeline ni de
  keyframe — les 7 occurrences de « timeline » sont dans `creation-types.json` (qui déclare
  l'éditeur `timeline`) et dans `src/types.ts` (`editor.kind: 'canvas' | 'timeline'`) ; les 6
  occurrences de « keyframe » sont de la même nature (registre de types de création) ;
- **aucune arithmétique rationnelle** : `BigInt` apparaît **0 fois** dans `src/` ;
- **une seule brique de rendu installée** : `three` (MIT) — `pixi.js`, `lottie-web`, `motion`,
  `animejs`, `gsap`, `@theatre/core`, `remotion` ne figurent **pas** dans `package.json` ;
- **15 dépendances de production** directes, toutes permissives (→ `RND-PL-03`), dont `zod`
  3.25.76, `react` 19, `zustand` 5 ; 18 dépendances de développement ; `node --test` comme
  exécuteur ; `src/` : 25 fichiers de test et **166 appels `test(`** (plus 5 `it(`).

[PROPOSITION] La décision `RND-Q-121` n'est donc **pas contrainte par un code existant** : rien
d'animation n'est écrit, aucune brique temporelle n'est installée. Le choix se fait sur le coût et
sur ce que le modèle doit garantir.

## 4. Les briques libres qui offrent une timeline

[FAIT] Relevé sur le registre npm le 2026-12-14 (métadonnées **et** dates de publication) (SRC-077) :

| Brique | Version | Licence | Dernière publication | Ce qu'elle apporte | Ce qu'elle ne donne pas |
|---|---|---|---|---|---|
| `motion` | 15.0.2 | MIT | 2026-12-08 | API déclarative moderne, performances | Pas de timeline éditable sérialisable |
| `animejs` | 5.0.1 | MIT | 2026-12-08 | Léger, timelines simples | Portée limitée (pas de hiérarchie sans état) |
| `@theatre/core` | 0.7.2 | Apache-2.0 | **2024-05-19** | Seule timeline ouverte sérialisable JSON | Écosystème restreint, **31 mois sans publication** |
| `@theatre/studio` | 0.7.2 | **AGPL-3.0-only** | 2024-05-19 | L'éditeur visuel | **AGPL** — incompatible avec la politique permissive (`RND-PL-03`) |
| `gsap` | 3.15.1 | « Standard no charge » | — | Timeline complète | **Non libre** — exclu par `RND-PL-03` |
| `remotion` | 4.0.549 | Licence à paliers | — | Vidéo par composition React | **Non libre** — exclu par `RND-PL-03` |

[PROPOSITION] Un constat se dégage : **la seule brique libre qui ait un vrai modèle de timeline
(`@theatre/core`) n'a pas eu de publication depuis mai 2024, et son éditeur est AGPL**. Les deux
briques MIT activement maintenues (`motion`, `animejs`) sont des bibliothèques d'exécution
déclaratives, pas des modèles de données temporels sérialisables : elles **ne fournissent pas** le
temps rationnel, les quatre temps, la hiérarchie sans état ni l'indépendance à la cadence que
`RND-AN-06` exige.

## 5. Le coût d'un moteur propre, chiffré à partir de ce qui existe

[PRATIQUE] Le dépôt donne un point de comparaison réel : les trois documents de la V1. Les modules
`src/studio/brand-system.ts` (426 lignes), `src/product-studio/product-model.ts` (701 lignes) et
`src/workspace/revision-store.ts` (283 lignes), avec leurs fichiers de test (25 fichiers, 166
`test(`), montrent ce que coûte en discipline un module de données validé par Zod et testé.

| Lot | Contenu | Estimation | Base de comparaison |
|---|---|---|---|
| **T1 — arithmétique rationnelle** | `Rational` (num/den entiers), normalisation PGCD, addition, multiplication, comparaison, conversion en images ; `BigInt` pour ne pas déborder | **~100–150 lignes** + ~20 tests | Plus petit que `brand-system.ts` ; arithmétique pure, sans I/O |
| **T2 — modèle et schéma** | `TimelineV1` Zod : cadence rationnelle de projet, pistes, clips (plage source + plage montage + `rate`), keyframes à interpolation **par segment**, rotations à tours explicites, vitesse nulle/négative | **~250–350 lignes** + ~40 tests | Même ordre que `brand-system.ts` (426 l.) |
| **T3 — évaluation** | fonction pure `evaluer(t)` : hiérarchie `delay/speed/iterations/direction/fill`, interpolation `hold/linear/bezier/steps`, sans état, sans horloge système ; test de parité 24 vs 60 fps | **~200–300 lignes** + ~30 tests | Ordonne comme `revision-store.ts` |
| **T4 — UI minimale** | inspection et édition textuelle/panneau : lire la timeline, poser une keyframe | **hors moteur** — ~200 lignes d'interface | Le chrome `timeline` existe déjà dans le registre de types |
| **Total moteur (T1–T3)** | | **~550–800 lignes**, **~90 tests**, **zéro dépendance nouvelle** | |

[PROPOSITION] Le moteur temporel propre **ne coûte aucune dépendance** : seulement des lignes et
des tests. Ce n'est pas un chantier hors de proportion avec ce que la V1 a déjà produit — c'est de
l'ordre d'**un seul** des trois modules existants, avec la différence qu'il est **plus testable**
(arithmétique pure, fonctions sans état).

[PROPOSITION] L'option GSAP aurait coûté moins de lignes mais **le prix de la licence** : les
conditions d'usage commercial restent à interpréter, l'étude `RND-PL-03` a relevé qu'il n'y a même
pas de fichier de licence dans le paquet. Et GSAP, par lui-même, **n'apporte toujours pas** le
temps rationnel ni les quatre temps : il faudrait de toute façon écrire le modèle au-dessus.

## 6. Les trois options, chiffrées

| Option | Ce qu'on écrit | Dépendance | Licence | Risque principal |
|---|---|---|---|---|
| **A — moteur propre complet** | T1 + T2 + T3 (~550–800 l., ~90 tests) | **aucune** | permissive (le code est à nous) | coût initial ; il faut le tester |
| **B — `motion` / `animejs` comme évaluateur** | le modèle T1+T2 reste propre ; la brique ne fait que l'échantillonnage | MIT | permissive | ces briques n'ont **pas** de modèle sérialisable : on n'économise presque rien, et on garde la dépendance |
| **C — `@theatre/core` comme modèle** | adopter sa timeline sérialisable | Apache-2.0 | permissive | **gelée depuis mai 2024** ; son éditeur `@theatre/studio` est **AGPL** ; son modèle ne porte ni le temps rationnel ni les quatre temps |

[PROPOSITION] **L'option C est la plus tentante et la plus risquée** : elle apporte une timeline
sérialisable, mais elle est gelée, elle tire un éditeur AGPL, et elle ne satisfait pas les critères
`RND-AN-06-C01`, `C02`, `C03` ni `C05`. **L'option B n'économise presque rien** : les briques MIT
n'exposent pas de modèle temporel, il faudrait quand même écrire T1 et T2, et l'évaluation T3 est
le lot le plus simple.

## 7. Ce que cette étude recommande

[PROPOSITION] **Option A : écrire le moteur temporel propre**, en trois lots dans cet ordre
(T1 arithmétique → T2 schéma → T3 évaluation), **sans aucune dépendance nouvelle**, en s'appuyant
sur les critères `RND-AN-06-C01…C08` comme cahier de recette.

1. **T1 d'abord** : l'arithmétique rationnelle est la fondation de tout le reste et la seule partie
   qui ne peut pas être ajoutée après coup sans réécrire le modèle.
2. **Le schéma `TimelineV1` reste hors du temps réel** : aucune horloge, aucun `requestAnimationFrame`
   dans T1–T3 (critère `RND-AN-06-C08`) ; l'aperçu vit dans une couche séparée.
3. **Rien n'est perdu si GSAP est un jour ré-autorisé** : le modèle propre reste la source de
   vérité, une brique d'exécution pourra toujours venir s'y brancher — c'est ce que dit la spec 54.
4. **`@theatre/core` reste une référence à lire**, pas une dépendance à prendre : son modèle JSON
   sérialisable est un bon croquis de ce que T2 doit produire.

C'est la réponse au « à quel coût » de `RND-Q-121` : **~550–800 lignes et ~90 tests, zéro
dépendance, zéro licence à négocier**, pour un moteur qui satisfait les huit critères de `RND-AN-06`
que ni GSAP ni `@theatre/core` ne couvrent.

## 8. Ce que cette étude ne prouve pas

- **Aucune ligne de moteur n'est écrite** : les estimations sont des ordres de grandeur tirés de la
  taille des modules V1 voisins (426, 701, 283 lignes), pas d'une mesure.
- Le coût de l'arithmétique rationnelle sur des milliers de keyframes n'est pas mesuré
  (`RND-AN-06` le disait déjà).
- Les briques ont été relevées dans les **métadonnées** du registre npm (licence, date) ; seul GSAP
  a eu son texte lu (→ `RND-PL-03`, SRC-076).
- Les alternatives hors npm (moteurs natifs, WASM) ne sont pas inventoriées ici.
- L'option « acheter une licence GSAP » n'est pas chiffrée : aucun tarif public n'a été consulté.

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-PL-04-C01` | Aucune brique temporelle externe (GSAP, Remotion, `@theatre/*`) n'entre dans `package.json` | Revue de dépendances |
| `RND-PL-04-C02` | Le module d'arithmétique rationnelle n'importe ni horloge, ni DOM, ni `requestAnimationFrame` | Analyse des imports |
| `RND-PL-04-C03` | Une même séquence évaluée à 24 et à 60 images produit les mêmes temps | Test de parité |
| `RND-PL-04-C04` | Le schéma `TimelineV1` valide une cadence `24000/1001` sans flottant | Test de schéma |

## 10. Questions ouvertes

- `RND-Q-121` — **instruite, pas tranchée** : la réponse recommandée est l'option A (moteur propre,
  zéro dépendance, ~550–800 lignes). La décision reste au porteur.
- `RND-Q-129` (nouvelle) : le lot T1 (arithmétique rationnelle) doit-il être un module partagé
  réutilisable par les trois studios (cadence vidéo, unités typographiques), ou rester privé à
  l'Animation ?
- `RND-Q-107` et `RND-Q-108` restent ouvertes et bloquent T2 : vitesse variable en V1, profondeur
  de la hiérarchie temporelle.

## 11. Journal des changements

| Date | Version | Changement |
|---|---|---|
| 2026-12-14 | 0.1 | Création. Instruction de `RND-Q-121` : aucune brique libre ne satisfait le modèle exigé ; recommandation d'un moteur propre en trois lots, zéro dépendance. |
