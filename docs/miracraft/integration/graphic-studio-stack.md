# Pile technologique Graphic Studio — décisions, pas catalogue

**Date :** 2026-12-12
**Statut :** proposition soumise au propriétaire — ne vaut pas décision
**Cible associée :** [graphic-studio-target.md](graphic-studio-target.md) (31 capacités, 8 livrables)
**Mesure associée :** `src/studio/graphic-stack.ts` + `src/studio/graphic-stack.test.ts`, exécutés par `npm test`

> **Mise à jour du 2026-12-12 — ADR-039 accepté.** `fontkit`, `subset-font`, `@resvg/resvg-js` et
> `pdfkit` sont **supersédés** : Skia mesure, sous-ensemble les polices, rastérise et émet le PDF.
> Seuls `sharp` (ingestion) et `hyphen` (césure) restent, plus `lcms-wasm` (CMJN). Les lignes
> ci-dessous sont conservées comme trace du raisonnement, pas comme état de la pile ; l'état
> courant est `graphic-stack.ts` (`decision: 'engine'` / `'superseded'`).

---

## 1. Ce que cette revue remplace

L'inventaire précédent listait 115 outils avec trois verdicts. Il était inutilisable pour décider :
aucune ligne ne disait *quelle capacité du produit* la brique sert, ni *ce qu'on refuse de lui
déléguer*, ni *comment on saura qu'elle a apporté quelque chose*.

Ici, chaque ligne répond à une capacité de `graphic-capability.ts`, et le test vérifie trois
invariants :

1. **toute capacité P0 a une décision** — aucune n'est laissée « à voir plus tard » ;
2. **toute brique adoptée est datée et licite** — version épinglable, licence dans la politique,
   pas un bundle WASM ;
3. **aucune dépendance d'exécution n'entre sans verdict écrit** — c'est ce qui empêche un agent
   d'ajouter 40 paquets pour « couvrir le sujet ».

## 2. Verdict en une phrase

**Zéro WASM, deux dépendances navigateur, quatre dépendances serveur, deux dépendances à retirer.**
Le reste — 22 capacités sur 31 — est écrit dans le dépôt, parce que c'est le document et ses règles
qui font la valeur, pas la bibliothèque.

```
Pile Graphic : 31/31 capacités tranchées · 22 maison · 6 briques adoptées
               (2 navigateur, 4 serveur, 0 sidecar) · 4 reportées
À retirer : @grida/canvas-wasm, three
```

## 3. Les six briques adoptées

Versions et licences relevées sur `registry.npmjs.org`.

| Capacité servie | Paquet | Version | Licence | Mode | Poids | Pourquoi celle-ci |
|---|---|---|---|---|---|---|
| `type.paragraph` | `fontkit` | 3.1.1 | MIT | navigateur | 1,0 Mo | mesure réelle des glyphes (largeur, crénage) sans navigateur : c'est la seule façon de garantir « le texte ne déborde pas » côté agent et côté serveur |
| `type.paragraph` | `hyphen` | 1.14.1 | ISC | navigateur | 40 Ko | motifs de césure TeX maintenus (2026-01) ; remplace `hypher`, mort depuis 2016 |
| `type.embed` | `subset-font` | 2.10.0 | BSD-3-Clause | serveur | 27 Ko | sous-ensemble de police pour l'export : un PDF imprimeur ne doit dépendre des polices de personne |
| `pixel.import` | `sharp` | 0.35.6 | Apache-2.0 | serveur | 0,9 Mo | orientation EXIF, conversion ICC, redimensionnement — ce qu'un data-URL brut ne fait pas. ⚠️ libvips embarqué en **LGPL-2.1** : notice + bibliothèque remplaçable (déjà couvert par la politique SBOM du dépôt) |
| `out.raster` | `@resvg/resvg-js` | 2.6.2 | MPL-2.0 | serveur | 43 Ko + binaire | SVG → PNG sans navigateur, donc déterministe et utilisable par un agent. Dernière publication 2024-03 : stable mais **à épingler et surveiller** |
| `out.pdfx` | `pdfkit` | 0.21.0 | MIT | serveur | 4,7 Mo | génération active (2026-11), embarquement de polices, injection d'objets bas niveau (OutputIntent, XMP) |

Deux conséquences directes :

- **Rien dans le navigateur ne grossit de plus de 1,1 Mo**, et aucune seconde moteur de rendu
  n'entre : le SVG reste le rendu unique, le serveur ne fait que le transformer.
- **`pdf-lib` est écarté** malgré une API plus agréable : dernière publication 2021. On ne bâtit
  pas l'impression d'un produit sur une bibliothèque qui n'a pas bougé depuis quatre ans.

## 4. Ce qui s'écrit dans le dépôt (22 capacités)

Écrire plutôt qu'intégrer n'est pas de l'orgueil : c'est la seule façon de garder le document
éditable, déterministe et lisible par l'agent.

| Domaine | Pourquoi maison |
|---|---|
| Transformations, opacité, dégradés | Déjà isolés dans `graphic-render.ts` et prouvés par test. Une brique apporterait son modèle d'objet. |
| Bézier, masques, groupes, contour | Le format de chemin SVG est un standard ouvert ; le travail est l'édition, pas la géométrie. |
| Annuler/rétablir | Un journal d'opérations qui connaît nos opérations métier ; aucun paquet ne peut le faire. |
| Ajustement du texte | Règle produit (réduire puis refuser explicitement), donc déterministe et testée. |
| Réglages photo, recadrage, masque | Ce sont des **données du document** appliquées au rendu, pas des pixels écrasés. |
| Fond perdu, repères, garde 300 dpi | Contrat d'impression du produit : une option de bibliothèque ne décide pas de la sécurité d'un fichier. |
| Un document → plusieurs formats | Ancrages relatifs : aucune brique externe ne peut décider de notre mise en page. |

## 5. Refus structurants (à ne pas rouvrir tous les trois mois)

| Brique | Raison du refus |
|---|---|
| `fabric` (7.4.0, MIT, 21 Mo) | Impose son modèle d'objet : le document MIRACraft cesserait d'être le contrat, et l'export deviendrait tributaire de sa sérialisation. |
| `canvaskit-wasm` (0.42.0, BSD-3, 25 Mo) | Bundle Skia : contredit le budget produit et l'esprit « document structuré » d'ADR-037. Reste l'option de repli chiffrée de la cible (§6). |
| `@grida/canvas-wasm` (0.91.0-**canary**.22, 17,6 Mo) | Un canal canary n'est pas une dépendance de production. Déjà installé sans usage : **à retirer**. |
| `ghostscript`, `mupdf` | AGPL : interdits de liaison avec un produit propriétaire. |
| `pngquant-bin` (9.0.0) | GPL-3.0+. |
| `potrace` (npm 2.1.8, 2020) | GPL-2.0 et abandonné : CLI isolé ou rien. |
| `hypher` (2016) | Mort ; `hyphen` le remplace. |
| `paper.js`, `svg.js`, `konva` | Doublons du rendu React/SVG, sans gain sur l'édition. |

## 6. Reportés, avec leur condition de retour

| Brique | Capacité | Condition de retour |
|---|---|---|
| `martinez-polygon-clipping` (MIT, 2026-11) | `vector.boolean` | après `vector.bezier` (M1), si les booléens maison coûtent plus qu'ils ne rapportent |
| `harfbuzzjs` (MIT, 1,3 Mo) | shaping arabe/indien | quand un livrable en a réellement besoin |
| `svgo` (MIT, 2026-08) | `out.svg` | si le poids d'export devient un problème **mesuré** |
| `rembg` (MIT, 2.0.92) | `pixel.cutout` | après M3, en sidecar Python à contrat JSON |
| `playwright-core` (déjà devDependency) | parité de rendu | reste en test, jamais en production |
| `typst` / `weasyprint` | mise en page de livre | si `book` devient un livrable réel ; sinon hors périmètre |

## 7. Effet sur `package.json`

Deux dépendances d'exécution sont déclarées **sans justification produit** et pèsent lourd :

- `@grida/canvas-wasm` — 17,6 Mo installés, aucune route ne l'utilise, canal canary.
- `three` — 24 Mo installés, utilisé seulement par `ButterflyDemo`, qui n'est lui-même importé
  nulle part. C'est un reste de démonstration, pas une capacité.

Les retirer est un gain net de surface d'attaque et de temps d'installation. Je ne l'ai pas fait
dans cette passe : supprimer la démo est un choix produit, pas une décision technique. `nanoid`
est également un candidat au retrait (doublon possible avec `newId` du socle).

## 8. Ce que le test empêche désormais

`graphic-stack.test.ts` échoue si :

- une capacité P0 n'a pas de décision technologique ;
- une brique adoptée n'a pas de version, ou une licence hors politique, ou est un bundle WASM ;
- le budget navigateur (2 dépendances) est dépassé ;
- une dépendance de `package.json` n'a pas de verdict écrit dans `RUNTIME_DEPENDENCIES` ;
- un verdict documenté concerne un paquet qui n'est plus installé ;
- un refus structurant disparaît sans raison.

Autrement dit : **la pile ne peut plus grossir par accident**. C'est exactement le défaut reproché
aux livraisons précédentes.

## 9. Ce qui reste à trancher

1. Le retrait effectif de `three` et `@grida/canvas-wasm` (et de la démo `ButterflyDemo`).
2. L'ordre d'entrée : `fontkit` + `hyphen` d'abord (M2, typographie), ou `sharp` + `resvg` d'abord
   (M3, sortie) ? La cible recommande M1 (noyau vectoriel, aucune dépendance) puis M2.
3. L'acceptation de la licence **MPL-2.0** de `resvg` et de la **LGPL-2.1** transitive de libvips
   (via `sharp`) : conforme à la politique actuelle du dépôt, mais c'est une décision juridique.
4. Le sort du gateway WASM existant (`src/engines/wasm/`) : le garder comme couture pour l'option
   Skia, ou le retirer avec `@grida/canvas-wasm`.
