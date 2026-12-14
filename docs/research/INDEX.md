# Index transverse du corpus

**Document :** `RND-PL-INDEX`  
**Version :** 0.2  
**Statut :** Outil de navigation — ne contient aucune conclusion propre  
**Date :** 2026-12-12  
**Portée :** l'ensemble des documents de `docs/research/`

Ce document est une **carte**, pas une étude. Il indique où trouver quoi quand on entre dans le corpus
sans savoir par où commencer. Le raisonnement est dans les documents liés ; rien n'est résumé ici qui ne
le soit déjà là-bas.

## 1. Trois entrées possibles

| Vous cherchez… | Commencez par |
|---|---|
| **Ce que tout cela dit en une heure** | [`PROGRAM-SYNTHESIS-v0.1.md`](PROGRAM-SYNTHESIS-v0.1.md) |
| **Ce qu'il faut décider** | `PROGRAM-SYNTHESIS-v0.1.md` §5, puis [`registers/OPEN-QUESTIONS.md`](registers/OPEN-QUESTIONS.md) |
| **Un sujet précis** | la table §3 de ce document |

## 2. Les documents par nature

| Nature | Documents | Rôle |
|---|---|---|
| **Synthèse de programme** | `PROGRAM-SYNTHESIS-v0.1.md` | Compare les trois domaines, ordonne les décisions |
| **Synthèses de domaine** | `product-design/SYNTHESIS-v0.1.md`, `graphic-brand/SYNTHESIS-v0.1.md`, `animation/SYNTHESIS-v0.1.md` | Ce que le domaine a établi, en 8–10 pages |
| **Études** | 43 fichiers `studies/RND-*.md` | Une question par étude, avec sources et raisonnement |
| **Registres** | 4 fichiers dans `registers/` | Sources, propositions, hypothèses, questions |
| **Outil** | `tools/verify_research_docs.py` | Contrôle automatique d'intégrité |
| **Archive** | `archive/v0.1-source/` | Documents d'origine, avec empreintes |

## 3. Trouver un sujet

### 3.1 Product Design

| Sujet | Étude |
|---|---|
| Product Modeling & Product Experience Graph | `RND-PD-01` |
| Requirements Engineering, cas d'usage, user stories et règles métier | `RND-PD-02` |
| Information Architecture, User Journey et User Flow Engineering | `RND-PD-03` |
| Wireframe Generation | `RND-PD-04` |
| UI Design Generation | `RND-PD-05` |
| Design Systems Engineering | `RND-PD-06` |
| Component Systems | `RND-PD-07` |
| Interactive Prototype Runtime | `RND-PD-08` |
| Prototype Editing & Interaction Models | `RND-PD-09` |
| User Testing Infrastructure | `RND-PD-10` |
| Feedback Analysis | `RND-PD-11` |
| Impact & Synchronization Engine | `RND-PD-12` |
| Versioning & Change Management | `RND-PD-13` |
| Developer Handoff | `RND-PD-14` |

### 3.2 Graphic & Brand

| Sujet | Étude |
|---|---|
| Workflows des studios graphiques professionnels | `RND-GB-01` |
| Workflows de branding et direction artistique | `RND-GB-02` |
| Composition éditoriale et documents multipages | `RND-GB-03` |
| Typographie professionnelle | `RND-GB-04` |
| Couleur et gestion colorimétrique | `RND-GB-05` |
| Image matricielle et retouche | `RND-GB-06` |
| Vectoriel et illustration | `RND-GB-07` |
| Composition et moteur de rendu | `RND-GB-08` |
| Logos et systèmes de marque | `RND-GB-09` |
| Tokens de marque | `RND-GB-10` |
| Composants de marque | `RND-GB-11` |
| Déclinaison multi-format | `RND-GB-12` |
| Export, impression et prépresse | `RND-GB-13` |
| Technologies de rendu graphique | `RND-GB-14` |

### 3.3 Animation

| Sujet | Étude |
|---|---|
| Workflows de production animée | `RND-AN-01` |
| Motion design et animation de logo | `RND-AN-02` |
| Animation 2D | `RND-AN-03` |
| Character design, rigging et skinning | `RND-AN-04` |
| Storyboard, layout et animatique | `RND-AN-05` |
| Modèle temporel : timeline, keyframes, courbes, interpolation | `RND-AN-06` |
| Caméra, profondeur de champ et mise en scène | `RND-AN-07` |
| Animation 3D et rendu hors ligne | `RND-AN-08` |
| VFX, compositing et tracking | `RND-AN-09` |
| Pipeline manga/anime : épisodes, séquences, plans, continuité | `RND-AN-10` |
| Orchestration d'agents de production et validation artistique | `RND-AN-11` |
| Son, voix et synchronisation | `RND-AN-12` |
| Interopérabilité : OpenTimelineIO, glTF, Lottie | `RND-AN-13` |
| Technologies : moteurs, formats, licences | `RND-AN-14` |

### 3.4 Plateforme transverse

| Sujet | Étude |
|---|---|
| Confrontation recherche ↔ implémentation V1 | `RND-PL-01` |
| Socle commun : modèle unique ou bibliothèque de mécanismes | `RND-PL-02` |
| Politique de licences : ce que le dépôt contient réellement | `RND-PL-03` |
| Moteur temporel : écrire ou louer | `RND-PL-04` |
| Moteur de composition : qui coupe la ligne | `RND-PL-05` |
| Politique de vérification : trois états, et ce qu'on achète | `RND-PL-06` |

## 4. Trouver une réponse par registre

| Registre | Quand l'ouvrir |
|---|---|
| [`SOURCE-REGISTER.md`](registers/SOURCE-REGISTER.md) | Vérifier ce qui est sourcé, et par quoi. Toute affirmation d'une étude doit y renvoyer. |
| [`DECISION-REGISTER.md`](registers/DECISION-REGISTER.md) | Savoir ce qui a déjà été tranché, par qui, et si c'est révisable |
| [`HYPOTHESIS-REGISTER.md`](registers/HYPOTHESIS-REGISTER.md) | Trouver ce qui n'est **pas** établi — c'est le registre le plus utile pour la suite |
| [`OPEN-QUESTIONS.md`](registers/OPEN-QUESTIONS.md) | Trouver ce qui attend une décision, et l'urgence de chacune |
| [`PROGRESS.md`](registers/PROGRESS.md) | Où en est le programme, et ce qui a été fait quand |

## 5. Le vocabulaire

[`glossary.md`](glossary.md) — termes qui ont un sens précis dans ce corpus et un sens vague ailleurs
(artefact, projection, porte, plan, release, état de vérification…). À lire absolument avant de contredire
une étude : la plupart des désaccords apparents sont des désaccords de vocabulaire.

## 6. Conventions de lecture

| Convention | Sens |
|---|---|
| **[FAIT]** | Vérifié à une source, datée, versée au registre |
| **[PRATIQUE]** | Décrit une pratique observée dans la littérature professionnelle — pas vérifiée sur le terrain |
| **[PROPOSITION]** | Choix argumenté, non validé. Candidat à décision |
| **[HYPOTHÈSE]** | Énoncé falsifiable, au registre `HYP` |
| **[DÉCISION]** | Tranché par le porteur du projet, au registre `DEC` |
| **[QUESTION]** | Non tranchable en l'état, au registre `Q` |

Une étude sans `[PROPOSITION]` n'a pas conclu. Une étude sans source au registre n'a pas de fondement
vérifiable. Les deux sont vérifiés automatiquement par `tools/verify_research_docs.py`, qui contrôle la
structure, les liens et l'existence de chaque identifiant cité — et **ne prouve rien** sur la qualité du
raisonnement.

## 7. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Carte du corpus, entrées par nature et par sujet, conventions de lecture. |
| 2026-12-14 | 0.2 | Ajout du domaine `RND-PL` (section 3.4) après `RND-PL-01`. |
| 2026-12-14 | 0.3 | Ajout de `RND-PL-02` (socle commun) à la table `RND-PL`. |
| 2026-12-14 | 0.4 | Ajout de `RND-PL-03` (politique de licences). |
| 2026-12-14 | 0.5 | Ajout de `RND-PL-04` (moteur temporel). |
| 2026-12-14 | 0.6 | Ajout de `RND-PL-05` (moteur de composition). |
| 2026-12-14 | 0.7 | Ajout de `RND-PL-06` (politique de vérification). |
