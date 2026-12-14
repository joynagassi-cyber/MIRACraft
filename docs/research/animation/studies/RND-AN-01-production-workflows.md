# RND-AN-01 — Workflows de production animée

**Document :** `RND-AN-01`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude de compréhension métier  
**Domaine :** Animation Studio (`RND-AN`)  
**Études liées :** `RND-AN-02`, `RND-AN-06` (modèle temporel), `RND-GB-03` (document multipage)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Première étude du domaine. Elle répond à : **quels sont les types réels de production animée, comment
se déroulent-ils, qui y travaille, et qu'est-ce qui les distingue ?**

Sans cette cartographie, on conçoit « un studio d'animation » comme un logiciel unique, alors qu'une
animation de logo de trois secondes et une série de 26 épisodes n'ont ni le même cycle, ni les mêmes
rôles, ni les mêmes besoins d'outillage.

Hors périmètre : les techniques d'animation elles-mêmes (→ études 03 à 09), le modèle temporel
(→ `RND-AN-06`).

## 2. Les cinq types de production

[PROPOSITION] Classer par **type de production** plutôt que par technique est la seule classification
qui reflète le travail. Un studio ne dit pas « je fais de la 3D » ; il dit « je fais un habillage de
chaîne » ou « je fais un pilote de 12 minutes ».

| Type | Durée typique | Cycle | Contrainte dominante | Livrable |
|---|---|---|---|---|
| **Habillage / motion design** | 3 s – 30 s | Jours | Cohérence de marque, déclinaisons multi-formats | Fichier vidéo ou animation web |
| **Animation de logo** | 1 s – 5 s | Heures | Signature, lisibilité réduite, boucle | Fichier léger, souvent Lottie |
| **Publicité / clip court** | 15 s – 3 min | Semaines | Récit condensé, synchronisation son | Master vidéo |
| **Série / court métrage 2D** | 2 min – 26 min × N épisodes | Mois | Continuité, cohérence de production, volume | Épisodes, séquences |
| **Film / production 3D** | 1 min – 90 min | Mois-années | Pipeline lourd, interdépendances, reprise | Plans composités |

[PRATIQUE] Ces types diffèrent sur un axe décisif : **le nombre de plans et le coût de reprise d'un
plan**. Un habillage compte un à cinq plans ; un épisode de série en compte 200 à 400 ; un long métrage
1 000 à 2 500.

Conséquence directe : un outil qui fonctionne pour cinq plans s'effondre à 400. **La gestion de volume
est un problème de conception de premier ordre**, pas une optimisation tardive.

## 3. Les rôles d'une production animée

[PRATIQUE]

| Rôle | Responsabilité | Livrable |
|---|---|---|
| **Scénariste** | Récit, dialogues, découpage narratif | Script |
| **Storyboarder** | Découpage visuel plan par plan | Storyboard |
| **Directeur de l'animation** | Intention de mouvement, arbitrage | Animation direction, retours |
| **Character designer** | Conception des personnages, expressions | Modèle, planches |
| **Rigger** | Squelette, contrôles, poids | Rig exploitable |
| **Animateur** | Mouvement, jeu, timing | Plans animés |
| **Layout / décor** | Composition, caméra, arrière-plans | Layout, décors |
| **Compositeur / VFX** | Assemblage final, effets | Plans composités |
| **Monteur** | Rythme global, assemblage | Montage |
| **Sound designer / musicien** | Son, doublage, musique | Bande-son |
| **Directeur de production** | Planning, suivi, livraisons | Suivi de production |

[PROPOSITION] Trois de ces rôles ont une **interface avec l'outil** très différente des autres :

- le **directeur de l'animation** ne produit pas, il **arbitre** — son besoin est la revue, pas l'édition ;
- le **directeur de production** ne touche pas aux plans, il **suit l'avancement** — son besoin est le
  tableau de bord et les dépendances ;
- le **monteur** travaille sur une timeline d'ensemble, pas sur des plans isolés.

Un studio d'animation n'est donc pas un éditeur de plans : c'est **un système de production avec des
vues par rôle**. C'est la différence la plus structurante avec un logiciel d'animation classique.

## 4. Le pipeline d'une production séquencée

[PRATIQUE] Pour une série ou un court métrage, le déroulé est stable depuis des décennies :

```text
1. Développement      → concept, bible, scénario
2. Préproduction      → storyboard, character design, décors, animatique
3. Production         → layout, animation, clean-up, couleurs  (ou 3D : modé, rig, anim, sim)
4. Post-production    → compositing, effets, montage, son
5. Livraison          → masters, déclinaisons, sous-titres
```

Trois propriétés de ce pipeline sont déterminantes :

### 4.1 Il est profondément séquentiel par plan, parallèle par épisode

Chaque plan traverse toutes les étapes ; plusieurs plans sont simultanément à des étapes différentes.
Un outil doit donc représenter **un état par plan par étape**, pas un état global.

```text
Plan S01-012 : storyboard ✅ → layout ✅ → animation 🔄 → clean-up ⬜ → compositing ⬜
Plan S01-013 : storyboard ✅ → layout ✅ → animation ✅ → clean-up 🔄 → compositing ⬜
```

### 4.2 Une étape aval invalide un travail amont

Un changement de scénario en production oblige à refaire le storyboard, donc l'animatique, donc
l'animation. C'est exactement le problème d'impact de `RND-PD-12`, et il est ici **plus grave** :
refaire trois secondes d'animation représente des jours de travail.

[PROPOSITION] Le mécanisme d'impact du Product Design est réutilisable, mais avec une différence : en
animation, l'impact doit être **estimé en effort** (jours de travail), pas seulement en nombre
d'artefacts touchés. Un plan touché n'est pas une unité de coût ; le nombre de secondes et le stade
atteint le sont.

### 4.3 La continuité est un problème de données

[PRATIQUE] La cohérence d'un personnage entre plans (couleur, proportions, accessoires, état) est
normalement maintenue par des planches de modèle et l'attention des artistes. À grande échelle, elle se
perd.

[PROPOSITION] Un modèle de continuité vérifiable : chaque plan référence un **état de personnage**
(tenue, blessure, accessoire, heure de la journée) et un **état de décor**. Les incohérences deviennent
détectables : un personnage en tenue A au plan 12 et en tenue B au plan 13 sans événement narratif est
une anomalie signalable.

C'est un apport original possible de MIRACraft, à condition de ne pas prétendre détecter plus que des
incohérences déclarées.

## 5. Le problème du volume

[PROPOSITION] Chiffrage indicatif pour situer l'échelle :

| Production | Plans | Assets distincts | Versions par plan | Objets potentiels |
|---|---|---|---|---|
| Habillage | 3 | 20 | 5 | ~300 |
| Publicité 30 s | 15 | 80 | 15 | ~2 000 |
| Épisode 22 min | 300 | 400 | 40 | ~50 000 |
| Saison 12 épisodes | 3 600 | 1 200 | 40 | ~500 000+ |

Ces chiffres ne sont pas des mesures de MIRACraft : ils donnent l'ordre de grandeur. À 500 000 objets,
toute opération globale non bornée devient inutilisable, et toute interface qui affiche une liste
devient inexploitable.

[PROPOSITION] Trois conséquences de conception :

1. **Navigation par hiérarchie obligatoire** : épisode → séquence → plan → calque. Une liste plate est
   exclue.
2. **Opérations bornées** : toute action de masse doit être paramétrée (portée, filtre) et son coût
   annoncé.
3. **Agrégats calculés** : le tableau de bord ne lit pas 500 000 objets, il lit des agrégats maintenus.

## 6. Ce qui distingue une série animée d'un film

[PRATIQUE] La différence n'est pas seulement la durée :

| Aspect | Film | Série |
|---|---|---|
| Modèle de personnage | Figé tôt, peu de révisions | Évolue entre épisodes, parfois en cours de saison |
| Décors | Réutilisés, cohérence forte | Réutilisation massive, bibliothèque critique |
| Continuité | Interne au film | **Inter-épisodes** : c'est le problème principal |
| Planification | Globale | Par épisode, avec des équipes en parallèle |
| Reprise | Coûteuse mais localisée | Coûteuse et **propagée** entre épisodes |

[PROPOSITION] Une série impose donc un **niveau de modèle supplémentaire** : la saison, avec ses
règles de continuité inter-épisodes. Le modèle `épisode → séquence → plan` ne suffit pas.

## 7. Le pipeline manga/anime : ce qui le distingue

[PRATIQUE] Le pipeline japonais classique a des particularités qui ne sont pas de simples variantes :

| Particularité | Description | Conséquence pour l'outil |
|---|---|---|
| **Genga / dōga** | Dessins clés puis intercalaires, souvent externalisés | Séparation nette entre deux niveaux de dessin, avec suivi de sous-traitance |
| **Sakuga** | Plans à animation exceptionnelle, identifiés et valorisés | Métadonnée de plan : niveau de qualité, budget |
| **Bank / stock shots** | Séquence réutilisée (transformation, attaque) | Asset partagé entre épisodes, avec variantes |
| **Layout japonais** | Très précis, avec indication de caméra et de lumière | Le layout porte plus d'information que dans le pipeline occidental |
| **Episodes en parallèle** | Plusieurs équipes, plusieurs épisodes simultanés | Coordination inter-épisodes native |
| **Adaptation manga** | Le découpage de la planche contraint le storyboard | Lien entre planche source et storyboard |

[PROPOSITION] Ces particularités ne justifient pas un produit séparé, mais elles justifient des
**types d'objets supplémentaires** : `bank_shot`, `sakuga_plan`, `genga_layer`, `doga_layer`,
`manga_reference`. Les ajouter au modèle commun coûte moins que de les improviser.

C'est aussi la demande explicite du porteur du projet : pipelines manga/anime, épisodes, séquences.

## 8. Ce que cette étude propose

[PROPOSITION] Cinq principes pour l'Animation Studio :

| Principe | Justification |
|---|---|
| Classer par type de production | Les besoins diffèrent radicalement, la technique ne les distingue pas |
| Représenter un état par plan et par étape | Un état global est faux dès le deuxième épisode |
| Estimer l'impact en effort, pas en nombre d'artefacts | L'unité de coût est la seconde de plan au stade atteint |
| Modéliser la continuité comme donnée | Seule façon de la vérifier au-delà de quelques plans |
| Naviguer par hiérarchie, opérer de façon bornée | À 500 000 objets, tout le reste est inutilisable |

## 9. Ce que cette étude ne prouve pas

- Aucune production réelle n'a été observée. Les pipelines décrits viennent de la littérature
  professionnelle et de la documentation des outils, pas d'une enquête.
- Les chiffres de volume de la section 5 sont des ordres de grandeur, pas des mesures.
- La classification en cinq types est proposée, pas validée : les frontières sont poreuses (une série
  courte est proche d'un court métrage).
- La faisabilité d'une détection de continuité n'est pas démontrée ; elle dépend de la qualité des
  déclarations.
- Les particularités manga/anime listées sont documentaires ; leur importance relative varie fortement
  selon les studios.

## 10. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-AN-01-C01` | Le produit distingue au moins les cinq types de production | Revue de conception |
| `RND-AN-01-C02` | Chaque plan porte un état par étape de pipeline, pas un état global | Inspection de schéma |
| `RND-AN-01-C03` | L'estimation d'impact est exprimée en effort (secondes × stade), pas en nombre d'objets | Test fonctionnel |
| `RND-AN-01-C04` | La continuité de personnage et de décor est modélisée et vérifiable sur les attributs déclarés | Test fonctionnel |
| `RND-AN-01-C05` | Aucune vue ne présente une liste plate de plus de N éléments sans hiérarchie | Revue de conception |
| `RND-AN-01-C06` | Les objets propres aux pipelines manga/anime existent dans le modèle | Inspection de schéma |

## 11. Questions ouvertes

- `RND-Q-096` : jusqu'où modéliser la série et la saison — un seul document par épisode lié, ou un
  document de saison englobant ?
- `RND-Q-097` : quelle unité d'effort utiliser pour l'estimation d'impact (secondes de plan, jours,
  points de complexité), et qui la calibre ?

## 12. Recommandation

[PROPOSITION] Structurer l'Animation Studio par **types de production**, avec un modèle commun
hiérarchique (production → épisode/saison → séquence → plan → calque) portant un état par étape,
une continuité déclarée et des objets spécifiques au pipeline manga/anime. Traiter le volume comme une
contrainte de conception de premier ordre.

## 13. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Cinq types de production, rôles et vues par rôle, pipeline séquentiel par plan, problemes de volume et de continuité, spécificités manga/anime. |
