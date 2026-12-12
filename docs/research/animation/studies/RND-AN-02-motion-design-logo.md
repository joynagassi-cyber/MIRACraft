# RND-AN-02 — Motion design et animation de logo

**Document :** `RND-AN-02`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique et conceptuelle  
**Domaine :** Animation Studio (`RND-AN`)  
**Études liées :** `RND-AN-01`, `RND-AN-06` (modèle temporel), `RND-GB-09` (signes), `RND-GB-10` (tokens)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment animer une identité de marque avec justesse — et pourquoi est-ce un problème
différent de l'animation de personnage ?**

L'animation de logo est la porte d'entrée la plus naturelle dans l'Animation Studio : courte, à forte
valeur perçue, réutilisable. C'est aussi le cas où la contrainte de marque est la plus forte : une
animation de logo qui trahit le signe détruit plus qu'elle n'apporte.

Hors périmètre : l'animation de personnage (`RND-AN-03`, `RND-AN-04`), le rendu vidéo (`RND-AN-08`).

## 2. Faits

[FAIT] **Lottie** est le format d'animation vectorielle le plus répandu sur le web et le mobile
(bibliothèque `lottie-web` 5.13.0, MIT). Il décrit des animations par des propriétés animées sur des
formes vectorielles, exportées depuis After Effects via Bodymovin. C'est un **format de lecture**, pas
un format d'édition : on n'y écrit pas une animation complexe à la main.

[FAIT] **Rive** (`@rive-app/canvas` 2.59.0, MIT) propose un modèle de machine à états interactive avec
animation : une animation peut réagir à une entrée utilisateur sans JavaScript écrit à la main. Son
format est un binaire propriétaire documenté.

[FAIT] **`motion`** (15.0.2, MIT, ex-Framer Motion) et **`animejs`** (5.0.1, MIT) sont des
bibliothèques d'animation déclarative côté navigateur ; **`gsap`** 3.15.1 est sous licence « standard no
charge » avec des conditions commerciales pour certains usages — **ce n'est pas une licence open
source**, ce qui doit interdire de la traiter comme les autres.

[FAIT] **`@theatre/core`** 0.7.2 (Apache-2.0) propose un modèle de timeline d'édition (projet, feuille,
séquence, pistes) sérialisable en JSON — c'est l'un des rares modèles **éditables** ouverts.

[FAIT] `RND-GB-10` a introduit un type de token `motion` (durée, courbe) précisément pour que
l'animation de logo partage ses constantes avec l'interface.

## 3. Ce qui rend une animation de logo juste

[PRATIQUE] Une animation de marque réussie respecte des contraintes qui ne sont pas esthétiques mais
structurelles :

| Contrainte | Raison |
|---|---|
| Le signe apparaît **reconnaissable à la dernière image** | C'est le point d'arrivée, pas l'effet |
| Le mouvement part d'un **élément du signe** | Un mouvement venu d'ailleurs n'appartient pas à la marque |
| Le rythme respecte une **courbe de marque** | Une courbe par défaut produit un résultat générique |
| La version courte existe | 1,5 s pour un prélancement, 0,6 s pour un rappel |
| La version boucle proprement | Un habillage tourne en boucle |
| La version statique existe | Réduction de mouvement, image fixe, impression |

[PROPOSITION] La dernière ligne est un impératif d'accessibilité : `prefers-reduced-motion` doit
produire un résultat **conçu**, pas l'arrêt brutal de l'animation à l'image zéro.

## 4. Le vocabulaire de mouvement de marque

[PROPOSITION] Un mouvement de marque se décrit par sept paramètres, réutilisables et vérifiables :

```jsonc
{
  "id": "MOTION-brand-enter",
  "name": "Entrée principale",
  "durationMs": 1200,
  "easing": { "type": "bezier", "points": [0.22, 1, 0.36, 1] },
  "origin": { "element": "MARK-1/symbol", "anchor": "optical-center" },
  "staggerMs": 80,
  "distance": { "unit": "ratio", "value": 0.4 },
  "holdMs": 300,
  "reducedMotion": { "strategy": "crossfade", "durationMs": 200 }
}
```

Deux choix méritent d'être justifiés :

- **`origin` référence un élément du signe**, pas une coordonnée. C'est ce qui relie l'animation à la
  marque (`RND-GB-09`) et rend l'animation adaptable aux variantes ;
- **`reducedMotion` est obligatoire** dans le schéma. Une animation sans stratégie de réduction de
  mouvement est invalide, pas « à compléter plus tard ».

## 5. Les trois niveaux de production d'une animation de logo

[PROPOSITION]

| Niveau | Description | Compétence requise | Réutilisable |
|---|---|---|---|
| **Déclinaison** | Paramètres appliqués à une animation existante (durée, courbe, couleur) | Faible | Oui, par déclinaison |
| **Composition** | Assemblage de mouvements élémentaires sur les éléments du signe | Moyenne | Partiellement |
| **Création** | Invention d'un mouvement original | Élevée | Non |

[PROPOSITION] Le produit doit couvrir les deux premiers niveaux et **assister** le troisième, sans
prétendre le remplacer. C'est la même position que pour le logo lui-même (`RND-GB-02`) : explorer oui,
décider non.

Ce découpage a un intérêt pratique : le niveau 1 est entièrement automatisable à partir des tokens
`motion` de la marque, et il couvre sans doute 70 % des besoins réels (décliner l'animation sur un
nouveau format, une nouvelle couleur, une durée différente).

## 6. Le problème du format de sortie

[PROPOSITION] Tableau de décision pour l'export d'une animation de logo :

| Cible | Format | Avantage | Limite |
|---|---|---|---|
| Web / application | Lottie | Léger, universel, contrôlable | Édition difficile, expressivité limitée |
| Web interactif | Rive | Machine à états, interactivité | Format propriétaire, écosystème plus jeune |
| Réseaux sociaux / vidéo | MP4 / WebM | Universel | Pas de transparence (MP4), poids |
| Vidéo avec alpha | WebM VP9 / ProRes 4444 | Transparence | Support inégal |
| Habillage animé d'interface | CSS / WAAPI | Natif, accessible | Expressivité limitée |
| Impression | Séquence d'images / PDF | Contrôle | Pas animé |

[PROPOSITION] MIRACraft ne doit pas choisir **un** format de sortie : l'animation est une source, les
formats sont des projections — exactement le principe retenu pour le document graphique (`RND-GB-03`)
et le vectoriel (`RND-GB-07`).

### 6.1 La perte de projection doit être déclarée

Animer en Lottie **perd** certaines choses : flous, effets de particules, expressions avancées,
masques complexes. La projection doit produire un **rapport de perte**, comme le handoff du Product
Design (`RND-PD-14`).

## 7. L'animation de logo dans un système de marque

[PROPOSITION] Une animation de marque est un **asset du Brand System**, avec les mêmes règles :

| Règle | Application |
|---|---|
| Versionnée | Release du Brand System (`RND-GB-10`) |
| Référencée, pas copiée | Les supports la référencent |
| Contrainte | Durée, courbe et origine issues des tokens `motion` |
| Validée humainement | Un mouvement de marque est un acte d'identité |
| Déclinée | Formats, durées, positions |

[PROPOSITION] Ajouter un type d'artefact au Brand System : `brand.motion`, aux côtés des tokens,
assets, composants et règles. C'est une extension d'ADR-038, à soumettre à arbitrage.

## 8. Ce que cette étude ne prouve pas

- Aucune animation n'a été produite ni testée : ni Lottie, ni Rive, ni WebM alpha.
- Les taux de perte de chaque projection sont décrits qualitativement, sans mesure.
- L'hypothèse « 70 % des besoins sont des déclinaisons » est une intuition, pas un chiffre observé.
- Aucune évaluation de la qualité perçue des animations proposées.
- La licence GSAP (non open source) est signalée, mais son texte n'a pas été analysé juridiquement.

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-AN-02-C01` | Une animation de marque déclare obligatoirement `reducedMotion` | Validation de schéma |
| `RND-AN-02-C02` | L'origine du mouvement référence un élément du signe, pas une coordonnée | Validation de schéma |
| `RND-AN-02-C03` | Toute projection vers un format produit un rapport de perte | Test fonctionnel |
| `RND-AN-02-C04` | Les constantes de mouvement proviennent des tokens `motion` de la marque | Test fonctionnel |
| `RND-AN-02-C05` | L'arrêt de l'animation produit une image finale reconnaissable, pas l'image zéro | Test visuel |
| `RND-AN-02-C06` | Aucun export n'est présenté comme fidèle si des éléments sont perdus | Revue de l'interface |

## 10. Questions ouvertes

- `RND-Q-098` : faut-il un format d'échange propre pour les animations de marque (pour survivre à un
  changement de moteur), et lequel ?
- `RND-Q-099` : le type `brand.motion` doit-il être un artefact du Brand System (ADR-038) ou un token
  (`RND-GB-10`) étendu — ou les deux ?

## 11. Recommandation

[PROPOSITION] Décrire le mouvement de marque par sept paramètres dont une origine liée au signe et une
stratégie de réduction de mouvement obligatoire ; couvrir déclinaison et composition, assister la
création ; ne pas choisir un format unique de sortie mais projeter avec rapport de perte ; traiter
l'animation comme un asset de marque versionné.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Contraintes de justesse, vocabulaire à sept paramètres, trois niveaux, formats de sortie et pertes, intégration au Brand System. |
