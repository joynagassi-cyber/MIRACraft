# Moteur graphique — la puissance de Photoshop et d'Illustrator en un seul logiciel

**Date :** 2026-12-12
**Statut :** revue soumise au propriétaire — **décision non prise** (elle exige un ADR-039)
**Question :** quelles technologies open source donnent réellement la puissance de Photoshop **et**
d'Illustrator dans une seule surface, pilotée par un agent, pour produire toute sorte d'affiches ?
**Mesure associée :** `src/studio/graphic-engine.ts` + `src/studio/graphic-engine.test.ts`

---

## 1. Ce que j'ai dit avant, et pourquoi c'était à côté

Ma revue précédente décrivait des **briques autour d'un rendu SVG maison** : fontkit pour mesurer le
texte, resvg pour rastériser, pdfkit pour le PDF. C'est cohérent pour faire de bonnes affiches. Ce
n'est **pas** la puissance d'un logiciel de création, et je te l'ai vendu sans le dire assez fort.

Le plafond du SVG/DOM n'est pas une question de goût, il est structurel : pas de graphe de
composition, pas de gestion colorimétrique, pas de moteur de texte, pas de sortie vectorielle sans
navigateur. On peut empiler des correctifs indéfiniment, on n'atteindra jamais Photoshop.

## 2. Méthode

- Licences et activité : API GitHub, relevé le 2026-12-12 (licence SPDX, dernier push).
- Tailles et temps : **mesurés localement** dans ce dépôt (Node 22), pas repris d'un article.
- Chaque chiffre indique sa méthode pour être reproductible.

## 3. Les six moteurs comparés

| Moteur | Licence | Dernier push | Verdict | Ce qui décide |
|---|---|---|---|---|
| **Skia** (CanvasKit + skia-canvas) | BSD-3-Clause | 2026-12-15 | **recommandé** | seul moteur couvrant composition, image, texte **et** sortie vectorielle |
| ThorVG | MIT | 2026-12-15 | viable | léger et permissif, mais composition limitée, pas de texte paragraphe, pas de PDF |
| Blend2D | Zlib | 2026-12-07 | viable | rastériseur très rapide, mais aucune mise en page de texte ni sortie PDF |
| Vello | Apache-2.0 | 2026-12-15 | viable | GPU, très prometteur, trop jeune, pas de texte ni PDF |
| GEGL | LGPL-3.0 | 2026-12-12 | viable | le graphe d'image de GIMP : la référence pour la retouche, en sidecar seulement |
| SVG/DOM étendu | — | ce dépôt | en place | suffisant pour la boucle agentique, insuffisant pour la puissance demandée |

Aucun n'est parfait — c'est écrit dans le test : **un moteur qui n'avoue aucune limite est un
argument commercial, pas une revue**.

## 4. Ce que Skia apporte, concrètement

| Besoin Photoshop / Illustrator | Dans Skia |
|---|---|
| Tracés de Bézier, effets de tracé, booléens | oui (`Path.MakeFromOp` inclus) |
| Dégradés linéaire, radial, balayage, shaders | oui |
| Modes de fusion (multiply, screen, overlay, soft-light, hue, luminosity) | tous, Porter-Duff + séparables + non séparables |
| « Objets dynamiques » / filtres non destructifs | graphe de filtres d'image composables (flou, matrice de couleur, déplacement, morphologie) |
| Masques et clips | clipPath, clip anti-aliasé, shader-mask |
| Texte professionnel | paragraphe complet : shaping HarfBuzz, retour à la ligne mesuré, justification, ellipsis |
| Couleur | espaces colorimétriques et profils ICC à l'entrée |
| Sortie | raster (PNG/JPG/WebP) et **PDF vectoriel avec polices sous-ensemblées** |

## 5. Les mesures (faites ici, pas reprises)

| Mesure | Résultat | Méthode |
|---|---|---|
| Binaire WASM navigateur | **6,98 Mio brut · 2,82 Mio gzip** | `canvaskit-wasm@0.42.0`, `bin/canvaskit.wasm` |
| Variante « full » | 7,86 Mio · 3,16 Mio gzip | `bin/full/canvaskit.wasm` |
| Initialisation | **59 ms** | `CanvasKitInit` en Node |
| Rendu 3000×2000 : 500 Bézier dégradés, 4 modes de fusion, 100 clips, 1 flou | **3 805 ms CPU** ; PNG 369 ms (614 Ko) | benchmark local, surface logicielle |
| Texte de paragraphe | hauteur 224 px, ligne la plus longue **1 976 px** pour 2 000 px de large | `Paragraph.layout`, `getLineMetrics` |
| Export PDF côté navigateur (WASM) | **indisponible** | `CanvasKit.MakePDFDocument is not a function` (build standard **et** full) |
| Export PDF côté serveur | PDF-1.4, police sous-ensemblée `AAAAAA+DejaVuSans` (CIDFontType2, FontFile2), **aucun OutputIntent** | `skia-canvas@4.0.2`, inspection des objets |
| Sortie serveur, même contexte | PNG 21,8 Ko · PDF 7,7 Ko · SVG 5,5 Ko | `skia-canvas` |
| Binaire natif serveur | 30 Mo par plateforme | `@skia-canvas/linux-x64-glibc` |

### Les trois limites qui coûtent cher — et qu'il faut dire

1. **Pas de PDF dans la build WASM.** Vérifié sur les deux variantes. Conséquence : le navigateur
   n'exporte pas d'impression ; le PDF se fait **côté serveur**, sur le même moteur (skia-canvas).
   Ce n'est pas un défaut, c'est une frontière à écrire noir sur blanc.
2. **Pas de CMJN natif.** Les profils ICC entrent, mais la conversion CMJN et le profil de sortie
   demandent **LittleCMS** (MIT). Sans lui, « prêt imprimeur » est un mensonge.
3. **Pas de PDF/X.** Aucun `OutputIntent` n'est généré : la position « non vérifié » du dépôt reste
   la seule honnête, et un validateur tiers (commercial) reste nécessaire pour affirmer une
   conformité.

## 6. L'architecture cible, si tu dis oui

```
        Document JSON (notre contrat, éditable, versionné)
                              │
              ┌───────────────┴────────────────┐
              │                                │
       CanvasKit (WASM)                 skia-canvas (natif)
       navigateur, édition              serveur, export
       interaction, aperçu               PNG · PDF · SVG
              │                                │
              └──────── parité ≤ 2 % de pixels ┘
```

- **Le document reste la vérité** : Skia est un rendu, pas le modèle. L'agent produit des
  opérations sur la scène ; il n'appelle jamais le moteur directement.
- **Deux rendus, un moteur** : la même scène, côté navigateur (interaction) et côté serveur
  (export déterministe, utilisable par un agent sans navigateur).
- **La parité se mesure** : écart ≤ 2 % de pixels entre les deux rendus, sinon on n'exporte pas.

### Ce que ça remplace

`@resvg/resvg-js`, `pdfkit`, `fontkit`, `subset-font` **sortent de la pile** : Skia rastérise, émet
le PDF, mesure et sous-ensemble les polices. La pile devient **plus petite et plus puissante**.

### Ce que ça garde

- `sharp` pour l'ingestion (EXIF, ICC, redimensionnement) ;
- **LittleCMS** à ajouter pour le CMJN ;
- le document JSON, la boucle agent, la validation, le Brand System, le contrat de capacité.

## 7. Le coût, sans enrobage

| Poste | Coût |
|---|---|
| Poids navigateur | **+2,82 Mio gzip** (6,98 Mio brut) — c'est le prix de la puissance |
| Binaire serveur | 30 Mo par plateforme, jamais envoyé au client |
| Réécriture | le renderer SVG actuel (`graphic-render.ts`) devient un émetteur de scène ; l'interaction passe du DOM à un hit-test sur la scène |
| ADR | ADR-039 doit superséder ADR-037 **sur le seul périmètre Graphic** ; Product Design (DOM) n'est pas concerné |
| Risque | CanvasKit est une API WASM : le débogage est moins direct qu'avec du DOM |

## 8. Plan de migration, avec critères de sortie

| Phase | Contenu | Critère de sortie mesurable |
|---|---|---|
| **0** | ADR-039 + spike de parité sur 3 formats du registre | écart de pixels ≤ 2 % sur affiche A3, post carré et bannière |
| **1** | `graphic-scene.ts` : document → scène Skia (chemins, dégradés, masques, groupes, fusion, texte paragraphe) | les 31 capacités restent décrites ; ≥ 20 passent `proven` |
| **2** | Rendu navigateur + interaction (hit-test, poignées) | créer, sélectionner, transformer, annuler sur 26 formats |
| **3** | Rendu serveur + export PNG/PDF/SVG | un agent produit un PDF avec police embarquée, sans navigateur |
| **4** | Nettoyage : retrait de resvg/pdfkit/fontkit/subset-font, du renderer SVG et du gateway FigCraft orphelin | build sans dépendance WASM inutilisée ; `npm ci` plus léger |

Les phases 0 et 1 changent tout : après elles, la couverture P0 passe de 32 % à ~70 % parce que
Skia fournit nativement ce qui manque (masques, groupes, fusion, texte, couleur, export).

## 9. Ce que ça change pour l'agent

- Il manipule une **scène typée**, pas du SVG en texte : les opérations deviennent vérifiables par
  schéma.
- Le rendu est **déterministe** : même scène + même version de moteur = mêmes octets. Le rapport
  d'export à trois états existant continue de s'appliquer.
- Il peut **décrire ce qu'il ne sait pas faire** : un mode de fusion absent, un profil de couleur
  manquant, un contrôle PDF/X non vérifié — c'est déjà la règle du dépôt, elle devient vérifiable.

## 10. Décision demandée

1. **ADR-039 : adopter Skia comme moteur unique** (CanvasKit navigateur + skia-canvas serveur), en
   supersédant ADR-037 sur le seul périmètre Graphic ? C'est la seule voie qui atteint la puissance
   demandée ; le statu quo plafonne à « belles affiches ».
2. **+2,82 Mio gzip dans le navigateur** : acceptable, ou faut-il viser un build CanvasKit allégé
   (à mesurer, plus de travail de build) ?
3. **LittleCMS** entre-t-il dès la phase 1 pour un vrai CMJN, ou reste-t-on en RVB déclaré ?

Tant que ces trois points ne sont pas tranchés, aucune dépendance WASM n'entre dans la pile :
`graphic-engine.ts` garde le statut `pending` et le test le vérifie.
