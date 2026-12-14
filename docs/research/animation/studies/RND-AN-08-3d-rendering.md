# RND-AN-08 — Animation 3D et rendu hors ligne

**Document :** `RND-AN-08`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique  
**Domaine :** Animation Studio (`RND-AN`)  
**Études liées :** `RND-AN-06` (temps), `RND-AN-07` (caméra), `RND-AN-09` (VFX), `RND-AN-14` (technologies)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **que faut-il pour produire des images 3D animées dans un studio intégré, et où se situe
la frontière entre ce que MIRACraft doit faire et ce qu'il doit déléguer ?**

La 3D est le domaine où l'écart entre « possible » et « raisonnable » est le plus grand. Blender est un
logiciel de plusieurs millions de lignes ; construire un équivalent n'est pas un objectif. Mais un
studio intégré doit pouvoir **orchestrer** une production 3D sans en être incapable.

Hors périmètre : le compositing (`RND-AN-09`), les formats d'échange (`RND-AN-13`).

## 2. Faits

[FAIT] **Blender** est libre (GPL) et pilotable par script Python ; c'est le seul moteur 3D complet
open source. Sa licence GPL a une conséquence pratique importante : un logiciel propriétaire ne peut pas
l'**intégrer** comme bibliothèque sans contaminer sa distribution, mais peut l'**appeler** comme
processus externe.

[FAIT] **`three` 0.187.0 (MIT)** est une bibliothèque de rendu 3D temps réel en WebGL/WebGPU côté
navigateur. Elle est excellente pour la prévisualisation, insuffisante pour un rendu de production
(éclairage global, sous-surface, motion blur de qualité).

[FAIT] **glTF 2.0** (Khronos) est le standard ouvert d'échange de scènes 3D : géométrie, matériaux
PBR, animations, squelettes. C'est le format d'échange le plus pertinent pour la 3D, mais **il ne décrit
pas une production** : ni plans, ni montage, ni pipeline.

[FAIT] Le rendu 3D de production repose sur des techniques coûteuses (path tracing, échantillonnage
multiple, dénoising) qui prennent de secondes à des heures par image. Un film de 90 minutes à 24 fps
représente **129 600 images**.

## 3. Les deux familles de rendu

[PROPOSITION]

| Famille | Principe | Vitesse | Qualité | Cas d'usage |
|---|---|---|---|---|
| **Temps réel** (rasterisation) | Projette la géométrie, éclaire par approximation | Millisecondes | Approximation visible | Prévisualisation, jeux, animation interactive |
| **Hors ligne** (path tracing) | Simule le transport de lumière | Secondes à heures | Physiquement correcte | Production cinématographique |

[PROPOSITION] Entre les deux, un continuum existe (rendu hybride, temps réel de qualité), mais un studio
doit **déclarer** dans quel régime il travaille, parce que les exigences de déterminisme, de temps de
calcul et de reprise diffèrent radicalement.

## 4. La question structurante : intégrer ou orchestrer

[PROPOSITION] Trois architectures pour la 3D dans MIRACraft :

| Architecture | Principe | Avantage | Risque |
|---|---|---|---|
| **A — Intégrée** | Moteur 3D embarqué (three) pour tout | Tout dans le navigateur, interactif | Qualité insuffisante, pas de production |
| **B — Orchestrée** | MIRACraft pilote un moteur externe (Blender en CLI) | Qualité de production, pas de réimplémentation | Fragilité de l'intégration, dépendance externe |
| **C — Hybride** | Prévisualisation intégrée + rendu délégué | Ce qu'on voit ≈ ce qu'on aura | Divergence entre aperçu et rendu (cf. `RND-GB-08`) |

[PROPOSITION] Pour MIRACraft, **C est la seule position tenable** à moyen terme : on ne réimplémente pas
un moteur de rendu physique, mais on ne peut pas non plus ne pas montrer d'aperçu.

Le point critique est le même que dans `RND-GB-08` : si l'aperçu et le rendu divergent, l'utilisateur est
trompé. La réponse est identique : un **contrat de rendu** et des **rapports d'écart** déclarés.

## 5. Ce que la 3D impose au modèle de données

[PROPOSITION] Trois exigences que la 2D ne pose pas :

| Exigence | Raison | Conséquence |
|---|---|---|
| **Références externes** | Un asset 3D (maillage, texture, HDRI) peut peser des gigaoctets | Stockage objet, pas base de données |
| **Scène comme graphe** | Hiérarchie transform, instanciation, parenté | Graphe orienté acyclique avec transformations |
| **Matériaux comme programmes** | Un matériau PBR est un ensemble de paramètres et éventuellement de nœuds | Modèle de matériau déclaratif, pas code |

[PROPOSITION] Le troisième est le plus délicat : un système de nœuds de matériau (comme dans Blender) est
un langage de programmation visuel. Le reproduire est un projet en soi.

[PROPOSITION] Position raisonnable : un **modèle de matériau PBR paramétrique** (métal, rugosité,
couleur de base, normales, émission, transmission) couvrant 90 % des cas, avec un repli déclaré vers un
matériau importé (glTF) non éditable finement.

## 6. Le rendu comme travail long

[PROPOSITION] Un rendu de production est un **travail long et faillible**. Trois propriétés doivent
être traitées explicitement :

| Propriété | Exigence |
|---|---|
| **Déterminisme** | Même scène + même graine → même image (`RND-AN-06`) |
| **Reprise** | Une interruption reprend au plan suivant, sans recalculer |
| **Suivi** | L'utilisateur voit l'avancement par plan, avec estimation |
| **Coût déclaré** | Le temps estimé et le coût sont annoncés avant lancement |
| **Échec partiel** | Un plan qui échoue n'annule pas les autres |

[PROPOSITION] Le rendu doit produire un **rapport** comparable à celui de l'export graphique
(`RND-GB-13`) : ce qui a été rendu, avec quels paramètres, ce qui a échoué, ce qui n'a pas été vérifié.

## 7. La 3D n'est pas toujours nécessaire

[PROPOSITION] Un point que les outils oublient : dans de nombreux projets, la 3D est **ponctuelle**. Un
plan sur trois cents peut être en 3D, ou un décor lointain, ou un objet tournant.

Conséquence : le modèle doit permettre une **scène 3D partielle** intégrée à un plan autrement 2D. C'est
un cas fréquent (décor 3D + personnage 2D, très courant en animation japonaise) et il ne doit pas exiger
de basculer tout le projet en 3D.

C'est un argument de plus contre l'architecture A (intégrée) : elle impose un régime uniforme.

## 8. Ce que cette étude ne prouve pas

- Aucune scène 3D n'a été créée, aucun rendu n'a été lancé.
- L'estimation de 129 600 images pour 90 minutes est arithmétique, pas issue d'une production.
- La possibilité d'appeler Blender en CLI depuis l'infrastructure visée n'a pas été testée, ni son
  coût.
- Les affirmations sur la qualité comparée de three.js et d'un path tracer sont qualitatives.
- La couverture « 90 % des cas » par un modèle PBR paramétrique est une intuition, pas un recensement.
- Les questions de licence GPL de Blender sont signalées, sans avis juridique.

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-AN-08-C01` | Le produit déclare le régime de rendu utilisé (temps réel / hors ligne) | Revue de l'interface |
| `RND-AN-08-C02` | Un rendu produit un rapport par plan, avec paramètres et échecs | Test fonctionnel |
| `RND-AN-08-C03` | Un rendu interrompu reprend sans recalculer les plans terminés | Test fonctionnel |
| `RND-AN-08-C04` | Une scène 3D peut être partielle dans un plan autrement 2D | Inspection de schéma |
| `RND-AN-08-C05` | Le modèle de matériau est paramétrique, avec un repli importé déclaré | Inspection de schéma |
| `RND-AN-08-C06` | Les écarts entre aperçu et rendu sont déclarés, pas dissimulés | Revue de l'interface |

## 10. Questions ouvertes

- `RND-Q-111` : faut-il orchestrer Blender (CLI) ou un autre moteur, et comment gérer la licence GPL dans
  un produit distribué ?
- `RND-Q-112` : quel niveau de qualité d'aperçu est acceptable pour que la divergence avec le rendu reste
  compréhensible ?

## 11. Recommandation

[PROPOSITION] Adopter l'architecture hybride (aperçu intégré, rendu délégué) ; déclarer le régime de
rendu ; produire un rapport de rendu par plan avec reprise et échec partiel ; permettre des scènes 3D
partielles ; un modèle de matériau PBR paramétrique avec repli importé. Ne pas chercher à écrire un
moteur de rendu physique.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Deux familles de rendu, trois architectures, exigences 3D, rendu comme travail long, 3D partielle. |
