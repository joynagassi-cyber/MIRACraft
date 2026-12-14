# MIRACraft — Questions ouvertes de la R&D

**Document :** `RND-Q`  
**Version :** 0.1  
**Statut :** Registre vivant  
**Date :** 2026-12-12  
**Type :** Registre de questions ouvertes

## 1. Règle

Une question ouverte est un arbitrage non effectué. Elle précise **qui** peut y répondre (porteur du
produit, recherche, expérimentation technique, décision d'architecture), et **quand** elle devient
bloquante. Une question sans échéance de blocage est une note, pas une question de programme.

Statuts : `Ouverte` · `En investigation` · `Répondue` (avec la décision liée) · `Différée`.

## 2. Vision, périmètre et utilisateur

| ID | Question | Répondant | Bloquante quand | Statut |
|---|---|---|---|---|
| RND-Q-001 | Quels types de produits constituent le premier périmètre : SaaS B2B, application mobile, service web, outil interne ? | Porteur du produit | Avant la conception détaillée des parcours | Ouverte |
| RND-Q-002 | Quel niveau de maturité et de littératie numérique faut-il supposer chez l'utilisateur cible ? | Porteur + recherche utilisateur | Avant la conception des interactions d'édition | Ouverte |
| RND-Q-003 | L'utilisateur travaille-t-il seul, en équipe, ou avec un client (agence) ? | Porteur | Avant la conception de la collaboration | Ouverte |
| RND-Q-004 | En quelles langues le produit doit-il fonctionner au démarrage, et quel est le statut du français ? | Porteur | Avant la conception des contenus et de la génération de texte | Ouverte |
| RND-Q-005 | Comment traiter un projet sans recherche primaire disponible (pas d'entretiens possibles) ? | Recherche + porteur | Avant la définition des statuts de validation | Ouverte |
| RND-Q-006 | Quel degré d'autonomie de l'agent est acceptable sans validation humaine étape par étape ? | Porteur | Avant la conception de l'orchestration | Ouverte |

## 3. Modèle de produit et données

| ID | Question | Répondant | Bloquante quand | Statut | Référence |
|---|---|---|---|---|---|
| RND-Q-010 | Quelle granularité minimale d'artefact pour que le modèle reste utile sans devenir ingérable ? | Recherche + POC | Avant les schémas V1 | En investigation | `RND-PD-01` §6 |
| RND-Q-011 | Comment représenter les états, conditions et transitions complexes sans réinventer un langage de programmation ? | Recherche technique | Avant le prototype runtime | En investigation | `RND-PD-03` §5 |
| RND-Q-012 | Quelle stratégie de versionnement et de migration des schémas d'artefacts ? | Architecture (ADR-011) | Avant la persistance durable | Ouverte | `RND-PD-01` §9 |
| RND-Q-013 | Quelle part du modèle est relationnelle, documentaire ou événementielle ? | Architecture (ADR-003) | Avant le premier stockage | En investigation | `RND-PD-01` §8 |
| RND-Q-014 | Comment gérer une modification simultanée d'un même artefact par un humain et un agent ? | Architecture (ADR-005) | Avant l'édition collaborative | Ouverte | `RND-PD-01` §8.4 |
| RND-Q-015 | Faut-il un identifiant global unique par projet, ou des identifiants locaux préfixés ? | Architecture | Avant les schémas | Ouverte | `RND-PD-01` §4 |
| RND-Q-016 | Comment comparer et migrer deux versions d'un même artefact sans perdre la provenance ? | Recherche + architecture | Avant l'historique multi-version | Ouverte | `RND-PD-01` §9 |

## 4. Ingénierie des exigences

| ID | Question | Répondant | Bloquante quand | Statut | Référence |
|---|---|---|---|---|---|
| RND-Q-020 | Faut-il imposer une syntaxe normalisée (EARS) à l'utilisateur, ou la réserver à la représentation interne et au handoff ? | Porteur + recherche UX | Avant l'écran d'édition des exigences | Ouverte | `RND-PD-02` §5 |
| RND-Q-021 | Quelle est la frontière entre exigence, règle métier, critère d'acceptation et test ? | Recherche | Avant les schémas d'exigence | En investigation | `RND-PD-02` §3 |
| RND-Q-022 | Quel sous-ensemble de règles métier doit être exécutable dans un prototype ? | Recherche technique | Avant le runtime de règles | En investigation | `RND-PD-02` §6 |
| RND-Q-023 | Comment détecter automatiquement des exigences contradictoires ou non vérifiables ? | Recherche | Avant la revue assistée | Ouverte | `RND-PD-02` §7 |
| RND-Q-024 | Faut-il importer/exporter ReqIF pour s'intégrer aux outils d'ingénierie des grandes organisations ? | Porteur | Avant une offre entreprise | Différée | `RND-PD-02` §8 |

## 5. Architecture de l'information et flux

| ID | Question | Répondant | Bloquante quand | Statut | Référence |
|---|---|---|---|---|---|
| RND-Q-030 | Un sitemap hiérarchique suffit-il, ou faut-il un graphe de contenus et de tâches ? | Recherche | Avant la génération de navigation | En investigation | `RND-PD-03` §4 |
| RND-Q-031 | Comment relier une tâche utilisateur à une entrée de navigation sans mélanger les deux modèles ? | Recherche produit | Avant la génération d'écrans | En investigation | `RND-PD-03` §5 |
| RND-Q-032 | Quel format d'exécution pour les flux : propriétaire, SCXML, XState, autre ? | Architecture | Avant le prototype runtime | Ouverte | `RND-PD-03` §6 |
| RND-Q-033 | Comment tester automatiquement qu'un flux couvre tous les cas d'usage déclarés ? | Recherche | Avant le moteur de validation | Ouverte | `RND-PD-03` §7 |

## 6. Conception d'interface et systèmes de composants

| ID | Question | Répondant | Bloquante quand | Statut |
|---|---|---|---|---|
| RND-Q-040 | Le Product Design Studio doit-il embarquer un éditeur natif ou intégrer un éditeur existant (Penpot, autre) ? | Architecture (ADR-026) | Avant le premier éditeur UI | Ouverte |
| RND-Q-041 | Quel niveau d'expressivité de mise en page est nécessaire pour un non-designer : auto-layout, contraintes, grille ? | Recherche UX | Avant la conception de la surface de composition | Ouverte |
| RND-Q-042 | Les tokens doivent-ils être générés par un pipeline de build ou résolus à l'exécution ? | Architecture | Avant l'intégration des design systems | Ouverte |
| RND-Q-043 | Comment garantir qu'un composant généré respecte les règles d'accessibilité sans audit manuel ? | Recherche | Avant la génération automatique d'UI | En investigation (`RND-PD-05`) |
| RND-Q-044 | Quel catalogue de patterns fermé pour la V1, et à partir de quelles sources (APG, GOV.UK, patterns internes) ? | Recherche + design | Avant le générateur d'UI | Ouverte |
| RND-Q-045 | Comment extraire un système visuel d'une référence existante (site, capture, charte) sans reproduire une identité protégée ? | Recherche + juridique | Avant l'extraction automatique | Ouverte |
| RND-Q-046 | Quel est le niveau de fidélité perceptible acceptable entre rendu à l'écran et export (image/PDF) ? | Technique | Avant l'export de livrables | Ouverte |
| RND-Q-047 | Quelle précédence entre Brand System et User Design System quand les deux définissent le même token sémantique ? | Architecture | Avant la coexistence des deux systèmes | Ouverte (`RND-PD-06`) |
| RND-Q-048 | Comment modéliser les composants de données complexes (table, treegrid, data grid) sans explosion combinatoire de variantes ? | Recherche | Avant `RND-PD-19` | Ouverte (`RND-PD-07`) |
| RND-Q-049 | Faut-il exposer les primitives de tokens à l'utilisateur avancé, et sous quels garde-fous ? | Produit | Avant le lancement du studio | Ouverte |
| RND-Q-055 | Quelles interactions un utilisateur veut-il réellement modifier, et lesquelles accepterait-il de voir déduites ? | Recherche UX | Avant la conception de l'éditeur d'interaction | Ouverte (`RND-PD-09`) |
| RND-Q-056 | Le rendu du prototype dans une iframe d'origine distincte est-il fidèle (polices, focus, clavier) au rendu final ? | Technique | Avant le runtime V1 | Ouverte |
| RND-Q-057 | Comment rejouer une session de test sans stocker de données personnelles ? | Conformité | Avant le premier test réel | Ouverte |
| RND-Q-058 | Faut-il intégrer un service de recrutement de participants, et sous quelles obligations de protection des données ? | Produit + conformité | Avant l'offre de test | Ouverte (`RND-PD-10`) |
| RND-Q-059 | Comment tester avec des participants en situation de handicap sans les instrumentaliser ? | Recherche + éthique | Avant les tests d'accessibilité | Ouverte (`RND-PD-10`) |
| RND-Q-060 | Quel niveau de synthèse automatique reste auditable sans devenir une paraphrase inutile ? | Recherche | Avant `RND-PD-11` en production | Ouverte (`RND-PD-11`) |
| RND-Q-061 | Quelle matrice de classification d'impact par défaut, et qui la valide : produit, design ou utilisateur ? | Recherche + porteur | Avant le moteur d'impact | Ouverte (`RND-PD-12`) |
| RND-Q-062 | Combien d'incohérences un utilisateur peut-il voir sans ignorer les alertes ? | Recherche UX | Avant l'affichage de la dette | Ouverte (`RND-PD-12`) |
| RND-Q-063 | Quelle granularité de révision est perçue comme utile : par action, par session, par intention ? | Recherche UX | Avant l'interface d'historique | Ouverte (`RND-PD-13`) |
| RND-Q-064 | Quel niveau de détail de handoff un développeur considère-t-il comme utile plutôt que bruyant ? | Recherche + entretiens développeurs | Avant le premier handoff livré | Ouverte (`RND-PD-14`) |
| RND-Q-065 | Faut-il générer du code depuis le package de handoff, et à quelles conditions de validation ? | Porteur + architecture | Avant toute offre de génération de code | Ouverte (`RND-PD-14`) |

## 7. Prototype, test et retour

| ID | Question | Répondant | Bloquante quand | Statut |
|---|---|---|---|---|
| RND-Q-050 | Quel moteur de prototype : DOM, canvas, hybride ? | Architecture | Avant le premier runtime | Ouverte |
| RND-Q-051 | Le code utilisateur arbitraire doit-il être interdit par défaut dans le prototype ? | Sécurité + architecture | Avant la sandbox d'exécution | Ouverte |
| RND-Q-052 | Comment collecter des données de test sans collecter de données personnelles excessives ? | Conformité + produit | Avant le premier test réel | Ouverte |
| RND-Q-053 | Quelle télémétrie minimale est nécessaire pour analyser un test (clics, parcours, temps, abandon) ? | Recherche + architecture | Avant l'instrumentation du prototype | Ouverte |
| RND-Q-054 | Comment classer un retour de test en problème d'utilisabilité, de compréhension, fonctionnel, d'accessibilité ou de produit ? | Recherche | Avant le moteur d'analyse de retours | Ouverte |

## 8. Graphique, marque et animation

| ID | Question | Répondant | Bloquante quand | Statut |
|---|---|---|---|---|
| RND-Q-066 | Quel format natif pour le document Graphic multipage ? | Architecture (ADR-023/029) | Avant le premier éditeur Graphic | Ouverte |
| RND-Q-067 | Comment un Brand System versionné se propage-t-il sans altérer silencieusement les documents ? | Architecture (ADR-038) | Avant le premier document Graphic | Ouverte |
| RND-Q-068 | Quel pipeline d'impression : RVB écran d'abord, CMJN et PDF/X ensuite ? | Produit | Avant l'export print | Ouverte |
| RND-Q-073 | Faut-il construire un moteur d'animation natif ou composer avec des moteurs existants (Rive, Lottie, Remotion, PixiJS, Blender) ? | Architecture | Avant l'Animation Studio | Ouverte |
| RND-Q-074 | Comment organiser un pipeline manga/anime (épisodes, séquences, plans, personnages) dans un modèle de données unique ? | Recherche | Avant la spécification Animation | Ouverte |
| RND-Q-075 | Quel niveau de liaison entre compositions de formats différents est compréhensible par un non-professionnel — contenu, styles, ou les deux ? | Produit + technique | Avant la conception de la déclinaison multi-format | Ouverte |
| RND-Q-076 | Comment traiter la similarité d'un signe généré avec des marques existantes, sans accès aux registres de marques, et que promet-on exactement à l'utilisateur ? | Produit + juridique | Avant toute génération de logo présentée comme finale | Ouverte |
| RND-Q-077 | Quelle place donner à la stratégie de marque quand l'utilisateur n'en a pas formulé et ne souhaite pas en formuler ? | Produit | Avant le parcours d'entrée du Brand Studio | Ouverte |
| RND-Q-078 | Quel moteur de composition pour le flux de texte multipage — moteur maison, bibliothèque existante, ou génération programmatique de PDF ? | Architecture + typographie | Avant `RND-GB-08` (moteur de composition) | Ouverte |
| RND-Q-079 | Faut-il autoriser l'import de polices sans licence vérifiée (avec avertissement) ou l'interdire pour garantir la portabilité ? | Produit + juridique | Avant l'ouverture du catalogue de polices | Ouverte |
| RND-Q-080 | Quel profil de sortie par défaut proposer, et faut-il un profil par projet ou par organisation ? | Produit + prépresse | Avant l'export print | Ouverte |
| RND-Q-081 | Quelle métrique de contraste retenir pour les documents imprimés, où WCAG ne s'applique pas directement ? | Recherche | Avant `RND-GB-13` | Ouverte |
| RND-Q-082 | Faut-il un format de retouche propre pour l'échange (projection de la pile), ou la pile JSON suffit-elle ? | Architecture | Avant `RND-GB-08` | Ouverte |
| RND-Q-083 | Quel niveau de retouche assistée exposer sans transformer le studio en éditeur photo généraliste ? | Produit | Avant la spécification de retouche | Ouverte |
| RND-Q-084 | Quel moteur géométrique retenir pour les opérations booléennes et les courbes vectorielles ? | Architecture | Avant `RND-GB-09` | Ouverte |
| RND-Q-085 | Jusqu'où aller dans l'édition de nœuds de Bézier pour un non-professionnel — complète, guidée, ou aucune ? | Produit + ergonomie | Avant l'éditeur vectoriel | Ouverte |
| RND-Q-086 | Quel écrivain PDF programmatique retenir, et quel niveau de contrôle sur tons directs et surimpression ? | Architecture | Avant `RND-GB-13` | Ouverte |
| RND-Q-087 | Quels seuils de parité de rendu sont acceptables par primitive, et qui les décide ? | Produit + prépresse | Avant le banc de parité | Ouverte |
| RND-Q-088 | Comment versionner un signe : nouvelle release du Brand System, nouvelle variante, ou nouvelle marque ? | Architecture + produit | Avant la première release de marque | Ouverte |
| RND-Q-089 | Quels champs propres à MIRACraft ajouter au format de token, et comment préserver l'export DTCG lors des évolutions ? | Architecture | Avant la première release de tokens de marque | Ouverte |
| RND-Q-090 | Un token `voice` (ton rédactionnel) est-il réellement un token, ou un artefact documentaire distinct ? | Produit + recherche | Avant le Brand Studio | Ouverte |
| RND-Q-091 | Faut-il un format de projection « courriel » de première classe, ou une dégradation déclarée suffit-elle ? | Architecture | Avant le premier composant de marque | Ouverte |
| RND-Q-092 | Où s'arrête un composant de marque et où commence un gabarit de document ? | Produit + architecture | Avant `RND-GB-12` | Ouverte |
| RND-Q-093 | Faut-il produire automatiquement toutes les compositions d'un contenu, ou laisser choisir un sous-ensemble ? | Produit + technique | Avant la spécification de déclinaison | Ouverte |
| RND-Q-094 | Faut-il intégrer un validateur PDF/X (ou appeler un service) pour passer de « déclaré » à « vérifié », et à quel coût ? | Architecture + produit | Avant `RND-GB-13` en production | Ouverte |
| RND-Q-095 | Quelle politique de licences pour le produit — permissif strict, ou acceptation ciblée du MPL-2.0 et des licences non standard ? | Architecture + juridique | Avant la première dépendance non permissive | Ouverte |
| RND-Q-096 | Jusqu'où modéliser la série et la saison — un document par épisode lié, ou un document de saison englobant ? | Architecture | Avant `RND-AN-10` | Ouverte |
| RND-Q-097 | Quelle unité d'effort pour l'estimation d'impact en production animée (secondes de plan, jours, points de complexité), et qui la calibre ? | Produit | Avant `RND-AN-11` | Ouverte |
| RND-Q-098 | Faut-il un format d'échange propre pour les animations de marque, et lequel ? | Architecture | Avant `RND-AN-13` | Ouverte |
| RND-Q-099 | Le type `brand.motion` relève-t-il du Brand System (ADR-038), des tokens (`RND-GB-10`), ou des deux ? | Architecture + produit | Avant la première animation de marque | Ouverte |
| RND-Q-100 | Faut-il un format de dessin propre (vectoriel ou matriciel), ou dépendre des formats d'import (PSD, TVPaint, SVG) ? | Architecture | Avant le premier plan dessiné | Ouverte |
| RND-Q-101 | Quel niveau de rigging automatique est atteignable sans peinture de poids manuelle ? | Recherche + technique | Avant `RND-AN-04` | Ouverte |
| RND-Q-102 | La chronologie narrative (événements, états de personnage) se modélise-t-elle dans le studio d'animation ou s'importe-t-elle depuis le Product Design Studio ? | Architecture | Avant `RND-AN-10` | Ouverte |
| RND-Q-103 | Quel format de rig 2D adopter ou définir (rig propriétaire, export Spine, autre) ? | Architecture | Avant `RND-AN-14` | Ouverte |
| RND-Q-104 | Le layout doit-il être un artefact distinct du plan, ou un état de complétion du plan ? | Architecture | Avant `RND-AN-06` | Ouverte |
| RND-Q-105 | Faut-il modéliser le script avec une structure narrative (scènes, actes, beats) ou comme une suite de répliques et d'actions ? | Produit + architecture | Avant `RND-AN-10` | Ouverte |
| RND-Q-106 | Quel format d'échange temporel entre le modèle interne et les outils externes (OpenTimelineIO, glTF, Lottie), sachant qu'aucun ne couvre les quatre temps simultanément ? | Architecture | Avant `RND-AN-13` | Ouverte |
| RND-Q-107 | Faut-il supporter la vitesse variable dans le temps en V1, ou la réserver ? | Architecture | Avant `RND-AN-06` en implémentation | Ouverte |
| RND-Q-108 | La composition temporelle autorise-t-elle des groupes imbriqués en profondeur arbitraire, ou une profondeur bornée ? | Architecture | Avant l'implémentation du moteur | Ouverte |
| RND-Q-109 | Le flou de mouvement doit-il être calculé au rendu ou approximé par échantillonnage temporel — et le choix est-il global ou par plan ? | Architecture + rendu | Avant `RND-AN-08` | Ouverte |
| RND-Q-110 | Le modèle de caméra doit-il être unique avec un `kind`, ou deux objets distincts partageant un vocabulaire de mouvements ? | Architecture | Avant la spécification caméra | Ouverte |
| RND-Q-111 | Faut-il orchestrer Blender (CLI) ou un autre moteur 3D, et comment gérer la licence GPL dans un produit distribué ? | Architecture + juridique | Avant `RND-AN-08` en implémentation | Ouverte |
| RND-Q-112 | Quel niveau de qualité d'aperçu est acceptable pour que la divergence avec le rendu reste compréhensible ? | Produit + technique | Avant le premier rendu 3D | Ouverte |
| RND-Q-113 | Faut-il exposer un graphe de nœuds de compositing complet, ou un sous-ensemble fermé d'opérations ? | Produit + architecture | Avant la spécification compositing | Ouverte |
| RND-Q-114 | Quel moteur de compositing (WebGL, WebGPU, WASM, service) pour tenir le calcul en flottant à une résolution de production ? | Architecture | Avant `RND-AN-14` | Ouverte |
| RND-Q-115 | Comment reprendre une production sous-traitée (*gross*) : quelles données le studio partenaire voit-il, et comment éviter les divergences de version ? | Produit + architecture | Avant `RND-AN-11` | Ouverte |
| RND-Q-116 | Quel seuil d'itération agentique déclenche la remontée à l'humain, et qui le fixe ? | Produit | Avant `RND-AN-11` en implémentation | Ouverte |
| RND-Q-117 | Faut-il un rôle d'agent « directeur artistique » qui arbitre entre variantes, ou est-ce une dérive à refuser ? | Produit + recherche | Avant la conception de l'orchestration | Ouverte |
| RND-Q-118 | Faut-il supporter le doublage multilingue dès la V1 (plusieurs pistes voix sur une même image, durées différentes) ? | Produit + architecture | Avant la V1 de l'Animation Studio | Ouverte |
| RND-Q-119 | Quel moteur audio (Web Audio, WASM, serveur) pour tenir une mesure de loudness fiable à l'échelle d'un épisode ? | Architecture | Avant `RND-AN-14` | Ouverte |
| RND-Q-120 | Faut-il un format propre d'échange MIRACraft (lisible, documenté), ou uniquement des projections vers les formats existants ? | Architecture | Avant la première livraison inter-outils | Ouverte |
| RND-Q-121 | Faut-il accepter une dépendance commerciale (GSAP) pour gagner du temps sur la timeline, ou écrire un moteur temporel propre — et à quel coût ? | Architecture + produit | Avant la première ligne de code d'animation | Ouverte |
| RND-Q-122 | Le socle commun aux trois studios doit-il être un **modèle unique** (même schéma) ou une **bibliothèque de mécanismes** avec des schémas distincts par studio ? | Architecture (porteur du projet) | Avant toute spécification | Ouverte |
| RND-Q-123 | Les identifiants doivent-ils suivre un format unique, ou deux (lisible à la racine, UUIDv7 à l'intérieur) avec une règle écrite ? | Architecture | Avant l'import/export produit | Ouverte |
| RND-Q-124 | Pour les modes de liaison différés après la V1 (`follow-latest`, `selective`) et les statuts de la spec 23 jamais émis : **déclarer** le mode non exécuté à la lecture, ou implémenter ? | Architecture + produit | Avant la prochaine tranche de spécification | Ouverte |
| RND-Q-125 | `confidence` et provenance visuelle (tokens, objets de canevas) : les ajouter maintenant avec une valeur neutre par défaut, ou reporter après stabilisation du contrat ? | Architecture | Avant la stabilisation du contrat V1 | Ouverte |
| RND-Q-126 | `BrandSystemV1.name` porte le titre, mais les deux autres documents l'appellent `title` : unifier le nom, ou assumer l'écart dans une enveloppe commune ? | Architecture | Avant l'enveloppe commune | Ouverte |
| RND-Q-127 | Quelle **licence pour le produit MIRACraft lui-même** ? Le dépôt est public, sans fichier LICENSE ni champ `license` — donc tous droits réservés par défaut | Propriétaire du produit | Avant toute diffusion ou collaboration externe | Ouverte |
| RND-Q-128 | `khroma` 2.1.0 n'a aucune licence déclarée (transitif de `mermaid`) : lire son texte, ou documenter qu'il n'est pas distribué dans `src/` ? | Architecture | Avant la mise en production | Ouverte |
| RND-Q-129 | Le lot T1 (arithmétique rationnelle) doit-il être un module partagé par les trois studios, ou rester privé à l'Animation ? | Architecture | Avant le lot T1 | Ouverte |
| RND-Q-130 | `harfbuzzjs` (WASM) : quelles polices embarquer dans le shaping, et à quel poids — une seule DejaVu sous-ensemblée aujourd'hui ? | Architecture + typographie | Avant le lot C1 | Ouverte |
| RND-Q-131 | Preuve tierce (`verifiedWith`) : quel canal (téléversement d'un fichier, référence saisie, service) et qui peut la signer (utilisateur, imprimeur, organisation) ? | Architecture + produit | Avant le premier champ de preuve | Ouverte |

## 9. Coût, performance et exploitation

| ID | Question | Répondant | Bloquante quand | Statut |
|---|---|---|---|---|
| RND-Q-070 | Quel budget de latence pour une proposition d'agent acceptable par un non-designer ? | Produit + technique | Avant la conception de l'orchestration | Ouverte |
| RND-Q-071 | Quel coût par projet pour la génération d'écrans, de texte et d'images ? | Technique + produit | Avant la tarification | Ouverte |
| RND-Q-072 | Peut-on exécuter la composition et le rendu dans le navigateur, ou faut-il des workers serveur ? | Architecture | Avant le choix d'infrastructure | Ouverte |

## 10. Journal des changements

| Date | Version | Changement |
|---|---|---|
| 2026-12-12 | 0.1 | Création. Questions RND-Q-001 à 072, dont les questions détaillées des études `RND-PD-01` à `RND-PD-03`. |
| 2026-12-12 | 0.2 | Ajout de RND-Q-044 à 046 (`RND-PD-05`). |
| 2026-12-12 | 0.3 | Ajout de RND-Q-047 à 049 (`RND-PD-06`, `RND-PD-07`). |
| 2026-12-12 | 0.4 | Ajout de RND-Q-055 à 057 (`RND-PD-08`, `RND-PD-09`). |
| 2026-12-12 | 0.5 | Ajout de RND-Q-058 à 060 (`RND-PD-10`, `RND-PD-11`). |
| 2026-12-12 | 0.6 | Ajout de RND-Q-061 à 063 (`RND-PD-12`, `RND-PD-13`). |
| 2026-12-12 | 0.7 | Ajout de RND-Q-064 et 065 (`RND-PD-14`). |
| 2026-12-12 | 0.8 | Ajout de RND-Q-075 à 077 (`RND-GB-01`, `RND-GB-02`). |
| 2026-12-12 | 0.9 | Ajout de RND-Q-078 (`RND-GB-03`). |
| 2026-12-12 | 0.10 | Ajout de RND-Q-079 (`RND-GB-04`). |
| 2026-12-12 | 0.11 | Ajout de RND-Q-080/081 (`RND-GB-05`). |
| 2026-12-12 | 0.12 | Ajout de RND-Q-082/083 (`RND-GB-06`). |
| 2026-12-12 | 0.13 | Ajout de RND-Q-084/085 (`RND-GB-07`). |
| 2026-12-12 | 0.14 | Ajout de RND-Q-086/087 (`RND-GB-08`). |
| 2026-12-12 | 0.15 | Ajout de RND-Q-088 (`RND-GB-09`). |
| 2026-12-12 | 0.16 | Ajout de RND-Q-089/090 (`RND-GB-10`). |
| 2026-12-12 | 0.17 | Ajout de RND-Q-091/092 (`RND-GB-11`). |
| 2026-12-12 | 0.18 | Ajout de RND-Q-093 (`RND-GB-12`). |
| 2026-12-12 | 0.19 | Ajout de RND-Q-094 (`RND-GB-13`). |
| 2026-12-12 | 0.20 | Ajout de RND-Q-095 (`RND-GB-14`). |
| 2026-12-12 | 0.21 | Ajout de RND-Q-096 à 099 (`RND-AN-01`, `RND-AN-02`). |
| 2026-12-12 | 0.22 | Ajout de RND-Q-100/101 (`RND-AN-03`). |
| 2026-12-12 | 0.23 | Ajout de RND-Q-102/103 (`RND-AN-04`). |
| 2026-12-12 | 0.24 | Ajout de RND-Q-104/105 (`RND-AN-05`). |
| 2026-12-12 | 0.25 | Ajout de RND-Q-106 à 108 (`RND-AN-06`). |
| 2026-12-12 | 0.26 | Ajout de RND-Q-109/110 (`RND-AN-07`). |
| 2026-12-12 | 0.27 | Ajout de RND-Q-111/112 (`RND-AN-08`). |
| 2026-12-12 | 0.28 | Ajout de RND-Q-113/114 (`RND-AN-09`). |
| 2026-12-12 | 0.29 | Ajout de RND-Q-115 (`RND-AN-10`). |
| 2026-12-12 | 0.30 | Ajout de RND-Q-116/117 (`RND-AN-11`). |
| 2026-12-12 | 0.31 | Ajout de RND-Q-118/119 (`RND-AN-12`). |
| 2026-12-12 | 0.32 | Ajout de RND-Q-120 (`RND-AN-13`). |
| 2026-12-12 | 0.33 | Ajout de RND-Q-121 (`RND-AN-14`). |
| 2026-12-12 | 0.34 | Ajout de RND-Q-122 (`RND-PL-SYNTH`) — question d'architecture de programme. |
| 2026-12-14 | 0.35 | Ajout de RND-Q-123 à 125 (`RND-PL-01`) — conséquences de la confrontation recherche ↔ implémentation. |
| 2026-12-14 | 0.36 | `RND-Q-124` reformulée (`RND-PL-01` v0.3) : les modes viennent d'ADR-038 et sont différés à dessein — la question porte sur la déclaration du non-exécuté, pas sur la suppression du mode. |
| 2026-12-14 | 0.37 | Ajout de RND-Q-126 (`RND-PL-02`). `RND-Q-122` instruite : réponse recommandée « bibliothèque de mécanismes + enveloppe minimale ». |
| 2026-12-14 | 0.38 | Ajout de RND-Q-127/128 (`RND-PL-03`). `RND-Q-095` instruite : quatre options, recommandation permissif strict. |
| 2026-12-14 | 0.39 | Ajout de RND-Q-129 (`RND-PL-04`). `RND-Q-121` instruite : moteur propre en trois lots, aucune brique externe, ~550–800 lignes. |
| 2026-12-14 | 0.40 | Ajout de RND-Q-130 (`RND-PL-05`). `RND-Q-078` instruite : moteur de flux propre, S1 `harfbuzzjs`, S3 selon `RND-GB-03`. |
| 2026-12-14 | 0.41 | Ajout de RND-Q-131 (`RND-PL-06`). `RND-Q-094` instruite : trois états purs + preuve tierce, aucun validateur PDF/X intégré. |
