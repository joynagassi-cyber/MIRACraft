# RND-AN-04 — Character design, rigging et skinning

**Document :** `RND-AN-04`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique et conceptuelle  
**Domaine :** Animation Studio (`RND-AN`)  
**Études liées :** `RND-AN-01` (continuité), `RND-AN-03` (pipelines 2D), `RND-AN-08` (3D)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment décrire un personnage une fois, et le rendre utilisable dans plusieurs
pipelines — cut-out, squelette 2D, 3D — sans le redéfinir à chaque fois ?**

C'est le problème le plus coûteux d'une production séquencée : un personnage mal défini produit des
incohérences dans 300 plans. Le character design est un acte de spécification, pas seulement de dessin.

Hors périmètre : le dessin de personnage en tant que pratique artistique (non automatisable), le rendu.

## 2. Ce qu'est un personnage du point de vue des données

[PROPOSITION] Un personnage est **quatre choses distinctes** :

| Couche | Contenu | Stabilité |
|---|---|---|
| **Identité** | Nom, rôle narratif, description | Décennies |
| **Modèle visuel** | Proportions, palette, formes, détails | Années |
| **États** | Tenues, expressions, blessures, âge, accessoires | Par plan / par épisode |
| **Représentations** | Dessins de modèle, rig cut-out, rig 2D, modèle 3D | Par pipeline |

[PROPOSITION] La confusion la plus répandue est de traiter « le personnage » comme un fichier. Un
personnage est un **ensemble de couches avec des durées de vie différentes** — et c'est précisément pour
cela qu'il peut être partagé entre pipelines.

### 2.1 Le modèle visuel comme contrat

[PROPOSITION] Le modèle visuel porte les invariants qui doivent survivre à tout plan :

```jsonc
{
  "id": "CHAR-mika",
  "proportions": { "headToBody": 0.2, "unit": "ratio" },
  "palette": ["COL-skin", "COL-hair", "COL-coat"],
  "signatureFeatures": [
    { "id": "scar-left-brow", "alwaysVisible": false, "note": "sauf plan de dos" },
    { "id": "hair-cowlick", "alwaysVisible": true }
  ],
  "forbidden": ["chapeau", "barbe"],
  "modelSheets": ["asset://sheet-front", "asset://sheet-side", "asset://sheet-expr"]
}
```

Trois champs méritent attention :

- **`signatureFeatures`** avec `alwaysVisible` : c'est ce qui permet de vérifier une incohérence. Un
  « épi de cheveux » toujours présent qui disparaît d'un plan est détectable ; une couleur de veste qui
  change sans événement narratif aussi ;
- **`forbidden`** : une contrainte négative est plus facile à vérifier qu'une contrainte positive vague ;
- **`proportions`** en ratio, jamais en pixels : seule façon de rester juste à toutes les tailles.

## 3. Les trois niveaux de rig

[PROPOSITION]

| Niveau | Complexité | Production cible | Coût de mise en place |
|---|---|---|---|
| **Pièces articulées** | Pivots, hiérarchie | Habillage, plans courts, cut-out simple | Faible |
| **Squelette + déformation lissée** | Os, poids, contraintes | Série 2D, publicité | Moyen |
| **Squelette + contrôleurs + IK** | Contrôleurs, contraintes, IK, poses | Production longue, personnage principal | Élevé |

[PRATIQUE] Le niveau 3 n'est rentable qu'à partir d'un certain volume : mettre en place un rig complet
pour un personnage vu dans trois plans est une perte. Un studio choisit généralement le niveau en
fonction du nombre de plans du personnage.

[PROPOSITION] MIRACraft peut **recommander** un niveau de rig à partir du nombre de plans prévus et du
type de production (`RND-AN-01`). C'est une aide à la décision chiffrable, pas une décision automatique.

## 4. Le skinning : le problème des poids

[PRATIQUE] Le skinning consiste à associer chaque sommet du maillage à un ou plusieurs os, avec un
poids. C'est ce qui décide de la qualité de la déformation : un poids mal peint produit un coude qui
s'écrase ou une épaule qui se déchire.

[PROPOSITION] Trois approches, par ordre croissant de qualité et de coût :

| Approche | Description | Qualité | Coût humain |
|---|---|---|---|
| **Automatique** | Poids calculés par distance aux os | Acceptable | Nul |
| **Automatique + correction** | Poids calculés puis corrigés sur les zones problématiques | Bonne | Faible |
| **Manuelle** | Poids peints intégralement | Excellente | Élevé |

[PROPOSITION] Pour un non-spécialiste, la deuxième approche est la seule viable : le calcul automatique
donne une base utilisable, et l'outil doit aider à **identifier les zones à corriger** — typiquement en
montrant les poses extrêmes où la déformation casse.

C'est un exemple de valeur propre à un outil assisté : un logiciel professionnel demande au rigger de
tester les poses lui-même ; un produit guidé peut **générer les poses de test** et signaler les
déformations suspectes.

## 5. IK, contraintes et le problème du contrôle

[PRATIQUE] L'animation par **cinématique inverse** (IK) consiste à contrôler une extrémité (main, pied)
et à laisser le système calculer les rotations intermédiaires. Elle est indispensable pour les poses
au sol et les contacts.

[PROPOSITION] Trois décisions à trancher, qui ne le sont pas ici :

| Question | Options | Conséquence |
|---|---|---|
| IK intégré au moteur ou cosmétique ? | Calcul réel / approximation guidée | Qualité contre complexité |
| Contrôleurs visibles ou masqués ? | Mode expert / assistance | Accessibilité |
| Contraintes (regard, attache) | Modélisées / ignorées | Expressivité |

[PROPOSITION] Pour un produit destiné à des non-spécialistes, l'IK doit exister mais être **invisible
par défaut** : l'utilisateur place une main, le système résout. En mode expert, les contrôleurs
apparaissent.

## 6. La continuité entre plans : le lien avec AN-01

[PROPOSITION] `RND-AN-01` a posé que la continuité est une donnée. Voici ce qu'un personnage fournit
pour la rendre vérifiable :

| Contrôle de continuité | Source | Méthode |
|---|---|---|
| Présence d'un trait signature | `signatureFeatures` | Comparaison entre plans annotés |
| Tenue cohérente | État de personnage | Diff entre états successifs |
| Palette respectée | `palette` | Écart colorimétrique (`RND-GB-05`) |
| Proportions | `proportions` | Mesure sur dessin ou modèle |
| Élément interdit | `forbidden` | Vérification de la liste |
| Âge/blessure cohérents | État narratif | Chronologie des événements du scénario |

[PROPOSITION] Les quatre premières sont partiellement automatisables ; les deux dernières dépendent
d'une **chronologie narrative** qui n'existe que si le scénario est modélisé. C'est un lien direct avec
`RND-PD-02` (exigences et récits) qu'il faudra formaliser dans `RND-AN-10`.

## 7. Le partage entre 2D et 3D

[PROPOSITION] Un personnage peut être décliné en 2D et en 3D. Ce qui se partage et ce qui ne se partage
pas :

| Se partage | Ne se partage pas |
|---|---|
| Identité et modèle visuel | Topologie de maillage |
| Palette | Poids de skinning |
| États narratifs | Expressions dessinées |
| Proportions (en ratio) | Détails de trait |
| Contraintes de continuité | Style de rendu |

[PROPOSITION] Le modèle doit donc séparer **la description** (partageable) de **la représentation**
(spécifique au pipeline). C'est exactement la séparation données/projection utilisée partout ailleurs
dans MIRACraft.

## 8. Ce que cette étude ne prouve pas

- Aucun rig n'a été construit ni testé.
- La qualité du skinning automatique n'a pas été évaluée.
- L'automatisation de la détection des déformations suspectes n'est pas démontrée ; elle suppose une
  mesure de qualité de forme, problème non trivial.
- Les niveaux de rig et les seuils de rentabilité sont des repères professionnels, non mesurés.
- La vérification de continuité par comparaison de plans annotés n'a pas été testée.

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-AN-04-C01` | Un personnage distingue identité, modèle visuel, états et représentations | Inspection de schéma |
| `RND-AN-04-C02` | Les proportions sont exprimées en ratio, jamais en unités absolues | Validation de schéma |
| `RND-AN-04-C03` | Une contrainte `forbidden` est vérifiable sur les données de plan | Test fonctionnel |
| `RND-AN-04-C04` | Un même personnage peut porter plusieurs représentations sans duplication de sa description | Test fonctionnel |
| `RND-AN-04-C05` | Un écart de palette entre plans est détecté par comparaison colorimétrique | Test fonctionnel |
| `RND-AN-04-C06` | Aucun rig n'est généré sans que l'utilisateur ait choisi son niveau | Revue de l'interface |

## 10. Questions ouvertes

- `RND-Q-101` (rigging automatique sans peinture manuelle) reste centrale.
- Nouvelle `RND-Q-102` : faut-il modéliser la chronologie narrative (événements, états) dans le studio
  d'animation, ou l'importer depuis le Product Design Studio ?
- Nouvelle `RND-Q-103` : quel format de rig 2D adopter ou définir (rig propriétaire, export Spine, autre) ?

## 11. Recommandation

[PROPOSITION] Décrire le personnage en quatre couches ; exprimer le modèle visuel comme un contrat
(proportions en ratio, traits signature, interdits, palette) ; proposer trois niveaux de rig avec une
recommandation fondée sur le volume de plans ; retenir le skinning automatique corrigé, avec génération
de poses de test ; séparer description partageable et représentation par pipeline.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Quatre couches du personnage, contrat visuel, trois niveaux de rig, skinning assisté, continuité, partage 2D/3D. |
