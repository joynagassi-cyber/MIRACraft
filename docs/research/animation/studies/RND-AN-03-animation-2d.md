# RND-AN-03 — Animation 2D

**Document :** `RND-AN-03`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique  
**Domaine :** Animation Studio (`RND-AN`)  
**Études liées :** `RND-AN-01`, `RND-AN-04` (rigging), `RND-AN-06` (modèle temporel), `RND-GB-07` (vectoriel)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **quelles sont les familles réelles d'animation 2D, et pourquoi ne peuvent-elles pas
partager un même modèle de production ?**

« Animation 2D » recouvre trois métiers différents qui utilisent des logiciels différents, des
compétences différentes et des modèles de données incompatibles. Les confondre est l'erreur la plus
fréquente quand on conçoit un outil d'animation.

Hors périmètre : le rigging détaillé (`RND-AN-04`), le modèle temporel (`RND-AN-06`), le compositing
(`RND-AN-09`).

## 2. Les trois familles

[PROPOSITION]

| Famille | Principe | Outils de référence | Compétence |
|---|---|---|---|
| **Image par image** (frame-by-frame) | Chaque image est dessinée | TVPaint, Krita, Clip Studio, Toon Boom (mode dessin) | Dessin, sens du mouvement |
| **Cut-out** (découpe) | Des éléments découpés sont articulés comme des marionnettes | Toon Boom Harmony, Moho, After Effects (puppet) | Montage, timing, articulation |
| **Squelette 2D** (rigged mesh) | Un maillage déformé par un squelette, éventuellement avec déformations | Spine, DragonBones, Moho, Rive | Rigging, pondération, animation |

### 2.1 Ce qui les distingue vraiment

[PROPOSITION] La différence n'est pas l'aspect visuel — les trois peuvent produire un rendu identique.
Elle porte sur **quatre propriétés du modèle** :

| Propriété | Image par image | Cut-out | Squelette 2D |
|---|---|---|---|
| Unité de travail | Le dessin | L'articulation temporelle | La pose (keyframe de squelette) |
| Volume de données | Très élevé (N dessins) | Faible (N pièces) | Faible (N os, N maillages) |
| Coût de modification d'une pose | Élevé (redessiner) | Moyen (replacer) | Faible (reposer) |
| Expressivité | Maximale | Limitée par les découpes | Limitée par le maillage |
| Réutilisation | Faible | Élevée | Élevée |
| Erreur typique | Perte de modèle entre images | Déformation « carton » | Déformation « élastique » |

[PRATIQUE] En production réelle, les trois sont **combinées** : un personnage peut être en cut-out avec
des mains redessinées image par image pour les gros plans. Le modèle doit donc permettre la **coexistence
par plan et par élément**, pas imposer une famille par production.

## 3. Le problème des dessins : volume et versionnement

[PRATIQUE] Une séquence de 10 secondes en 24 images par seconde représente 240 dessins. Une série de
26 épisodes de 22 minutes représente plusieurs dizaines de milliers de dessins.

[PROPOSITION] Chaque dessin est un **asset immuable versionné**, jamais un objet mutable au fil de
l'édition. Trois conséquences :

| Conséquence | Raison |
|---|---|
| Un dessin est adressé par identifiant + version | Permet la reprise sans écraser |
| Les calques de dessin (genga / dōga / clean-up / couleurs) sont séparés | Correspond au pipeline réel (`RND-AN-01` §7) |
| Une correction produit une nouvelle version, pas une modification | Préserve l'historique et permet le retour |

[PROPOSITION] Le **statut d'un dessin** est une donnée de production : `rough`, `tied-down`, `clean`,
`colored`, `approved`. C'est ce qui permet de savoir où en est un plan, conformément à l'état par étape
de `RND-AN-01`.

## 4. Le problème du cut-out : les pièces et leurs articulations

[PROPOSITION] Un personnage cut-out est un **graphe de pièces** :

```jsonc
{
  "id": "CHAR-mika",
  "kind": "cutout",
  "parts": [
    { "id": "head",  "asset": "asset://mika-head", "pivot": [0.5, 0.9] },
    { "id": "torso", "asset": "asset://mika-torso", "pivot": [0.5, 0.1] },
    { "id": "arm-l", "asset": "asset://mika-arm",  "pivot": [0.5, 0.05] }
  ],
  "hierarchy": [
    { "parent": "torso", "child": "head" },
    { "parent": "torso", "child": "arm-l" }
  ],
  "swapSets": {
    "mouth": ["mika-mouth-a", "mika-mouth-b", "mika-mouth-o"],
    "hand":  ["mika-hand-open", "mika-hand-fist"]
  }
}
```

Deux notions sont essentielles et souvent absentes des outils simples :

- **`pivot`** : le point de rotation, exprimé en coordonnées normalisées de la pièce. Un pivot mal placé
  produit un mouvement faux, et c'est la première source d'erreur ;
- **`swapSets`** : les jeux d'alternatives (bouches, mains, yeux) qui permettent l'expression sans
  redessiner. C'est ce qui rend le cut-out rentable.

## 5. Le problème du squelette 2D : déformation

[PRATIQUE] Un squelette 2D associe des **os** à un **maillage**, avec des poids. La déformation est
calculée par interpolation des transformations. Deux techniques coexistent :

| Technique | Principe | Qualité | Coût |
|---|---|---|---|
| **Rigide** (attachement par os) | Chaque sommet suit un seul os | Bonne pour objets rigides | Faible |
| **Lissée** (poids multiples) | Chaque sommet suit plusieurs os pondérés | Bonne pour organique | Moyen |
| **Maillage déformable** | Grille de points + déformations | Très bonne | Élevé |

[PROPOSITION] Pour un produit destiné à des non-spécialistes, la **déformation lissée** est le bon
niveau : elle produit un résultat acceptable sans demander de peindre des poids à la main. La
déformation par maillage complet doit rester accessible en mode avancé, pas être le défaut.

## 6. La question du dessin par-dessus la marionnette

[PRATIQUE] La pratique professionnelle consiste à **corriger à la main** certaines images d'une
animation cut-out ou riggée, pour les poses difficiles. C'est ce qu'on appelle le « retake » ou le
« fix ».

[PROPOSITION] Le modèle doit permettre un **calque de correction manuelle** posé sur un plan animé,
sans casser le lien avec l'animation sous-jacente :

```text
Plan S01-012
  ├── [base]   animation cut-out (générée par le rig)
  └── [patch]  dessins de correction sur les images 42, 43, 44
```

Le patch est **daté**, **révisable**, et **invalidé** si l'animation sous-jacente change sur ces images.
Sans cette invalidation, une correction reste appliquée à une image qui n'existe plus — un défaut
classique et difficile à détecter.

## 7. La couleur : les modèles de remplissage

[PRATIQUE] En 2D traditionnelle, la couleur est appliquée par un **modèle de remplissage** (color model)
qui associe chaque zone fermée à une couleur, souvent avec des ombres en tons directs.

[PROPOSITION] Le modèle de remplissage est un **asset séparé du dessin** : il référence les régions du
dessin par identifiant de zone. Un redessin peut alors conserver la colorisation si les zones sont
retrouvées, ou signaler une rupture si elles ne le sont pas.

C'est un point où un produit peut apporter une valeur réelle : le recoloriage automatique est un gain de
temps considérable, **à condition de vérifier** que les zones sont bien appariées. Un recoloriage
silencieusement faux est pire qu'un recoloriage manuel.

## 8. Ce que cette étude ne prouve pas

- Aucune production réelle n'a été observée.
- Les affirmations sur les erreurs typiques (déformation « carton ») relèvent de la pratique connue, non
  mesurées.
- La faisabilité technique de la déformation lissée sans peinture de poids n'est pas démontrée.
- L'appariement automatique de zones entre redessins n'a pas été testé ; c'est un problème de vision par
  ordinateur non trivial.
- Les ordres de grandeur de volume (240 dessins pour 10 s) sont arithmétiques, pas issus d'un projet
  réel.

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-AN-03-C01` | Les trois familles coexistent dans un même plan, par élément | Inspection de schéma |
| `RND-AN-03-C02` | Un dessin est un asset immuable versionné, jamais modifié en place | Test d'intégrité |
| `RND-AN-03-C03` | Chaque dessin porte un statut de production parmi une liste fermée | Validation de schéma |
| `RND-AN-03-C04` | Les pivots de pièces cut-out sont exprimés en coordonnées normalisées | Validation de schéma |
| `RND-AN-03-C05` | Un patch de correction est invalidé quand l'animation sous-jacente change sur ses images | Test fonctionnel |
| `RND-AN-03-C06` | Un recoloriage automatique signale les zones non appariées | Test fonctionnel |

## 10. Questions ouvertes

- `RND-Q-100` : faut-il un format de dessin propre (vectoriel ou matriciel), ou dépendre des formats
  d'import (PSD, TVPaint, SVG) ?
- `RND-Q-101` : quel niveau de rigging automatique est atteignable sans peinture de poids manuelle ?

## 11. Recommandation

[PROPOSITION] Reconnaître les trois familles et permettre leur coexistence par élément ; traiter le
dessin comme un asset immuable versionné avec un statut de production ; modéliser le cut-out comme un
graphe de pièces avec pivots et jeux d'alternatives ; retenir la déformation lissée comme défaut ;
rendre le patch de correction explicite et invalidable ; séparer le modèle de remplissage du dessin et
signaler tout appariement incertain.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Trois familles et leurs propriétés, dessins comme assets versionnés, cut-out par pièces, déformation, patchs, modèle de remplissage. |
