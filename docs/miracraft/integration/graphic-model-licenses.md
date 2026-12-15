# Licences des modèles hors boucle — la licence du code n'est pas celle des poids

**Date :** 2026-12-12
**Statut :** registre appliqué par test — aucun modèle n'est approuvé à ce jour
**Registre :** `src/studio/graphic-models.ts` + `graphic-models.test.ts`
**Décision moteur :** [ADR-039](../architecture/v1.7/adr/ADR-039.md)
**Boîte à outils :** [graphic-studio-toolbox.md](graphic-studio-toolbox.md)

---

## 1. Le défaut que cette passe corrige

Le test de pile vérifiait des `package.json`. Il ne pouvait pas voir qu'un paquet MIT télécharge à
l'exécution un fichier ONNX sous une autre licence. `rembg` est MIT ; le modèle qu'il tire par
défaut ne l'est pas forcément. Livrer `rembg` avec sa notice MIT ne règle donc rien.

Désormais, un modèle n'existe dans le produit que s'il déclare **quatre choses** : licence du code,
licence des poids, provenance des données, et empreinte SHA-256 du fichier réellement chargé.

## 2. État vérifié

| Modèle | Tâche | Licence du code | **Licence des poids** | Données | État |
|---|---|---|---|---|---|
| BiRefNet general | détourage | MIT | MIT | DIS5K (usage recherche) | **bloqué** |
| RMBG 2.0 (Bria) | détourage | — | **CC BY-NC 4.0** | propriétaire Bria | **rejeté** |
| U-2-Net | détourage | Apache-2.0 | Apache-2.0 | DUTS | à épingler |
| MODNet | détourage (portrait) | Apache-2.0 | Apache-2.0 | portraits publics | à épingler |
| Real-ESRGAN x4 v3 | agrandissement | BSD-3-Clause | BSD-3-Clause | DF2K + OST | à épingler |
| Variantes ESRGAN communautaires | agrandissement | variable | **CC-BY-NC-SA-4.0** | variable | **rejeté** |
| LaMa (`big-lama`) | effacement | Apache-2.0 | Apache-2.0 (déclarée, sans fichier LICENSE) | Places2 | **bloqué** |
| MI-GAN | effacement | MIT | non déclarée | Places2 | **bloqué** |
| VTracer | vectorisation | MIT OR Apache-2.0 | **aucun poids** (algorithme) | sans objet | à épingler |
| CLIP ViT-L/14 | similarité de références | MIT | MIT | paires web public | à épingler |

**Aucun modèle n'est `approved`** : approuver exige une empreinte SHA-256, et aucune n'a encore été
relevée. C'est l'état honnête, et le test l'exige — un modèle approuvé sans empreinte fait échouer
la CI.

## 3. Corrections apportées aux affirmations de la recherche

Quatre points ont été vérifiés directement ; trois étaient inexacts, un était juste.

| Affirmation | Vérification | Verdict |
|---|---|---|
| « La licence MIT lue concerne un **fork** (`@julusian/skia-canvas`), l'amont reste à confirmer » | `api.github.com/repos/samizdatco/skia-canvas` → **MIT**, 2 637 ★, push 2026-12-02 ; le paquet npm `skia-canvas@4.0.2` déclare MIT et pointe vers ce dépôt | **inexact** : l'amont est MIT, aucun fork en cause |
| « `lcms-wasm` : la fiche npm indique 1.0.3, à vérifier » | `registry.npmjs.org/lcms-wasm` → **latest 1.0.5**, MIT, publié 2025-01-08 | **inexact** : la 1.0.5 est bien publiée |
| « `@visioncortex/vtracer` est en 1.0.0-**alpha**.3, épingler la 0.6.x » | `registry.npmjs.org` → **1.0.0 stable**, publié 2026-11-30, MIT OR Apache-2.0 | **inexact** : la réserve « alpha » ne tient plus |
| « Le PDF de Skia serait en RVB, sans OutputIntent — non vérifié » | PDF produit par `skia-canvas` : `/DeviceRGB` **présent** ; `/DeviceCMYK`, `/ICCBased`, `/CalRGB` et `OutputIntent` **absents** | **confirmé par la mesure** |

Le point sur le PDF est le plus important : il **invalide une conséquence de mon propre ADR-039**.
Skia produit un PDF vectoriel propre, mais en RVB. La chaîne CMJN demande LittleCMS **et** un
rédacteur PDF capable d'écrire `DeviceCMYK` + `OutputIntent` — donc une brique supplémentaire en
phase 3, et `pdfkit` peut revenir pour ce seul usage. L'ADR a été amendé en conséquence.

## 4. Décisions prises dans le code

1. **Registre de modèles** (`graphic-models.ts`) : licence de poids, provenance des données,
   empreinte, état. Le test refuse un modèle sans licence de poids, et un `approved`sans SHA-256.
2. **Aucun modèle par défaut.** RMBG 2.0 (CC BY-NC) est explicitement **rejeté** ; `u2net`
   (Apache-2.0) est le repli libre déclaré. Le produit ne doit jamais laisser une bibliothèque
   choisir son modèle à notre place.
3. **Repli obligatoire** : chaque outil hors boucle qui dépend d'un modèle non approuvé déclare ce
   qui reste possible sans lui. Détourage → masque peint à la main ; agrandissement →
   redimensionnement signalé ; effacement → outil désactivé, le reste du studio fonctionne.
4. **Épinglage par empreinte** : `pinnedSha256`, pas par nom. Un nom peut pointer vers un autre
   fichier ; une empreinte non.

## 5. Ce qui reste ouvert

- **Profils ICC redistribuables.** C'est le trou qui bloque tout l'axe couleur : LittleCMS ne
  fournit aucun profil (licences ECI), et sans profil CMJN on ne peut pas prétendre convertir. Il
  faut un inventaire des profils qu'on a le droit de livrer — et c'est un préalable à la phase 3.
- **Décision juridique sur BiRefNet et LaMa.** Poids permissifs, données d'entraînement restreintes.
  Ce n'est pas un avis juridique : c'est une question à trancher par écrit, comme la LGPL de libvips.
- **Maintenance de `lcms-wasm`.** Faible activité et deux contributeurs. Je garde le paquet en
  appliquant un critère écrit, pas une intuition : **un enrobage fin d'une bibliothèque C stable
  n'est pas jugé sur son activité, contrairement à une bibliothèque qui porte de la logique
  métier** (c'est ce qui distinguait `pdf-lib`, dont la logique d'écriture PDF est précisément ce
  qui a vieilli).
- **WASM côté serveur.** La règle « zéro WASM » portait sur le **bundle navigateur**. `vtracer` en
  WASM côté node n'est pas exclu, mais doit être écrit explicitement dans la boîte à outils pour
  qu'aucun lecteur — ni un test — n'y voie une contradiction.

## 6. Priorité de la suite

1. **Test de parité d'abord.** Toute la valeur d'ADR-039 tient à « un moteur, deux surfaces ». Si la
   parité navigateur/serveur échoue, la décision moteur doit être rouverte — donc c'est ce qui
   conditionne le reste. Sans lui, aucun autre axe n'est prioritaire.
2. **Profils ICC ensuite**, parce que sans eux la couleur est une promesse vide.
3. **Typographie en dernier** : le risque est le plus faible, SkParagraph est déjà mesuré
   (1 976 px de ligne sur 2 000) et aucune question de licence ne se pose.
