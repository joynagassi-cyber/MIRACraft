# MIRACraft — Registre des décisions de recherche et des propositions

**Document :** `RND-DEC`  
**Version :** 0.1  
**Statut :** Registre vivant  
**Date :** 2026-12-12  
**Type :** Registre de décisions

## 1. Rôle et frontière

Ce registre suit les **décisions de recherche** : ce qui est décidé pour la conduite de la R&D, les
propositions formalisées en attente d'arbitrage, et les orientations retenues pour les études.
Il ne remplace pas :

- [`architecture/v1.7/DECISION-REGISTER.md`](../../miracraft/architecture/v1.7/DECISION-REGISTER.md)
  — décisions d'architecture du produit (ADR) ;
- [`product-design/05-registre-decisions-hypotheses.md`](../product-design/05-registre-decisions-hypotheses.md)
  — registre d'origine du dossier v0.1, conservé pour historique.

Une proposition de ce registre qui implique une frontière de produit, un contrat de données
persistant, un protocole ou un coût récurrent **doit** être portée en ADR avant d'être considérée
comme une décision d'architecture.

## 2. Décisions validées par le porteur du projet

| ID | Décision | Date | Source | Portée |
|---|---|---|---|---|
| RND-DEC-001 | La mission actuelle est une mission de **recherche, conception conceptuelle et documentation**. Aucun code applicatif, frontend ou backend, n'est développé. | 2026-12-12 | instruction du porteur | Toute la mission |
| RND-DEC-002 | La documentation R&D vit dans le dépôt GitHub `joynagassi-cyber/MIRACraft`, en Markdown, sous `docs/research/`. | 2026-12-12 | instruction du porteur | Production documentaire |
| RND-DEC-003 | Graphic Studio et Brand Studio **partagent la même interface de travail**. Ce sont deux domaines fonctionnels d'un environnement visuel unifié, pas deux applications. | 2026-12-12 (rappelée) ; déjà portée par ADR-038 | instruction du porteur ; ADR-038 | Conception des deux studios |
| RND-DEC-004 | Le Graphic Studio doit produire et organiser des compositions, y compris des **projets multipages** (affiches, supports, déclinaisons). | 2026-12-12 | instruction du porteur | Graphic Studio |
| RND-DEC-005 | Le Brand Studio construit et gère les identités : ressources, règles visuelles, composants et **tokens réutilisables** dans les créations. | 2026-12-12 | instruction du porteur | Brand Studio |
| RND-DEC-006 | L'Animation Studio est un **environnement créatif professionnel autonome** intégré à l'écosystème, couvrant motion design, logo animation, vidéo, 2D, 3D, personnages, storyboard, compositing et pipeline manga/anime. Il ne se réduit pas au mouvement d'interface. | 2026-12-12 | instruction du porteur | Animation Studio |
| RND-DEC-007 | Aucun moteur unique ne doit être choisi prématurément pour tous les usages d'animation. | 2026-12-12 | instruction du porteur | Animation Studio |
| RND-DEC-008 | Les décisions structurantes de vision, de priorité et d'architecture restent soumises au porteur du projet ; l'agent de recherche peut proposer et comparer, pas trancher. | 2026-12-12 | instruction du porteur | Gouvernance R&D |
| RND-DEC-009 | Le dossier v0.1 livré le 2026-12-12 est **préservé intégralement**, y compris ses références et son historique, aux côtés des travaux ultérieurs. | 2026-12-12 | instruction du porteur | Archivage |
| RND-DEC-010 | Les affirmations doivent être classées en faits documentés, pratiques professionnelles, propositions, hypothèses, décisions validées et questions ouvertes. Cette taxonomie est appliquée dans tout `docs/research/`. | 2026-12-12 | instruction du porteur | Méthode |

## 3. Propositions formalisées, en attente d'arbitrage

Ces propositions sont documentées, argumentées et vérifiables. Elles **ne sont pas** des décisions.
Chaque ligne indique où la proposition est développée et ce qui la ferait basculer en décision.

| ID | Proposition | Étude | Ce qui reste à trancher | Devient bloquante quand |
|---|---|---|---|---|
| RND-PROP-001 | Adopter un **Product Experience Graph** à quatre couches (produit, expérience, design, exécution) reliées par arêtes typées, plutôt qu'un modèle unique fusionné | `RND-PD-01` | Granularité minimale, périmètre du MVP de graphe | Avant le premier stockage persistant d'un projet produit |
| RND-PROP-002 | Distinguer dans le modèle **besoin → exigence → cas d'usage → flux → écran → composant → prototype → test** par des relations nommées et versionnées, avec provenance obligatoire | `RND-PD-01`, `RND-PD-02` | Liste fermée des types et des relations pour la V1 | Avant l'écriture des schémas JSON d'artefacts |
| RND-PROP-003 | Programmer le graphe **applicativement** par tables de relations indexées dans PostgreSQL, sans base graphe dédiée | `RND-PD-01` | Volume, latence de traversée, besoin de requêtes récursives; mesure à faire | Avant toute décision de stockage (ADR-003) |
| RND-PROP-004 | Fixer un **modèle commun d'enveloppe d'artefact** (identifiant UUIDv7, type, version, statut, provenance, auteur, tenant) et des schémas JSON versionnés par type | `RND-PD-01` | Choix de l'outil de validation (JSON Schema 2020-12 ou Zod) et de la migration | Avant la persistance des premiers artefacts |
| RND-PROP-005 | Écrire les exigences en **français d'abord, avec structure EARS** et critères d'acceptation Given/When/Then, jamais en langue naturelle libre | `RND-PD-02` | Niveau de normalisation imposé à l'utilisateur non-technicien | Avant la validation d'exigences générées par agent |
| RND-PROP-006 | Représenter les **règles métier** séparément des exigences, avec typologie (structurelle, opérationnelle, de calcul) et représentation exécutable limitée à un sous-ensemble | `RND-PD-02` | Périmètre du sous-ensemble exécutable ; langage (table de décision, JSON Logic, expression typée) | Avant l'exécution de règles dans un prototype |
| RND-PROP-007 | Séparer **règle métier**, **contrainte de validation** et **comportement d'interface** : trois artefacts distincts reliés, jamais fusionnés | `RND-PD-02`, `RND-PD-03` | Frontière exacte validation métier / validation de formulaire | Avant la génération automatique de formulaires |
| RND-PROP-008 | Construire l'**Information Architecture** comme un graphe de contenus et de tâches, distinct du sitemap de navigation | `RND-PD-03` | Granularité des nœuds de contenu | Avant la génération de navigation |
| RND-PROP-009 | Représenter le **User Flow** comme un graphe de nœuds typés (écran, décision, action, attente d'événement externe) avec arêtes étiquetées et conditions | `RND-PD-03` | Niveau d'expressivité ; usage ou non de SCXML/XState comme format d'exécution | Avant le Runtime de prototype |
| RND-PROP-010 | Traiter le **wireframe** comme une projection du modèle (structure, contenu, actions) et non comme un dessin indépendant | `RND-PD-04` | Fidélité minimale, place de l'esquisse libre | Avant le premier éditeur de wireframe |
| RND-PROP-011 | Déclarer explicitement les **contenus manquants** (`missingContent`) plutôt que d'inventer du contenu crédible dans les wireframes et écrans | `RND-PD-04` | Format de signalement à l'utilisateur | Avant la première génération d'écran |
| RND-PROP-012 | Séparer la génération d'interface en **trois opérations** : sélection de pattern (IA), instanciation de composants (déterministe), habillage par tokens (déterministe) | `RND-PD-05` | Catalogue de patterns, périmètre réel de l'IA | Avant la conception du générateur d'UI |
| RND-PROP-013 | Aucune interface n'est générée sans **design system référencé** ; l'accessibilité (contraste, noms, rôles, ordre de focus) est une contrainte de token et de schéma, pas un audit final | `RND-PD-05` | Niveau WCAG visé par défaut | Avant la génération visuelle en production |
| RND-PROP-014 | Le **DOM HTML/CSS** est le substrat de rendu du Product Design ; le canvas est réservé au Graphic/Brand | `RND-PD-05` | Performance, isolation, export — à prouver par POC | Avant le choix du moteur Product Design (ADR-026) |
| RND-PROP-015 | Structurer un design system en **cinq niveaux** (primitives, tokens sémantiques, composants, patterns, règles) ; un écran ne référence jamais une primitive | `RND-PD-06` | Adoption du format DTCG 2025.10 comme format d'échange | Avant la construction du premier système |
| RND-PROP-016 | Publier un design system par **releases immuables** avec rapport d'impact obligatoire avant toute mise à jour de document | `RND-PD-06` | Format du rapport, granularité, ergonomie de validation | Avant le premier document consommant une release |
| RND-PROP-017 | Distinguer **définition / instance / override déclaré / slot typé** ; un override survit à un changement de définition et le conflit est signalé, jamais résolu en silence | `RND-PD-07` | Périmètre des propriétés surchargeables par type | Avant le modèle de composant V1 |
| RND-PROP-018 | Le **contrat d'accessibilité** (rôle, nom, clavier, cible, focus) fait partie de la définition du composant et bloque sa publication s'il est incomplet | `RND-PD-07` | Niveau cible, liste des composants exigeant un pattern APG | Avant la publication de la première release |
| RND-PROP-019 | Le prototype exécute un **périmètre déclaratif borné** (navigation, états, conditions, données figées) et n'exécute jamais de code utilisateur arbitraire ni de réseau | `RND-PD-08` | Formats de données de test, besoin réel d'extensions | Avant le runtime V1 |
| RND-PROP-020 | Isolation à **trois frontières** : shell orchestrateur, iframe sandbox d'origine distincte pour le rendu, Worker + WASM borné pour les calculs | `RND-PD-08` | Coût, complexité, performances | Avant l'implémentation du runtime |
| RND-PROP-021 | Le prototype de test est **reproductible** : données figées, horloge simulée, aucune génération IA au moment du test | `RND-PD-08` | Mécanisme d'horloge et de graine | Avant le premier test utilisateur réel |
| RND-PROP-022 | La **télémétrie de test** est structurelle (navigation, type de contrôle, erreur) et n'enregistre jamais le contenu des champs | `RND-PD-08` | Liste exacte des événements, minimisation | Avant l'instrumentation du prototype |
| RND-PROP-023 | Le prototype **fonctionne par défaut** (comportements déduits) avant toute édition ; les intentions sont traduites en opérations proposées | `RND-PD-09` | Périmètre des déductions, vocabulaire | Avant la conception de l'éditeur d'interaction |
| RND-PROP-024 | Le vocabulaire d'actions d'interaction est **fermé et versionné** (douze actions V1), à l'exclusion de `fetch`, `eval`, `run_script`, redirection externe | `RND-PD-09` | Besoin réel d'actions supplémentaires | Avant l'implémentation du prototype runtime |
| RND-PROP-025 | Un test utilisateur MIRACraft est structuré en **cinq artefacts** (plan, scénarios, consentement, session, preuves) ; aucune session sans consentement | `RND-PD-10` | Format de consentement, cadre juridique | Avant le premier test réel |
| RND-PROP-026 | Aucune capture vidéo ni session replay **par défaut** ; télémétrie limitée aux événements structurels | `RND-PD-10` | Besoin réel de capture visuelle, minimisation | Avant l'instrumentation |
| RND-PROP-027 | L'agent **prépare** un test mais ne peut ni l'animer à la place d'un humain, ni attester un résultat | `RND-PD-10` | Formes d'assistance à distance | Avant l'assistance de test |
| RND-PROP-028 | Le modèle de retour impose la chaîne **observation → constat → recommandation**, avec citations de preuve obligatoires, et interdit les formulations de population | `RND-PD-11` | Ergonomie de saisie, seuils de preuve | Avant le moteur d'analyse |
| RND-PROP-029 | La gravité d'un problème est décrite en **trois dimensions** (blocage, fréquence, conséquence) plutôt qu'en score composite | `RND-PD-11` | Algorithme de priorisation | Avant la priorisation automatique |
| RND-PROP-030 | Le moteur d'impact est décomposé en **quatre calculs séparés** : diff typé, fermeture de dépendances bornée, classification d'impact, détection d'incohérence continue | `RND-PD-12` | Matrice de classification par défaut | Avant le moteur V1 |
| RND-PROP-031 | Cinq **classes d'impact** (bloquant, fonctionnel, structurel, informationnel, aucun) avec justification obligatoire ; aucune modification automatique d'un artefact approuvé | `RND-PD-12` | Configuration par projet | Avant la propagation |
| RND-PROP-032 | **Dix règles de cohérence** exécutées en continu, indépendamment de toute modification ; la dette de cohérence est affichée | `RND-PD-12` | Liste définitive, seuils d'affichage | Avant l'interface projet |
| RND-PROP-033 | Quatre **niveaux de version** distincts (révision d'artefact, jalon de projet, release de document, version de schéma) ; les jalons sont la seule interface visible du non-designer | `RND-PD-13` | Nombre de jalons, automatismes | Avant la persistance de l'historique |
| RND-PROP-034 | Remplacer la notion de **branche** par un **espace d'exploration** jetable et fusionnable explicitement | `RND-PD-13` | Fusion en cas de modification concurrente | Avant l'édition par agent |
| RND-PROP-035 | Le handoff est une **projection du modèle en huit sections** (périmètre, exigences, règles, parcours, écrans, composants, accessibilité, questions ouvertes), en trois formats (document, package structuré, spécification de test) | `RND-PD-14` | Schéma exact des fichiers, outils consommateurs | Avant le premier handoff livré |
| RND-PROP-036 | Tout export comporte une **déclaration de pertes** ; le HTML n'est jamais livré comme source de vérité | `RND-PD-14` | Forme de la déclaration, seuil d'avertissement | Avant l'export V1 |
| RND-PROP-037 | Le handoff est une **release versionnée** avec deltas adressables entre versions | `RND-PD-14` | Granularité du delta | Avant la première livraison externe |
| RND-PROP-038 | Le Graphic Studio est organisé par le **déroulé métier** (brief → direction → conception → déclinaison → prépresse → export), pas par les outils d'un logiciel | `RND-GB-01` | Le déroulé imposé peut être vécu comme rigide | Avant la spécification Graphic | 
| RND-PROP-039 | La déclinaison multi-format est une **relation de contenu et de style**, jamais une copie indépendante | `RND-GB-01` | Niveau de liaison (Q-075) | Avant le premier document multipage |
| RND-PROP-040 | Le Brand Studio impose la séquence **stratégie → territoire → signe → système → application**, contournable seulement en mode expert | `RND-GB-02` | Frein possible à l'entrée (Q-077) | Avant le parcours d'entrée Brand |
| RND-PROP-041 | Un signe généré ne peut être déclaré « identité » sans **validation humaine explicite** et ne garantit aucune absence de droits tiers | `RND-GB-02` | Formulation de la promesse (Q-076) | Avant toute génération de logo |
| RND-PROP-042 | Les règles de marque sont **exprimées dans le schéma** et vérifiées automatiquement ; une règle non exprimée n'est pas appliquée | `RND-GB-02` | Coût d'expression des règles | Avant le premier Brand System |
| RND-PROP-043 | Un document multipage est **contenu éditorial + composition + N sérialisations**, jamais un fichier de pages fixes | `RND-GB-03` | Friction pour les habitués de la PAO page | Avant la spécification Graphic multipage |
| RND-PROP-044 | Le flux de texte multipage passe par un **moteur de composition déterministe versionné**, pas par CSS | `RND-GB-03` | Coût et propriété du moteur (Q-078) | Avant l'implémentation du flux |
| RND-PROP-045 | Toute police disponible porte une **fiche de droits** renseignée ; une licence inconnue est déclarée et signalée à l'export | `RND-GB-04` | Imports utilisateur (Q-079) | Avant l'ouverture du catalogue |
| RND-PROP-046 | Une police manquante déclenche une **substitution déclarée** avec rapport d'impact, jamais une substitution silencieuse | `RND-GB-04` | Qualité des propositions de substitution | Avant le premier document partagé |
| RND-PROP-047 | La couleur est stockée en **référence perceptuelle (OKLCH)** avec projections calculées : sRGB, P3, CMJN **liée à un profil nommé** | `RND-GB-05` | Choix des profils (Q-080) | Avant le premier jeton de couleur |
| RND-PROP-048 | Le hors-gamme est signalé **au moment du choix**, sans correction automatique, et consolidé avant l'export | `RND-GB-05` | Charge d'alertes pour un non-professionnel | Avant l'export print |
| RND-PROP-049 | Le contraste est calculé selon **WCAG 2.2 sur la pire zone**, APCA affiché en complément explicitement non normatif | `RND-GB-05` | Métrique pour l'imprimé (Q-081) | Avant le premier document de marque |
| RND-PROP-050 | La retouche est une **pile d'opérations déclaratives** sur une source immuable, jamais une modification destructive | `RND-GB-06` | Performance sur images lourdes | Avant l'éditeur d'image |
| RND-PROP-051 | Une sortie de modèle (masque, retouche) devient un **asset daté et tracé**, jamais recalculée silencieusement | `RND-GB-06` | Volume d'assets dérivés | Avant toute retouche assistée |
| RND-PROP-052 | Le **JPEG est refusé comme format intermédiaire** ; il n'est utilisé qu'en export final | `RND-GB-06` | Habitudes des utilisateurs | Avant l'ouverture des imports |
| RND-PROP-053 | Le document vectoriel est un **modèle propriétaire** ; le SVG est une projection d'export, jamais la source de vérité | `RND-GB-07` | Interopérabilité perçue | Avant l'éditeur vectoriel |
| RND-PROP-054 | Les opérations booléennes sont **conservées comme nœuds** avec résultat en cache daté | `RND-GB-07` | Complexité de cache | Avant `RND-GB-09` |
| RND-PROP-055 | La conversion de texte en courbes est **explicite**, nommée, et conserve le texte source dans le document | `RND-GB-07` | Discipline des exports | Avant l'export vectoriel |
| RND-PROP-056 | Le rendu suit **deux chemins et un modèle** : SVG/CSS pour l'écran, écriture PDF programmatique pour l'export, à partir des mêmes primitives | `RND-GB-08` | Coût de l'écrivain PDF (Q-086) | Avant le premier export print |
| RND-PROP-057 | Le **contrat de rendu** liste les primitives supportées de part et d'autre ; tout écart produit un avertissement, jamais une approximation silencieuse | `RND-GB-08` | Charge d'avertissements | Avant la mise en production du rendu |
| RND-PROP-058 | Le banc de parité mesure les écarts **par primitive**, jamais par moyenne globale | `RND-GB-08` | Calibrage des seuils (Q-087) | Avant la première release export |
| RND-PROP-059 | Un signe est représenté comme **un master et ses variantes contraintes** (usage, taille minimale, zone de protection), pas comme N fichiers indépendants | `RND-GB-09` | Versionnement du signe (Q-088) | Avant la première release de marque |
| RND-PROP-060 | La matrice de compatibilité fond × version de signe est une **donnée exécutable à trois états** (autorisé / avertissement / interdit) | `RND-GB-09` | Réalisme des avertissements | Avant la mise en service du Brand System |
| RND-PROP-061 | Le verrouillage typographique est une **calibration humaine conservée** ; changer la police invalide la calibration au lieu de la recalculer | `RND-GB-09` | Ergonomie de la revue | Avant `RND-GB-11` |
| RND-PROP-062 | Tokens d'interface et tokens de marque partagent **un mécanisme de résolution unique**, avec une famille explicite (`interface` / `brand`) | `RND-GB-10` | Extension du modèle (Q-089) | Avant la première release de tokens |
| RND-PROP-063 | Le format de token est **compatible DTCG 2025.10 pour les champs communs** et étendu pour les projections d'impression | `RND-GB-10` | Dérive du format étendu | Avant la première release de tokens |
| RND-PROP-064 | Un token de couleur se résout **par cible** (écran / impression) ; un changement de valeur perceptible est déclaré dans `breakingChanges` même sans incrément majeur | `RND-GB-10` | Charge de déclaration | Avant le premier export print de marque |
| RND-PROP-065 | Un composant de marque n'est retenu que s'il est **récurrent, contraint et non décomposable** ; tout le reste est une composition libre | `RND-GB-11` | Perception d'arbitraire | Avant la bibliothèque de marque |
| RND-PROP-066 | Chaque composant de marque déclare ses **capacités requises et ses dégradations** ; une projection insuffisante est déclarée, jamais silencieuse | `RND-GB-11` | Format courriel (Q-091) | Avant le premier composant multi-support |
| RND-PROP-067 | La dépendance est **à sens unique** : un composant d'interface ne dépend jamais d'un composant de marque | `RND-GB-11` | Contraintes de composition | Avant l'intégration des deux bibliothèques |
| RND-PROP-068 | Une composition de format **référence des éléments de contenu** et un mapping déclaré ; elle n'en contient jamais de copie | `RND-GB-12` | Complexité du mapping | Avant la spécification de déclinaison |
| RND-PROP-069 | L'absence d'un élément obligatoire dans un format est une **erreur bloquante**, jamais une omission silencieuse | `RND-GB-12` | Formats volontairement partiels | Avant la production multi-format |
| RND-PROP-070 | La modification d'un contenu produit un **rapport d'impact avant application** sur toutes les compositions | `RND-GB-12` | Volume de notifications | Avant la reprise en lot |
| RND-PROP-071 | Aucun export n'affirme une conformité non vérifiée ; tout contrôle a **trois états** (conforme / non conforme / non vérifié) | `RND-GB-13` | Intégration d'un validateur (Q-094) | Avant le premier export print |
| RND-PROP-072 | Les contrôles dépendant de l'imprimeur utilisent un **profil d'imprimeur déclaré** ; les préréglages sont des repères, pas des garanties | `RND-GB-13` | Disponibilité des profils réels | Avant `RND-GB-13` en production |
| RND-PROP-073 | Tout export produit un **rapport versionné joint au document**, rejouable et daté | `RND-GB-13` | Volume de rapports | Avant la première livraison externe |
| RND-PROP-074 | Toute brique technique adoptée a sa **licence vérifiée dans le fichier LICENSE**, pas dans les métadonnées du registre de paquets | `RND-GB-14` | Effort de vérification (Q-095) | Avant la première dépendance |
| RND-PROP-075 | L'impossibilité de produire un **PDF/X certifié** avec les briques actuelles est documentée et assumée, pas contournée par une affirmation | `RND-GB-14` | Attente utilisateur | Avant l'annonce d'une fonctionnalité d'export print |
| RND-PROP-076 | L'Animation Studio est structuré par **type de production** (habillage, logo, publicité, série, film), pas par technique | `RND-AN-01` | Porosité des frontières | Avant la spécification Animation |
| RND-PROP-077 | L'impact d'un changement est estimé en **effort** (secondes de plan × stade atteint), pas en nombre d'artefacts | `RND-AN-01` | Calibrage de l'unité (Q-097) | Avant `RND-AN-11` |
| RND-PROP-078 | La **continuité** (personnage, décor, état) est modélisée comme donnée et vérifiée sur les attributs déclarés | `RND-AN-01` | Qualité des déclarations | Avant `RND-AN-10` |
| RND-PROP-079 | Une animation de marque déclare obligatoirement une **stratégie de réduction de mouvement** et une **origine liée au signe** | `RND-AN-02` | Expressivité limitée | Avant la première animation de marque |
| RND-PROP-080 | Aucun format de sortie unique : l'animation est une source, les formats sont des **projections avec rapport de perte** | `RND-AN-02` | Effort de projection multiple | Avant `RND-AN-13` |
| RND-PROP-081 | Les trois familles 2D (image par image, cut-out, squelette) **coexistent par élément**, elles ne sont jamais un choix exclusif de production | `RND-AN-03` | Complexité du modèle | Avant la spécification 2D |
| RND-PROP-082 | Un dessin est un **asset immuable versionné** portant un statut de production ; une correction crée une version, jamais une modification en place | `RND-AN-03` | Volume de stockage | Avant le premier plan dessiné |
| RND-PROP-083 | Un **patch de correction** posé sur une animation est invalidé quand l'animation sous-jacente change sur ses images | `RND-AN-03` | Fréquence des invalidations | Avant la production |
| RND-PROP-084 | Le **modèle de remplissage** est séparé du dessin ; un recoloriage automatique signale les zones non appariées | `RND-AN-03` | Qualité de l'appariement | Avant la colorisation |
| RND-PROP-085 | Un personnage est décrit en **quatre couches** (identité, modèle visuel, états, représentations) de durées de vie différentes | `RND-AN-04` | Complexité de saisie | Avant la bible de personnages |
| RND-PROP-086 | Le modèle visuel est un **contrat vérifiable** : proportions en ratio, traits signature, éléments interdits, palette | `RND-AN-04` | Couverture des contrôles | Avant la production |
| RND-PROP-087 | Le skinning retenu est **automatique puis corrigé**, avec génération de poses de test pour signaler les déformations suspectes | `RND-AN-04` | Qualité du signalement | Avant le premier rig |
| RND-PROP-088 | La **description** du personnage est partageable entre pipelines ; seules les **représentations** sont spécifiques | `RND-AN-04` | Divergence 2D/3D | Avant un projet multi-pipeline |
| RND-PROP-089 | Le **plan** est l'unité de données centrale, avec durée + cadence explicite et statut par étape | `RND-AN-05` | Projets à cadences mixtes | Avant `RND-AN-06` |
| RND-PROP-090 | Les **raccords** (regard, mouvement, lieu, temps) et la couverture du script sont déclarés et vérifiables | `RND-AN-05` | Qualité des déclarations | Avant la production |
| RND-PROP-091 | L'**animatique** est une vue recalculable du modèle, jamais un export vidéo figé | `RND-AN-05` | Coût de recalcul | Avant la préproduction |
| RND-PROP-092 | Le modèle de storyboard **réutilise la structure de document** de `RND-GB-03` au lieu d'inventer un modèle séparé | `RND-AN-05` | Adéquation imparfaite | Avant la spécification storyboard |
| RND-PROP-093 | Le temps est stocké en **secondes rationnelles** avec cadence rationnelle, jamais en flottant ni en timecode | `RND-AN-06` | Coût arithmétique (Q-108) | Avant toute spécification Animation |
| RND-PROP-094 | Quatre temps distincts sont modélisés : scène, montage, source, lecture | `RND-AN-06` | Complexité du modèle | Avant l'implémentation du moteur |
| RND-PROP-095 | La composition temporelle est une **hiérarchie de nœuds sans état**, indépendante de la cadence d'échantillonnage | `RND-AN-06` | Profondeur d'imbrication (Q-108) | Avant l'implémentation du moteur |
| RND-PROP-096 | L'interpolation est une propriété **du segment**, avec poignées normalisées ; les rotations portent un tour explicite ou un mode | `RND-AN-06` | Ergonomie d'édition | Avant la première animation |
| RND-PROP-097 | Le rendu hors ligne est **déterministe** et ne consulte aucune horloge système | `RND-AN-06` | Architecture worker/serveur | Avant le premier rendu vidéo |
| RND-PROP-098 | La taille de plan et l'angle sont des **énumérations fermées**, jamais du texte libre | `RND-AN-07` | Cas de cadrage non prévus | Avant la spécification caméra |
| RND-PROP-099 | Une caméra 2D et 3D partagent le même état, la sémantique étant déclarée par `kind` | `RND-AN-07` | Deux objets distincts (Q-110) | Avant le layout |
| RND-PROP-100 | La profondeur de champ est exprimée en **intention optique** (distance, ouverture, cercle de confusion), jamais en flou pixel | `RND-AN-07` | Complexité pour un non-spécialiste | Avant le premier rendu |
| RND-PROP-101 | Les repères de composition sont **non bloquants** ; aucune règle esthétique n'est validée comme norme | `RND-AN-07` | Attente de « conseils » | Avant l'interface caméra |
| RND-PROP-102 | Le régime de rendu (temps réel / hors ligne) est **déclaré**, jamais implicite | `RND-AN-08` | Complexité pour l'utilisateur | Avant le rendu 3D |
| RND-PROP-103 | Architecture hybride : **aperçu intégré, rendu délégué**, avec écarts déclarés comme pour le graphique | `RND-AN-08` | Licence GPL (Q-111) | Avant la spécification 3D |
| RND-PROP-104 | Un rendu est un **travail long avec reprise, suivi et échec partiel**, produisant un rapport par plan | `RND-AN-08` | Infrastructure de tâches | Avant le premier rendu de production |
| RND-PROP-105 | Une **scène 3D partielle** peut coexister avec un plan 2D sans basculer le projet | `RND-AN-08` | Complexité de composition | Avant la spécification de plan |
| RND-PROP-106 | Le compositing calcule en **flottant** même si l'export final est en 8 bits | `RND-AN-09` | Coût de calcul (Q-114) | Avant le compositing |
| RND-PROP-107 | L'**empilement de calques** est l'interface par défaut ; le graphe de nœuds est optionnel et jamais imposé | `RND-AN-09` | Perte de puissance pour experts | Avant l'interface compositing |
| RND-PROP-108 | Tout **tracking** produit un indice de confiance et reste corrigeable image par image ; rien n'est présenté comme vérifié sans confirmation | `RND-AN-09` | Qualité de l'indice | Avant le premier tracking |
| RND-PROP-109 | Le compositing est une **vue du plan**, pas un artefact séparé, et toute délégation externe est tracée | `RND-AN-09` | Complexité du modèle | Avant la post-production |
| RND-PROP-110 | Les **portes de contrôle** (layout, seisaku, enshutsu, sakkan, genga, dōga, shiage) sont des données ordonnées avec responsable et statut, **configurables** par production | `RND-AN-10` | Variabilité inter-studios | Avant la production sérielle |
| RND-PROP-111 | Le **crédit genga/nigen** est représentable dans le modèle, car le découpage existe pour le générique | `RND-AN-10` | Complexité administrative | Avant la première série |
| RND-PROP-112 | Chaque épisode déclare un **état initial et final** des personnages et décors, ce qui rend la continuité inter-épisodes vérifiable | `RND-AN-10` | Qualité des déclarations | Avant la saison 2 |
| RND-PROP-113 | La réutilisation d'un **bank shot** est déclarée, jamais implicite | `RND-AN-10` | Discipline de production | Avant la diffusion |
| RND-PROP-114 | Un agent de production ne peut produire que dans le cadre d'une **porte de validation tracée** ; aucun livrable généré n'entre en production sans elle | `RND-AN-11` | Lenteur perçue | Avant la première production assistée |
| RND-PROP-115 | Les agents sont alignés sur les **rôles humains** et ne les substituent pas : préparer, contrôler, estimer, proposer, documenter | `RND-AN-11` | Périmètre trop étroit | Avant l'orchestration |
| RND-PROP-116 | Une **boucle agentique** est détectée par compteur d'itérations et remonte à l'humain au-delà d'un seuil | `RND-AN-11` | Calibrage du seuil (Q-116) | Avant l'orchestration |
| RND-PROP-117 | Le coût agentique est **budgété par production** et son utilité mesurée ; une variante non examinée est déclarée inutile | `RND-AN-11` | Résistance des utilisateurs | Avant la mise en service |
| RND-PROP-118 | Le son est un **clip sur piste** avec positions en échantillons, jamais un attribut du plan | `RND-AN-12` | Complexité du modèle temporel | Avant la gestion audio |
| RND-PROP-119 | Le **mode de synchronisation buccale** (`phoneme` / `simplified` / `none`) est déclarable, car les pipelines occidental et japonais sont opposés | `RND-AN-12` | Qualité perçue en mode simplifié | Avant le premier épisode |
| RND-PROP-120 | Les cibles de loudness et de crête sont portées par un **profil de destination**, jamais codées en dur | `RND-AN-12` | Disponibilité des profils | Avant la livraison |
| RND-PROP-121 | Une mesure non réalisable est **déclarée non mesurée**, jamais estimée à la place de l'utilisateur | `RND-AN-12` | Attente de chiffres | Avant la livraison |
| RND-PROP-122 | L'interopérabilité est une **projection partielle avec rapport de perte**, jamais un aller-retour | `RND-AN-13` | Attente utilisateur d'un round-trip | Avant le premier export |
| RND-PROP-123 | Quatre projections utiles : OTIO (éditorial), glTF (assets 3D), Lottie (diffusion), vidéo (master) | `RND-AN-13` | Formats additionnels imprévus | Avant `RND-AN-14` |
| RND-PROP-124 | Aucun format externe n'est utilisé comme **modèle interne** ; OTIO est un format d'échange éditorial, pas une architecture | `RND-AN-13` | Interopérabilité perçue | Avant toute architecture |
| RND-PROP-125 | Le **modèle temporel et le modèle d'animation sont propres à MIRACraft** ; les briques externes sont des exécuteurs et des projecteurs | `RND-AN-14` | Effort de développement | Avant la première ligne de code |
| RND-PROP-126 | Aucun outil **GPL** n'est intégré comme bibliothèque ; il est orchestré en processus externe | `RND-AN-14` | Contraintes d'exploitation | Avant toute intégration |
| RND-PROP-127 | Les quatre incompatibilités de l'inventaire (licence/capacité, temps réel/production, GPL/distribution, édition/lecture) sont des **contraintes de décision** documentées | `RND-AN-14` | Évolution du marché | Avant le choix de technologies |
| RND-PROP-128 | Le **runtime déclare ce qu'il n'exécute pas** : tout mode, statut ou règle accepté sans chemin d'exécution est signalé à la lecture ou émis — jamais ignoré en silence ; la cible reste dans l'architecture (ADR-038, spec 23) | `RND-PL-01` | Verbiage d'avertissements, ergonomie | Avant la prochaine tranche de spécification |
| RND-PROP-129 | La **confiance** (`stated` / `inferred` / `unknown`) est une dimension distincte de la provenance, portée par les artefacts qui portent déjà la provenance | `RND-PL-01`, `RND-PD-01` | Migration, ergonomie de saisie | Avant la stabilisation du contrat produit |
| RND-PROP-130 | La **provenance couvre aussi la conception visuelle** (tokens, règles, objets de canevas) ou son absence est déclarée par écrit | `RND-PL-01` | Volume de données, ergonomie | Avant la première release Brand externe |
| RND-PROP-131 | Les identifiants suivent **une règle écrite** : lisible pour les racines, UUID pour l'interne — ou un format unique ; jamais deux sans règle | `RND-PL-01`, `RND-PROP-004` | Migration des identifiants existants | Avant l'import/export produit |
| RND-PROP-132 | Une règle de marque à sévérité est **évaluée par un validateur**, sinon elle est renommée en consigne non contraignante | `RND-PL-01`, `RND-PROP-042` | Coût de l'évaluateur | Avant la première vérification de marque |
| RND-PROP-133 | La confrontation recherche ↔ code est **rejouée à chaque fusion produit** et son inventaire mis à jour | `RND-PL-01` | Effort de revue | Dès la prochaine fusion de code |
| RND-PROP-134 | Un contrôle qui échoue à s'exécuter produit **`error`**, jamais `fail` : « la règle est violée » et « le contrôle n'a pas pu s'exécuter » restent distincts | `RND-PL-01`, spec 23 `QAV-005` | — | Avant le premier rapport de validation externe |
| RND-PROP-135 | Le socle commun est une **bibliothèque de mécanismes** (`newId`, `hashDocument`, `canonicalJson`, codes d'erreur), pas un schéma `DocumentV1` fusionné : les trois schémas métier restent distincts | `RND-PL-02`, `RND-Q-122` | Duplication de quelques champs | Avant le socle |
| RND-PROP-136 | Une **enveloppe d'identité minimale** (`schema`, `id`, `title`, `revision`, `updatedAt`) sert de contrat de stockage — lisible par tous, sans contenir aucun contenu métier | `RND-PL-02` | Un titre sous deux noms | Avant l'espace de travail multi-documents |
| RND-PROP-137 | `brandRef` est la **seule référence de marque** d'un document ; la copie `brand` de Graphic (`brief`, palette, typographie) n'est qu'une compatibilité de lecture, jamais une seconde source | `RND-PL-02` | Migration de lecture des documents existants | Avant le retrait de `brand` |
| RND-PROP-138 | Les trois documents partagent **un même module de hachage canonique et un même vocabulaire de codes d'erreur** (`INVALID`, `CONFLICT`, `BROKEN_REFERENCE`, `PROVENANCE`) | `RND-PL-02` | Une passe de renommage des codes | Avec le socle |
| RND-PROP-139 | La politique de licences du produit est **permissive stricte** (MIT, ISC, Apache-2.0, BSD, 0BSD, Unlicense) : aucune brique non libre en dépendance distribuée | `RND-PL-03`, `RND-Q-095` | Perte de briques (GSAP, Remotion, tldraw) | Avant toute nouvelle dépendance |
| RND-PROP-140 | Le contrôle SBOM échoue sur toute licence **MPL** ou **inconnue** ; l'expression copyleft couvre `MPL` | `RND-PL-03`, `RND-PROP-074` | Faux positifs possibles sur des dev-deps | Avant le prochain `npm update` |
| RND-PROP-141 | Chaque **dépendance directe** figure dans `THIRD_PARTY_NOTICES.md` (nom, version, licence lue, décision) | `RND-PL-03` | Effort de rédaction | Avant la première livraison publique |
| RND-PROP-142 | Le dépôt déclare une **licence de produit** explicite, ou assume par écrit son statut « tous droits réservés » | `RND-PL-03`, `RND-Q-127` | Décision du propriétaire | Avant toute diffusion du dépôt |
| RND-PROP-143 | Toute licence inconnue sur un paquet transitif est lue dans son texte, ou documentée comme non distribuée | `RND-PL-03` | Effort ponctuel | Avant la mise en production |
| RND-PROP-144 | Écrire un **moteur temporel propre** (temps rationnel, hiérarchie sans état, aucun `requestAnimationFrame` dans le modèle) plutôt que dépendre de GSAP, Remotion ou `@theatre/*` | `RND-PL-04`, `RND-Q-121` | Coût initial ~550–800 lignes | Avant la première ligne de code d'animation |
| RND-PROP-145 | Le moteur s'écrit en **trois lots** : arithmétique rationnelle, schéma `TimelineV1`, évaluation pure — cet ordre | `RND-PL-04` | — | Avant l'implémentation |
| RND-PROP-146 | Aucune brique temporelle externe n'entre dans `package.json` (critère `RND-PL-04-C01`) | `RND-PL-04`, `RND-PL-03` | Réécriture de ce que GSAP aurait donné | Revue de dépendances |
| RND-PROP-147 | `@theatre/core` reste une **référence à lire**, jamais une dépendance : gelée depuis mai 2024, éditeur AGPL | `RND-PL-04` | — | Revue de dépendances |
| RND-PROP-148 | Écrire un **moteur de flux de texte propre** (shaping → coupure → chaînage multipage) plutôt qu'adopter `pagedjs`, `typst`, `@react-pdf/renderer`, `weasyprint` ou `@vivliostyle/core` | `RND-PL-05`, `RND-Q-078` | ~600–900 lignes, 2 dépendances | Avant `RND-GB-08` (moteur de composition) |
| RND-PROP-149 | Le **shaping (S1)** est isolé derrière une interface unique, implémentable d'abord par `harfbuzzjs` (MIT) | `RND-PL-05` | Poids WASM à mesurer | Avant le lot C1 |
| RND-PROP-150 | La **coupure de lignes (S2)** s'appuie sur `linebreak` + `hypher` (MIT / BSD-3) ; la césure suit `RND-GB-04` | `RND-PL-05`, `RND-GB-04` | — | Avant le lot C2 |
| RND-PROP-151 | La **pagination (S3)** suit le modèle `RND-GB-03` (text chains) ; l'écrivain PDF (S4) reste hors de ce moteur (`RND-Q-086`) | `RND-PL-05`, `RND-GB-03` | — | Avant le lot C3 |
| RND-PROP-152 | La politique de vérification est la **trois-états** (conforme / non conforme / non vérifié) : c'est une règle de représentation, pas un achat | `RND-PL-06`, `RND-Q-094`, `QAV-005` | — | Avant tout rapport de contrôle |
| RND-PROP-153 | Émettre réellement **les sept statuts** de la spec 23 dans le runtime (`skipped`, `error`, `not_applicable` produits ; `partial` au niveau du run) | `RND-PL-06`, `RND-PL-01` | — | Avant la prochaine version du validateur |
| RND-PROP-154 | **Ne pas intégrer de validateur PDF/X** : il n'en existe pas de libre ; un service commercial reste une décision déclenchée par un besoin démontré | `RND-PL-06`, `RND-Q-094` | Pas de certification PDF/X | Revue de dépendances |
| RND-PROP-155 | Un export validé par un outil externe porte une **preuve tierce** (`verifiedWith` : outil, version, date, auteur, empreinte) pour passer de « non vérifié » à « vérifié » | `RND-PL-06`, `RND-AN-13`, `RND-GB-13` | Confiance déclarée, pas vérifiée | Avant le premier champ de preuve |
## 4. Décisions de conduite de recherche prises par l'agent

Ces décisions portent sur la méthode, pas sur le produit. Elles ne requièrent pas d'arbitrage du
porteur et sont réversibles.

| ID | Décision | Motif |
|---|---|---|
| RND-DEC-100 | Conserver le dossier v0.1 comme archive inaltérée et travailler sur des copies annotées | Préserver l'historique et la traçabilité des sources |
| RND-DEC-101 | Identifier les études `RND-PD-xx`, `RND-GB-xx`, `RND-AN-xx` avec des identifiants stables | Référençabilité durable depuis les ADR et les spécifications |
| RND-DEC-102 | Traiter d'abord la modélisation du produit, puis les artefacts d'exigence, d'architecture d'information et de flux, avant l'UI | Un modèle d'exigence instable rend instables tous les artefacts aval |
| RND-DEC-103 | Ne décrire les capacités d'un logiciel concurrent qu'à partir de sa documentation officielle, et dater l'observation | Éviter de fabriquer des comparaisons non vérifiables |
| RND-DEC-104 | Vérifier sur l'API npm et l'API GitHub les versions et licences des briques techniques avant de les citer | Les versions et licences changent ; une citation non datée est inutilisable pour une décision |

## 5. Journal des changements

| Date | Version | Changement |
|---|---|---|
| 2026-12-12 | 0.1 | Création. Décisions RND-DEC-001 à 010 et RND-DEC-100 à 104. Propositions RND-PROP-001 à 010 issues des études `RND-PD-01` à `RND-PD-03`. |
| 2026-12-12 | 0.2 | Ajout de RND-PROP-011 à 014 (`RND-PD-04`, `RND-PD-05`). |
| 2026-12-12 | 0.3 | Ajout de RND-PROP-015 à 018 (`RND-PD-06`, `RND-PD-07`). |
| 2026-12-12 | 0.4 | Ajout de RND-PROP-019 à 024 (`RND-PD-08`, `RND-PD-09`). |
| 2026-12-12 | 0.5 | Ajout de RND-PROP-025 à 029 (`RND-PD-10`, `RND-PD-11`). |
| 2026-12-12 | 0.6 | Ajout de RND-PROP-030 à 034 (`RND-PD-12`, `RND-PD-13`). |
| 2026-12-12 | 0.7 | Ajout de RND-PROP-035 à 037 (`RND-PD-14`). |
| 2026-12-12 | 0.8 | Ajout de RND-PROP-038 à 042 (`RND-GB-01`, `RND-GB-02`). |
| 2026-12-12 | 0.9 | Ajout de RND-PROP-043/044 (`RND-GB-03`). |
| 2026-12-12 | 0.10 | Ajout de RND-PROP-045/046 (`RND-GB-04`). |
| 2026-12-12 | 0.11 | Ajout de RND-PROP-047 à 049 (`RND-GB-05`). |
| 2026-12-12 | 0.12 | Ajout de RND-PROP-050 à 052 (`RND-GB-06`). |
| 2026-12-12 | 0.13 | Ajout de RND-PROP-053 à 055 (`RND-GB-07`). |
| 2026-12-12 | 0.14 | Ajout de RND-PROP-056 à 058 (`RND-GB-08`). |
| 2026-12-12 | 0.15 | Ajout de RND-PROP-059 à 061 (`RND-GB-09`). |
| 2026-12-12 | 0.16 | Ajout de RND-PROP-062 à 064 (`RND-GB-10`). |
| 2026-12-12 | 0.17 | Ajout de RND-PROP-065 à 067 (`RND-GB-11`). |
| 2026-12-12 | 0.18 | Ajout de RND-PROP-068 à 070 (`RND-GB-12`). |
| 2026-12-12 | 0.19 | Ajout de RND-PROP-071 à 073 (`RND-GB-13`). |
| 2026-12-12 | 0.20 | Ajout de RND-PROP-074/075 (`RND-GB-14`). |
| 2026-12-12 | 0.21 | Ajout de RND-PROP-076 à 080 (`RND-AN-01`, `RND-AN-02`). |
| 2026-12-12 | 0.22 | Ajout de RND-PROP-081 à 084 (`RND-AN-03`). |
| 2026-12-12 | 0.23 | Ajout de RND-PROP-085 à 088 (`RND-AN-04`). |
| 2026-12-12 | 0.24 | Ajout de RND-PROP-089 à 092 (`RND-AN-05`). |
| 2026-12-12 | 0.24 | Ajout de RND-PROP-089 à 092 (`RND-AN-05`). |
| 2026-12-12 | 0.25 | Ajout de RND-PROP-093 à 097 (`RND-AN-06`). |
| 2026-12-12 | 0.26 | Ajout de RND-PROP-098 à 101 (`RND-AN-07`). |
| 2026-12-12 | 0.27 | Ajout de RND-PROP-102 à 105 (`RND-AN-08`). |
| 2026-12-12 | 0.28 | Ajout de RND-PROP-106 à 109 (`RND-AN-09`). |
| 2026-12-12 | 0.28 | Ajout de RND-PROP-106 à 109 (`RND-AN-09`). |
| 2026-12-12 | 0.29 | Ajout de RND-PROP-110 à 113 (`RND-AN-10`). |
| 2026-12-12 | 0.30 | Ajout de RND-PROP-114 à 117 (`RND-AN-11`). |
| 2026-12-12 | 0.31 | Ajout de RND-PROP-118 à 121 (`RND-AN-12`). |
| 2026-12-12 | 0.32 | Ajout de RND-PROP-122 à 124 (`RND-AN-13`). |
| 2026-12-12 | 0.33 | Ajout de RND-PROP-125 à 127 (`RND-AN-14`). |
| 2026-12-14 | 0.34 | Ajout de RND-PROP-128 à 133 (`RND-PL-01`) — confrontation recherche ↔ implémentation V1. |
| 2026-12-14 | 0.35 | `RND-PROP-128` reformulée (v0.3 de `RND-PL-01`) : l'architecture garde la cible, le runtime déclare ce qu'il n'exécute pas ; ajout de `RND-PROP-134` (`error` ≠ `fail`). |
| 2026-12-14 | 0.36 | Ajout de RND-PROP-135 à 138 (`RND-PL-02`) — socle de mécanismes et enveloppe minimale. |
| 2026-12-14 | 0.37 | Ajout de RND-PROP-139 à 143 (`RND-PL-03`) — politique de licences permissive, contrôle SBOM, notices, licence du produit. |
| 2026-12-14 | 0.38 | Ajout de RND-PROP-144 à 147 (`RND-PL-04`) — moteur temporel propre, trois lots, aucune brique externe. |
| 2026-12-14 | 0.39 | Ajout de RND-PROP-148 à 151 (`RND-PL-05`) — moteur de flux propre, shaping isolé, pagination selon `RND-GB-03`. |
| 2026-12-14 | 0.40 | Ajout de RND-PROP-152 à 155 (`RND-PL-06`) — politique trois états, sept statuts émis, pas de validateur PDF/X intégré, preuve tierce. |
