# RND-AN-14 — Technologies : moteurs, formats, licences

**Document :** `RND-AN-14`  
**Version :** 0.1  
**Statut :** Étude de recherche — inventaire technique, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique comparative  
**Domaine :** Animation Studio (`RND-AN`)  
**Études liées :** `RND-AN-06` (temps), `RND-AN-08` (3D), `RND-AN-13` (interop), `RND-GB-14` (inventaire graphique)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Dernière étude du plan : **de quelles briques dispose-t-on réellement pour construire un studio
d'animation en 2026, avec quelles licences et quelles limites ?**

Comme `RND-GB-14`, cette étude **ne choisit pas de moteur** — la mission interdit explicitement de
choisir un moteur unique prématurément. Elle inventorie et met en évidence les incompatibilités.

Versions et licences relevées le **2026-12-12** via l'API npm et PyPI. Elles périment.

## 2. Animation déclarative et lecture

| Brique | Version | Licence | Force | Limite |
|---|---|---|---|---|
| `lottie-web` | 5.13.0 | MIT | Format universel, lecture fiable | Format de lecture, pas d'édition |
| `@rive-app/canvas` | 2.59.0 | MIT | Machine à états + animation | Binaire propriétaire |
| `motion` | 15.0.2 | MIT | API déclarative moderne, performante | Pas de timeline éditable |
| `animejs` | 5.0.1 | MIT | Léger, timelines simples | Portée limitée |
| `gsap` | 3.15.1 | **« standard no charge »** | Puissant, mature, timeline complète | **Pas open source** : conditions commerciales |
| `@theatre/core` | 0.7.2 | Apache-2.0 | Timeline éditable sérialisable JSON | Écosystème restreint, peu de maintenance |

[PROPOSITION] Deux constats qui pèsent :

1. **`gsap` est la brique la plus adaptée à une timeline éditable, et sa licence n'est pas open source.**
   C'est un piège classique : présence massive dans l'écosystème, licence non permissive. À trancher
   explicitement (`RND-GB-14`, Q-095 politique de licences).
2. **`@theatre/core` est la seule brique ouverte avec un vrai modèle de timeline** — et son écosystème est
   restreint. C'est un argument pour écrire un modèle propre (`RND-AN-06`) plutôt que d'en dépendre.

## 3. Rendu temps réel et 3D

| Brique | Version | Licence | Usage |
|---|---|---|---|
| `pixi.js` | 8.23.0 | MIT | Rendu 2D temps réel (WebGL/WebGPU) |
| `three` | 0.187.0 | MIT | Rendu 3D temps réel |
| `konva` | 10.14.0 | MIT | Scène 2D canvas, interaction |

[PROPOSITION] Ces trois briques couvrent l'**aperçu** confortablement, et aucune ne couvre le **rendu de
production** (`RND-AN-08`). C'est cohérent avec l'architecture hybride proposée.

## 4. Production vidéo par code

| Brique | Version | Licence | Statut |
|---|---|---|---|
| `remotion` | 4.0.549 | **« SEE LICENSE IN LICENSE.md »** | À vérifier avant tout usage |
| `@remotion/renderer` | 4.0.549 | idem | Licence conditionnelle probable |

[PROPOSITION] Remotion est techniquement intéressant (vidéo par composition React, rendu headless) mais sa
licence n'est pas MIT et son modèle est **profondément lié à React**. L'adopter serait un choix
d'architecture majeur, à trancher par le porteur du projet — pas par l'agent.

## 5. Outils externes

| Outil | Licence | Rôle | Interaction possible |
|---|---|---|---|
| **Blender** | GPL | 3D complète, rendu | Appel processus externe uniquement |
| **OpenToonz** | BSD-3 | Animation 2D, scan de dessins | Processus externe, formats propriétaires |
| **OpenTimelineIO** | Apache-2.0 | Échange éditorial | Bibliothèque Python |
| **ffmpeg** | LGPL/GPL selon build | Encodage, conversion | Processus externe |

[PROPOSITION] La contrainte GPL de Blender n'est pas un obstacle à l'**orchestration** (appel en
ligne de commande), mais interdit l'**intégration** dans un produit distribué. C'est une distinction
juridique importante, à confirmer avec un conseil (`RND-Q-111`).

## 6. Les quatre incompatibilités qui structurent le choix

[PROPOSITION] L'inventaire ne produit pas une recommandation, mais il produit quatre incompatibilités
qui contraignent toute décision future :

| Incompatibilité | Détail | Conséquence |
|---|---|---|
| **Licence vs capacité** | La brique la plus adaptée (GSAP) n'est pas open source ; la seule timeline ouverte (Theatre) est peu maintenue | Soit on écrit un moteur temporel propre, soit on accepte une licence commerciale |
| **Temps réel vs production** | Aucune brique navigateur ne fait de rendu de production | Architecture hybride obligatoire |
| **GPL vs distribution** | Blender est GPL | Orchestration seulement, jamais intégration |
| **Édition vs lecture** | Lottie et Rive sont des formats de lecture | Le modèle éditable doit être propre à MIRACraft |

[PROPOSITION] Ces quatre incompatibilités convergent vers la même conclusion : **le modèle temporel et
le modèle d'animation doivent être propres à MIRACraft** (`RND-AN-06`), les briques externes étant des
exécuteurs et des projecteurs.

Ce n'est pas un choix esthétique, c'est la conséquence logique de l'inventaire.

## 7. Ce que cette étude ne prouve pas

- Aucune brique n'a été testée en conditions réelles.
- Les performances ne sont pas comparées.
- Les licences proviennent des métadonnées npm/PyPI, **pas des fichiers LICENSE** — sauf mention
  contraire. Un audit juridique reste nécessaire.
- Le texte de licence de Remotion et de GSAP n'a pas été analysé.
- Les alternatives hors npm (moteurs natifs, services cloud, WASM non publiés sur npm) ne sont pas
  inventoriées.
- L'absence de brique adaptée peut être due à une recherche incomplète, pas à une réalité du marché.

## 8. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-AN-14-C01` | Toute brique adoptée a sa licence vérifiée dans le fichier LICENSE | Revue |
| `RND-AN-14-C02` | Aucune brique à licence non permissive n'est adoptée sans arbitrage explicite du porteur | Revue de dépendances |
| `RND-AN-14-C03` | Aucun outil GPL n'est intégré comme bibliothèque ; il est appelé en processus externe | Revue d'architecture |
| `RND-AN-14-C04` | Les versions sont re-vérifiées à la date de la décision | Procédure |
| `RND-AN-14-C05` | Le modèle temporel reste indépendant de la brique d'exécution retenue | Test de découplage |

## 9. Questions ouvertes

- `RND-Q-095` (politique de licences) et `RND-Q-111` (orchestration Blender) s'appliquent directement.
- Nouvelle `RND-Q-121` : faut-il accepter une dépendance commerciale (GSAP) pour gagner du temps sur la
  timeline, ou écrire un moteur temporel propre — et quel est le coût réel de chaque option ?

## 10. Recommandation

[PROPOSITION] Écrire un modèle temporel et un modèle d'animation propres, en utilisant les briques
externes comme exécuteurs (PixiJS, three) et projecteurs (Lottie, OTIO, glTF) ; orchestrer les outils GPL
en processus externe ; ne rien adopter avant d'avoir tranché la politique de licences (Q-095) et le choix
GSAP vs moteur propre (Q-121).

## 11. Journal des changements

| Date | Version | Changement |
|---|---|---|
| 2026-12-12 | 0.1 | Création. Inventaire versionné, quatre incompatibilités structurantes, recommandation de modèle propre et de briques comme exécuteurs. |
