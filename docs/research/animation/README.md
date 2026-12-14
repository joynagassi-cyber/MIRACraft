# Domaine R&D — Animation Studio (`RND-AN`)

**Version :** 1.1 — **Date :** 2026-12-12 — **Statut :** plan couvert, 14 études + synthèse

Ce domaine couvre la **production animée** au sens large : motion design et habillage, animation de
logo, vidéos, animation 2D et 3D, character design et rigging, storyboard et animatique, timelines et
courbes, caméra, VFX et compositing, pipelines manga/anime, et l'orchestration d'agents de production.

## 1. Deux contraintes de mission, rappelées

1. **L'animation ne doit pas être réduite au mouvement de composants d'interface.** Un logo animé, un
   épisode de série et une transition d'écran ne sont pas le même problème ; le domaine les traite
   séparément avant de chercher ce qu'ils partagent.
2. **Aucun moteur unique ne doit être choisi prématurément.** Les études comparent les familles
   d'approches (rendu temps réel, rendu hors ligne, description déclarative, moteurs existants) et
   laissent la décision au porteur du projet.

## 2. Périmètre

| Inclus | Exclu |
|---|---|
| Motion design, habillage, animation de logo | Composants d'interface animés (→ `RND-PD`) |
| Animation 2D (image par image, cut-out, rigged) | Génération d'images fixes (→ `RND-GB`, `RND-PL`) |
| Animation 3D, caméra, lumière, rendu | Son et musique en tant que produit (traité comme piste) |
| Character design, rigging, skinning | Montage vidéo généraliste (partiellement couvert) |
| Storyboard, animatique, découpage | Distribution et plateformes |
| Timelines, keyframes, courbes, interpolation | |
| VFX, compositing, tracking | |
| Pipelines manga/anime : épisodes, séquences, plans | |
| Orchestration d'agents de production | |

## 3. Synthèse du domaine

[`SYNTHESIS-v0.1.md`](SYNTHESIS-v0.1.md) — les quatorze études assemblées : huit couches, cinq
invariants, cinq résultats contre-intuitifs, six tensions non résolues, dix-sept propositions prêtes à
trancher, dette de recherche. **À lire en premier.**

## 4. Études

| ID | Titre | Statut | Sujet |
|---|---|---|---|
| `RND-AN-01` | [Workflows de production animée](studies/RND-AN-01-production-workflows.md) | Publiée | Types de production, rôles, pipelines, livrables |
| `RND-AN-02` | [Motion design et animation de logo](studies/RND-AN-02-motion-design-logo.md) | Publiée | Timing, courbes, identité en mouvement, déclinaisons |
| `RND-AN-03` | [Animation 2D](studies/RND-AN-03-animation-2d.md) | Publiée | Trois familles, assets de dessin, cut-out, patchs |
| `RND-AN-04` | [Character design, rigging, skinning](studies/RND-AN-04-character-design-rigging.md) | Publiée | Quatre couches, contrat visuel, rigs, skinning |
| `RND-AN-05` | [Storyboard, layout et animatique](studies/RND-AN-05-storyboard-animatic.md) | Publiée | Plan comme unité, raccords, animatique recalculable |
| `RND-AN-06` | [Modèle temporel](studies/RND-AN-06-temporal-model.md) | Publiée | Temps rationnel, quatre temps, hiérarchie, interpolation |
| `RND-AN-07` | [Caméra et mise en scène](studies/RND-AN-07-camera-staging.md) | Publiée | Cadrage typé, caméra unifiée, profondeur optique |
| `RND-AN-08` | [Animation 3D et rendu hors ligne](studies/RND-AN-08-3d-rendering.md) | Publiée | Rendu déclaré, architecture hybride, travail long, 3D partielle |
| `RND-AN-09` | [VFX, compositing et tracking](studies/RND-AN-09-vfx-compositing.md) | Publiée | Flottant, calques vs graphe, tracking avec confiance |
| `RND-AN-10` | [Pipeline manga/anime](studies/RND-AN-10-manga-anime-pipeline.md) | Publiée | Portes de contrôle, crédit genga/nigen, continuité inter-épisodes |
| `RND-AN-11` | [Orchestration d'agents et validation artistique](studies/RND-AN-11-agent-orchestration.md) | Publiée | Trois niveaux, cinq rôles, boucles, budget, revue sans note |
| `RND-AN-12` | [Son, voix et synchronisation](studies/RND-AN-12-sound-sync.md) | Publiée | Son comme piste, deux modèles, lip-sync, loudness |
| `RND-AN-13` | [Interopérabilité](studies/RND-AN-13-interoperability.md) | Publiée | Couverture par format, quatre projections, pertes |
| `RND-AN-14` | [Technologies](studies/RND-AN-14-technologies.md) | Publiée | Inventaire, quatre incompatibilités, modèle propre |

Les quatorze études du plan sont publiées. Aucune étude nouvelle ne sera ouverte avant les trois étapes
de vérification pratique nommées dans la synthèse (§11).

### 4.1 Le plan a été réordonné après la première étude

Le plan initial (rédigé avant toute recherche) classait les sujets par technique : motion design,
vidéo, 2D, 3D, rigging, storyboard, timeline… La première étude a montré que **ce découpage ne
correspond pas au travail réel** : une production animée se structure par **type de production**
(habillage, publicité, série, film, temps réel), pas par technique. Un studio ne dit pas « je fais de
la 3D », il dit « je fais un épisode de 22 minutes en 2D avec trois plans 3D ».

Le plan est donc réorganisé :

| ID | Sujet réel visé | Priorité |
|---|---|---|
| `RND-AN-01` | Workflows de production animée (tous types) | Publiée |
| `RND-AN-02` | Motion design et animation de logo | Publiée |

## 5. Registres transverses

[Registre des sources](../registers/SOURCE-REGISTER.md) ·
[Décisions et propositions](../registers/DECISION-REGISTER.md) ·
[Hypothèses](../registers/HYPOTHESIS-REGISTER.md) ·
[Questions ouvertes](../registers/OPEN-QUESTIONS.md)

## 6. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Ouverture du domaine. `RND-AN-01` et `RND-AN-02` publiées. Plan réordonné par type de production plutôt que par technique. |
| 2026-12-12 | 0.2 | Publication de `RND-AN-03`. |
| 2026-12-12 | 0.3 | Publication de `RND-AN-04`. |
| 2026-12-12 | 0.4 | Publication de `RND-AN-05`. |
| 2026-12-12 | 0.5 | Publication de `RND-AN-06`, étude fondatrice du domaine. |
| 2026-12-12 | 0.6 | Publication de `RND-AN-07`. |
| 2026-12-12 | 0.7 | Publication de `RND-AN-08`. |
| 2026-12-12 | 0.8 | Publication de `RND-AN-09`. |
| 2026-12-12 | 0.9 | Publication de `RND-AN-10`. |
| 2026-12-12 | 0.10 | Publication de `RND-AN-11`. |
| 2026-12-12 | 0.11 | Publication de `RND-AN-12`. |
| 2026-12-12 | 0.12 | Publication de `RND-AN-13`. |
| 2026-12-12 | 1.0 | Publication de `RND-AN-14`. Les quatorze études sont publiées ; la synthèse du domaine reste à écrire. |
| 2026-12-12 | 1.1 | Publication de `SYNTHESIS-v0.1.md`. |
