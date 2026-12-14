# RND-AN-09 — VFX, compositing et tracking

**Document :** `RND-AN-09`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique  
**Domaine :** Animation Studio (`RND-AN`)  
**Études liées :** `RND-AN-08` (rendu), `RND-AN-06` (temps), `RND-GB-08` (composition graphique)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **qu'est-ce que composer un plan, quelle part de ce travail un studio intégré doit-il
prendre en charge, et à partir de quand vaut-il mieux déléguer ?**

Le compositing est l'étape où tout se rejoint : 2D, 3D, effets, étalonnage. C'est aussi l'étape la plus
souvent sous-estimée par ceux qui n'en font pas — elle représente fréquemment un tiers du temps de
post-production d'un projet.

Hors périmètre : le montage (traité dans `RND-AN-06`), le son (`RND-AN-12`).

## 2. Ce qu'est un compositing

[PRATIQUE] Un compositing assemble des **couches** pour produire une image finale. L'opération
minimale est un empilement avec transparence ; l'opération réelle comporte :

| Opération | Rôle |
|---|---|
| Empilement et ordre | Ce qui passe devant quoi |
| Modes de fusion | Comment les couleurs se combinent |
| Masques et mattes | Ce qui est visible |
| Transformations | Position, échelle, rotation, déformation |
| Étalonnage | Correction colorimétrique par couche |
| Effets | Flou, netteté, distorsion, particules |
| Tracking | Suivi d'un élément d'une image à l'autre |
| Roto / paint | Détourage et nettoyage manuels |

[FAIT] **La composition par couches normalisée pour le web** (Compositing and Blending Level 1) définit
`source-over`, les modes de fusion séparables et non séparables, l'isolation de groupe et les masques
(`RND-GB-08`, SRC-068). C'est un sous-ensemble du compositing professionnel : il manque les mattes
multi-canaux, le tracking, le roto, l'étalonnage par couche et les effets.

## 3. Ce qui distingue un compositing de studio d'un aplatissement

[PROPOSITION] Quatre différences décisives :

| Différence | Aplatissement simple | Compositing de studio |
|---|---|---|
| **Profondeur de couleur** | 8 bits par canal | 16 ou 32 bits flottants (HDR) |
| **Mattes** | Alpha unique | Canaux multiples (alpha, profondeur, ID de matériau) |
| **Ordre des opérations** | Figé à l'empilement | Graphe de nœuds avec réorganisation |
| **Retour arrière** | Perte des couches | Chaque étape reste reproductible |

[PROPOSITION] La première ligne est la plus importante et la plus souvent négligée : une composition en
8 bits **écrête** les hautes lumières et perd l'information nécessaire aux réglages ultérieurs. Un
compositing sérieux travaille en flottant.

Conséquence pour MIRACraft : si le produit prétend composer, il doit travailler en flottant au moins
pendant le calcul, même si l'export final est en 8 bits.

## 4. Le graphe de nœuds : la bonne et la mauvaise raison

[PROPOSITION] Les outils professionnels (Nuke, Fusion, Blender) utilisent un **graphe de nœuds** plutôt
qu'un empilement de calques. Ce n'est pas une préférence esthétique :

| Raison | Validité |
|---|---|
| Permet de réutiliser une branche dans plusieurs sorties | **Valide** |
| Exprime des opérations non linéaires (tracking → transformation) | **Valide** |
| Rend l'ordre explicite et vérifiable | **Valide** |
| Est plus puissant pour l'utilisateur | **Faux** : c'est plus difficile à apprendre |

[PROPOSITION] MIRACraft doit donc distinguer deux publics :

- **empilement de calques** pour la composition courante (accessible) ;
- **graphe de nœuds** pour les cas qui l'exigent (accessible en mode avancé, jamais imposé).

Un produit qui impose le graphe à un non-professionnel le perd ; un produit qui ne l'a pas ne peut pas
faire de compositing sérieux.

## 5. Le tracking

[PRATIQUE] Le tracking suit un point ou une région d'une image à l'autre. Trois usages :

| Usage | Ce qui est suivi | Application |
|---|---|---|
| **Match move 2D** | Un motif plan | Stabiliser, ou attacher un élément à une image |
| **Tracking 3D** | Des points de fuite | Reconstruire la caméra, intégrer un objet 3D |
| **Roto assisté** | Un contour de sujet | Détourage image par image |

[PROPOSITION] Le tracking 3D et le roto assisté reposent sur des algorithmes de vision qui **échouent**
sur des cas réels (occlusions, flou, manque de texture). Un produit honnête doit :

1. produire un résultat **avec un indice de confiance** ;
2. permettre la **correction manuelle** de chaque image ;
3. **ne jamais** présenter un tracking comme acquis sans vérification.

C'est directement l'invariant « opération non déclarée = mensonge », appliqué à un cas où l'erreur est
invisible à l'œil non entraîné.

## 6. La question de la délégation

[PROPOSITION] Où s'arrête un studio intégré :

| Tâche | Faisable intégré | Raison |
|---|---|---|
| Empilement, masques, transformations | Oui | Primitives simples |
| Modes de fusion | Oui | Normalisés |
| Étalonnage par couche | Oui | Calcul colorimétrique (`RND-GB-05`) |
| Flou, netteté, distorsion | Oui | Convolutions |
| Particules | Partiellement | Coût de calcul |
| Tracking 2D simple | Oui, avec confiance | Algorithme accessible |
| Tracking 3D / reconstruction caméra | **Déléguer** | Problème de vision complexe |
| Roto assisté par modèle | **Déléguer** ou intégrer comme service | Qualité variable |
| Compositing lourd (>50 couches, 4K) | **Déléguer** | Performance |
| Nettoyage (paint) | **Déléguer** | Travail humain intensif |

[PROPOSITION] La frontière n'est pas technique mais **de responsabilité** : ce qui peut être vérifié et
corrigé dans l'outil reste dans l'outil ; ce qui dépend d'un algorithme opaque et d'un volume de calcul
important se délègue, avec une trace.

## 7. L'intégration du compositing au plan

[PROPOSITION] Le compositing est une **vue** du plan, pas un artefact séparé :

```text
Plan S01-012
  ├─ couches source        (animation 2D, rendu 3D, décor, effets)
  ├─ graphe de composition (opérations, ordre)
  ├─ sortie                (image finale, versionnée)
  └─ rapport               (paramètres, confiance des trackings, délégations)
```

C'est ce qui permet de **reprendre** : changer une couche source recalcule la sortie sans refaire le
montage. Et c'est ce qui rend le compositing vérifiable — un aplatissement ne l'est pas.

## 8. Ce que cette étude ne prouve pas

- Aucun compositing n'a été réalisé ni mesuré.
- Les affirmations sur le temps de post-production (« un tiers ») sont des ordres de grandeur de la
  pratique, non mesurés.
- Les performances d'un compositing en flottant côté navigateur ne sont pas évaluées.
- La qualité des trackings avec indice de confiance n'est pas testée.
- La liste de délégation de la section 6 est un jugement, pas une mesure comparative.

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-AN-09-C01` | Le calcul de composition se fait en flottant, même si l'export est en 8 bits | Inspection technique |
| `RND-AN-09-C02` | L'empilement de calques est l'interface par défaut ; le graphe est optionnel | Revue de l'interface |
| `RND-AN-09-C03` | Un tracking produit un indice de confiance et reste corrigeable image par image | Test fonctionnel |
| `RND-AN-09-C04` | Aucun tracking n'est présenté comme vérifié sans confirmation explicite | Revue de l'interface |
| `RND-AN-09-C05` | Toute délégation externe est tracée dans le rapport du plan | Test fonctionnel |
| `RND-AN-09-C06` | Le compositing est une vue du plan, pas un artefact séparé | Inspection de schéma |

## 10. Questions ouvertes

- `RND-Q-113` : faut-il exposer un graphe de nœuds complet ou un sous-ensemble fermé d'opérations ?
- `RND-Q-114` : quel moteur de compositing (WebGL, WebGPU, WASM, service) pour tenir le flottant à une
  résolution de production ?

## 11. Recommandation

[PROPOSITION] Composer en flottant, avec empilement de calques par défaut et graphe optionnel ; traiter
le compositing comme une vue du plan, reproductible ; exiger un indice de confiance et une correction
possible sur tout tracking ; déléguer explicitement le tracking 3D, le roto assisté, le nettoyage et le
compositing lourd ; tracer les délégations.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Opérations de compositing, différence avec un aplatissement, graphe vs calques, tracking avec confiance, frontière de délégation. |
