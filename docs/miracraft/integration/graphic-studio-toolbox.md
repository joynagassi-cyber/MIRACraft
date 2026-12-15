# La boîte à outils du designer, et comment elle se coordonne

**Date :** 2026-12-12
**Statut :** proposition d'exécution — le moteur est décidé (ADR-039), les outils sont à brancher
**Moteur :** [ADR-039](../architecture/v1.7/adr/ADR-039.md) — Skia (CanvasKit navigateur + skia-canvas serveur)
**Contrat de capacité :** [graphic-studio-target.md](graphic-studio-target.md)
**Mesure associée :** `src/studio/graphic-toolbox.ts` + `graphic-toolbox.test.ts`

---

## 1. Le problème que ce document résout

Un designer ne fait pas une bonne affiche avec un outil. Il en enchaîne une dizaine : il cherche une
direction, il choisit une palette, il détoure, il compose, il cale la typographie, il retouche, il
ajoute du grain, il vérifie le contraste, il prépare le fond perdu, il exporte.

La réponse n'est donc pas « une liste de 40 bibliothèques ». C'est :

> **une chaîne d'étapes avec des contrats, et des outils branchés sur les étapes.**

`TOOLBOX` contient **44 outils répartis sur 10 étapes**, et surtout **trois règles** qui décident de
la place de chacun.

## 2. Les trois règles de coordination

**Règle 1 — Le moteur est au centre, pas à côté.**
23 des 44 outils s'exécutent **dans Skia**, sur la scène : transformations, dégradés, calques,
masques, fusion, texte, réglages photo, filtres, effets, couleur, export. Ce ne sont pas des appels
à des services : c'est la même scène qui reçoit l'opération. C'est ce qui rend l'ensemble cohérent
au lieu d'être un patchwork.

**Règle 2 — Rien de lent ne bloque le rendu.**
7 outils tournent **hors de la boucle** : détourage, agrandissement, inpainting, vectorisation,
analyse de référence. Ce sont des modèles (40 Mo à 350 Mo), et ils sont **asynchrones, mis en cache
par empreinte** et stockés comme ressources. Le test refuse un outil `sidecar` dans une étape
bloquante. Conséquence concrète : l'IA ne fait jamais attendre l'utilisateur qui déplace un objet.

**Règle 3 — Tout est non destructif, et rien ne sort sans contrôle.**
Aucun outil n'écrase des pixels : il ajoute un nœud à la scène (réglage, masque, filtre, LUT). Le
test refuse un outil qui n'a pas de contrôle qualité vérifiable. C'est ce qui distingue un logiciel
de création d'un générateur d'images.

## 3. La chaîne, étape par étape

| # | Étape | But | Entrée → Sortie | Contrôle de sortie | Bloque le rendu |
|---|---|---|---|---|---|
| 1 | **Intention** | comprendre la demande | texte → format, public, ton, contenu | les 4 champs extraits, sinon clarification | oui |
| 2 | **Direction** | choisir le goût | intention + Brand → palette, échelle typo, grille | contraste AA + hiérarchie à 3 niveaux | oui |
| 3 | **Assets** | réunir les matières | direction → photos, détourages, textures | licence, empreinte, résolution utile | **non** |
| 4 | **Composition** | placer la scène | matières → arbre d'objets | ordre explicite, rien hors grille sans raison | oui |
| 5 | **Typographie** | composer le texte | scène + contenu → blocs mesurés | **zéro débordement** sur 26 formats | oui |
| 6 | **Image** | traiter la matière | ressources → pile de réglages | pile rejouable à l'identique | oui |
| 7 | **Effets** | finir le visuel | scène → ombres, perspective, motifs | rendu identique navigateur/serveur | oui |
| 8 | **Couleur** | maîtriser la sortie | scène → profil, CMJN, épreuvage | profil déclaré, épreuvage non contractuel | oui |
| 9 | **Finition** | rendre imprimable | scène → fond perdu, marges, repères | 3 mm mesurés, aucun texte en marge | oui |
| 10 | **Export** | produire | scène validée → PNG, PDF, SVG, 26 variantes | rapport à trois états, empreinte du document | **non** |

## 4. Les outils, par famille

| Étape | Outils | Technologie open source | Où |
|---|---|---|---|
| Intention | lecture de la demande | agent du produit, LLM optionnel (M3) | produit |
| Direction | palette · palette depuis photo · échelle typo · grille · référence | culori, quantification k-means, SkParagraph, CLIP | produit + moteur + hors boucle |
| Assets | import · détourage · agrandissement · effacement · vectorisation · textures · pictos | sharp, rembg/BiRefNet, Real-ESRGAN, LaMa, VTracer, shaders Skia, Lucide | serveur + hors boucle |
| Composition | plume · transformation · dégradés · calques · masques · fusion · historique | Skia (chemins, matrices, shaders, saveLayer, blend), journal du produit | **moteur** |
| Typographie | paragraphe · césure · effets de texte · polices variables · embarquement | SkParagraph, hyphen, glyphes→chemins, subset PDF | **moteur** + produit |
| Image | réglages · LUT · flou/netteté/déplacement · grain/halftone/bichromie | filtres de couleur et SkImageFilter | **moteur** |
| Effets | ombres · perspective/mockup · motifs | SkImageFilter, matrices de projection, tiling | **moteur** |
| Couleur | espaces/gamut · CMJN · épreuvage | culori, LittleCMS (lcms-wasm) | produit + moteur |
| Finition | fond perdu · zones de sécurité · garde 300 dpi · contrôle final | géométrie et registre du produit | produit |
| Export | PNG/JPG · PDF · SVG · déclinaisons | skia-canvas, backend PDF Skia, sérialiseur, ancrages | **moteur** |

## 5. Le graphe de coordination

```
 demande
    │
    ▼
 [1 Intention] ────────────────┐
    │                          │ (asynchrone, hors rendu)
    ▼                          ▼
 [2 Direction]            [référence CLIP] ──┐
    │                                        │
    ▼                                        ▼
 [3 Assets] ◄──── détourage · upscale · inpaint · vectorise · textures
    │             (sidecar, caché par empreinte)
    ▼
 [4 Composition] ──► [5 Typographie] ──► [6 Image] ──► [7 Effets] ──► [8 Couleur]
    │                     │                 │             │              │
    └─────────────────────┴─────────────────┴─────────────┴──────────────┘
                                      │
                                      ▼
                             [9 Finition] ──► [10 Export]
                                      │              │
                                  contrôles      rapport 3 états
```

Deux points importants :

- **le chemin critique (4→8) ne contient aucun appel réseau ni modèle** : c'est du Skia sur une
  scène en mémoire. C'est ce qui donne la sensation d'un vrai logiciel plutôt que d'une file
  d'attente ;
- **les modèles sont sur des branches latérales**, qui alimentent la scène en ressources. Si un
  modèle est indisponible, tout le reste fonctionne : on perd le détourage automatique, pas
  l'affiche.

## 6. Ce que ça donne sur une affiche réelle

Demande : *« une affiche A3 pour une soirée techno, photo du DJ fournie, ambiance analogique »*.

| Étape | Ce que fait la machine | Outil |
|---|---|---|
| Intention | format A3 (297×420 mm), public 18-35, ton sombre/analogique | agent |
| Direction | palette désaturée + un accent chaud, échelle typo 1,33, grille 8 colonnes | culori, grille produit |
| Assets | import de la photo, normalisation EXIF, détourage du DJ, texture de papier | sharp, rembg, shaders |
| Composition | portrait détouré à droite, titre en débord à gauche, fond en dégradé radial | Skia |
| Typographie | titre en 220 px rogné, sous-titre 34 px, césure FR, interlignage 0,95 | SkParagraph, hyphen |
| Image | contraste + courbes, grain 12 %, halftone sur la photo | filtres Skia |
| Effets | ombre portée douce sur le titre, multiplications croisées | SkImageFilter, blend |
| Couleur | rendu imprimé simulé, avertissement « non contractuel » | LittleCMS |
| Finition | 3 mm de fond perdu, marges 5 mm, garde 300 dpi (photo en 240 dpi → **signalée**) | produit |
| Export | PDF avec police embarquée + PNG 300 dpi + 6 déclinaisons sociales | Skia, ancrages |

Le résultat n'est pas « une image générée » : c'est **un document** que l'utilisateur peut rouvrir,
déplacer le titre, changer la graisse, remplacer la photo — et réexporter.

## 7. Ce qui reste hors périmètre, et pourquoi

- **Moteur de pinceau** (brosse texturée, simulation de peinture) : aucun des livrables demandés
  n'en a besoin pour être beau ; c'est le poste de travail le plus coûteux de Photoshop.
- **3D temps réel / vidéo / animation image par image** : autre produit.
- **Développement RAW, HDR 32 bits** : LibRaw (LGPL) possible en sidecar plus tard, hors V1.
- **PDF/X certifié** : aucun outil open source ne le fait sérieusement ; la position « non
  vérifié » reste la seule honnête.
- **Collaboration temps réel sur le même document** : le vrai sujet est le CRDT, pas le rendu.

## 8. Ce que le test garantit

`graphic-toolbox.test.ts` échoue si :

- une étape de la chaîne n'a aucun outil, ou n'a pas de contrat entrée/sortie/contrôle ;
- un outil `sidecar`/`external` apparaît dans une étape bloquante ;
- un outil n'a pas de contrôle qualité, de licence ou de coût annoncé ;
- une capacité **P0** du contrat n'est servie par aucun outil ;
- un outil sert une capacité qui n'existe pas ;
- moins de 15 outils tournent dans le moteur (signe qu'on a délégué le cœur du rendu).

Autrement dit : **la boîte ne peut ni grossir au hasard, ni perdre son ordre.**
