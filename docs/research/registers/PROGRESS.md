# MIRACraft — Avancement du programme de R&D

**Document :** `RND-PROGRESS`  
**Version :** 0.1  
**Statut :** Registre vivant — mis à jour après chaque étude publiée  
**Dernière mise à jour :** 2026-12-12  
**Type :** Registre d'avancement

## 1. Comment lire ce document

Ce registre est le point d'entrée de reprise. Il dit, sans embellissement :

- ce qui est **étudié et publié** (avec le fichier) ;
- ce qui est **en cours** ;
- ce qui **reste** à étudier ;
- ce qui **bloque** la suite ;
- la **prochaine action** recommandée.

Un domaine n'est « étudié » que si une étude publiée contient : des faits sourcés, une analyse
technique, une proposition MIRACraft, des critères vérifiables et des questions ouvertes versées au
registre. Un survol de deux pages ne compte pas.

## 2. Tableau de bord

| Domaine | Études publiées | Études en cours | Reste à faire | Couverture |
|---|---|---|---|---|
| Product Design (`RND-PD`) | 14 sur 21 planifiées | RND-PD-15 | 7 + domaines découverts | ~67 % |
| Graphic & Brand (`RND-GB`) | 14 sur 14 planifiées | Synthèse du domaine | — | **100 % du plan initial** |
| Animation (`RND-AN`) | 14 sur 14 planifiées | Synthèse du domaine | — | **100 % du plan** |
| Transverse (`RND-PL`) | 6 (`RND-PL-01` confrontation, `RND-PL-02` socle commun, `RND-PL-03` licences, `RND-PL-04` moteur temporel, `RND-PL-05` moteur de composition, `RND-PL-06` vérification) | — | Alimenté au fil des études | Socle posé |

## 3. Synthèses transversales

[`PROGRAM-SYNTHESIS-v0.1.md`](../PROGRAM-SYNTHESIS-v0.1.md) — **synthèse de programme** : comparaison des
trois domaines, sept invariants communs, socle de données, cinq décisions ordonnées à trancher avant
toute spécification.

- [`product-design/SYNTHESIS-v0.1.md`](../product-design/SYNTHESIS-v0.1.md) — pipeline de bout en bout,
  cinq invariants, architecture de données et d'exécution, tensions non résolues, dette de recherche.
- [`graphic-brand/SYNTHESIS-v0.1.md`](../graphic-brand/SYNTHESIS-v0.1.md) — une seule interface pour
  Graphic et Brand, sept couches, cinq invariants, quatre résultats contre-intuitifs, dix-sept
  propositions prêtes à trancher.
- [`animation/SYNTHESIS-v0.1.md`](../animation/SYNTHESIS-v0.1.md) — huit couches, cinq invariants, cinq
  résultats contre-intuitifs, dix-sept propositions, et le constat que Graphic et Animation ont construit
  séparément la même séparation contenu / composition / sérialisation.

## 3 ter. Études publiées

| ID | Titre | Fichier | Date | Contenu clé |
|---|---|---|---|---|
| `RND-PD-01` | Product Modeling & Product Experience Graph | [`product-design/studies/RND-PD-01-product-modeling-peg.md`](../product-design/studies/RND-PD-01-product-modeling-peg.md) | 2026-12-12 | Enveloppe d'artefact, quatre couches, registre d'arêtes typées, stockage relationnel, versionnement |
| `RND-PD-02` | Requirements Engineering, cas d'usage, user stories et règles métier | [`product-design/studies/RND-PD-02-requirements-engineering.md`](../product-design/studies/RND-PD-02-requirements-engineering.md) | 2026-12-12 | Chapelet besoin→exigence→critère, EARS, cas d'usage Cockburn, user stories, règles métier SBVR/DMN, traçabilité |
| `RND-PD-03` | Information Architecture, User Journey et User Flow Engineering | [`product-design/studies/RND-PD-03-information-architecture-journeys-flows.md`](../product-design/studies/RND-PD-03-information-architecture-journeys-flows.md) | 2026-12-12 | Graphe d'information, séparation journey/flow/tâche, nœuds typés, machine à états, couverture |
| `RND-PD-04` | Wireframe Generation | [`product-design/studies/RND-PD-04-wireframe-generation.md`](../product-design/studies/RND-PD-04-wireframe-generation.md) | 2026-12-12 | Wireframe comme projection du modèle, trois fidélités, provenance par bloc, huit contrôles déterministes |
| `RND-PD-05` | UI Design Generation | [`product-design/studies/RND-PD-05-ui-design-generation.md`](../product-design/studies/RND-PD-05-ui-design-generation.md) | 2026-12-12 | Sources du langage visuel, trois opérations (pattern/instanciation/habillage), accessibilité par contrainte, DOM comme substrat |
| `RND-PD-06` | Design Systems Engineering | [`product-design/studies/RND-PD-06-design-systems-engineering.md`](../product-design/studies/RND-PD-06-design-systems-engineering.md) | 2026-12-12 | Cinq niveaux, releases immuables, modes de liaison, rapport d'impact, trois surfaces de sens |
| `RND-PD-07` | Component Systems | [`product-design/studies/RND-PD-07-component-systems.md`](../product-design/studies/RND-PD-07-component-systems.md) | 2026-12-12 | Définition/instance/override/slot, conflits conservés, slots typés, contrat d'accessibilité obligatoire |
| `RND-PD-08` | Interactive Prototype Runtime | [`product-design/studies/RND-PD-08-prototype-runtime.md`](../product-design/studies/RND-PD-08-prototype-runtime.md) | 2026-12-12 | Périmètre déclaratif borné, trois frontières (shell/iframe/Worker WASM), déterminisme, données de test, télémétrie sans contenu |
| `RND-PD-09` | Prototype Editing & Interaction Models | [`product-design/studies/RND-PD-09-prototype-editing.md`](../product-design/studies/RND-PD-09-prototype-editing.md) | 2026-12-12 | Trois niveaux d'édition, prototype fonctionnel par défaut, langage naturel → opérations, vocabulaire de 12 actions |
| `RND-PD-10` | User Testing Infrastructure | [`product-design/studies/RND-PD-10-user-testing-infrastructure.md`](../product-design/studies/RND-PD-10-user-testing-infrastructure.md) | 2026-12-12 | Cinq artefacts de test, instrumentation minimale par défaut, consentement révocable, agent qui prépare mais n'atteste pas |
| `RND-PD-11` | Feedback Analysis | [`product-design/studies/RND-PD-11-feedback-analysis.md`](../product-design/studies/RND-PD-11-feedback-analysis.md) | 2026-12-12 | Observation → constat → recommandation avec preuve, 7 catégories, gravité multidimensionnelle, rapport déclarant ses limites |
| `RND-PD-12` | Impact & Synchronization Engine | [`product-design/studies/RND-PD-12-impact-synchronization.md`](../product-design/studies/RND-PD-12-impact-synchronization.md) | 2026-12-12 | Diff typé, fermeture bornée, cinq classes d'impact, dix règles de cohérence continue, plans rejouables, trois protections |
| `RND-PD-13` | Versioning & Change Management | [`product-design/studies/RND-PD-13-versioning-change-management.md`](../product-design/studies/RND-PD-13-versioning-change-management.md) | 2026-12-12 | Quatre niveaux de version, jalons en langage clair, espace d'exploration, refus comme donnée, migration non destructrice |
| `RND-PD-14` | Developer Handoff | [`product-design/studies/RND-PD-14-developer-handoff.md`](../product-design/studies/RND-PD-14-developer-handoff.md) | 2026-12-12 | Huit sections obligatoires, trois formats, déclaration de pertes, deltas entre releases, package consommable par un agent |
| `RND-GB-01` | Workflows des studios graphiques | [`graphic-brand/studies/RND-GB-01-professional-workflows.md`](../graphic-brand/studies/RND-GB-01-professional-workflows.md) | 2026-12-12 | Cinq rôles et leurs tensions, déroulé en dix étapes, déclinaison comme problème central, critères de qualité mesurables ou non |
| `RND-GB-02` | Branding et direction artistique | [`graphic-brand/studies/RND-GB-02-branding-art-direction.md`](../graphic-brand/studies/RND-GB-02-branding-art-direction.md) | 2026-12-12 | Six couches d'identité, quatre mécanismes de cohérence, identité/charte/système, limites du logo, territoire en axes, règles vérifiables |
| `RND-GB-03` | Composition éditoriale et multipage | [`graphic-brand/studies/RND-GB-03-editorial-multipage.md`](../graphic-brand/studies/RND-GB-03-editorial-multipage.md) | 2026-12-12 | Trois couches contenu/composition/sérialisation, flux déterministe, overrides de placement tracés, folios et sommaire dérivés |
| `RND-GB-04` | Typographie professionnelle | [`graphic-brand/studies/RND-GB-04-professional-typography.md`](../graphic-brand/studies/RND-GB-04-professional-typography.md) | 2026-12-12 | Six compétences typographiques, substitution déclarée, douze contrôles automatiques, césure en trois niveaux, fiches de droits des polices |
| `RND-GB-05` | Couleur et gestion colorimétrique | [`graphic-brand/studies/RND-GB-05-color-management.md`](../graphic-brand/studies/RND-GB-05-color-management.md) | 2026-12-12 | Jeton de couleur à trois faces, référence OKLCH, projection CMJN liée à un profil, hors-gamme signalé tôt, contraste sur pire zone |
| `RND-GB-06` | Image matricielle et retouche | [`graphic-brand/studies/RND-GB-06-raster-image-retouching.md`](../graphic-brand/studies/RND-GB-06-raster-image-retouching.md) | 2026-12-12 | Pile d'opérations déclarative sur source immuable, deux régimes déterministe/assisté, refus du JPEG intermédiaire, contrôles de résolution effective |
| `RND-GB-07` | Vectoriel et illustration | [`graphic-brand/studies/RND-GB-07-vector-illustration.md`](../graphic-brand/studies/RND-GB-07-vector-illustration.md) | 2026-12-12 | Modèle propriétaire rendu en SVG, booléens conservés avec cache, texte en courbes explicite, accessibilité de l'illustration |
| `RND-GB-08` | Composition et moteur de rendu | [`graphic-brand/studies/RND-GB-08-composition-rendering.md`](../graphic-brand/studies/RND-GB-08-composition-rendering.md) | 2026-12-12 | Deux chemins un modèle, contrat de rendu par primitive, banc de parité, caches par empreinte |
| `RND-GB-09` | Logos et systèmes de marque | [`graphic-brand/studies/RND-GB-09-logo-brand-systems.md`](../graphic-brand/studies/RND-GB-09-logo-brand-systems.md) | 2026-12-12 | Signe comme master + variantes contraintes, zone proportionnelle, matrice à trois états, verrouillage calibré |
| `RND-GB-10` | Tokens de marque | [`graphic-brand/studies/RND-GB-10-brand-tokens.md`](../graphic-brand/studies/RND-GB-10-brand-tokens.md) | 2026-12-12 | Mécanisme unique deux familles, format DTCG-compatible étendu, résolution par cible, breakingChanges sur valeurs |
| `RND-GB-11` | Composants de marque | [`graphic-brand/studies/RND-GB-11-brand-components.md`](../graphic-brand/studies/RND-GB-11-brand-components.md) | 2026-12-12 | Trois critères cumulatifs, inventaire de dix composants, capacités requises et dégradations déclarées, dépendance à sens unique |
| `RND-GB-12` | Déclinaison multi-format | [`graphic-brand/studies/RND-GB-12-multi-format-declension.md`](../graphic-brand/studies/RND-GB-12-multi-format-declension.md) | 2026-12-12 | Mapping contenu → compositions, règles de dégradation, priorité de lecture par format, rapport d'impact avant reprise |
| `RND-GB-13` | Export, impression et prépresse | [`graphic-brand/studies/RND-GB-13-export-prepress.md`](../graphic-brand/studies/RND-GB-13-export-prepress.md) | 2026-12-12 | Trois positions de confiance, contrôles à trois états, profil d'imprimeur, rapport d'export versionné, destination avant format |
| `RND-GB-14` | Technologies de rendu graphique | [`graphic-brand/studies/RND-GB-14-rendering-technologies.md`](../graphic-brand/studies/RND-GB-14-rendering-technologies.md) | 2026-12-12 | Inventaire versionné et licencié, quatre constats, tableau de cinq décisions à trancher |
| `RND-AN-01` | Workflows de production animée | [`animation/studies/RND-AN-01-production-workflows.md`](../animation/studies/RND-AN-01-production-workflows.md) | 2026-12-12 | Cinq types de production, état par plan et par étape, impact en effort, continuité comme donnée, volume comme contrainte première |
| `RND-AN-02` | Motion design et animation de logo | [`animation/studies/RND-AN-02-motion-design-logo.md`](../animation/studies/RND-AN-02-motion-design-logo.md) | 2026-12-12 | Sept paramètres de mouvement, origine liée au signe, réduction de mouvement obligatoire, projection avec rapport de perte |
| `RND-AN-03` | Animation 2D | [`animation/studies/RND-AN-03-animation-2d.md`](../animation/studies/RND-AN-03-animation-2d.md) | 2026-12-12 | Trois familles coexistantes, dessins comme assets versionnés, cut-out par pièces, patchs de correction, modèle de remplissage séparé |
| `RND-AN-04` | Character design, rigging et skinning | [`animation/studies/RND-AN-04-character-design-rigging.md`](../animation/studies/RND-AN-04-character-design-rigging.md) | 2026-12-12 | Quatre couches du personnage, contrat visuel vérifiable, trois niveaux de rig, skinning automatique corrigé, description partageable |
| `RND-PL-01` | Confrontation recherche ↔ implémentation V1 | [`platform/studies/RND-PL-01-research-to-implementation.md`](../platform/studies/RND-PL-01-research-to-implementation.md) | 2026-12-14 | 11 éléments appliqués, 6 écarts (modes de liaison, statuts, règles évaluées, confiance, provenance visuelle, identifiants), 4 tensions, 7 critères |
| `RND-PL-02` | Socle commun : modèle unique ou bibliothèque de mécanismes | [`platform/studies/RND-PL-02-common-core-decision.md`](../platform/studies/RND-PL-02-common-core-decision.md) | 2026-12-14 | Comparaison des trois racines ; ni modèle unique ni schémas isolés : socle de mécanismes + enveloppe minimale ; `revision` n'a pas le même sens dans les trois |
| `RND-PL-03` | Politique de licences : ce que le dépôt contient réellement | [`platform/studies/RND-PL-03-license-policy.md`](../platform/studies/RND-PL-03-license-policy.md) | 2026-12-14 | Dépôt public sans licence ; 0 MPL en production ; 1 paquet prod sans licence (khroma) ; le SBOM ne voit pas MPL ; GSAP/Remotion/tldraw non libres ; 3 options |
| `RND-PL-04` | Moteur temporel : écrire ou louer | [`platform/studies/RND-PL-04-temporal-engine-decision.md`](../platform/studies/RND-PL-04-temporal-engine-decision.md) | 2026-12-14 | Aucun code d'animation ; aucune brique libre ne satisfait le modèle exigé (`@theatre/core` gelée ~31 mois, éditeur AGPL) ; moteur propre en 3 lots, zéro dépendance, ~550–800 lignes |
| `RND-PL-05` | Moteur de composition : qui coupe la ligne | [`platform/studies/RND-PL-05-composition-engine-decision.md`](../platform/studies/RND-PL-05-composition-engine-decision.md) | 2026-12-14 | Aucun moteur de flux ; modèle en pages fixes ; FigCraft suspendu (ADR-037) ; 4 fonctions S1–S4 ; bibliothèques complètes écartées (licence, couplage, déterminisme) ; moteur propre sur briques MIT étroites, ~600–900 lignes |
| `RND-PL-06` | Politique de vérification : trois états, et ce qu'on achète | [`platform/studies/RND-PL-06-verification-policy-decision.md`](../platform/studies/RND-PL-06-verification-policy-decision.md) | 2026-12-14 | 7 statuts déclarés, 4 émis ; verdict de handoff seulement ; aucun validateur PDF/X libre (veraPDF = PDF/A, PDF/UA, WTPDF, GPLv3+/MPLv2+) ; trois états + preuve tierce, rien à acheter |

## 4. Études en cours

**Aucune étude en cours.** Les trois domaines de la mission sont couverts au niveau documentaire et
leurs trois synthèses sont publiées. Le programme passe en phase de **consolidation** : aucune étude
nouvelle ne sera ouverte avant les vérifications pratiques recommandées par chaque synthèse.

La **synthèse de programme** est publiée ([`PROGRAM-SYNTHESIS-v0.1.md`](../PROGRAM-SYNTHESIS-v0.1.md)).
Elle liste cinq décisions à trancher avant toute spécification, et sa conclusion est explicite : le
risque n'est plus le manque d'information mais de continuer à documenter là où il faudrait prototyper et
consulter.

**Prochaine action recommandée** : arbitrage des cinq décisions par le porteur du projet.

**`RND-PD-15` — Évaluation de la qualité de conception assistée par IA** (en pause, reprise après
l'ouverture du domaine Graphic & Brand).
Problème à traiter : comment mesurer qu'une conception générée est défendable — cohérence,
couverture, accessibilité, pertinence métier — sans prétendre produire une note de qualité créative.

**`RND-PL-01` — Confrontation recherche ↔ implémentation V1** (publiée le 2026-12-14, domaine
transverse). Première étude `RND-PL`. Elle confronte le corpus (écrit avant la V1) au code livré par
la PR #8 : 11 éléments retrouvés dans le code (plusieurs partiels), 6 écarts dont deux où le code est en retard sur la recherche
sans l'avoir décidé (`confidence`, provenance visuelle), et 3 questions ouvertes (`RND-Q-123` à `125`).
La leçon : le corpus a été **validé par le produit** sur son tronc ; les écarts portent sur ce que le
runtime accepte sans l'exécuter ni le déclarer. Recommandation : **déclarer ce que le runtime n'exécute
pas** (mode différé signalé à la lecture, contrôle en échec → `error` jamais `fail`), sans retirer la
cible qu'ADR-038 et la spec 23 ont fixée.

**`RND-PL-02` — Socle commun : modèle unique ou bibliothèque de mécanismes** (publiée le
2026-12-14, domaine transverse). Instruit `RND-Q-122` sur les trois documents réels
(`BrandSystemV1`, `GraphicDocumentV1`, `ProductProjectV1`) : 7 champs communs, mais `revision` n'a
pas le même sens dans les trois, ADR-038 interdit de fusionner les modèles métier, et les rythmes
d'évolution diffèrent. Réponse recommandée : **bibliothèque de mécanismes partagés** (identité,
hachage canonique, codes d'erreur) **+ une enveloppe d'identité minimale** (`schema`, `id`, `title`,
`revision`, `updatedAt`) — ni modèle unique, ni schémas isolés. Nouvelle question `RND-Q-126` sur
`name` vs `title`.

**`RND-PL-03` — Politique de licences** (publiée le 2026-12-14, domaine transverse). Instruit
`RND-Q-095`, décision n° 1 du programme. Faits : le dépôt est public **sans aucun fichier LICENSE**
(≈ tous droits réservés) ; le lockfile a 1 408 paquets, **aucune MPL-2.0 en production**, un paquet
de production sans licence déclarée (`khroma`), et le script SBOM **ne détecte pas MPL** alors que
son rapport en contient 13 ; GSAP, Remotion et tldraw sont non libres d'après leurs textes.
Recommandation : **politique permissive stricte** (elle formalise l'existant), corriger le SBOM,
inscrire les 15 dépendances directes dans les notices. La licence du **produit** lui-même reste une
décision séparée (`RND-Q-127`).

**`RND-PL-04` — Moteur temporel : écrire ou louer** (publiée le 2026-12-14, domaine transverse).
Instruit `RND-Q-121`, décision n° 3 du programme, débloquée par `RND-PL-03` (GSAP exclu). Faits :
`src/` ne contient **aucun code d'animation** (0 `BigInt`, 0 timeline, 0 keyframe), aucune brique
temporelle n'est installée ; parmi les briques libres, seule `@theatre/core` a un modèle de timeline
sérialisable — **gelée depuis mai 2024** (~31 mois) et son éditeur `@theatre/studio` est **AGPL** ;
`motion` et `animejs` (MIT, actifs) n'exposent pas de modèle temporel. Recommandation : **moteur
propre en trois lots** (arithmétique rationnelle → schéma `TimelineV1` → évaluation pure),
**zéro dépendance**, ~550–800 lignes et ~90 tests, contre les huit critères `RND-AN-06-C01…C08`.

**`RND-PL-05` — Moteur de composition : qui coupe la ligne** (publiée le 2026-12-14, domaine
transverse). Instruit `RND-Q-078`, décision n° 4 du programme. Faits : le modèle
`GraphicDocumentV1` est en **pages fixes** (objets `text` avec `text`/`fontSize`, sans largeur de
bloc, sans césure ni chaîne — 0 occurrence de `wrap`, `measureText`, `hyphen`, `paginat` dans
`src/`) ; le gateway FigCraft exporte un PDF par page mais **refuse le multipage** ; **ADR-037 a
suspendu FigCraft** au profit d'un document structuré en SVG ; une seule police est embarquée
(DejaVu sous-ensemblée). La question se décompose en **S1 shaping → S2 coupure → S3 pagination →
S4 PDF**. Les briques « complètes » sont écartées : `pagedjs` (stable 2023, navigateur → pas
déterministe par moteur), `typst` (langage propre = source de vérité), `weasyprint` (Python),
`@react-pdf/renderer` (dépend de React), `@vivliostyle/core` (AGPL). Recommandation : **moteur de
flux propre**, S1 par `harfbuzzjs` (MIT), S2 `linebreak`+`hypher`, S3 selon `RND-GB-03`.

**`RND-PL-06` — Politique de vérification : trois états, et ce qu'on achète** (publiée le
2026-12-14, domaine transverse). Instruit `RND-Q-094`, décision n° 5 du programme. Faits : le
schéma accepte **sept** statuts de contrôle mais `runProductValidation` n'en émet que **quatre**
(`pass`, `fail`, `warning`, `inconclusive`) ; `skipped`, `error`, `not_applicable` jamais produits,
`partial` jamais produit ; le troisième état n'existe qu'au niveau du **handoff** ; Brand et
Graphic n'ont aucun rapport de contrôle ; `src/` ne contient aucune occurrence de PDF/X. Et côté
outils : **`veraPDF` ne valide pas PDF/X** (PDF/A, PDF/UA, WTPDF ; GPLv3+/MPLv2+) ; les validateurs
PDF/X sont commerciaux. Recommandation : **trois états purs + preuve tierce** (`verifiedWith`),
**aucun validateur PDF/X intégré**.

## 5. Plan de recherche restant — Product Design

Planifié dans cet ordre, sous réserve de révision :

| ID | Sujet | Dépend de | Notes |
|---|---|---|---|
| ~~`RND-PD-04`~~ | ~~Wireframe Generation~~ | PD-02, PD-03 | Publiée |
| ~~`RND-PD-05`~~ | ~~UI Design Generation~~ | PD-04 | Publiée |
| ~~`RND-PD-06`~~ | ~~Design Systems Engineering~~ | PD-05 | Publiée |
| ~~`RND-PD-07`~~ | ~~Component Systems~~ | PD-06 | Publiée |
| ~~`RND-PD-08`~~ | ~~Interactive Prototype Runtime~~ | PD-03, PD-05 | Publiée |
| ~~`RND-PD-09`~~ | ~~Prototype Editing & Interaction Models~~ | PD-07, PD-08 | Publiée |
| ~~`RND-PD-10`~~ | ~~User Testing Infrastructure~~ | PD-08 | Publiée |
| ~~`RND-PD-11`~~ | ~~Feedback Analysis~~ | PD-10 | Publiée |
| ~~`RND-PD-12`~~ | ~~Impact & Synchronization Engine~~ | PD-01, PD-11 | Publiée |
| ~~`RND-PD-13`~~ | ~~Versioning & Change Management~~ | PD-01, PD-12 | Publiée |
| ~~`RND-PD-14`~~ | ~~Developer Handoff~~ | PD-02, PD-07, PD-13 | Publiée |
| `RND-PD-15` | Évaluation de la qualité de conception assistée par IA | transverse | En cours — indicateurs, revue, absence de note créative |
| `RND-PD-16` | Accessibilité comme contrainte de génération | PD-05 | WCAG dans le modèle, pas en audit final |
| `RND-PD-17` | Responsive & contraintes de mise en page | PD-05 | Breakpoints, reflow, densité |
| `RND-PD-18` | Content design & UX writing | PD-04 | Contenus réels, microcopie, états vides et erreurs |
| `RND-PD-19` | Data & form design (tables, formulaires, tableaux de bord) | PD-05 | Le cas le plus fréquent des produits métier |
| `RND-PD-20` | Interopérabilité : import/export Figma, Penpot, Sketch | PD-01 | Formats, fidélité, pertes |
| `RND-PD-21` | Conception de l'expérience agent (comment l'agent propose, explique, demande) | transverse | Distinct de la qualité du modèle |

Ces domaines ont été identifiés en cours de route et ne figuraient pas dans la feuille de route
initiale de 16 sujets. Ils sont ajoutés au programme, pas retirés à la mission.

## 6. Plan de recherche — Graphic & Brand — couvert

Le plan initial avait été rédigé avant la première étude. L'exécution l'a réordonné : les sujets
« canvas et scene graphs » et « édition vectorielle » ont fusionné, « typographie » et « couleur » sont
devenues deux études distinctes (la couleur n'était pas prévue comme sujet propre), et la déclinaison
multi-format a été remontée en priorité parce que `RND-GB-01` l'a identifiée comme le principal coût.
Le plan a donc été **remplacé par l'exécuté**, et non l'inverse.

| ID | Sujet réel | Statut |
|---|---|---|
| `RND-GB-01` | Workflows des studios graphiques : rôles, tensions, déroulé, déclinaison | Publiée |
| `RND-GB-02` | Branding et direction artistique : couches, cohérence, limites du logo | Publiée |
| `RND-GB-03` | Composition éditoriale et documents multipages | Publiée |
| `RND-GB-04` | Typographie professionnelle : OpenType, licences, césure, contrôles | Publiée |
| `RND-GB-05` | Couleur et gestion colorimétrique | Publiée |
| `RND-GB-06` | Image matricielle et retouche par pile d'opérations | Publiée |
| `RND-GB-07` | Vectoriel et illustration | Publiée |
| `RND-GB-08` | Composition et moteur de rendu : deux chemins, un modèle | Publiée |
| `RND-GB-09` | Logos et systèmes de marque | Publiée |
| `RND-GB-10` | Tokens de marque | Publiée |
| `RND-GB-11` | Composants de marque | Publiée |
| `RND-GB-12` | Déclinaison multi-format | Publiée |
| `RND-GB-13` | Export, impression et prépresse | Publiée |
| `RND-GB-14` | Technologies de rendu graphique | Publiée |

**Sujets non traités, identifiés en cours de route** (à ouvrir seulement après les vérifications
pratiques recommandées par la synthèse) :

| Sujet | Pourquoi il n'a pas été traité |
|---|---|
| Assets et bibliothèques créatives (recherche, provenance, licences d'images) | Devient critique à l'échelle ; traité partiellement dans `RND-GB-06` §7 |
| Génération et édition assistées par IA pour le graphique | Renvoyé à `RND-PL` : c'est un sujet transverse aux trois studios |
| Animation du logo | Frontière avec `RND-AN` : traité comme token `motion` dans `RND-GB-10` |
| Systèmes d'icônes à grande échelle | Sous-cas de `RND-GB-07`, non développé |

## 7. Plan de recherche — Animation

Le plan initial classait les sujets par technique (2D, 3D, VFX…). `RND-AN-01` a montré que cette
classification ne correspond pas au travail : une production se structure par type de production et par
portes de contrôle. Le plan est donc le plan exécuté, avec les sujets réordonnés en conséquence.

| ID | Sujet réel | Statut |
|---|---|---|
| `RND-AN-01` | Workflows de production animée : types, rôles, pipeline | Publiée |
| `RND-AN-02` | Motion design et animation de logo | Publiée |
| `RND-AN-03` | Animation 2D : image par image, cut-out, squelette | Publiée |
| `RND-AN-04` | Character design, rigging, skinning | Publiée |
| `RND-AN-05` | Storyboard, layout, animatique | Publiée |
| `RND-AN-06` | Modèle temporel (étude fondatrice) | Publiée |
| `RND-AN-07` | Caméra, profondeur de champ, mise en scène | Publiée |
| `RND-AN-08` | Animation 3D et rendu hors ligne | Publiée |
| `RND-AN-09` | VFX, compositing, tracking | Publiée |
| `RND-AN-10` | Pipeline manga/anime, continuité inter-épisodes | Publiée |
| `RND-AN-11` | Orchestration d'agents et validation artistique | Publiée |
| `RND-AN-12` | Son, voix et synchronisation | Publiée |
| `RND-AN-13` | Interopérabilité (OpenTimelineIO, glTF, Lottie) | Publiée |
| `RND-AN-14` | Technologies : moteurs, formats, licences | Publiée |

**Sujets identifiés en cours de route et non traités** (à ouvrir après la synthèse) :

| Sujet | Raison du report |
|---|---|
| Montage et conformation (EDL, conform) | Effleuré dans `RND-AN-06` et `RND-AN-10`, mérite une étude |
| Simulation physique (cheveux, tissus, fluides) | Coût technique élevé, à traiter avec `RND-AN-08` |
| Étalonnage et gestion de la couleur en vidéo (ACES) | Non traité ; renvoi à une étude dédiée |

## 8. Ce qui bloque la progression

| Blocage | Impact | Contournement retenu |
|---|---|---|
| Aucune recherche utilisateur réelle n'a été menée | Toutes les hypothèses UX restent non testées | Les propositions sont marquées `[HYPOTHÈSE]` ; aucune persona ni métrique n'est inventée |
| Les capacités des produits concurrents ne sont connues que par leur documentation | Le positionnement différenciant n'est pas prouvé | Aucune conclusion stratégique fondée sur une supériorité fonctionnelle supposée |
| Les décisions d'ADR-037 et ADR-038 sont encore `Proposé` | La cible V1 n'est pas fixée | La recherche reste indépendante du statut des ADR ; elle signale les dépendances |
| Les licences de certaines briques (tldraw, GrapesJS) ne sont pas lues dans le détail | Impossible de recommander une intégration | Statut `à vérifier` maintenu dans le registre des sources |

## 9. Prochaine action recommandée

1. Le tronc principal du Product Design est couvert (14 études). Publier `RND-PD-15` puis ouvrir le
   Graphic & Brand Studio (`RND-GB-01`, `RND-GB-02`) : c'est la priorité 2 de la mission, et elle ne
   doit pas attendre la fin des 7 études restantes du Product Design.
2. Ouvrir `RND-GB-01` et `RND-GB-02` pour démarrer la priorité 2 sans attendre la fin du Product
   Design.
3. Soumettre au porteur du projet les propositions `RND-PROP-001` à `RND-PROP-010` : elles
   conditionnent les schémas de la V1.
4. Avant toute implémentation, trancher `RND-Q-010`, `RND-Q-012`, `RND-Q-013` et `RND-Q-040`.

## 10. Journal des changements

| Date | Version | Changement |
|---|---|---|
| 2026-12-12 | 0.1 | Création. Intégration du dossier v0.1, publication de `RND-PD-01` à `RND-PD-03`, planification de 21 études Product Design, 14 Graphic & Brand, 12 Animation. |
| 2026-12-12 | 0.2 | Publication de `RND-PD-04` et `RND-PD-05`. Étude en cours : `RND-PD-06`. |
| 2026-12-12 | 0.3 | Publication de `RND-PD-06` et `RND-PD-07`. Étude en cours : `RND-PD-08`. |
| 2026-12-12 | 0.4 | Publication de `RND-PD-08` et `RND-PD-09`. Étude en cours : `RND-PD-10`. |
| 2026-12-12 | 0.5 | Publication de `RND-PD-10` et `RND-PD-11`. Étude en cours : `RND-PD-12`. |
| 2026-12-12 | 0.6 | Publication de `RND-PD-12` et `RND-PD-13`. Étude en cours : `RND-PD-14`. |
| 2026-12-12 | 0.7 | Publication de `RND-PD-14`. Ajout du vérificateur `verify_research_docs.py` et de son exécution en CI. |
| 2026-12-12 | 0.8 | Publication de la synthèse transversale `RND-PD-SYNTH` v0.1. |
| 2026-12-12 | 0.9 | Ouverture du domaine Graphic & Brand : `RND-GB-01`, `RND-GB-02`. Étude en cours passée à `RND-GB-03`. |
| 2026-12-12 | 0.10 | Publication de `RND-GB-03`. Étude en cours passée à `RND-GB-04`. |
| 2026-12-12 | 0.11 | Publication de `RND-GB-04`. Étude en cours passée à `RND-GB-05`. |
| 2026-12-12 | 0.12 | Publication de `RND-GB-05`. Étude en cours passée à `RND-GB-06`. |
| 2026-12-12 | 0.13 | Publication de `RND-GB-06`. Étude en cours passée à `RND-GB-07`. |
| 2026-12-12 | 0.14 | Publication de `RND-GB-07`. Étude en cours passée à `RND-GB-08`. |
| 2026-12-12 | 0.15 | Publication de `RND-GB-08`. Étude en cours passée à `RND-GB-09`. |
| 2026-12-12 | 0.16 | Publication de `RND-GB-09`. Étude en cours passée à `RND-GB-10`. |
| 2026-12-12 | 0.17 | Publication de `RND-GB-10`. Étude en cours passée à `RND-GB-11`. |
| 2026-12-12 | 0.18 | Publication de `RND-GB-11`. Étude en cours passée à `RND-GB-12`. |
| 2026-12-12 | 0.19 | Publication de `RND-GB-12`. Étude en cours passée à `RND-GB-13`. |
| 2026-12-12 | 0.20 | Publication de `RND-GB-13`. Étude en cours passée à `RND-GB-14`. |
| 2026-12-12 | 0.21 | Publication de `RND-GB-14`. Domaine Graphic & Brand couvert à 100 % du plan initial. Étude suivante : synthèse du domaine. |
| 2026-12-12 | 0.22 | Publication de la synthèse Graphic & Brand. Domaine clos au niveau documentaire. Prochaine étude prévue : `RND-AN-01`. |
| 2026-12-12 | 0.23 | Ouverture du domaine Animation : `RND-AN-01`, `RND-AN-02`. Étude en cours passée à `RND-AN-03`. |
| 2026-12-12 | 0.24 | Publication de `RND-AN-03`. Étude en cours passée à `RND-AN-04`. |
| 2026-12-12 | 0.25 | Publication de `RND-AN-04`. Étude en cours passée à `RND-AN-05`. |
| 2026-12-12 | 0.26 | Publication de `RND-AN-05`. Étude en cours passée à `RND-AN-06`. |
| 2026-12-12 | 0.27 | Publication de `RND-AN-06` (étude fondatrice du domaine). Étude en cours passée à `RND-AN-07`. |
| 2026-12-12 | 0.28 | Publication de `RND-AN-07`. Étude en cours passée à `RND-AN-08`. |
| 2026-12-12 | 0.29 | Publication de `RND-AN-08`. Étude en cours passée à `RND-AN-09`. |
| 2026-12-12 | 0.30 | Publication de `RND-AN-09`. Étude en cours passée à `RND-AN-10`. |
| 2026-12-12 | 0.31 | Publication de `RND-AN-10`. Étude en cours passée à `RND-AN-11`. |
| 2026-12-12 | 0.32 | Publication de `RND-AN-11`. Étude en cours passée à `RND-AN-12`. |
| 2026-12-12 | 0.33 | Publication de `RND-AN-12`. Étude en cours passée à `RND-AN-13`. |
| 2026-12-12 | 0.34 | Publication de `RND-AN-13`. Étude en cours passée à `RND-AN-14`. |
| 2026-12-12 | 0.35 | Publication de `RND-AN-14`. Domaine Animation couvert à 100 % du plan. Synthèse à rédiger. |
| 2026-12-12 | 0.36 | Publication de la synthèse Animation. Les trois domaines sont couverts et synthétisés ; passage en phase de consolidation. |
| 2026-12-12 | 0.37 | Publication de la synthèse de programme. Cinq décisions à trancher avant toute spécification. |
| 2026-12-14 | 0.38 | Publication de `RND-PL-01` (confrontation recherche ↔ implémentation V1). Premier document du domaine `RND-PL` ; 6 propositions, 3 questions, 3 hypothèses. |
| 2026-12-14 | 0.39 | `RND-PL-01` v0.3 : les modes de liaison viennent d'ADR-038 et les sept statuts de la spec 23 — la recommandation passe de « réduire le schéma » à « déclarer ce que le runtime n'exécute pas ». |
| 2026-12-14 | 0.40 | Publication de `RND-PL-02` : `RND-Q-122` instruite (bibliothèque de mécanismes + enveloppe minimale). |
| 2026-12-14 | 0.41 | Publication de `RND-PL-03` : `RND-Q-095` instruite (permissif strict), SBOM à corriger, licence du produit à trancher (`RND-Q-127`). |
| 2026-12-14 | 0.42 | Publication de `RND-PL-04` : `RND-Q-121` instruite (moteur temporel propre, 3 lots, zéro dépendance), `RND-Q-129` ajoutée. |
| 2026-12-14 | 0.43 | Publication de `RND-PL-05` : `RND-Q-078` instruite (moteur de flux propre, S1–S4), `RND-Q-130` ajoutée. |
| 2026-12-14 | 0.44 | Publication de `RND-PL-06` : `RND-Q-094` instruite (trois états, aucun validateur PDF/X libre, preuve tierce), `RND-Q-131` ajoutée. |
