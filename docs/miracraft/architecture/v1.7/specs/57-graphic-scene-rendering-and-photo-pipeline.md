# MIRACraft — Graphe de scène, rendu GPU et pipeline photo

**Document :** `57-graphic-scene-rendering-and-photo-pipeline.md`  
**Statut :** Architecture cible proposée ; renderer et fonctions photo soumis aux POC  
**Revue documentaire :** 2026-12-03 — révision technique v1.7  
**Type :** Spécification technique spécialisée  
**Parents :** `06-graphic-engine.md`, `52-graphic-engine-technical-design.md`  
**Décisions :** ADR-029

## 1. Objectif

Définir comment un document Graphic rassemble vectoriel, texte et raster, comment le navigateur le rend, et comment les opérations photo restent éditables sans détruire les sources.

## 2. Trois modèles à séparer

### 2.1 Document spatial

`GraphicDocument` décrit les pages, artboards, calques, groupes, formes, paths, texte, images, symboles et références de ressources. Il est indépendant des bibliothèques de dessin.

### 2.2 Graphe de rendu

Le renderer construit une projection interne optimisée à partir du document : ordre de composition, transformations, surfaces, caches, masques et effets. Cette projection peut être détruite et reconstruite ; elle n'est pas la source de vérité.

### 2.3 État de l'éditeur

Le viewport, zoom, pan, sélection, poignée active, outil courant, focus et surbrillance sont des états de session. Ils ne sont pas enregistrés comme contenu créatif, sauf préférence utilisateur explicitement persistée.

## 2.4 Portée de l'unification

Le graphe spatial unifié permet à un même document Graphic de contenir objets vectoriels, texte, photos, masques, calques de réglage et effets. Il ne signifie pas qu'un seul arbre générique doit aussi contenir la timeline, le rig ou tous les concepts de film d'Animation. Animation référence les objets Graphic et construit sa structure temporelle propre.

Le renderer reçoit une projection du document spatial ; l'éditeur, le système de commandes, la géométrie et l'historique restent indépendants. Cette séparation évite de lier les documents natifs à CanvasKit, Paper.js ou PixiJS.

## 3. Pipeline de rendu

1. Charger la révision du document et les références de ressources.
2. Charger les représentations autorisées (proxy, tuiles, fontes, SVG/bitmap).
3. Construire ou mettre à jour le graphe de rendu.
4. Calculer transformations, styles, masques, opacités, blending et effets.
5. Dessiner via l'adapter renderer actif.
6. Effectuer le hit testing et transformer les interactions en commandes natives.
7. Confirmer la commande via Operation System et synchroniser la vue depuis la révision confirmée.

Le POC doit comparer CanvasKit/Skia et l'alternative Fabric.js sur les mêmes fixtures et interactions. Paper.js est évalué pour la géométrie, pas comme renderer global. PixiJS reste un candidat de scène animée. Ne pas empiler ces bibliothèques sans mesurer le coût de conversion, les doublons de modèles et la cohérence du rendu.

## 4. Rendu vectoriel et précision

Le modèle doit permettre chemins Bézier, segments, points de contrôle, règles de remplissage, contours, extrémités, jonctions, pointillés, dégradés linéaires/radiaux/coniques lorsque le backend actif les prend en charge, transformations, symboles et chemins composés. Le document stocke la géométrie mathématique ; le renderer choisit l'algorithme de dessin et le niveau de précision adapté au zoom.

Les opérations booléennes doivent produire un path natif éditable. Skia C++ PathOps existe, mais son exposition dans CanvasKit doit être prouvée. Paper.js expose les méthodes booléennes en JavaScript et constitue une alternative documentée.

Le zoom ne modifie pas la géométrie. Le renderer doit gérer l'anti-aliasing et le snapping sans arrondir définitivement les coordonnées natives.

## 5. Raster et mémoire

- Conserver l'original dans Supabase Storage sous un chemin/version immuable.
- Générer une miniature et un proxy d'édition.
- Utiliser niveaux de résolution et/ou tuiles pour les grandes images.
- Garder les transformations et effets sous forme de paramètres versionnés.
- Borner les caches CPU/GPU et libérer les objets WASM/GL quand ils ne sont plus utilisés.
- Rejouer la pile sur la source haute résolution lors de l'export.

Les mipmaps améliorent le sampling GPU ; elles ne remplacent pas la stratégie de tuiles ni la conservation de l'original.

## 6. Pipeline de retouche photo

La première portée inclut :

1. détourage du sujet par un `SegmentationAdapter`, puis correction manuelle du masque ;
2. masques de découpe vectoriels sur les images ;
3. réglages de luminosité, contraste, saturation, température/teinte et filtres ;
4. modes de fusion ciblés ;
5. textures procédurales telles que grain, trames et overlays ;
6. export final depuis la source/les tuiles haute résolution.

Les réglages sont enregistrés comme un graphe d'effets non destructifs : `effect_id`, type/version, ordre, paramètres, masque éventuel, espace colorimétrique et dépendances. Le résultat preview et le rendu export doivent être comparés.

Le choix du moteur de segmentation n'est pas figé. Le POC compare qualité, correction manuelle, latence, coût, confidentialité, licence du code et licence des poids. Les APIs natives mobiles ne seront envisagées qu'après la livraison Web et vérifiées par plateforme ; une API disponible sur Android ne prouve pas sa disponibilité sur iOS ou Web.

## 7. Shaders et effets procéduraux

SkSL est associé à Skia ; les runtime effects doivent être testés dans le binding CanvasKit exact. Si le binding n'expose pas le mécanisme, utiliser un adapter de shader WebGL ou un autre filtre derrière l'abstraction renderer. Les effets importants ne doivent pas être définis uniquement sous forme de pixels aplatis.

La première bibliothèque d'effets doit être limitée aux effets effectivement testés. Chaque effet expose des paramètres documentés, des limites et une stratégie d'export.

## 8. Export et cohérence

Le rendu preview peut utiliser proxies et caches ; l'export doit utiliser la révision exacte du document, les versions d'assets épinglées et les paramètres de rendu. Les formats et capacités doivent être déclarés par profil : PNG/JPEG/WebP, SVG, PDF et, pour le document de présentation distinct, PPTX.

Un export signale l'aplatissement, la fonte manquante, l'effet non pris en charge, le profil couleur absent ou toute perte de structure connue.

## 9. Critères

- `SCN-001` Le modèle natif ne dépend d'aucune bibliothèque de rendu.
- `SCN-002` Chaque type de nœud est versionné et validé.
- `SCN-003` Les références d'assets et leurs versions restent stables.
- `SCN-004` Les effets peuvent être ajustés et désactivés sans détruire la source.
- `SCN-005` Les outils booléens créent un path natif.
- `SCN-006` Le renderer libère correctement les ressources WASM/GPU.
- `SCN-007` Les grandes images utilisent proxy/tiles au lieu de charger toutes les sources en mémoire GPU.
- `SCN-008` Les sorties d'export annoncent les limites et pertes.
- `SCN-009` Les opérations IA produisent des éléments éditables.
- `SCN-010` Le modèle graphique n'absorbe pas les rigs et timelines du domaine Animation.
- `SCN-011` Le masque de détourage peut être corrigé manuellement sans recalculer la source.
- `SCN-012` La comparaison preview/export utilise la même pile d'effets et la même révision source.

## 10. POC requis

- Fixture vectoriel : artboards, paths, texte, gradients, strokes, boolean operations et SVG.
- Fixture mixte : texte + vecteur + photo + masks + blending + filtres.
- Image source volumineuse : proxy, tuiles, zoom, mémoire et export.
- Session longue : ouverture, manipulation, undo/redo, fermeture/réouverture et suivi de mémoire WASM/GPU.
- Détourage : plusieurs images, masques, retouche manuelle et évaluation qualité.
- Mesure sur navigateur desktop et appareil mobile représentatif ; aucune promesse de 60 FPS sans seuil et appareil définis.

## 11. Sources

- CanvasKit : https://docs.skia.org/docs/user/modules/canvaskit/
- CanvasKit quickstart et `delete()` des objets WASM : https://skia.org/docs/user/modules/quickstart/
- Skia PathOps : https://github.com/google/skia/blob/main/include/pathops/SkPathOps.h
- SkSL : https://docs.skia.org/docs/user/sksl/
- Paper.js PathItem : https://paperjs.org/reference/pathitem/
- Supabase Storage : https://supabase.com/docs/guides/storage
- libvips : https://www.libvips.org/

---

**Limite :** ce document définit les mécanismes nécessaires. Leur faisabilité et leur performance sur les appareils ciblés restent à établir par POC ; aucune parité avec Photoshop ou Illustrator n'est prétendue à ce stade.

## Amendement du 2026-12-05 — renderer FigCraft et pipeline photo non prouvé (historique)

ADR-031 et [ADR-032](../adr/ADR-032.md) remplaçaient la partie « rendu Graphic » de ce document ;
ADR-037 les supersède et retient une projection SVG de `GraphicDocumentV1`.

- **Rendu Graphic** : la projection interne décrite plus haut existe dans FigCraft, et non dans un
  renderer MIRACraft. Le renderer CPU de FigCraft sert le canvas, les aperçus et les exports ; il
  reste reconstructible et n'est jamais la source de vérité.
- **Séparation conservée** : éditeur, système de commandes, géométrie et historique restent
  indépendants du renderer — cette règle est satisfaite par le gateway, qui n'expose que du JSON.
- **Ce qui tombe** : le POC comparatif CanvasKit/Skia contre Fabric.js, et le rôle de Paper.js comme
  géométrie de production. Ces travaux ne doivent pas être relancés pour Graphic.
- **Pipeline photo** : la chaîne raster décrite ici relève de PhotoCraft. Aucun binding headless
  PhotoCraft n'est prouvé au 2026-12-05 ; la porte G2 décidera GO/NO-GO. Tant qu'elle n'est pas
  prononcée, le raster reste un asset lié dans FigCraft, pas un moteur intégré.
- **Polices** : le scan système natif n'existe pas dans un navigateur ; un sous-ensemble embarqué et
  licencié est requis (ADR-032). Le comportement des polices en WASM n'est pas mesuré.

## Amendement du 2026-12-11 — ADR-037 : rendu Graphic V1

ADR-037 supersède ADR-031 pour Graphic. Le rendu V1 est une projection SVG de
`GraphicDocumentV1` ; le renderer CPU FigCraft et le transport WASM sont historiques, hors chemin
critique. Le pipeline raster/PhotoCraft reste hors V1. Les assets restent adressés par contenu
(ADR-034).
