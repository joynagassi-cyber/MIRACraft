# RND-AN-06 — Modèle temporel : timeline, keyframes, courbes, interpolation

**Document :** `RND-AN-06`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique — fondatrice  
**Domaine :** Animation Studio (`RND-AN`)  
**Études liées :** `RND-AN-01`, `RND-AN-05`, `RND-AN-07` (caméra), `RND-AN-08` (rendu), `RND-AN-13` (interop)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment représenter le temps dans un studio d'animation, de façon déterministe,
sérialisable et vérifiable ?**

C'est l'étude la plus importante du domaine. Tout ce qui suit — animation, caméra, son, VFX, rendu —
dépend de ce modèle. Une erreur ici n'est pas corrigible plus tard sans tout reprendre.

Hors périmètre : les courbes d'animation comme outil d'édition ergonomique (traité ici comme données),
la simulation physique, le rendu.

## 2. Le temps est un nombre rationnel, pas un flottant

[FAIT] Les cadences vidéo réelles ne sont pas entières : 23,976 = 24000/1001 ; 29,97 = 30000/1001 ;
59,94 = 60000/1001. Cette convention vient de la NTSC, où la cadence a été abaissée de 30 à 30/1,001 pour
écarter la sous-porteuse couleur de la porteuse audio (SRC-072).

[FAIT] Le **timecode SMPTE ST 12-1** compte des images à cadence nominale (30 pour du 29,97).
Conséquence : un timecode non *drop-frame* dérive de **3,6 secondes par heure** par rapport à l'horloge
réelle. Le *drop-frame* supprime les numéros d'image 00 et 01 au début de chaque minute sauf toutes les
dix minutes, ce qui ramène la dérive à environ 86 ms par jour. Le séparateur `;` distingue le drop-frame
du non-drop (`:`) (SRC-072).

[PROPOSITION] **Le temps interne de MIRACraft ne doit pas être un timecode.** Un timecode est un
**affichage**, pas une valeur. Le modèle stocke :

- une **position exprimée en nombre rationnel de secondes** (numérateur / dénominateur entiers) ;
- une **cadence de projet** rationnelle (`{num: 24000, den: 1001}` ou `{num: 24, den: 1}`) ;
- une **position en images** dérivée, calculée pour l'affichage et le rendu.

Stocker des flottants en secondes accumule des erreurs et produit des images manquantes ou dupliquées
après quelques minutes. Stocker un timecode comme source de vérité impose la cadence au modèle.

[PROPOSITION] Forme proposée :

```jsonc
{
  "projectFps": { "num": 24000, "den": 1001 },
  "timebase": "rational-seconds",
  "position": { "num": 1125, "den": 24 },        // 46.875 s exactement
  "display": { "mode": "smpte", "nominal": 24, "dropFrame": false }
}
```

## 3. Les quatre temps d'une production

[PROPOSITION] Une production animée manipule quatre temps distincts, et les confondre est une source
d'erreurs systématiques :

| Temps | Définition | Exemple |
|---|---|---|
| **Temps de scène** | Le temps diégétique (dans l'histoire) | « trois jours plus tard » |
| **Temps de montage** | La position dans la timeline finale | 00:04:12 |
| **Temps source** | La position dans le média d'origine | plan 42, image 118 |
| **Temps de lecture** | La cadence de lecture (speed, ralenti, inversion) | ×0,5, ×−1 |

[PRATIQUE] Un plan peut être lu à vitesse modifiée (ralenti), ce qui désynchronise temps de montage et
temps source. Un clip d'un média de 10 secondes placé sur une timeline de 4 secondes est en accéléré.
Les deux temps doivent coexister, et **le montage doit être décrit par une relation, pas par une durée
seule**.

[PROPOSITION] Un clip porte donc une **plage source** et une **plage montage**, avec une relation :

```jsonc
{
  "id": "CLIP-1",
  "source": { "asset": "asset://take-3", "in": {"num":0,"den":1}, "out": {"num":10,"den":1} },
  "timeline": { "in": {"num":0,"den":1}, "out": {"num":4,"den":1} },
  "rate": { "num": 5, "den": 2 },        // lecture à ×2,5
  "mediaFps": { "num": 30000, "den": 1001 }
}
```

## 4. Hiérarchie temporelle et composition

[FAIT] Le modèle de timing des **Web Animations** est *sans état* et *hiérarchique* : chaque nœud dérive
son temps de son parent, et le modèle est « indépendant de la cadence d'échantillonnage » — puisque la
sortie ne dépend que du temps d'entrée, l'échantillonner plus ou moins vite ne change pas la progression
(SRC-073).

[PROPOSITION] C'est le bon modèle pour MIRACraft : **une hiérarchie de nœuds temporels**, où chaque
nœud peut décaler, étirer, inverser, répéter ou suspendre le temps de ses enfants.

```text
Timeline (projet)
 └─ Piste (séquence)          delay, speed
     └─ Groupe (plan)         delay, speed
         └─ Effet (calque)    delay, iterations, direction, fill
             └─ Keyframes      offsets dans l'itération
```

Trois propriétés en découlent, qui sont des exigences :

| Propriété | Exigence |
|---|---|
| Sans état | L'état à l'instant t est calculable sans rejouer l'histoire |
| Indépendant de la cadence | Un rendu à 24 ou 60 fps produit la même animation en temps |
| Déterministe | Même modèle, même t → même valeur (à moteur versionné près) |

[PROPOSITION] La **valeur déterministe** est ce qui rend le rendu hors ligne et le rendu temps réel
comparables, et donc testables par un banc de parité — comme pour le graphique (`RND-GB-08`).

## 5. Les keyframes et les interpolations

[PROPOSITION] Une keyframe est un couple (temps, valeur) plus un mode d'interpolation **sortant** qui
régit le segment suivant :

| Mode | Description | Usage |
|---|---|---|
| `hold` | Valeur constante jusqu'à la suivante | Animation par paliers, yeux |
| `linear` | Interpolation linéaire | Mouvement constant |
| `bezier` | Courbe cubique avec points de contrôle | Mouvement naturel (défaut) |
| `ease-in` / `ease-out` | Raccourcis de bezier | Rythme courant |
| `steps(n)` | Paliers discrets | Rotation par crans, sprite |
| `custom` | Fonction nommée enregistrée | Courbes de studio |

[PROPOSITION] Deux distinctions importantes, souvent absentes des formats simples :

1. **L'interpolation appartient au segment, pas à la keyframe.** Une même keyframe peut avoir un bezier
   sortant et un linéaire entrant — c'est ce que fait un « virage » asymétrique ;
2. **Les poignées de bezier sont normalisées** (0–1 en temps), jamais en secondes, pour rester valides
   quand la durée du segment change.

### 5.1 Le cas des rotations

[PRATIQUE] Une valeur d'angle peut prendre deux chemins entre 350° et 10° : +20° ou −340°. Un modèle qui
stocke des nombres sans distinction produit des rotations surprises.

[PROPOSITION] Les rotations stockent des **tours complets explicites** (`{ turns: 1, degrees: 20 }`) ou
un mode (`shortest`, `clockwise`, `counter-clockwise`). C'est une source d'erreur classique et
parfaitement évitable.

## 6. Le temps et la vitesse négative

[PROPOSITION] Le modèle doit supporter la **lecture inversée** et la **vitesse nulle** (pause du
temps d'un sous-arbre, par exemple pour figer un décor). Ce n'est pas un détail : un studio qui ne sait
pas figer un groupe temporel doit dupliquer des keyframes, ce qui casse la reprise.

| Cas | Comportement attendu |
|---|---|
| Vitesse 0 | Le sous-arbre est figé à sa position courante |
| Vitesse négative | Lecture à rebours, sans saut de remplissage |
| Vitesse variable dans le temps | Non supporté en V1 (décision à trancher) |

## 7. Le rendu hors ligne ne peut pas dépendre du temps réel

[PROPOSITION] Un rendu image par image doit être purement déterministe : **aucun `requestAnimationFrame`,
aucune horloge système, aucune dépendance à la charge machine**. Le rendu prend une position temporelle
explicite et produit une image.

Cette exigence a une conséquence architecturale : le modèle temporel et le modèle graphique doivent
être **évaluables hors d'un navigateur interactif**, dans un worker ou un processus serveur. C'est
cohérent avec l'inventaire de `RND-GB-14`, qui constatait que les briques sérieuses de traitement sont
serveur.

## 8. Ce que cette étude ne prouve pas

- Aucun moteur temporel n'a été prototypé ni mesuré.
- L'affirmation que l'arithmétique rationnelle est nécessaire n'est pas mesurée contre une
  implémentation flottante sur un projet réel — elle est argumentée à partir de la définition des
  cadences NTSC et du timecode.
- Le coût de l'arithmétique rationnelle (big integers, normalisation par PGCD) sur des milliers de
  keyframes n'est pas évalué.
- Le modèle de composition temporelle est inspiré des Web Animations, dont le comportement exact sur
  les cas limites (itérations infinies, fill, direction alternée) n'a pas été testé ici.
- Aucun test de déterminisme n'a été conduit.

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-AN-06-C01` | Aucune position temporelle n'est stockée en flottant | Analyse statique du schéma |
| `RND-AN-06-C02` | La cadence est rationnelle et explicite au niveau projet | Validation de schéma |
| `RND-AN-06-C03` | Un clip porte une plage source et une plage montage distinctes | Validation de schéma |
| `RND-AN-06-C04` | Une valeur animée à l'instant t est calculable sans rejouer les états antérieurs | Test fonctionnel |
| `RND-AN-06-C05` | Le rendu d'une séquence est identique à 24 ou 60 fps d'échantillonnage | Test de déterminisme |
| `RND-AN-06-C06` | Une rotation stocke un tour explicite ou un mode de rotation | Validation de schéma |
| `RND-AN-06-C07` | Un sous-arbre peut être figé (vitesse 0) sans duplication de keyframes | Test fonctionnel |
| `RND-AN-06-C08` | Un rendu hors ligne ne consulte aucune horloge système | Revue de code |

## 10. Questions ouvertes

- `RND-Q-106` : quel **format d'échange temporel** retenir entre le modèle interne et les outils externes
  — OpenTimelineIO pour l'éditorial, glTF pour la 3D, Lottie pour le web — sachant qu'aucun ne couvre
  les quatre temps de la section 3 ?
- `RND-Q-107` : faut-il supporter la vitesse variable dans le temps en V1, ou la réserver ?
- `RND-Q-108` : la composition temporelle doit-elle autoriser des groupes imbriqués arbitrairement
  profonds (risque de complexité), ou une profondeur bornée ?

## 11. Recommandation

[PROPOSITION] Stocker le temps en **secondes rationnelles** avec cadence rationnelle explicite ;
séparer temps de scène, de montage, source et de lecture ; adopter une **hiérarchie de nœuds temporels**
sans état et indépendante de la cadence d'échantillonnage ; traiter l'interpolation comme une propriété
de segment avec des poignées normalisées ; expliciter les tours de rotation ; exiger un rendu hors ligne
sans horloge système.

C'est la proposition la plus lourde du domaine. Elle doit être tranchée avant toute spécification
d'animation.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Temps rationnel, quatre temps, hiérarchie temporelle, interpolation par segment, rotations explicites, rendu déterministe. |
