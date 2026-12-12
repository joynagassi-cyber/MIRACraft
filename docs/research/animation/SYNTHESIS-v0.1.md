# Synthèse du domaine Animation — v0.1

**Document :** `RND-AN-SYNTH`  
**Version :** 0.1  
**Statut :** Synthèse de recherche — assemble les études, ne décide rien  
**Date :** 2026-12-12  
**Type :** Synthèse transversale  
**Domaine :** Animation Studio (`RND-AN`)  
**Portée :** `RND-AN-01` à `RND-AN-14`

## 1. Ce que ce document est

Il **assemble** quatorze études et nomme ce qui reste à trancher. Il **n'ajoute aucune proposition** qui
ne soit déjà dans une étude. Il ne vaut pas décision.

## 2. La question du domaine

> Comment un studio intégré permet-il de produire une animation — d'un logo de deux secondes à un
> épisode de vingt-deux minutes — sans se réduire au mouvement de composants d'interface, et sans
> choisir prématurément un moteur unique ?

Deux réponses, et elles sont différentes :

- **la structure** vient du type de production, pas de la technique (`AN-01`) ;
- **la profondeur** vient du modèle temporel, pas du moteur de rendu (`AN-06`).

## 3. L'architecture en huit couches

```text
1. Production      saison → épisode → séquence → plan            (AN-01, AN-10)
2. Portes          layout → enshutsu → sakkan → genga → dōga…
3. Préparation     script, storyboard, layout, animatique        (AN-05)
4. Personnages     identité, modèle, états, représentations      (AN-04)
5. Matière         2D (frame/cut-out/squelette), 3D, scènes      (AN-03, AN-08)
6. Temps           rationnel, hiérarchie, keyframes, courbes     (AN-06)
7. Composition     caméra, compositing, effets, son              (AN-07, AN-09, AN-12)
8. Sortie          projections (OTIO, glTF, Lottie, vidéo)       (AN-13, AN-14)
```

Une dépendance à sens unique : une couche ne remonte jamais. Le temps ne dépend pas du rendu ; la
production ne dépend pas de l'outil.

## 4. Les cinq invariants du domaine

### 4.1 Le plan est l'unité, pas le projet

Un plan porte un état par étape de pipeline (`AN-01`), ses portes de contrôle (`AN-10`), ses durées et
sa cadence (`AN-05`), ses personnages et lieux, son compositing (`AN-09`), son son (`AN-12`). Un état
global de projet est une abstraction qui ment dès le deuxième épisode.

### 4.2 Le temps est un nombre, pas une impression

Secondes rationnelles, cadence rationnelle, quatre temps distincts (`AN-06`). Un timecode est un
affichage. Un flottant en secondes accumule des erreurs qui deviennent visibles à la dixième minute.

### 4.3 Ce qui n'est pas déclaré ne peut pas être vérifié

Continuité de personnage (`AN-04`), continuité inter-épisodes (`AN-10`), raccords de storyboard
(`AN-05`), tracking avec confiance (`AN-09`), mesure de loudness (`AN-12`). Cinq études aboutissent au
même constat : **le contrôle n'est possible que sur ce qui est déclaré**, et le déclaratif peut être
faux — d'où l'obligation de le dire.

### 4.4 Rien n'est un aller-retour

Une projection vers un format externe perd des informations (`AN-13`). Un livrable généré n'entre en
production que par une porte de validation (`AN-11`). Un rendu n'est déterministe que si on l'a conçu
ainsi (`AN-06`, `AN-08`).

### 4.5 Le livrable final n'est qu'une projection

L'animation est une source ; MP4, Lottie, OTIO, glTF sont des projections avec rapport de perte. C'est
le même principe que le document graphique (`GB-03`) et le vectoriel (`GB-07`).

## 5. Ce que le domaine a rendu visible

### 5.1 Le pipeline japonais est un meilleur modèle que le pipeline occidental

Non par supériorité artistique, mais parce qu'il **nomme ses portes de contrôle** : layout, seisaku,
enshutsu, sakkan, sō sakkan, genga, nigen, dōga, dōga kensa, shiage, henshū (`AN-10`). Modéliser le cas
le plus explicite et rendre les autres configurables coûte moins que l'inverse.

### 5.2 La synchronisation sonore a deux modèles opposés

Occidental : dialogue avant, image après. Japonais : image avant, voix après (アフレコ). Un produit qui
n'a que le lip-sync phonétique ne peut pas produire dans le second (`AN-12`).

### 5.3 Aucune brique ne couvre le modèle

Le tableau de couverture de `AN-13` est sans ambiguïté : aucun format externe ne couvre plus de la
moitié des éléments. `AN-14` en tire quatre incompatibilités structurelles.

### 5.4 La brique la plus adaptée n'est pas libre de droits

GSAP est la timeline la plus complète de l'écosystème et n'est pas open source. C'est un piège qui
coûte cher s'il est découvert tard (`AN-14`, Q-121).

### 5.5 Le volume change la conception

Un habillage compte 3 plans, une saison 3 600, une production longue davantage (`AN-01`). Toute
opération non bornée devient inutilisable, toute liste plate devient illisible.

## 6. Les tensions non résolues

| Tension | Pôles | Où | Ce qui la tranchera |
|---|---|---|---|
| **Modèle propre vs brique existante** | Maîtrise / vitesse | `AN-06`, `AN-14` | Arbitrage du porteur (Q-121) |
| **Temps réel vs qualité de rendu** | Interactivité / production | `AN-08` | Qualité d'aperçu acceptable (Q-112) |
| **Agents utiles vs usine à illusions** | Automatisation / cohérence | `AN-11` | Pilotage par exception (HYP-059) |
| **Déclaration vs charge de travail** | Vérifiabilité / friction | `AN-01`, `AN-10` | Tests d'usage (HYP-049) |
| **Explicite japonais vs implicite occidental** | Lisibilité / surcharge | `AN-10` | Deux équipes de styles différents (HYP-058) |
| **Gabegie de formats** | Un format unique / projections multiples | `AN-13` | Coût réel de chaque projection |

## 7. Ce qui est prêt à être décidé

Dix-sept propositions du domaine sont suffisamment argumentées. Les principales :

| # | Proposition | Étude |
|---|---|---|
| 1 | Structuration par type de production | `AN-01` |
| 2 | Impact estimé en effort, pas en artefacts | `AN-01` |
| 3 | Temps rationnel, quatre temps | `AN-06` |
| 4 | Hiérarchie temporelle sans état | `AN-06` |
| 5 | Portes de contrôle nommées et configurables | `AN-10` |
| 6 | Crédit genga/nigen représentable | `AN-10` |
| 7 | Continuité inter-épisodes par état déclaré | `AN-10` |
| 8 | Mode de synchronisation buccale déclarable | `AN-12` |
| 9 | Agents conditionnés à une porte de validation | `AN-11` |
| 10 | Détection de boucle agentique | `AN-11` |
| 11 | Architecture de rendu hybride | `AN-08` |
| 12 | Compositing en flottant | `AN-09` |
| 13 | Tracking avec indice de confiance | `AN-09` |
| 14 | Projections avec rapport de perte | `AN-13` |
| 15 | Modèle temporel propre, briques comme exécuteurs | `AN-14` |
| 16 | Aucune brique GPL intégrée | `AN-14` |
| 17 | Réduction de mouvement obligatoire en motion de marque | `AN-02` |

## 8. Ce qui n'est pas décidable maintenant

| Question | Pourquoi elle attend |
|---|---|
| Q-111 — orchestrer Blender | Exige un avis juridique sur la GPL et un test d'infrastructure |
| Q-117 — agent directeur artistique | Dépend de la position du porteur sur la substitution des rôles |
| Q-118 — doublage multilingue | Dépend du public visé, non défini |
| Q-121 — GSAP ou moteur propre | Dépend de la politique de licences (Q-095) |

## 9. La dette de recherche du domaine

| Dette | Impact |
|---|---|
| Aucune production observée | Le modèle vient de la littérature et de blogs de studio, pas d'entretiens |
| Aucun prototype | Le modèle temporel est argumenté, non éprouvé — or c'est la fondation |
| Aucune mesure de performance | Les volumes annoncés ne sont pas testés |
| Sources japonaises hétérogènes | Wiki communautaire et blogs ; à compléter par des entretiens |
| Aucune vérification de licence | Métadonnées npm/PyPI, pas les fichiers LICENSE |
| Aucune évaluation de l'acceptation | Aucun utilisateur consulté |

La première ligne est la plus lourde : ce domaine est le plus éloigné de l'expérience directe de
l'agent, et c'est celui où le risque d'un modèle plausible mais faux est le plus élevé.

## 10. Ce que le domaine apporte au reste du programme

| Apport | Vers |
|---|---|
| Quatre temps distincts | Toutes les timelines du produit |
| Le plan comme unité avec état par étape | Product Design (écrans), Graphic (pages) |
| Portes de contrôle configurables | Toute production avec validation |
| Distinction projection / aller-retour | `GB-13`, `PD-14`, `AN-13` |
| Détection de boucle agentique | `RND-PL` (orchestration transverse) |
| Le type `motion` de `GB-10` trouve son consommateur | Graphic ↔ Animation |
| Le modèle contenu + composition de `GB-03` sert au storyboard | Graphic → Animation |

Le dernier point est le plus structurant : **les deux domaines ont construit, séparément, la même
séparation contenu / composition / sérialisation**. C'est le signe qu'un modèle commun aux trois
studios est possible, et c'est la principale question qui reste ouverte au niveau du programme.

## 11. Recommandation

[PROPOSITION] Considérer le domaine Animation comme **couvert au niveau documentaire** et **non validé**.
Avant toute spécification :
1. trancher la politique de licences (Q-095) et le choix GSAP / moteur propre (Q-121) ;
2. prototyper le modèle temporel sur un cas court (un habillage de 5 plans) ;
3. conduire des entretiens avec au moins un studio de production sérielle.

Ne pas ouvrir de nouvelles études dans ce domaine avant ces trois étapes.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Huit couches, cinq invariants, cinq résultats contre-intuitifs, six tensions, dix-sept propositions, dette de recherche. |
