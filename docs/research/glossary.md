# MIRACraft — Glossaire de la recherche

**Document :** `RND-GLOSS`  
**Version :** 0.1  
**Statut :** Registre vivant  
**Date :** 2026-12-12  
**Type :** Glossaire

## 1. Règle

Un terme n'apparaît ici que s'il est utilisé dans plusieurs études, ou s'il est ambigu dans la
profession. Chaque terme donne : la définition **retenue pour MIRACraft** (et non la définition
universelle), et, si nécessaire, ce qu'il ne faut **pas** confondre avec lui.

La baseline v1.7 possède déjà un [`GLOSSARY.md`](../miracraft/architecture/v1.7/GLOSSARY.md)
couvrant le vocabulaire de plateforme (studio, moteur, opération, document natif). Ce glossaire de
recherche **le complète** pour le vocabulaire de méthode et de modélisation produit. En cas de
divergence, le glossaire de la baseline gouverne le vocabulaire de plateforme.

## 2. Vocabulaire de modélisation produit

| Terme | Définition retenue | Ne pas confondre avec |
|---|---|---|
| **Artefact** | Unité de connaissance identifiée, typée et versionnée dans un projet (exigence, cas d'usage, écran, session de test). Un artefact a une identité stable indépendante de sa représentation. | Document, fichier, livrable |
| **Enveloppe d'artefact** | Ensemble minimal de champs communs à tout artefact : identifiant, type, version, statut, provenance, auteur, horodatage, portée. Porte l'identité, pas le contenu métier. | Schéma métier du type d'artefact |
| **Provenance** | Origine d'une affirmation ou d'un artefact : fournie par l'utilisateur, extraite d'une source, observée, hypothèse, décision humaine, suggestion d'agent. | Confiance, qualité |
| **Besoin (need)** | Résultat que l'utilisateur cherche à obtenir dans une situation donnée, exprimé sans imposer de solution. | Exigence, fonctionnalité, user story |
| **Exigence (requirement)** | Obligation vérifiable qu'un système doit satisfaire, exprimée avec une condition et une réponse observable. | Besoin, règle métier, spécification d'écran |
| **Règle métier** | Contrainte ou dérivation qui régit la validité d'un état du domaine, indépendante d'une interface (ex. : une réservation ne peut chevaucher une autre). | Validation de formulaire, comportement d'UI |
| **Critère d'acceptation** | Condition observable qui permet de décider qu'une exigence ou un incrément est satisfait. | Test exécuté (un critère écrit n'est pas une preuve) |
| **Cas d'usage (use case)** | Description du comportement attendu du système en réponse à l'intention d'un acteur, avec préconditions, scénario nominal et extensions. | User story, scénario de test, user flow |
| **User story** | Énoncé court d'un besoin du point de vue d'un rôle, destiné à la planification d'un incrément, complété par des critères d'acceptation. | Cas d'usage, exigence complète |
| **User journey** | Représentation de l'expérience d'une personne à travers le temps et les points de contact, y compris hors produit. | User flow, parcours de navigation |
| **User flow** | Chemin d'interaction dans le produit pour accomplir une tâche : nœuds typés, conditions, transitions. | Journey, sitemap, wireflow |
| **Information Architecture** | Organisation des contenus, des catégories et des tâches qui rend le produit compréhensible et navigable. | Sitemap (une de ses projections) |
| **Sitemap** | Représentation hiérarchique des pages ou des vues d'un produit. | Architecture de l'information complète |
| **Wireframe** | Représentation structurelle d'un écran : zones, contenus, actions, états, sans traitement visuel définitif. | Maquette UI, esquisse libre |
| **Wireflow** | Combinaison d'un wireframe et du flux qui le traverse. | Prototype interactif |
| **Design system** | Ensemble organisé et versionné de tokens, composants, patterns, règles et documentation réutilisables. | Bibliothèque de composants (sous-ensemble), charte graphique (sous-ensemble) |
| **Design token** | Valeur de design nommée et sémantique (couleur, espacement, typographie) destinée à être consommée par des plateformes. | Variable CSS (une implémentation possible) |
| **Composant** | Définition réutilisable d'un élément d'interface, dotée de propriétés, d'états et de variantes, instanciable dans des écrans. | Instance, pattern |
| **Pattern** | Assemblage récurrent de composants résolvant une tâche connue (ex. : saisie d'adresse, filtrage de liste). | Composant |
| **Prototype** | Artefact exécutable simulant l'expérience pour exploration, partage ou test. | Maquette figée, application finie |

## 3. Vocabulaire de conception et de validation

| Terme | Définition retenue | Ne pas confondre avec |
|---|---|---|
| **Validation UX** | Établir que les personnes comprennent et accomplissent les tâches visées. | Validation de valeur, validation technique |
| **Validation produit** | Établir que le problème est réel et que la solution est désirable et viable. | Test d'utilisabilité |
| **Livrable** | Sortie destinée à une partie prenante (rapport, prototype, package de handoff). | Artefact interne du modèle |
| **Handoff** | Transmission structurée d'une conception à une équipe ou un agent de développement, incluant exigences, états, composants, tokens et critères. | Export HTML, capture d'écran |
| **Régression de conception** | Dégradation d'un artefact due à un changement amont non répercuté, ou à une propagation excessive. | Bug logiciel |
| **Propagation sélective** | Répercussion d'un changement vers les seuls artefacts dépendants, après analyse d'impact et validation. | Régénération globale |

## 4. Vocabulaire de données

| Terme | Définition retenue | Ne pas confondre avec |
|---|---|---|
| **Property graph** | Modèle de données à nœuds et arêtes typés portant des propriétés. | RDF, base orientée documents |
| **CRDT** | Structure de données répliquée sans conflit, fusionnable sans coordination centrale. | Verrouillage optimiste, journal d'événements |
| **ULID / UUIDv7** | Identifiants ordonnables dans le temps, adaptés aux index de base. | Identifiant séquentiel, clé composite métier |
| **Event sourcing** | Persistance d'une suite d'événements comme source de vérité, l'état étant une projection. | Journal d'audit (souvent un sous-ensemble) |
| **Projection** | Vue dérivée et reconstructible d'une source de vérité. | Source de vérité |

## 5. Vocabulaire des studios

| Terme | Définition retenue | Ne pas confondre avec |
|---|---|---|
| **Studio** | Espace de travail métier d'un domaine créatif (Product Design, Graphic, Brand, Animation), doté d'un shell commun et de surfaces propres. | Moteur (capacité de rendu ou de composition) |
| **Environnement visuel unifié** | Le studio partagé par les domaines Brand et Graphic (ADR-038), avec un seul éditeur et un modèle de ressource commun. | Deux applications séparées |
| **Brand System** | Définition structurée et versionnée d'une identité : tokens, assets, composants, règles, guidelines, releases. | Charte PDF, palette de couleurs |
| **Release de marque** | Version figée et immuable d'un Brand System, consommable par référence. | Dernière version courante |
| **Mode de liaison** | Règle par laquelle un document consomme une ressource versionnée : `pinned`, `follow-latest`, `selective`. | Synchronisation automatique |

## 6. Journal des changements

| Date | Version | Changement |
|---|---|---|
| 2026-12-12 | 0.1 | Création. Vocabulaire de modélisation, de validation, de données et de studios. |
