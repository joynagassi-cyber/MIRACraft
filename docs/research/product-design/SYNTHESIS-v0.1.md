# Product Design Studio — synthèse architecturale des études 01 à 14

**Document :** `RND-PD-SYNTH`  
**Version :** 0.1  
**Statut :** Synthèse de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Synthèse de domaine  
**Domaine :** Product Design Studio (`RND-PD`)  
**Portée :** relie les quatorze études publiées en une architecture cohérente ; ne remplace aucune étude

## 1. But de ce document

Les études `RND-PD-01` à `RND-PD-14` produisent chacune une proposition locale. Ce document répond à
la question que ces études, prises séparément, laissent ouverte : **est-ce que l'ensemble tient ?

Il propose :

- une vue d'ensemble du pipeline de bout en bout ;
- les cinq invariants qui traversent toutes les études ;
- une architecture de stockage et d'exécution lisible ;
- ce qui est prêt à être décidé, ce qui ne l'est pas ;
- les tensions non résolues, explicitement.

Ce document n'introduit **aucune proposition architecturale nouvelle**. Il organise et expose les
tensions.

## 2. Le pipeline complet

```text
INTENTION                                                           (utilisateur)
   │
   ▼
[1] DISCOVERY            sources → observations → insights           RND-PD-02 (amont), 02 dossier
   │
   ▼
[2] DÉFINITION           besoin → exigence → critère                  RND-PD-02
   │                         ▲
   │                         │ règles métier (typées)                RND-PD-02
   ▼
[3] EXPÉRIENCE           cas d'usage → flow → états                   RND-PD-03
   │                     architecture de l'information (graphe)
   ▼
[4] STRUCTURE            wireframe (projection)                       RND-PD-04
   │                         ↑ contenu réel / manquant déclaré
   ▼
[5] APPARENCE            pattern → composants → tokens                RND-PD-05
   │                     design system (releases immuables)            RND-PD-06
   │                     composants (override, slots, a11y)            RND-PD-07
   ▼
[6] EXÉCUTION            prototype déclaratif borné                    RND-PD-08
   │                     interactions déduites puis éditées            RND-PD-09
   ▼
[7] VALIDATION           test en cinq artefacts                       RND-PD-10
   │                     observation → constat → recommandation        RND-PD-11
   ▼
[8] BOUCLE               impact → classement → propagation            RND-PD-12
   │                     versionnement, jalons, refus                 RND-PD-13
   ▼
[9] TRANSMISSION         handoff en huit sections                      RND-PD-14
   │
   └──────────────────────▶ retour vers [2] ou [3] selon la nature du constat
```

Trois propriétés de ce pipeline :

- **Il n'est pas linéaire.** Un constat de test peut invalider une exigence (retour en [2]) ou une
  structure d'écran seule (retour en [4]). Le moteur d'impact (`RND-PD-12`) calcule le point de
  retour, l'utilisateur décide.
- **Chaque [n] produit un artefact typé**, jamais un document libre.
- **Chaque flèche est une relation nommée** du registre de `RND-PD-01` §6.

## 3. Les cinq invariants

Ces cinq règles reviennent dans toutes les études. Elles constituent, plus que n'importe quel schéma,
la thèse de MIRACraft.

### Invariant 1 — Le modèle est la source de vérité, le rendu est une projection

Le DOM, le SVG, le PDF, l'export HTML sont des représentations d'un modèle. Aucune représentation
n'est éditable comme source (`RND-PD-01` §4.4, `RND-PD-05` §8, `RND-PD-14` §5).

### Invariant 2 — L'agent propose, l'humain décide, le système vérifie

Trois rôles distincts, non interchangeables. L'agent ne peut pas approuver (`RND-PD-10` §5.1,
`RND-PD-13` §6). Le système ne peut pas décider. L'humain ne peut pas vérifier seul.

### Invariant 3 — Chaque affirmation a une provenance

`human_decision`, `observation`, `source_extract`, `hypothesis`, `agent_suggestion` sont des valeurs
de schéma, pas des conventions éditoriales (`RND-PD-01` §4.3, `RND-PD-03` §4.2, `RND-PD-11` §3).

### Invariant 4 — Rien n'est inventé faute de données

Contenu manquant déclaré (`RND-PD-04` §4.2), formulations de population interdites
(`RND-PD-11` §3.1), pertes d'export déclarées (`RND-PD-14` §4.4), questions ouvertes toujours
présentes. Un produit qui admet ses manques est plus fiable qu'un produit qui les masque.

### Invariant 5 — Le déterminisme là où c'est possible, l'IA là où c'est nécessaire

Trois opérations d'interface, dont deux entièrement déterministes (`RND-PD-05` §4.1) ; prototype
reproductible (`RND-PD-08` §5) ; contrôles déterministes avant tout jugement par modèle
(`RND-PD-02` §4.3, `RND-PD-04` §6, `RND-PD-07` §3, `RND-PD-12` §4.4). L'IA intervient là où elle
apporte quelque chose : traduction d'intention, classification, synthèse bornée.

## 4. Architecture de données résultante

### 4.1 Ce que le modèle contient

```text
artifact (enveloppe commune)                 RND-PD-01 §4.2
  ├── type ∈ 24 types V1                     RND-PD-01 §5
  ├── provenance (obligatoire)               Invariant 3
  ├── revision (immuable)                    RND-PD-13 §4
  └── content (schéma par type)

artifact_edge (registre fermé)               RND-PD-01 §6
  ├── derived_from, satisfies, realizes, specifies, validates, tests,
  ├── uses, styled_by, supports, contradicts, supersedes, blocks, depends_on
  └── aucune arête « related » générique

artifact_revision (journal)                  RND-PD-13 §4
  └── immuable, révisions groupées en jalons

release (immuable, SemVer)                   RND-PD-06 §5, RND-PD-13 §4, RND-PD-14 §6
  ├── design system release
  └── handoff release
```

### 4.2 Ce que le modèle ne contient pas (et où cela vit)

| Contenu | Où il vit | Pourquoi pas dans le graphe |
|---|---|---|
| Géométrie fine d'un bloc | Document de composition (`render tree`) | Changer de 3 px n'est pas un changement produit |
| Pixels, calques, effets | Moteur de rendu | Volume et volatilité incompatibles avec le graphe |
| Code exécutable | Runtime de prototype, sandboxé | Sécurité et non-déterminisme |
| Vidéos de session | Stockage de preuves, à durée limitée | Volume, confidentialité |
| Données personnelles de participants | Stockage séparé, pseudonymisé | Minimisation |

Cette séparation est ce qui rend le graphe utilisable. Un modèle qui contient tout est un modèle que
personne ne maintient.

### 4.3 Architecture d'exécution

```text
┌───────────────── Shell MIRACraft ─────────────────┐
│  projet · agent · opérations · journal · jalons    │
│                                                    │
│  ┌── Éditeur (DOM) ──┐   ┌── Aperçu prototype ──┐  │
│  │ écran + propriétés│   │ iframe sandbox       │  │
│  └───────────────────┘   └──────────────────────┘  │
│                                                    │
│  ┌── Worker ─────────┐   ┌── Vérifications ─────┐  │
│  │ règles · calculs  │   │ contrôles déterministes│ │
│  └───────────────────┘   └──────────────────────┘  │
└────────────────────────────────────────────────────┘
```

Le shell orchestre, l'éditeur compose, l'iframe rend, le worker calcule, les vérifications
contrôlent (`RND-PD-08` §4).

## 5. Ce qui rend l'ensemble différent

Comparer avec les outils de référence (SRC-020 à 023) sur sept dimensions :

| Dimension | Outils consultés | Proposition MIRACraft | Source |
|---|---|---|---|
| Point de départ | Prompt ou fichier de design | Problem, recherche, exigences | `RND-PD-02` |
| Source de vérité | Document de design ou code généré | Graphe d'artefacts typé | `RND-PD-01` |
| Traçabilité | Absente ou limitée aux commentaires | Preuve → exigence → écran → test | `RND-PD-01` §7 |
| Cohérence en évolution | Manuelle, à la charge de l'utilisateur | Analyse d'impact + propagation contrôlée | `RND-PD-12` |
| Validation | Prototype de démonstration | Test structuré, télémétrie minimale, preuve | `RND-PD-10`, `RND-PD-11` |
| Transmission | Captures, mesure, parfois code | Package en huit sections, déclaration de pertes | `RND-PD-14` |
| Honnêteté des limites | Rarement explicite | Contenus manquants, questions ouvertes, pertes | Invariant 4 |

**Ce que cette comparaison ne prouve pas :** que MIRACraft fait mieux. Aucun test comparatif n'a été
conduit. Les outils référencés évoluent vite.

## 6. Ce qui est prêt à être décidé, et ce qui ne l'est pas

### 6.1 Prêt pour un arbitrage du porteur

| Sujet | Proposition | Risque si non tranché |
|---|---|---|
| Enveloppe d'artefact | `RND-PROP-004` | Les schémas V1 ne peuvent pas être écrits |
| Registre de relations | `RND-PROP-002`, `RND-PROP-006` | L'analyse d'impact n'a pas de base |
| Stockage relationnel (sans base graphe) | `RND-PROP-003` | Le stockage reste indécis |
| Wireframe comme projection | `RND-PROP-010`, `011` | L'éditeur de wireframe sera un dessin |
| Trois opérations d'UI | `RND-PROP-012`, `013` | Le générateur sera monolithique |
| Design system en cinq niveaux | `RND-PROP-015`, `016` | Pas de garantie de cohérence |
| Composants : override déclaré | `RND-PROP-017`, `018` | Les instances divergeront |
| Prototype borné et isolé | `RND-PROP-019` à `022` | Risque de sécurité et non-déterminisme |
| Moteur d'impact en quatre calculs | `RND-PROP-030` à `032` | Le différenciateur n'existe pas |
| Handoff en huit sections | `RND-PROP-035` à `037` | Retour aux captures annotées |

### 6.2 Pas prêt à être décidé

| Sujet | Raison | Ce qu'il faudrait |
|---|---|---|
| Éditeur natif ou intégration Penpot | Aucun POC (ADR-026) | Prototype de composition sur 2 écrans |
| Moteur de prototype exact | Trois options non comparées | Banc de test DOM vs statechart |
| Format d'exécution des interactions | Dépend du runtime | POC runtime |
| Extraction de système visuel depuis une référence | Questions de droits non tranchées | Analyse juridique |
| Matrice de classification d'impact | Aucune validation | Corpus de projets |
| Génération de code | Question ouverte `RND-Q-065` | Décision de produit |
| Interopérabilité Figma/Sketch | Aucun POC | Import/aller-retour mesuré |

## 7. Tensions non résolues

Une synthèse honnête doit exposer ce qui ne s'ajuste pas encore.

### 7.1 Richesse du modèle contre charge cognitive

Le modèle à 24 types d'artefacts, 13 relations et 5 couches est puissant et complexe. Rien ne prouve
qu'un non-designer puisse le comprendre. La réponse proposée — trois surfaces de sens, un seul
niveau visible, des jalons plutôt que des versions — est une **hypothèse**, pas un résultat
(`RND-HYP-023`, `RND-HYP-033`).

**Tension réelle :** si le modèle doit être expliqué pour être utilisé, il a échoué.

### 7.2 Déterminisme contre expressivité

Un prototype borné (douze actions, pas de réseau, pas de code) est sûr et reproductible, mais il ne
peut pas montrer certains comportements : intégrations, paiement réel, cas dépendant d'un état
serveur. Les utilisateurs voudront les montrer. La réponse proposée est « un prototype n'est pas une
application », ce qui est juste mais insuffisant comme expérience utilisateur.

**Tension réelle :** où placer la limite, et comment l'expliquer sans décevoir.

### 7.3 Sécurité et génération

Un agent qui produit des exigences, des écrans et des prototypes doit être vérifié à chaque niveau.
Les contrôles déterministes réduisent le risque mais ne couvrent pas les erreurs sémantiques. La
proposition est de rendre ces erreurs visibles (provenance, contenu manquant, questions ouvertes),
pas de les empêcher. C'est un pari sur la transparence.

**Tension réelle :** la transparence exige une lecture attentive que le non-designer ne fournira pas
toujours.

### 7.4 Coût de la vérification

Chaque étude ajoute des contrôles. Si le système exécute trente contrôles à chaque modification, il
devient lent et bruyant. Aucune étude ne quantifie ce coût. C'est une dette de recherche assumée.

**Tension réelle :** la qualité par les contrôles a un prix en latence et en attention.

### 7.5 Un produit, ou deux ?

Les études décrivent à la fois un outil de **conception assistée** (pour qui sait ce qu'il veut) et
un outil de **structuration de pensée produit** (pour qui ne sait pas encore). Ce sont deux
expériences différentes. La proposition de pipeline sert les deux, mais aucune étude ne démontre
qu'un même utilisateur veut les deux.

**Tension réelle :** le périmètre du produit n'est pas encore tranché (`RND-Q-001`, `RND-Q-002`).

## 8. Dette de recherche du domaine

À la fin de ces quatorze études, voici ce qui reste explicitement non prouvé.

| Dette | Nature | Étude qui la traiterait |
|---|---|---|
| Aucune recherche utilisateur réelle | Empirique | Étude à concevoir, hors R&D documentaire |
| Aucun prototype construit | Technique | POC |
| Aucune mesure de performance | Technique | `RND-HYP-011` |
| Aucune évaluation de la charge cognitive | Empirique | `RND-HYP-023` |
| Aucune mesure de la qualité de génération | Empirique | `RND-HYP-012`, `RND-HYP-031` |
| Taxonomie de patterns non établie | Fondamentale | `RND-PD-19` |
| Accessibilité non évaluée en pratique | Empirique | `RND-PD-16` |
| Interopérabilité non testée | Technique | `RND-PD-20` |

## 9. Recommandations pour la suite

1. **Soumettre au porteur** les propositions de la section 6.1 : ce sont elles qui conditionnent
   l'écriture des schémas V1.
2. **Ne pas attendre** la fin des 7 études restantes du Product Design pour ouvrir le Graphic &
   Brand Studio : la priorité 2 de la mission doit démarrer.
3. **Construire un POC de persistance** avant toute décision d'architecture sur le stockage : les
   propositions `RND-PROP-003` et `004` n'ont pas de preuve technique.
4. **Conduire une recherche utilisateur minimale** (5 participants) sur la compréhension du modèle
   avant de figer l'interface : c'est le risque le plus élevé du domaine.
5. **Trancher la question du périmètre produit** (§7.5) avant d'investir dans une expérience unifiée.

## 10. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Pipeline de bout en bout, cinq invariants, architecture de données et d'exécution, différenciation, tensions, dette de recherche. |
