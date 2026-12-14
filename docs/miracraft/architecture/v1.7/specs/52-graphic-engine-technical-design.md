# MIRACraft — Architecture technique du Graphic Engine

**Document :** `52-graphic-engine-technical-design.md`  
**Statut :** Architecture cible détaillée ; renderer et composants soumis aux POC  
**Revue documentaire :** 2026-12-03 — révision technique v1.7  
**Type :** Spécification technique de moteur créatif  
**Parent canonique :** `06-graphic-engine.md`  
**Décisions liées :** ADR-019, ADR-028, ADR-029, ADR-030

## 1. Mission et ambition

Construire un studio visuel capable de couvrir à terme la composition graphique, le dessin vectoriel, la conception de logos, les documents éditoriaux et la retouche photo non destructive. Les créations cibles comprennent flyers, affiches, cartes, CV, brochures, posts/carrousels sociaux, présentations, illustrations, logos et documents multipages.

L'ambition à long terme est de réunir l'étendue de capacités de Photoshop et Illustrator dans un environnement pilotable simplement par un agent. Cela ne signifie pas que CanvasKit, Fabric ou une autre bibliothèque fournit cette parité ; MIRACraft doit construire les modèles, outils et workflows manquants et les prouver par étapes.

## 2. Principe directeur : document natif indépendant du renderer

`GraphicDocument` est la source de vérité. Il ne doit pas dépendre du format interne de Fabric.js, Paper.js, PixiJS ou CanvasKit.

Le document comprend au minimum :

- metadata : ID, version de schéma, unités, dimensions, espace colorimétrique, profil de sortie et métadonnées ;
- pages/artboards : formats, orientation, marges, fonds et ordre ;
- groupes et calques : hiérarchie, visibilité, verrouillage et ordre d'empilement ;
- objets vectoriels : formes, paths, compound paths, symboles, contours, remplissages et dégradés ;
- objets typographiques : texte, styles de caractères/paragraphes, alignements, fontes et texte sur chemin lorsque pris en charge ;
- objets raster : référence d'asset, crop, transformation, résolution source et paramètres de rendu ;
- masques : clipping, opacité et masques raster/vectoriels ;
- pile d'effets : filtres et ajustements ordonnés, paramétrables et non destructifs ;
- références de ressources : ID et version immuable des images, fontes, symboles et autres dépendances.

Les IDs des objets sont stables et générés indépendamment de leur position. Les transformations sont en coordonnées document ; le zoom, le pan, la sélection et les poignées appartiennent à l'état de l'éditeur et ne modifient pas le contenu natif.

## 3. Graphe de scène spatial typé

Un arbre hiérarchique est adapté à la composition spatiale. Il ne faut pas utiliser un type générique de « nœud » pour tout concept créatif.

| Famille | Exemples de types natifs |
|---|---|
| Conteneurs | `Document`, `Page`, `Artboard`, `Layer`, `Group` |
| Vectoriel | `Shape`, `Path`, `CompoundPath`, `Symbol`, `SymbolInstance` |
| Typographie | `TextFrame`, `TextRun`, `ParagraphStyle`, `TextOnPath` |
| Raster | `Image`, `RasterRegion`, `TextureReference` |
| Relations/traitements | `ClipMask`, `OpacityMask`, `AdjustmentLayer`, `EffectStack` |

Les masques et effets peuvent être des relations typées plutôt que des calques de dessin. Les personnages, os, rigs, poses, caméras, pistes et timelines appartiennent à Animation et référencent les objets graphiques par ID ; ils ne sont pas ajoutés à `GraphicDocument` comme des calques ordinaires.

Les présentations conservent un document `SlideDeckDocument` spécifique : diapositives, ordre, masters/layouts et objets graphiques réutilisés. Elles ne sont pas un simple grand artboard.

## 4. Sous-systèmes de l'éditeur

| Sous-système | Ce qu'il doit faire | Bibliothèque candidate |
|---|---|---|
| Document Model | Valider, migrer et sérialiser le modèle natif | Code MIRACraft + schémas versionnés |
| Scene/Composition Graph | Résoudre hiérarchie, transformations et dépendances visuelles | Code MIRACraft |
| Interaction Layer | Sélection, poignées, outils, raccourcis, snapping et hit testing | Code MIRACraft ; Fabric en comparatif seulement |
| Vector Geometry | Paths Bézier, édition de points, union/intersection/soustraction | Paper.js en POC ; PathOps via binding seulement si prouvé |
| Renderer | Dessiner paths, texte, images, masques et effets | CanvasKit/Skia candidat principal du POC |
| Raster/Photo Pipeline | Filtres, masques, blending, proxy, tuiles et export source | Code MIRACraft + libvips dans worker |
| Typography | Font loading, shaping, mesure, paragraphes et fallback | API navigateur/Skia évaluées ; HarfBuzz si un besoin démontré |
| Export | PNG/JPEG/WebP, SVG, PDF et PPTX via modèles spécifiques | Exporters MIRACraft + PptxGenJS candidat |

## 5. Choix de rendu : ce que les bibliothèques font réellement

### 5.1 CanvasKit / Skia — candidat principal du POC

CanvasKit est une compilation WebAssembly de Skia. La documentation officielle décrit une surface WebGL liée à un canvas HTML, ainsi que des APIs de dessin pour paths, texte, images et paint.

CanvasKit n'est pas un éditeur professionnel : il ne fournit pas le document MIRACraft, les calques métier, l'interface d'outils, la sélection, le hit testing, l'historique, l'Operation System, la collaboration, les profils de documents ou le pipeline complet d'export. Ces capacités appartiennent à MIRACraft.

Le premier POC cible WebGL2. WebGPU n’est pas un prérequis de production pour CanvasKit ; il ne sera retenu que si le binding et le chemin matériel de la version ciblée le démontrent. WebGPU/Graphite ne sera pas un prérequis. Les objets WASM créés par `new` ou certaines fonctions `make*` doivent être libérés explicitement ; le POC mesure les fuites et la durée de vie de mémoire.

### 5.2 Paper.js — candidat pour les paths

Paper.js expose des opérations de chemin documentées : `unite`, `intersect`, `subtract`, `exclude` et `divide`, ainsi que l'édition de segments Bézier. Il est candidat pour les opérations booléennes de logos et la géométrie vectorielle.

Paper.js ne devient pas le document natif ni le renderer global. Les conversions entre son modèle et les paths MIRACraft doivent préserver la géométrie, les règles de remplissage et les courbes utiles.

### 5.3 Fabric.js — comparatif de l'interaction

Fabric.js fournit une surface objet/canvas, des transformations et des capacités d'import/export. Il sera comparé pour la couche d'interaction et le coût d'un éditeur initial. Il ne sera pas empilé automatiquement avec CanvasKit ; le POC décidera si son apport justifie un deuxième modèle ou si une interaction MIRACraft est préférable.

### 5.4 PixiJS — pas le renderer Graphic par défaut

PixiJS est candidat pour le preview d'Animation et les scènes 2D animées. Sa documentation v8 recommande WebGL/WebGL2 en production et indique WebGPU comme expérimental. Il ne remplace pas la géométrie précise des logos, l'éditeur vectoriel ni le modèle photo Graphic.

### 5.5 PathOps et SkSL

Skia expose PathOps en C++ (union, intersection, différence, XOR). Cela ne prouve pas que ces appels sont disponibles dans le binding JavaScript CanvasKit ciblé. Le POC doit vérifier les APIs exposées sur la version verrouillée ; sinon, Paper.js ou un binding WASM minimal est comparé.

SkSL est le langage de shaders de Skia. La disponibilité des runtime effects dans CanvasKit doit être vérifiée dans le binding exact. Les effets non couverts peuvent utiliser un adapter de rendu différent ; ne pas inventer une API absente.

## 6. Pipeline photo non destructif

Les fonctions photo prioritaires demandées sont : détourage du sujet, masques vectoriels, réglages colorimétriques/filtres, modes de fusion et textures procédurales.

Le fichier source original est immuable. Le document stocke les paramètres et références : recadrage, masque, réglages, filtre, ordre des effets et mode de fusion. L'aperçu utilise un proxy, des niveaux de résolution et/ou des tuiles. L'export rejoue la recette sur la source haute résolution ou ses tuiles.

Le traitement doit séparer :

1. **Import** : valider type, dimensions, métadonnées et taille ; calculer une empreinte ; conserver le fichier source.
2. **Préparation** : créer thumbnail, proxy et tuiles dans un worker.
3. **Édition** : appliquer la pile non destructive dans le renderer actif.
4. **Détourage** : demander un masque via un `SegmentationAdapter`, puis permettre à l'utilisateur de le corriger manuellement.
5. **Export** : rejouer la recette sur la meilleure source disponible et signaler les opérations non prises en charge.

libvips/Sharp sert aux transformations d'image serveur, conversions et traitements batch dans un worker conteneurisé. Il ne remplace pas le moteur de retouche interactif et n'est pas exécuté dans Supabase Edge Functions.

Le choix de modèle de segmentation est séparé du moteur : modèle local navigateur, plugin natif mobile plus tard, worker CPU/GPU ou fournisseur externe. Les licences de code et de poids du modèle sont auditées séparément.

## 7. Effets et composition

La pile d'effets doit définir un identifiant, un type, une version d'implémentation, un ordre, des paramètres typés, un état actif, un espace colorimétrique et les dépendances nécessaires.

Le premier catalogue photo couvre les réglages de base, les filtres, les modes de fusion requis, les masques et textures. Les pinceaux avancés, sélection précise, retouche locale complexe, RAW, ICC/CMYK et prépresse professionnel nécessitent des lots et POC dédiés ; ils ne sont pas fournis automatiquement par Skia ou libvips.

## 8. Interface sémantique pour l'agent

L'agent ne transmet pas de pixels, de matrices complètes ni des milliers de coordonnées brutes. Il appelle des commandes métier typées, cible des IDs stables et décrit les relations voulues. Le moteur calcule les coordonnées et les chemins exacts.

Exemples de commandes :

- `document.create_from_template`, `artboard.add`, `artboard.resize` ;
- `text.add`, `text.style.update`, `text.fit_to_frame` ;
- `image.place`, `image.crop`, `subject.remove_background` ;
- `mask.vector.apply`, `effect.adjustment.add`, `effect.update` ;
- `path.create`, `path.boolean`, `path.node.update` ;
- `layout.align`, `layout.distribute`, `layout.apply_grid` ;
- `export.request`.

Chaque commande définit : schéma d'entrée/sortie, cible, préconditions, portée, permissions, limites, opération créée, preuve de résultat, possibilité d'annulation et comportement d'erreur. L'agent reçoit un contexte compact (structure sélectionnée, rôles sémantiques, dimensions, contraintes et IDs utiles), pas le document complet à chaque requête.

Les positions sont exprimées par relation quand c'est possible : ancrage à une grille, alignement sur un autre objet, marge, distribution, conteneur et priorité. Les coordonnées absolues restent disponibles pour l'édition précise, mais ne constituent pas le langage principal de l'agent.

L'agent prépare un plan d'opérations ; le moteur vérifie et calcule le résultat ; l'utilisateur peut prévisualiser, accepter, refuser ou ajuster. Aucune commande de l'agent ne contourne Operation System, l'historique ou les permissions.

## 8.1 Moteur de règles de composition et d'édition

Les règles qui peuvent être vérifiées mathématiquement sont implémentées comme fonctions déterministes, et non laissées uniquement au jugement du modèle IA : grilles, marges, alignements, distribution, contraintes de taille, zones de sécurité, hiérarchie typographique déclarée, contraste selon le profil choisi et cohérence des variantes.

Les choix esthétiques (équilibre optique, originalité, caractère, style, harmonie) peuvent être proposés par l'agent et évalués par heuristiques, mais ne sont pas des vérités universelles. Le nombre d'or et les règles des tiers sont des outils facultatifs, jamais des règles obligatoires de qualité.

Le moteur de logo doit vérifier la géométrie, les intersections, les contours, les variantes et les tailles de test. L'originalité juridique, la disponibilité d'une marque et la qualité artistique finale nécessitent des validations externes/humaines.

## 8.2 Séparation des responsabilités du noyau

- Le modèle `GraphicDocument` reste la source native et comprend vectoriel, raster, texte, masques et piles d'effets dans un graphe spatial typé.
- Le graphe de rendu est une projection optimisée, reconstruisible et remplaçable ; il n'est pas la source de vérité.
- L'éditeur fournit outils, sélection, hit testing, poignées, snapping, guides, viewport et raccourcis.
- Le moteur géométrique résout les courbes et opérations booléennes.
- Le renderer dessine le résultat ; il ne définit pas à lui seul les capacités de l'éditeur.

Cette séparation permet de tester CanvasKit/Skia, Fabric ou un autre renderer sans réécrire le document et les règles métier.

## 9. Formats et familles de création

Flyer, affiche, carte, CV, publication sociale, carrousel, brochure et document éditorial utilisent les mêmes primitives avec des presets adaptés. Les logos demandent des paths propres, des variantes et des tests de lisibilité. Les documents de présentation utilisent `SlideDeckDocument`. PptxGenJS est un candidat pour générer le PPTX depuis ce modèle, pas l'éditeur de diapositives.

## 10. Critères de POC et d'acceptation

- `GFXT-001` Le document natif reste indépendant du renderer.
- `GFXT-002` Les textes, formes, images, groupes et calques survivent au cycle sauvegarde/fermeture/réouverture.
- `GFXT-003` Le pan/zoom ne modifie pas les coordonnées document.
- `GFXT-004` Une modification non destructive peut être ajustée ou retirée.
- `GFXT-005` Les opérations booléennes produisent un chemin exportable et éditable.
- `GFXT-006` Les effets preview et export sont comparés sur les mêmes fixtures.
- `GFXT-007` La mémoire CPU/WASM/GPU est mesurée sur une session longue.
- `GFXT-008` Les grandes images ne sont pas toutes chargées en pleine résolution dans la mémoire GPU.
- `GFXT-009` L'export utilise une révision exacte et des versions d'assets épinglées.
- `GFXT-010` Les éléments aplatis ou perdus par un export sont signalés.
- `GFXT-011` Les opérations de l'agent deviennent des objets natifs éditables.
- `GFXT-012` Les fonctions photo obligatoires sont évaluées séparément, pas déduites du simple rendu Skia.
- `GFXT-013` Le POC compare CanvasKit et Fabric.js sur les mêmes fixtures et conserve les résultats bruts.
- `GFXT-014` Les fonctions PathOps et runtime SkSL ne sont déclarées disponibles que si elles sont exécutables via le binding ciblé.

## 11. Ordre de réalisation

1. Prouver le modèle natif, le round-trip et les opérations de base.
2. Comparer renderer et interaction sur les fixtures communes.
3. Construire les documents vectoriels/éditoriaux et outils de logo.
4. Ajouter le pipeline photo non destructif et le détourage avec correction.
5. Étendre les fonctions photo professionnelles selon les tests et les retours utilisateurs.
6. Ajouter les types de documents spécialisés (slides, multipages, etc.) avec leurs propres modèles.

## 12. Références techniques

- CanvasKit : https://docs.skia.org/docs/user/modules/canvaskit/
- CanvasKit quickstart et durée de vie WASM : https://skia.org/docs/user/modules/quickstart/
- Skia PathOps C++ : https://github.com/google/skia/blob/main/include/pathops/SkPathOps.h
- SkSL : https://docs.skia.org/docs/user/sksl/
- Paper.js PathItem : https://paperjs.org/reference/pathitem/
- Fabric.js : https://github.com/fabricjs/fabric.js
- PixiJS renderers : https://pixijs.com/8.x/guides/components/renderers
- libvips : https://www.libvips.org/

---

**Limite :** CanvasKit est le candidat principal du POC, pas un renderer de production déjà choisi. Aucun chiffre de 60 FPS, de taille mémoire ou de parité avec Photoshop/Illustrator n'est affirmé sans benchmark MIRACraft.


## Amendement du 2026-12-05 — conception renderer remplacée pour Graphic (historique)

Ce document de conception technique était **remplacé pour Graphic** par ADR-031 ; ADR-037 le
supersède et retient un document SVG. Il n'y a plus de sélection de renderer à instruire.

- Le document natif de composition est celui de FigCraft ; son renderer CPU sert canvas, aperçus et
  exports. CanvasKit/Skia, Paper.js, Fabric.js et PixiJS ne sont plus candidats pour Graphic.
- Le comparatif de renderers décrit plus haut est **abandonné**, pas reporté : le relancer serait un
  travail perdu.
- Ce qui reste à concevoir et à prouver est le **transport** (ADR-032) : crate
  `mira-engine-figcraft-wasm`, worker, file de requêtes, polices embarquées, budgets de taille, cold
  start, mémoire et export.
- Les éléments de conception encore valables — interaction, sélection, hit testing, outils,
  snapping — s'appliquent à la surface MIRACraft qui pilote le gateway, pas à un renderer propre.
- Les éléments spécifiques au raster et au vecteur relèvent de PhotoCraft et VectorCraft, dont les
  bindings headless ne sont pas prouvés (portes G2 et G3).

## Amendement du 2026-12-11 — ADR-037 : Graphic SVG

ADR-037 supersède ADR-031 pour Graphic. Le document V1 est `GraphicDocumentV1` édité en SVG
(Fabric.js en première intention, SVG natif/SVG.js en repli). Le transport WASM FigCraft et le
renderer FigCraft sont historiques, hors chemin critique. Les éléments d'interaction, sélection,
hit testing, outils et snapping restent utiles à l'éditeur SVG.
