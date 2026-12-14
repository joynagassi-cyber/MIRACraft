# RND-AN-05 — Storyboard, layout et animatique

**Document :** `RND-AN-05`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique et conceptuelle  
**Domaine :** Animation Studio (`RND-AN`)  
**Études liées :** `RND-AN-01`, `RND-AN-06` (modèle temporel), `RND-GB-03` (multipage), `RND-PD-03` (flows)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment passer du récit au découpage en plans, puis à une animatique temporelle,
avec un modèle qui rende détectables les manques et les incohérences de rythme ?**

Le storyboard est l'étape où une erreur coûte le moins cher à corriger — et c'est pourquoi elle est
souvent négligée. Un storyboard qui ne vérifie rien transmet ses erreurs à toute la production.

Hors périmètre : le modèle temporel général (`RND-AN-06`), la caméra 3D (`RND-AN-07`).

## 2. Les artefacts de cette étape

[PRATIQUE] Quatre artefacts distincts, souvent confondus :

| Artefact | Nature | Ce qu'il contient | Ce qu'il ne contient pas |
|---|---|---|---|
| **Script** | Texte séquencé | Action, dialogue, indications | Images |
| **Storyboard** | Planches illustrées | Cadrage, action, dialogue, durée estimée | Mouvement |
| **Layout** | Composition précise | Caméra, positions, décors, échelle | Animation |
| **Animatique** | Séquence temporelle | Durées réelles, mouvements de caméra, dialogues temporisés | Animation finale |

[PROPOSITION] La chaîne est **script → storyboard → layout → animatique**, chacune ajoutant une
information et une contrainte. Un outil qui saute une étape produit soit des plans imprécis, soit un
rythme faux.

## 3. Le plan comme unité de données

[PROPOSITION] Le plan (`shot`) est l'unité centrale de toute production animée. Sa définition minimale :

```jsonc
{
  "id": "SHOT-S01-012",
  "episode": "S01",
  "sequence": "SEQ-03",
  "order": 12,
  "duration": { "seconds": 4.5, "fps": 24 },
  "framing": { "size": "medium-close", "angle": "eye-level", "movement": "slow-push-in" },
  "camera": { "from": {"x":0,"y":0,"z":0}, "to": {"x":0,"y":0,"z":-1.2} },
  "characters": ["CHAR-mika"],
  "location": "LOC-classroom",
  "dialogue": [{ "who": "CHAR-mika", "text": "…", "in": 0.8, "out": 3.4 }],
  "board": "asset://board-S01-012",
  "status": { "storyboard": "approved", "layout": "in-progress", "animation": "todo" }
}
```

Trois choix importants :

- **`duration` porte le fps** : un plan n'a pas de durée sans cadence. Mélanger 24 et 30 images par
  seconde dans un même projet est une source d'erreurs silencieuses ;
- **`camera` porte un état initial et final** : c'est suffisant pour un mouvement simple, insuffisant
  pour une trajectoire courbe — d'où le renvoi à `RND-AN-06` et `RND-AN-07` ;
- **`status` est par étape** : cohérent avec `RND-AN-01`, un plan n'a pas un statut, il a un statut par
  étape du pipeline.

## 4. Ce qu'un storyboard doit permettre de vérifier

[PROPOSITION] C'est la partie la plus utile de cette étude : un storyboard structuré rend vérifiables
des erreurs qui ne l'étaient pas.

| Contrôle | Mesure | Ce qu'il détecte |
|---|---|---|
| **Couverture du script** | Chaque réplique est rattachée à un plan | Un dialogue sans image |
| **Continuité de lieu** | Lieu déclaré par plan, transitions | Un personnage qui change de pièce sans transition |
| **Continuité de temps** | Moment de la journée par plan | Un extérieur nuit suivi d'un intérieur jour sans indication |
| **Raccord de regard** | Direction du regard déclarée (gauche/droite) | Deux plans champ-contrechamp incohérents |
| **Raccord de mouvement** | Direction et vitesse d'un élément traversant | Un objet qui sort à droite et entre à droite |
| **Durée totale** | Somme des durées vs durée cible | Un épisode qui dépasse de 40 secondes |
| **Rythme** | Distribution des durées de plan | Une séquence entièrement en plans de 2 s |
| **Plans manquants** | Séquence sans plan | Un trou dans la numérotation |
| **Réutilisation** | Plans identiques (bank shots) | Une répétition non déclarée |
| **Complexité** | Nombre de personnages, effets par plan | Un plan dont le coût dépasse le budget |

[PROPOSITION] Les quatre premiers sont des **raccords** classiques du cinéma d'animation, habituellement
vérifiés par l'œil du storyboarder. Les rendre vérifiables ne remplace pas l'œil : cela **signale les
oublis**, ce qui est déjà beaucoup à 300 plans.

Le contrôle de rythme mérite une mise en garde : une distribution de durées est un **repère**, pas une
règle. Un épisode d'action peut être entièrement en plans courts sans que ce soit une erreur. Le contrôle
doit donc être un signalement, jamais un blocage.

## 5. L'animatique : le moment où le rythme se révèle

[PRATIQUE] L'animatique est un montage des storyboards avec les durées réelles et, souvent, des
mouvements de caméra simples. C'est là qu'on découvre qu'une scène « ne fonctionne pas » alors qu'elle
fonctionnait sur planche.

[PROPOSITION] L'animatique ne doit pas être un export vidéo figé : c'est une **vue temporelle du modèle
de plans**, recalculable. Trois propriétés en découlent :

| Propriété | Conséquence |
|---|---|
| Recalculable | Changer une durée met à jour l'animatique sans re-export manuel |
| Comparable | Deux versions se superposent pour voir ce qui a changé de rythme |
| Traçable | La durée retenue pour chaque plan est une décision datée |

[PROPOSITION] L'animatique est aussi le meilleur **point de mesure d'impact** : si le scénario change,
le rapport d'impact de `RND-AN-01` doit dire quelles séquences changent de durée et de quels
pourcentages. C'est une information directement exploitable par un directeur de production.

## 6. Le storyboard comme document graphique

[PROPOSITION] Un storyboard partage beaucoup avec un document multipage (`RND-GB-03`) :

| Élément | Document multipage | Storyboard |
|---|---|---|
| Unité de page | Frame | Planche / plan |
| Contenu sans position | Blocs éditoriaux | Script, dialogues |
| Composition | Masters, frames | Gabarits de planche, cadrage |
| Éléments dérivés | Folio, sommaire | Numérotation de plan, séquence |
| Sérialisation | Imprimé / écran | Planches PDF, animatique vidéo |

[PROPOSITION] Il en découle une économie importante : **réutiliser le modèle de `RND-GB-03`** plutôt que
d'inventer un modèle de storyboard. La structure (contenu séquencé + composition) est identique ; seuls
les types et les contrôles changent.

C'est exactement ce que la synthèse Graphic & Brand avait anticipé (`SYNTHESIS-v0.1` §11).

## 7. Le layout : quand la précision devient coûteuse

[PRATIQUE] Le layout est l'étape où la composition devient contrainte : caméra choisie, décors placés,
échelle respectée. Un layout bâclé produit des plans inanimables ou des décors à refaire.

[PROPOSITION] Trois informations du layout sont **structurantes** et doivent être des données, pas des
annotations :

1. **Placement du décor** (quel décor, quelle zone, quelle profondeur) ;
2. **Chemin de caméra** (au moins un état initial et final, avec trajectoire) ;
3. **Repères d'animation** (points de contact, direction de mouvement déjà prévus).

Le troisième est celui qui manque le plus souvent : l'animateur doit deviner ce que le storyboarder
avait en tête. Le rendre explicite coûte peu et évite des allers-retours.

## 8. Le problème du changement de scénario

[PRATIQUE] Un changement de scénario en cours de production est la première cause de reprise. Sa
propagation est calculable si les liens sont modélisés :

```text
Réplique modifiée (SCRIPT-14)
  └─► plans rattachés : SHOT-S01-012, SHOT-S01-013
       └─► durées estimées modifiées : +0,8 s, +0,4 s
            └─► durée de séquence : +1,2 s
                 └─► durée d'épisode : dépasse la cible de 22 min  ← signalement
```

Ce rapport est dérivé des données existantes : il ne demande aucun travail supplémentaire si le modèle
est correctement lié. C'est l'argument le plus solide en faveur d'un storyboard structuré.

## 9. Ce que cette étude ne prouve pas

- Aucun storyboard réel n'a été modélisé ni testé.
- La liste des dix contrôles est proposée sans confrontation à des productions existantes ; certains
  peuvent être inapplicables (raccords de regard sur des plans sans personnage).
- La qualité des détections n'est pas mesurée : sur des données déclarées, un contrôle ne détecte que ce
  qui est déclaré — et le déclaratif peut être faux ou incomplet.
- L'économie de réutilisation du modèle de `RND-GB-03` est argumentée, pas prototypée.
- Aucun calcul de durée réelle n'a été effectué.

## 10. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-AN-05-C01` | Un plan porte une durée avec une cadence (fps) explicite | Validation de schéma |
| `RND-AN-05-C02` | Un plan porte un statut par étape, jamais un statut global | Validation de schéma |
| `RND-AN-05-C03` | Chaque réplique du script est rattachée à un plan | Test de couverture |
| `RND-AN-05-C04` | Les raccords (regard, mouvement, lieu, temps) sont des données déclarables et vérifiables | Test fonctionnel |
| `RND-AN-05-C05` | Un contrôle de rythme signale sans bloquer | Revue de l'interface |
| `RND-AN-05-C06` | L'animatique est recalculée depuis le modèle, non exportée manuellement | Test fonctionnel |
| `RND-AN-05-C07` | Le modèle de storyboard réutilise la structure de `RND-GB-03` | Revue d'architecture |

## 11. Questions ouvertes

- `RND-Q-104` : le layout doit-il être un artefact distinct ou un état du plan ?
- `RND-Q-105` : faut-il modéliser le script avec une structure narrative (scènes, actes, beats) ou
  seulement comme une suite de répliques et d'actions ?

## 12. Recommandation

[PROPOSITION] Faire du plan l'unité de données avec durée + cadence, cadrage, caméra, personnages,
lieu, dialogues et statut par étape ; rendre vérifiables les raccords et la couverture du script ;
traiter l'animatique comme une vue recalculable du modèle, jamais un export figé ; réutiliser la
structure de document de `RND-GB-03` plutôt que d'inventer un modèle de storyboard.

## 13. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Quatre artefacts, plan comme unité, dix contrôles, animatique recalculable, réutilisation du modèle multipage, layout. |
