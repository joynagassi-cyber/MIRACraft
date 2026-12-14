# MIRACraft — Open Decisions & Roadmap

**Version :** 0.5
**Document :** `12-decisions-and-roadmap.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de fondation ou contrat de plateforme
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Décisions ouvertes et registre des questions

Les questions suivantes doivent être traitées avant de figer les spécifications techniques.

### Produit et expérience

- Quels profils d'utilisateurs et niveaux d'expertise sont prioritaires ?
- Quels types de créations et cas d'usage doivent être servis en premier dans chaque studio ?
- Quelle part de l'expérience est commune, et quelles libertés d'organisation sont propres à chaque studio ?
- Quelles fonctions doivent être disponibles sur mobile, et lesquelles nécessitent le desktop ?

### Graphic Engine

- Quel équilibre entre vectoriel, raster, photo et édition éditoriale ?
- Quelle profondeur de non-destructivité est attendue ?
- Quels formats d'import/export sont prioritaires ?
- Quel degré de précision et de performance est requis pour le canvas ?

### Brand Engine

- Le brief stratégique est-il intégré au studio ou lié à un espace de projet distinct ?
- Quel niveau de contrôle automatique des règles de marque est attendu ?
- Quels supports et livrables de charte sont prioritaires ?

### Product Design Engine

- Quelle profondeur de traçabilité entre besoins, exigences, flows, écrans et composants ?
- Quelle place pour le code généré et le handoff développeur ?
- Quels formats d'import/export et écosystèmes externes doivent être compatibles ?

### Animation Engine

- Priorité au vectoriel, au raster, au rigging de personnages ou à une approche hybride ?
- Quels types de personnages, mouvements et styles sont visés ?
- Quelles attentes de lecture temps réel et de rendu final ?

### Collaboration — décisions produit retenues

Les choix suivants sont retenus :

- MIRACraft prend en charge le travail individuel, collaboratif en équipe et organisationnel.
- Les cinq capacités souhaitées sont les commentaires et annotations, l'édition simultanée en temps réel, la révision et validation, le handoff de travaux et l'historique des contributions.
- Ces capacités doivent être transversales aux quatre studios prioritaires et extensibles aux futurs studios.

Voir `13-collaboration-platform.md` pour la spécification fonctionnelle et les critères COL-001 à COL-020.

### Collaboration — décisions encore ouvertes

- Le mode hors ligne : édition avec synchronisation différée, consultation seule ou fonctionnement en ligne uniquement ?
- Les collaborateurs externes : compte requis, accès invité temporaire ou lien sécurisé limité ?
- La propriété des créations : créateur, organisation, client ou règles configurables selon le contexte ?
- Le modèle détaillé des Personal Workspaces, Organizations, Workspaces et Teams.
- Le catalogue de permissions, l'héritage, les exceptions et la délégation.
- Les règles de quorum et de délégation pour les approbations.
- Les mécanismes de synchronisation, d'ordonnancement et de résolution des conflits.
- Les limites de présence, de collaboration simultanée, les règles de rétention et les objectifs de performance.

### Asset & Resource Management — proposition détaillée à valider

Le besoin d'un système partagé de ressources est déjà présent dans la Platform Foundation. La spécification `14-asset-resource-management.md` approfondit ce domaine : identité stable, versions immuables, représentations, ingestion, bibliothèques, provenance, droits déclarés, dépendances, compatibilité et adapters moteurs.

Les catégories initiales, le modèle logique, le versioning épinglé par défaut, les règles de mise à jour contrôlée et le graphe d'impact constituent des **propositions d'architecture**, pas des décisions produit définitivement approuvées.

### Asset & Resource Management — décisions encore ouvertes

- Vocabulaire final dans l'interface : Asset, Resource ou Library.
- Politique de droits inconnus ou contestés pour les livrables publics et commerciaux.
- Partage entre bibliothèques personnelles, Workspaces et organisations.
- Métadonnées privées à conserver ou expurger, notamment EXIF et géolocalisation.
- Rétention, archivage et suppression définitive.
- Quotas, tailles maximales et limites de formats.
- Déduplication physique et périmètre autorisé entre organisations.
- Recherche classique ou sémantique dans le périmètre initial.
- Ressources disponibles hors ligne et politique de synchronisation.
- Formats et fidélité de conversion propres à chaque moteur.

### Plateforme et technologie

- Quels volumes de documents, ressources et rendus sont anticipés ?
- Quels fournisseurs, moteurs open source ou bibliothèques sont admissibles selon les licences ?
- Quelles exigences de déploiement, résidence des données et conformité ?

## 2. Ordre de travail recommandé

Les spécifications détaillées ne doivent pas être écrites toutes en parallèle sans contrats communs.

1. Valider ce document de fondation et son vocabulaire.
2. Définir le Project Model, le Resource System et le Operation System ; utiliser `14-asset-resource-management.md` pour valider le modèle des ressources.
3. Spécifier l'identité, les Workspaces, les Organizations, les Teams et les permissions.
4. Définir les contrats de collaboration et les adaptateurs propres aux moteurs.
5. Valider un scénario vertical à deux utilisateurs dans Graphic : présence, opérations, conflit, commentaire, révision et restauration.
6. Vérifier les contrats communs sur un scénario Graphic complet.
7. Approfondir le Graphic Engine.
8. Spécifier Brand Engine et son intégration aux ressources et à la collaboration.
9. Spécifier Product Design Engine et son modèle de traçabilité et de revue.
10. Spécifier Animation Engine et ses échanges avec les ressources graphiques et la collaboration.
11. Valider l'architecture agentique à partir des capacités réelles des moteurs.
12. Valider les flux Asset & Resource transversaux : Graphic → Animation et Brand → Product Design.
13. Définir et valider le Design System & Component Management, en gardant séparées identité MIRACraft, Brand Identity Systems et systèmes de design utilisateurs.
14. Valider un scénario vertical Brand → User Design System → Product Design : publication, mapping des tokens, consommation, changement de release, aperçu d'impact et migration acceptée.
15. Définir Publishing & Delivery : profils, preflight, artifacts, packages, destinations et remises contrôlées.
16. Valider des scénarios verticaux export, livraison et publication sur les quatre studios, y compris les cas d'échec externe.
17. Sélectionner les technologies de stockage, recherche, conversion, build, distribution et synchronisation sur la base des exigences et mesures obtenues.

---

## 3. Design System & Component Management

Le besoin de distinguer trois domaines est établi :

1. Platform Design System de MIRACraft : apparence et composants de l'application elle-même.
2. User-Created Design Systems : tokens, composants, variantes et bibliothèques des produits conçus par les utilisateurs.
3. Brand Identity Systems : identités de marque gérées par Brand Studio.

La spécification `15-design-system-component-management.md` propose les modèles, contrats, versions, dépendances, publication et critères d'acceptation. Cette architecture reste à valider.

### Design System & Component Management — approfondissement v0.6

La distinction entre Platform Design System de MIRACraft, User-Created Design Systems et Brand Identity Systems est retenue. La spécification `15-design-system-component-management.md` v0.2 approfondit les surfaces de gestion, token editor, component editor, modèles de données, tokens typés, modes, composants composables, propriétés, variantes, états, slots, validation, releases, dépendances, migrations, adapters et critères DSM-001 à DSM-035.

**Propositions d'architecture à valider :**
- un Design System Manager transversal, accessible depuis les Workspaces et studios, sans devenir un studio métier supplémentaire ;
- trois niveaux de tokens : primitifs, sémantiques et tokens de composants ;
- des composants structurés et composables avec propriétés, variantes, états, slots et règles ;
- des releases immuables et des migrations explicitement proposées ;
- Product Design comme principal environnement d'édition et de consommation des composants d'interface ;
- Brand comme source explicite d'éléments d'identité pouvant être mappés vers les tokens d'un produit ;
- adapters propres à chaque moteur pour préserver les modèles natifs.

**Décision visuelle retenue :** les couleurs imposées au Platform Design System de MIRACraft proviennent du papillon fourni ; le fond sombre est OLED `#000000`. Cette contrainte ne s'applique pas aux Design Systems créés par les utilisateurs. Les détails exacts de l'identité visuelle sont dans `16-miracraft-visual-foundation.md`.

### Design System & Component Management — décisions encore ouvertes

- Format natif et sérialisation des Design Systems.
- Formats d'import/export initiaux et niveau de fidélité.
- Règles de compatibilité et de migration des composants.
- Breakpoints, contraintes responsive et capacités des adapters.
- Fonctionnalités initiales du Preview Runtime.
- Profondeur du code handoff et cibles techniques.
- Gestion des composants interactifs ou personnalisés provenant de sources externes.
- Politique de versioning précise et durée de support des releases.

## 4. Identité visuelle MIRACraft — décisions explicites retenues

Les décisions suivantes ont été explicitement données par l'utilisateur :

- Le fond principal sombre de MIRACraft doit être OLED, noir pur `#000000`.
- La palette chromatique MIRACraft doit utiliser uniquement les couleurs présentes dans le papillon fourni par l'utilisateur.
- Aucune couleur d'accent externe ou arbitraire ne doit être ajoutée ; l'indigo n'est pas une couleur d'action imposée.
- Les boutons doivent pouvoir être dark ou light selon le contexte et leur fonction.
- Le gradient conique issu du logo doit être utilisé sur les boutons.
- La finesse et la précision du gradient doivent être paramétrables.
- Le gradient ne doit pas être transformé en halo diffus omniprésent.

Les échantillons représentatifs extraits du logo et les règles de surface OLED sont documentés dans `16-miracraft-visual-foundation.md`. Les valeurs proposées précédemment en dehors du logo sont retirées et ne doivent plus être utilisées.

### Points visuels restant à préciser

- L'ordre exact et la position des stops issus du logo.
- L'épaisseur, l'arc et la présence du gradient selon la hiérarchie des boutons.
- Le comportement statique ou animé par défaut.
- Les opacités précises des surfaces et textes secondaires dérivés du reflet clair du logo.
- L'existence éventuelle d'un thème clair global. La présence de boutons light ne signifie pas qu'un thème clair complet est validé.
- Les familles typographiques, graisses et licences.
- La représentation des états fonctionnels sans introduire de couleurs hors logo.

Voir `16-miracraft-visual-foundation.md` pour les échantillons et les critères VIS-001 à VIS-013.

## Annexe A — Glossaire

| Terme | Définition |
|---|---|
| Platform | Socle de services transversaux de MIRACraft |
| Workspace | Espace de travail qui regroupe membres, projets et ressources |
| Studio | Environnement métier spécialisé |
| Creative Engine | Moteur qui manipule et exécute le modèle natif d'une discipline |
| Native Document | Structure éditable propre à un moteur |
| Asset / Resource | Élément réutilisable ou fichier référencé par des projets |
| Capability | Action typée et déclarée qu'un moteur sait réaliser |
| Operation | Instance d'une action préparée pour être exécutée sur un document |
| Revision | État cohérent et identifiable d'un document ou projet |
| Snapshot | Copie d'état destinée notamment à la restauration |
| Runtime | Environnement qui exécute l'édition interactive ou un traitement |
| Agent | Composant intelligent qui comprend et prépare des tâches dans un cadre contrôlé |
| Manifest | Déclaration versionnée de l'identité, des capacités et des dépendances d'un studio ou moteur |

## Annexe B — Règles de rédaction des spécifications futures

Chaque module ou moteur devra documenter au minimum :

1. objectif et périmètre ;
2. responsabilités et exclusions ;
3. utilisateurs et scénarios ;
4. concepts et modèle de données ;
5. sous-systèmes ;
6. capacités et opérations ;
7. interfaces et contrats entrants/sortants ;
8. validations et erreurs ;
9. permissions et sécurité ;
10. sauvegarde, historique et migrations ;
11. import/export et interopérabilité ;
12. exigences de performance et critères d'acceptation ;
13. dépendances et décisions ouvertes.

Une fonctionnalité ne doit pas être considérée comme spécifiée tant que son comportement, ses données, ses erreurs et ses critères de vérification ne sont pas définis.

## 5. Creative Workflow & Automation Engine

### 5.1. Orientation de conception

Le domaine `Creative Workflow & Automation Engine` est retenu comme prochaine capacité transversale à approfondir. Il doit permettre de définir, versionner et orchestrer des processus qui relient les capacités des quatre studios prioritaires et les services communs de MIRACraft.

Cette orientation ne signifie pas que toutes les propositions techniques du dossier sont définitivement approuvées. La séparation des responsabilités entre Workflow Engine, Agent Intelligence, Operation System, Creative Engines et Background Execution Runtime est la base de conception proposée.

### 5.2. Propositions d'architecture documentées

- Workflow Definition structurée en graphe orienté de nœuds et transitions typés.
- Workflow Version immuable et Workflow Run attaché à une version précise.
- Catalogue initial de nœuds : contrôle, capacité studio, données, parallèle, attente, tâche humaine, événement, ressource et Design System.
- Entrées, sorties, bindings et artifacts typés.
- Triggers manuels et événementiels ; planification et webhooks à décider pour le périmètre initial.
- Validation statique, dry run, inspection étape par étape et debugging.
- Human-in-the-loop intégré à Review & Approval et Handoff.
- Exécution durable, idempotence, déduplication, reprise, retry, timeout, annulation et compensation déclarée.
- Agent Intelligence peut proposer un workflow, mais ne publie pas et n'exécute pas en contournant les permissions.
- Workflow Designer collaboratif, distinct des Workflow Runs.

### 5.3. Décisions encore ouvertes

- Surface d'accès au Workflow Designer et priorité des parcours individuels ou équipe.
- Catalogue de templates initial.
- Triggers planifiés, webhooks et intégrations externes du MVP.
- Modèle d'identité d'exécution et comptes de service.
- Quotas, rétention, limites de concurrence et politique de coûts.
- Règles de compensation par catégorie d'opération.
- Format et versioning du graphe.
- Moteur d'orchestration, persistance, événementiel et technologies d'exécution.
- Nœuds supplémentaires et éventuel environnement d'extensions.

### 5.4. Documents de référence

- `17-creative-workflow-automation-engine.md` — modèle, triggers, Designer, templates, assistance IA et données.
- `18-creative-workflow-runtime-governance.md` — exécution, Human Tasks, sécurité, erreurs, observabilité et critères WF-001 à WF-032.
- `19-creative-workflow-studio-integration.md` — intégration des quatre moteurs et scénarios de validation.

## 6. Publishing & Delivery System

**Orientation de conception :** un domaine transversal doit distinguer Export, Publication et Delivery. Il préserve les documents natifs, produit des artifacts immuables à partir de révisions et dépendances épinglées, puis distribue les résultats via des destinations gouvernées.

### 6.1. Propositions d'architecture

- Output Profile Registry avec profils versionnés, schémas de paramètres, contraintes et déclarations de fidélité.
- Preflight Validator avec blockers, warnings et informations.
- Artifact Build Coordinator relié au Background Execution Runtime.
- Artifact Registry et Package Manifest avec checksums et provenance.
- Publication et Publication Release immuables ; les mises à jour ne remplacent pas silencieusement une release.
- Delivery Manager pour les remises à des destinataires identifiés et les accès contrôlés.
- Destination Registry et Destination Adapters déclarant individuellement leurs capacités.
- Intégration avec Review & Approval, permissions, audit et Workflow Engine.
- Les moteurs gardent la responsabilité du rendu sémantique et de la déclaration des pertes.

### 6.2. Règles fondamentales

- Export produit un artifact ; Publication rend un résultat disponible sur une destination ; Delivery remet un résultat à un destinataire ; Handoff transfère un travail ou une responsabilité.
- Chaque build référence une révision source et des versions de dépendances épinglées.
- L'export ne remplace pas et ne modifie pas le document natif.
- Une nouvelle sortie crée un nouveau build ; une mise à jour crée une nouvelle release ou livraison identifiable.
- Les actions externes nécessitent une destination approuvée et une confirmation selon la politique.
- Une révocation ne garantit pas la suppression des copies déjà téléchargées.

### 6.3. Décisions ouvertes

- Formats concrets et profils prioritaires des quatre studios.
- Première liste de destinations/connecteurs et leurs APIs.
- Delivery Page interne et personnalisation de marque.
- Accès externe (compte, invitation ou lien temporaire), lié aux choix de Collaboration Platform.
- Publication publique ou planifiée et capacités de retrait.
- Possibilité de livrer les documents natifs et sources éditables.
- Règles de preuve de livraison/acceptation client.
- Rétention, quotas, coût de bande passante et stockage.
- Politique juridique de propriété, licences et transfert de droits.

### 6.4. Documents de référence

- `20-publishing-delivery-foundation.md` — modèles, distinctions et architecture du domaine.
- `21-export-profiles-artifact-build.md` — profils, preflight, builds, artifacts et packages.
- `22-publishing-destinations-delivery-governance.md` — destinations, publications, remises et gouvernance.

## 7. Quality Assurance & Validation System

### 7.1. Orientation ajoutée à la conception

Le Quality Assurance & Validation System est la prochaine capacité transversale étudiée. Il doit évaluer les documents natifs, dépendances et artifacts par rapport à des Quality Profiles explicites, contextualisés et versionnés.

### 7.2. Propositions d'architecture

- Distinguer Creative Quality Validation, Engineering Quality & Engine Conformance, Review & Approval et Publishing Preflight.
- Définir Quality Profiles versionnés et composables selon studio, projet, organisation et cible.
- Faire déclarer les validators par manifests, avec compatibilité, préconditions, méthode, preuves, versions et limites.
- Conserver les statuts pass/fail/warning/inconclusive/not_applicable/skipped/error.
- Refuser d'assimiler l'absence de preuve, un contrôle non exécuté ou une erreur à un résultat réussi.
- Ne pas imposer de score universel unique de qualité créative.
- Les validations IA restent des recommandations identifiées ; les corrections passent par Operation System.
- Les moteurs conservent la propriété des règles sémantiques de leurs documents.
- Ajouter des Engine Conformance Packs pour tester les implémentations et validators de MIRACraft.

### 7.3. Limites et décisions ouvertes

Les profils intégrés, règles obligatoires par studio, standards d'accessibilité et versions, seuils de performance, validators IA, politiques de données, exceptions, rétention de preuves et critères de stabilité moteur restent à décider. Le contenu des spécifications 23 à 25 est une proposition d'architecture et ne vaut pas validation explicite de toutes ses règles.

### 7.4. Documents de référence

- `23-quality-assurance-validation-foundation.md` — objectifs, frontières, profils, règles, résultats, findings, limites IA et intégrations.
- `24-validation-engine-runtime-evidence.md` — manifests, modèles de données, pipeline, runtime, preuves, cache, sécurité et erreurs.
- `25-studio-quality-profiles-conformance.md` — profils Graphic, Brand, Product Design, Animation et conformance des moteurs.

## 8. Baseline d'architecture v1.0

### 8.1. Domaines ajoutés

Les domaines Agent Intelligence approfondie, Model Gateway, Runtime/Compute, API/Event, Data Lifecycle, Security/Privacy, Observability, Metering/Entitlements, Search, Notifications, Accessibility/Localization, Extensions, Release Engineering et Product Analytics sont désormais documentés dans les spécifications 26 à 42.

### 8.2. Décisions retenues maintenues

- Quatre studios prioritaires : Graphic, Brand, Product Design, Animation.
- Modèles natifs spécifiques aux moteurs ; pas de format universel imposé.
- Agents séparés des moteurs ; mutations via Operation System.
- Travail individuel, équipe et organisation, avec commentaires, édition simultanée, reviews, handoff et history.
- Shared Asset & Resource System et User Design System distinct du Platform Design System.
- Export, Publication, Delivery et Handoff restent des notions distinctes.
- Qualité déterministe et jugement subjectif restent séparés.
- Identité MIRACraft : OLED `#000000`, palette chromatique exclusivement issue du papillon, boutons dark/light et gradient conique du logo ; aucun indigo ou accent arbitraire.

### 8.3. Propositions non figées

Les documents 26 à 40 ajoutent des contrats et recommandations. Ils ne choisissent pas automatiquement les modèles IA, fournisseurs, stacks, bases de données, runtimes, formats natifs, algorithmes de synchronisation, quotas, prix, régions, SLO ou outils d'extension.

### 8.4. Questions utilisateur à résoudre avant MVP

- Off-line : consultation seule ou édition locale synchronisée.
- Invités : compte obligatoire, accès guest ou liens temporaires sécurisés.
- Propriété : créateur, organisation ou politique configurable selon contrat.
- Choix du premier studio pilote et tranche verticale à livrer.
- Périmètre MVP de chaque moteur et fonctionnalités explicitement différées.
- Palette exacte du gradient, ordre et position des stops, épaisseur et animation.
- Typographie, thème clair éventuel, principes responsive des surfaces spécialisées.

### 8.5. Décisions techniques à enregistrer en ADR

Voir `40-architecture-closure-implementation-readiness.md` pour les 18 ADR requis et les sept validation gates.

## 9. Droits, licences et administration de plateforme

### 9.1. Architecture proposée

- Chaque ressource peut porter un RightsRecord versionné et une provenance explicite.
- Le système distingue creator, rights holder, account owner, project owner et license.
- Le statut `unknown` n'est jamais traité comme une autorisation.
- Les dérivés conservent leurs dépendances de provenance.
- Les exports/publications/livraisons peuvent exiger un Rights Preflight.
- Les accès internes au contenu sont séparés des opérations admin et support ; diagnostic minimisé par défaut, break-glass exceptionnel et audité.

### 9.2. Questions ouvertes

Règles et responsabilité juridique par marché, statut contractuel de MIRACraft, contenus IA, licences initialement prises en charge, processus takedown/appeal, niveaux de support, durée des diagnostics et politique de transparence des accès privilégiés.

### 9.3. Documents de référence

`41-ip-rights-licensing-creative-provenance.md` et `42-platform-admin-support-trust-operations.md`.

## Règle de maintien de ce document

Ce fichier sert de registre des décisions, des questions ouvertes et de l'ordre de travail. Il ne doit pas recopier les spécifications détaillées. Chaque décision possède un statut, un responsable, une date et un lien vers un ADR si elle affecte durablement l'architecture. Les détails d'un domaine restent dans son document source.

## Amendement du 2026-12-11 — stratégie et périmètre V1

ADR-037 (agent-first, documents structurés, Graphic SVG, Product Design DOM) et ADR-038 (studio
visuel unifié Graphic + Brand) sont actifs. Studios V1 : Brand, Graphic, Product Design ;
Animation futur. FigCraft, PhotoCraft et VectorCraft hors chemin critique ; ADR-031 supersédé.
Modes `pinned`/`follow-latest`/`selective` conçus ; implémentation initiale `pinned` + application
explicite d'une nouvelle release.

La recette du 2026-12-11 valide Brand, Graphic et Product Design (agent simulé, exports SVG/PNG) ; détail : `integration/mvp-pillars-validation-2026-12-11.md`.
