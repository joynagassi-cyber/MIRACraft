# RND-AN-07 — Caméra, profondeur de champ et mise en scène

**Document :** `RND-AN-07`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique  
**Domaine :** Animation Studio (`RND-AN`)  
**Études liées :** `RND-AN-05` (layout), `RND-AN-06` (temps), `RND-AN-08` (3D)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment modéliser une caméra qui fonctionne aussi bien en 2D (panoramique sur décor
peint) qu'en 3D (mouvement dans une scène volumique), sans imposer un vocabulaire de technicien 3D ?**

La caméra est le point où la 2D et la 3D se rejoignent dans un studio d'animation. Si le modèle impose
une caméra 3D dès le départ, le pipeline 2D devient lourd ; s'il n'en a pas, le passage à la 3D exige de
tout refaire.

Hors périmètre : le rendu volumique (`RND-AN-08`), le compositing (`RND-AN-09`).

## 2. Le cadrage est une décision de mise en scène, pas un réglage

[PRATIQUE] Le vocabulaire professionnel du cadrage est stable depuis le cinéma muet et sert de
communication entre storyboarder, directeur et animateur :

| Taille de plan | Contenu | Effet usuel |
|---|---|---|
| Plan très large (establishing) | Lieu, contexte | Situation, échelle |
| Plan large (wide) | Personnage entier dans le décor | Action, déplacement |
| Plan moyen (medium) | Personnage à mi-cuisse | Interaction |
| Plan américain | Personnage à mi-cuisse | Action et visage |
| Gros plan (close-up) | Visage | Émotion |
| Très gros plan (insert) | Détail | Information |

[PROPOSITION] Cette échelle doit être une **énumération fermée** dans le modèle, pas un texte libre. Un
`framingSize` typé permet de vérifier la cohérence d'une séquence (une scène de dialogue entièrement en
plan très large est un signalement légitime) et de proposer des cadrages par défaut.

L'angle l'est aussi : `eye-level`, `high-angle`, `low-angle`, `dutch`, `overhead`, `over-shoulder`.

## 3. Une caméra, deux paradigmes

[PROPOSITION]

| Paradigme | Ce qui est animé | Cas d'usage | Modèle |
|---|---|---|---|
| **Caméra 2D** (plan de coupe) | Un rectangle de découpe sur une image plus grande | Décor peint, panoramique, zoom | Rectangle + échelle sur un plan de profondeur |
| **Caméra 3D** | Position, orientation, focale dans un espace volumique | Scène 3D, travelling, parallaxe réelle | Transform + projection |

[PROPOSITION] Les deux se décrivent par le même **état de caméra**, dont la sémantique change selon le
contexte :

```jsonc
{
  "id": "CAM-1",
  "kind": "2d" | "3d",
  "state": {
    "position": { "x": 0, "y": 0, "z": 0 },     // z = plan de découpe en 2D
    "rotation": { "x": 0, "y": 0, "z": 0 },
    "focalLengthMm": 35,                         // ignoré en 2D ou traduit en échelle
    "frame": { "w": 1920, "h": 1080 }
  }
}
```

En 2D, `focalLengthMm` se traduit en facteur d'échelle ; en 3D, il produit une projection perspective.
Le modèle reste unique, la projection diffère — même principe que le contrat de rendu de `RND-GB-08`.

## 4. La profondeur de champ n'est pas un filtre

[PRATIQUE] En 3D, la profondeur de champ résulte de l'optique : distance de mise au point, ouverture,
focale. En 2D, elle est peinte ou simulée par des flous par plan de profondeur.

[PROPOSITION] Un modèle commun doit donc exprimer **l'intention optique**, pas l'effet visuel :

```jsonc
"depthOfField": {
  "focusDistance": 2.4,     // mètres
  "aperture": 2.8,          // f-number
  "circleOfConfusion": 0.03 // mm, dépend du capteur
}
```

Un flou exprimé directement en pixels n'est **pas** transposable d'une résolution à l'autre : il faudra
le recalculer à chaque format. Un flou exprimé en intention optique se projette correctement.

[PROPOSITION] Pour la 2D, deux stratégies déclarées :

| Stratégie | Méthode | Fidélité |
|---|---|---|
| Plans de profondeur | N calques à des distances déclarées, flou par calque | Approximative, mais explicite |
| Flou par masque | Zone de netteté peinte + flou variable | Élevée, coût de production |

## 5. Le flou de mouvement

[PROFESSIONNEL] Le flou de mouvement dépend de la vitesse relative et de l'**angle d'obturation**
(shutter angle). Un mouvement rapide sans flou paraît saccadé ; un flou trop fort paraît mou.

[PROPOSITION] Le modèle déclare l'angle d'obturation au niveau projet (typiquement 180° pour 24 fps,
soit une exposition d'une demi-image), pas par objet. C'est une propriété de « caméra », comme la
focale.

```jsonc
"shutter": { "angleDegrees": 180, "fps": { "num": 24, "den": 1 } }
```

[QUESTION] `RND-Q-109` : le flou de mouvement doit-il être calculé au rendu (coût élevé, qualité) ou
approximé par plusieurs échantillons temporels (moins coûteux, artefacts) — et le choix doit-il être
global ou par plan ?

## 6. Les repères de composition

[PRATIQUE] Les règles de composition (tiers, nombre d'or, lignes de force, espace de respiration devant
un regard) sont des **aides**, pas des lois. Les présenter comme des règles produit des compositions
uniformes.

[PROPOSITION] Les repères sont des **guides d'affichage** optionnels, jamais des contraintes de
validation. La seule contrainte vérifiable est contextuelle : par exemple, un espace insuffisant devant
un regard dirigé peut produire un signalement **si** l'utilisateur a déclaré vouloir respecter cette
convention.

C'est une distinction importante : rendre une règle esthétique vérifiable en fait une norme, ce qui est
faux et nuisible.

## 7. La caméra et le storyboard

[PROPOSITION] Le mouvement de caméra doit être déclarable **très tôt**, dès le storyboard
(`RND-AN-05`), avec un vocabulaire commun :

| Mouvement | 2D | 3D |
|---|---|---|
| `pan` | Translation horizontale du cadre | Rotation en lacet |
| `tilt` | Translation verticale | Rotation en tangage |
| `dolly` | Zoom avant/arrière par échelle | Translation en profondeur |
| `zoom` | Changement de focale | Changement de focale |
| `truck` | Translation latérale | Translation latérale |
| `roll` | Rotation du cadre | Rotation en roulis |
| `crane` | Translation verticale | Translation verticale |

[PROPOSITION] Un même `movement: "slow-push-in"` se traduit différemment selon `kind`, mais reste
lisible par un directeur. C'est ce niveau d'abstraction qui rend le modèle partageable.

## 8. Ce que cette étude ne prouve pas

- Aucun modèle de caméra n'a été implémenté.
- La translation d'intention optique (focale, ouverture) vers un rendu 2D n'a pas été validée.
- Les repères de composition et les listes de mouvements proviennent de la pratique documentée, non
  d'une observation.
- Aucune mesure de la qualité perçue d'un flou de mouvement calculé ou approximé.
- L'affirmation qu'un flou exprimé en pixels n'est pas transposable est logique, pas mesurée.

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-AN-07-C01` | La taille de plan et l'angle sont des énumérations fermées | Validation de schéma |
| `RND-AN-07-C02` | Une caméra 2D et 3D partagent le même état, avec une sémantique déclarée par `kind` | Inspection de schéma |
| `RND-AN-07-C03` | La profondeur de champ est exprimée en paramètres optiques, jamais en pixels de flou | Validation de schéma |
| `RND-AN-07-C04` | L'angle d'obturation est déclaré au niveau projet | Validation de schéma |
| `RND-AN-07-C05` | Les repères de composition n'entraînent aucun blocage | Revue de l'interface |
| `RND-AN-07-C06` | Le vocabulaire de mouvement est commun au storyboard et au rendu | Inspection de schéma |

## 10. Questions ouvertes

- `RND-Q-109` (flou de mouvement calculé ou échantillonné).
- `RND-Q-110` : le modèle de caméra doit-il être unique avec `kind`, ou deux objets distincts partageant
  un vocabulaire de mouvements ?

## 11. Recommandation

[PROPOSITION] Un état de caméra unique avec `kind` déclaré ; une énumération fermée pour taille de plan
et angle ; une profondeur de champ exprimée en intention optique ; un angle d'obturation au niveau
projet ; des repères de composition non bloquants ; un vocabulaire de mouvements partagé entre
storyboard et rendu.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Cadrage, deux paradigmes de caméra, profondeur de champ optique, flou de mouvement, repères non contraignants, vocabulaire partagé. |
