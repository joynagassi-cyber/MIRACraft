# MIRACraft — Graphic Studio & Engine

**Version :** 0.1  
**Document :** `06-graphic-engine.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de studio et moteur créatif
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Spécification de domaine — Graphic Studio & Graphic Engine

### 1.1. Mission

Permettre de concevoir et modifier des créations graphiques structurées : compositions, affiches, visuels éditoriaux, illustrations, documents visuels et créations vectorielles ou raster.

### 1.2. Périmètre fonctionnel à spécifier

- documents, pages et surfaces de travail ;
- viewport, zoom, déplacement et repères ;
- objets vectoriels et chemins ;
- images raster et traitements associés ;
- calques, groupes et ordre d'empilement ;
- sélection multiple et transformations ;
- texte, typographie et mise en page ;
- alignement, distribution et contraintes ;
- styles, couleurs, contours et remplissages ;
- effets et filtres, avec règles de non-destructivité à définir ;
- import, liaison de ressources et export ;
- historique et récupération.

### 1.3. Sous-systèmes proposés

| Sous-système | Responsabilité |
|---|---|
| Document & Artboard Model | Documents, pages, plans de travail et paramètres |
| Canvas Runtime | Rendu interactif, viewport, zoom et navigation |
| Vector Core | Géométrie, chemins, formes et opérations vectorielles |
| Raster Core | Images, pixels, masques et traitements raster |
| Layer & Group System | Hiérarchie, visibilité, verrouillage et ordre |
| Selection & Transform | Sélection, déplacement, rotation, mise à l'échelle et déformation |
| Typography Core | Texte, styles, polices et blocs typographiques |
| Layout & Alignment | Guides, alignement, distribution et règles de composition |
| Effects System | Effets, filtres et traitements non destructifs lorsque possible |
| Import / Export | Lecture et production des formats retenus |

### 1.4. Modèle natif — principes

Le document graphique doit préserver les objets et leurs propriétés, pas seulement une image aplatie. Les objets peuvent référencer des ressources externes, des styles et des dépendances. Les opérations doivent cibler des identifiants d'objets stables.

**À décider :** format natif, stratégie vectoriel/raster, modèle de texte, gestion des polices, moteur de rendu, performances attendues et formats d'interchange prioritaires.

### 1.5. Capacités à exposer aux agents

Exemples conceptuels : créer une forme, modifier un tracé, ajouter un texte, aligner des objets, appliquer un style, organiser des calques, redimensionner une composition ou préparer un export. Chaque capacité devra avoir un schéma et des règles de validation propres.


### 1.6. Export Profiles & Artifacts

Le Graphic Engine déclare les profils de sortie qu'il prend réellement en charge : images raster, documents vectoriels, documents de mise en page ou packages de ressources selon ses capacités. Chaque profil expose les paramètres, validateurs, limites et pertes potentielles (calques, effets, polices, liens, profils colorimétriques ou résolution). Le moteur produit les artifacts ; Publishing & Delivery coordonne leur vérification, packaging et distribution. Aucun format précis n'est considéré comme supporté avant déclaration dans l'Engine Manifest. Voir les spécifications 20 à 22.


### 1.7. Quality Validation Adapter — Graphic

Le Graphic Engine doit déclarer les contrôles structurels et techniques qu'il sait exécuter : intégrité des pages et objets, relations de calques, ressources liées, polices, débordement mesurable, géométrie, dimensions et résolution selon le support cible, profils colorimétriques et pertes prévues à l'export. Les contrôles visuels heuristiques (composition, hiérarchie, alignement perçu) restent des observations ou recommandations, sauf règle mesurable explicitement définie par le profil. Le moteur fournit des preuves localisées sur les objets/artboards. Voir `25-studio-quality-profiles-conformance.md`.

## 2. Modèle documentaire détaillé — proposition

Le document Graphic est un graphe de scène 2D éditable, possédant un système d'empilement et des références de ressources. Il ne doit pas être réduit à une image rendue.

Entités conceptuelles : `GraphicDocument`, `Page/Artboard`, `Layer`, `Group`, `GraphicObject`, `Path`, `TextObject`, `RasterObject`, `Symbol/Instance`, `StyleRef`, `EffectStack`, `Guide`, `Grid`, `SelectionSet` et `ResourceRef`. Les identifiants des objets doivent rester stables lors des déplacements et changements de propriétés ; la duplication crée de nouveaux IDs.

Le graphe doit définir les transformations, coordonnées locales/globales, z-order, unités, viewport, zones imprimables si applicables, contraintes d'alignement et références externes. Les dimensions, unités et color spaces sont explicites.

## 3. Sous-systèmes de moteur à approfondir

- Document Graph & Serializer : structure, version schema, migrations et validation.
- 2D Scene Graph & Renderer : composition, viewport, hit testing et sélection.
- Vector Geometry : paths, courbes, opérations booléennes, stroke/fill et winding rules.
- Raster Pipeline : import, crop, masques, filtres et traitements non destructifs.
- Typography & Text Layout : font refs, shaping, styles, paragraphes et gestion des polices manquantes.
- Layer/Group Manager : ordre, visibilité, verrouillage, clipping et nesting.
- Transform System : matrices, pivot, snapping, contraintes et multi-selection.
- Style/Effect System : styles partagés, piles d'effets versionnées et overrides locaux.
- Color Management : profils document/asset/export, conversion déclarée et soft proof si retenu.
- Import/Export Adapters : format supporté, version, fidélité et pertes.

## 4. Modèle de coordonnées et transformations

Le document définit un espace logique indépendant des pixels écran. Le viewport réalise la conversion document→écran ; les opérations métier utilisent les coordonnées document. Les unités de page, DPI/export et zoom ne doivent pas être confondus. Toute transformation doit conserver la précision définie par le moteur et documenter l'arrondi.

## 5. Non-destructivité et historique

Une opération destructive doit être explicitement identifiée et, lorsque possible, précédée d'une version/snapshot. Masques, effets et ajustements restent non destructifs si le format natif le permet. Le moteur expose opérations inverses ou compensatoires pour Undo collaboratif, sans supprimer les opérations d'autres auteurs.

## 6. Collaboration Adapter — Graphic

Déclarer object IDs, artboard IDs, anchors, opérations mergeables, opérations sensibles, snapshots, diff sémantique et règles de conflit. Les commentaires peuvent s'ancrer à un objet ou une zone ; l'ancre objet prime si disponible. Les coordonnées seules ne doivent pas être l'unique ancrage lorsqu'un objet sémantique existe.

## 7. Capabilities initiales candidates

`document.create`, `artboard.create`, `object.add`, `object.update`, `object.transform`, `object.delete`, `layer.reorder`, `group.create`, `path.edit`, `text.update`, `resource.place`, `style.apply`, `effect.configure`, `document.validate`, `document.snapshot`, `document.export`. Chaque capacité possède schema/version, permissions, préconditions, effets et réversibilité.

## 8. Critères moteur supplémentaires

- `GFX-001` Le document est rouvert avec calques/objets/texte éditables.
- `GFX-002` Les IDs restent stables pendant les transformations.
- `GFX-003` Le viewport n'altère pas les coordonnées natives.
- `GFX-004` Les transformations multi-sélection sont déterministes.
- `GFX-005` Les opérations non destructives restent éditables après sauvegarde.
- `GFX-006` Les ressources manquantes sont détectées et signalées.
- `GFX-007` Les couleurs/profils et unités sont explicites.
- `GFX-008` Undo/redo ne supprime pas les changements d'autres collaborateurs.
- `GFX-009` Import/export déclarent pertes et fidélité.
- `GFX-010` Les objets peuvent être ciblés par commentaire et QA.

## 9. Décisions spécifiques ouvertes

Portée exacte du raster editing ; vector feature parity ; typographie avancée ; gestion colorimétrique ; unités print ; import PSD/AI/SVG/PDF et fidélité ; moteurs de rendu ; collaboration offline ; exigences performance sur gros documents.

## Garde-fous de portée

- Ne pas promettre une parité générale avec Photoshop et Illustrator. Définir un premier profil de documents et d'opérations : composition vectorielle/éditoriale, objets image, texte, calques, transformations, sauvegarde et export nécessaires aux premiers usages.
- Les outils raster avancés, retouche pixel, filtres lourds, colorimétrie prépresse complète et import/export à fidélité parfaite sont des extensions à justifier par des cas utilisateurs et des prototypes de moteur.
- Tester tôt les performances du canvas sur des documents représentatifs avant de choisir le renderer et le modèle de données.

## Architecture technique complémentaire

Voir `52-graphic-engine-technical-design.md` pour la proposition d'architecture, les bibliothèques candidates et les tests comparatifs Fabric.js / Paper.js / PixiJS. Voir ADR-023. Aucun renderer n'était accepté dans la baseline ; ADR-037 retient Fabric.js en première intention, avec SVG natif/SVG.js en repli.


## Amendement du 2026-12-05 — le document de composition est le document natif FigCraft (historique)

ADR-031 remplaçait le modèle de composition décrit plus haut pour Graphic ; ADR-037 le supersède
et retient un `GraphicDocumentV1` SVG.

- **Source de vérité** : le document natif FigCraft, produit et validé par `figcraft-engine`. Le
  `GraphicDocument` décrit dans ce document devient le format du **prototype**, gelé et destiné à un
  import one-way ([ADR-036](../adr/ADR-036.md)).
- **Correspondance des entités** : `Page/Artboard` → page et cadre racine FigCraft ; `Layer`,
  `Group`, `GraphicObject`, `Path`, `TextObject`, `RasterObject` → nœuds FigCraft ; `StyleRef`,
  `EffectStack` → propriétés et effets du nœud ; `ResourceRef` → asset adressé par contenu
  ([ADR-034](../adr/ADR-034.md)).
- **Renderer** : le renderer CPU unique de FigCraft sert le canvas, les aperçus et les exports. La
  phrase « avant de choisir le renderer » n'a plus d'objet pour Graphic ; CanvasKit, Paper.js et
  Fabric.js ne sont plus candidats.
- **MIRACraft ne désérialise jamais** le document natif : il le traite comme un blob opaque
  (`open_document`, `export_asset` format `figcraft`) et n'en lit que les vues normalisées
  (`inspect_document`).
- **Historique** : undo/redo par moteur, plus un journal de projet append-only
  ([ADR-033](../adr/ADR-033.md)).

Non prouvé : l'édition dans le navigateur, la fidélité d'un import depuis le prototype, et les
capacités raster/vecteur (PhotoCraft, VectorCraft).

## Amendement du 2026-12-11 — ADR-037 : document Graphic V1

ADR-037 supersède ADR-031 pour Graphic. Le document de composition V1 est `GraphicDocumentV1`
(SVG), avec des objets à identifiants stables ; FigCraft n'est plus le document natif cible. Le
prototype `GraphicDocument` reste gelé (ADR-036), mais l'import one-way vers FigCraft n'est plus
engagé. Les capacités raster et vecteur restent hors V1.
