# RND-PD-03 — Information Architecture, User Journey et User Flow Engineering

**Document :** `RND-PD-03`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude d'architecture de l'information et de modélisation des parcours  
**Domaine :** Product Design Studio (`RND-PD`)  
**Étude précédente :** `01-workflow-professionnel.md` (phase C)  
**Études liées :** `RND-PD-01`, `RND-PD-02`, `RND-PD-04` (à venir)  
**Sources :** voir [`registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Cette étude répond à trois questions liées mais distinctes :

1. **Comment organiser les contenus et les tâches d'un produit** pour qu'il soit compréhensible et
   navigable (Information Architecture) ?
2. **Comment représenter l'expérience dans le temps**, y compris hors du produit (User Journey) ?
3. **Comment modéliser un chemin d'interaction exécutable** avec conditions, états et transitions
   (User Flow), de façon à alimenter un prototype ?

La confusion entre ces trois artefacts est l'erreur la plus fréquente dans les outils qui prétendent
« générer un parcours ». Cette étude établit une séparation stricte.

Hors périmètre : le rendu visuel des diagrammes, le format natif des écrans (`RND-PD-05`), le moteur
d'exécution de prototype (`RND-PD-08`).

## 2. Faits et pratiques établis

[PRATIQUE] **NN/g** distingue le *user journey* (plus global, dans le temps et à travers les canaux,
souvent hors produit) du *user flow* (plus granulaire, centré sur une tâche à l'intérieur du
produit) (SRC-053). Les deux ne se substituent pas.

[PRATIQUE] Un **sitemap** est une projection hiérarchique des vues ou pages. Il ne décrit ni les
tâches, ni les contenus, ni les conditions. Le réduire à l'architecture de l'information est une
confusion répandue.

[FAIT] **SCXML** (W3C, 2015, SRC-008) définit une sémantique de machines à états hiérarchiques, avec
états, transitions, événements, gardes et actions. Il constitue une référence normative pour
décrire un comportement d'interface exécutable. Son adoption navigateur est faible, mais sa
sémantique est celle qu'implémente XState (SRC-036).

[FAIT] **XState v5** fournit des statecharts exécutables en JavaScript, avec acteurs, guards,
états hiérarchiques et parallèles (SRC-036). C'est une bibliothèque d'exécution, pas un langage
d'auteur pour non-technicien.

[FAIT] **Gherkin / Cucumber** (SRC-037) fournit une syntaxe Given/When/Then lisible et outillée,
utilisée pour les critères d'acceptation exécutables. Elle décrit des scénarios, pas des
comportements conditionnels complexes.

[FAIT] PostgreSQL ne fournit pas de requête de graphe standard aujourd'hui (SRC-013) : le stockage
des parcours suit le modèle relationnel de `RND-PD-01`.

## 3. Information Architecture : au-delà du sitemap

### 3.1 Le problème

Un sitemap répond à « quelles pages existent ? ». Il ne répond pas à :

- quel contenu est nécessaire pour accomplir une tâche ;
- quel contenu est un objet métier et quel contenu est une vue ;
- quel contenu est partagé entre plusieurs vues ;
- comment un utilisateur trouve un contenu qu'il ne sait pas nommer.

Un agent qui génère des écrans à partir d'un simple arbre de pages produira une navigation
plausible et une architecture fausse.

### 3.2 Proposition : un graphe à trois natures de nœuds

[PROPOSITION] L'Information Architecture de MIRACraft est un **graphe** contenant trois natures de
nœuds, explicitement typées :

| Nature | Exemple | Propriété |
|---|---|---|
| **Objet métier** | Réservation, Annonce, Utilisateur | Possède des champs et des états |
| **Collection** | Liste des réservations, Résultats de recherche | Possède des filtres, un tri, une pagination |
| **Tâche** | Annuler une réservation, Publier une annonce | Possède un objectif et un cas d'usage |

Et trois natures d'arêtes :

| Arête | Sens | Exemple |
|---|---|---|
| `exposes` | vue → objet/collection | La page détail expose une Réservation |
| `enables` | vue → tâche | Le détail de réservation permet « Annuler » |
| `navigates_to` | vue → vue | Accueil → Recherche |

Le **sitemap devient une projection** : il liste les vues et leurs liens hiérarchiques. Il est
calculé, pas saisi.

### 3.3 Conséquence pratique

Cette structure permet à l'agent de répondre à des questions qu'un arbre de pages ne permet pas :

- « Quelles tâches sont accessibles depuis cet écran ? »
- « Quel objet métier est exposé par trois vues différentes ? »
- « Quelle tâche n'est atteignable par aucune vue ? » (orphelin fonctionnel)
- « Quel contenu est requis par ce formulaire mais n'est défini nulle part ? »

La dernière question est celle qui évite les écrans incohérents : un formulaire de réservation
demande une adresse, mais le modèle de données ne définit pas l'adresse.

## 4. User Journey : un artefact de compréhension, pas de navigation

### 4.1 Définition retenue

[PROPOSITION] Un journey est une séquence d'**étapes d'expérience**, chacune comportant :

- le contexte (où, quand, avec qui) ;
- l'action de la personne ;
- ce qu'elle pense ou ressent, **si et seulement si** c'est une donnée collectée ;
- les points de friction observés ;
- les points de contact (produit ou hors produit) ;
- les opportunités.

### 4.2 Règle anti-invention

C'est le point où la plupart des produits d'IA fabriquent de la fausse recherche. Un journey généré
doit distinguer :

| Statut de l'étape | Affichage attendu |
|---|---|
| Observée (entretien, observation) | Référence à la source et à la date |
| Fournie par l'utilisateur | « déclaré par vous » |
| Hypothèse | « à vérifier », sans émotion inventée |
| Suggestion d'agent | « proposition », visuellement distincte |

[PROPOSITION] **Une étape de journey ne peut pas contenir d'émotion ou de citation sans source.**
C'est une contrainte de schéma, pas une recommandation éditoriale.

### 4.3 Ce qu'un journey n'est pas

- Ce n'est pas un user flow : il peut traverser des canaux et des moments hors produit.
- Ce n'est pas un persona : il peut être réalisé sans persona, et un persona sans journey n'apporte
  pas de décision.
- Ce n'est pas un livrable décoratif : chaque friction doit pouvoir générer une opportunité, donc
  un besoin, donc une exigence.

[PROPOSITION] L'arête `derived_from` doit relier un besoin à l'étape de journey et à l'observation
qui l'ont motivé. Sans cette chaîne, un journey est une illustration.

## 5. User Flow : nœuds typés, conditions, transitions

### 5.1 Le modèle

[PROPOSITION] Un flow est un graphe orienté dont les nœuds sont typés. Six types suffisent pour
couvrir la grande majorité des parcours produit :

| Type de nœud | Rôle | Propriétés |
|---|---|---|
| `start` | Point d'entrée | Déclencheur |
| `screen` | Écran / vue | Référence à l'écran, état attendu |
| `decision` | Branchement | Condition sur données ou règle métier |
| `action` | Action système | Effet observable |
| `wait` | Attente d'un événement externe | Délai ou événement |
| `end` | Terminaison | Succès ou échec explicite |

Arêtes : `triggers` (action utilisateur), `guards` (condition), `on_success`, `on_error`.

Chaque nœud `screen` **référence un état d'écran nommé**, pas seulement un écran. C'est ce qui
permet de distinguer « Détail de réservation — état normal » de « Détail — état annulé, sans action
possible ».

### 5.2 Exemple

```jsonc
{
  "id": "FLOW-012",
  "title": "Annuler une réservation",
  "realizes": ["UC-014"],
  "entry": "N-START",
  "nodes": [
    { "id": "N-START", "kind": "start", "trigger": "depuis le détail d'une réservation" },
    { "id": "N-1", "kind": "screen", "screen": "SCR-020", "state": "confirmed" },
    { "id": "N-2", "kind": "decision", "rule": "BR-008" },
    { "id": "N-3", "kind": "screen", "screen": "SCR-021", "state": "confirm_dialog" },
    { "id": "N-4", "kind": "action", "effect": "release_slot + notify_host" },
    { "id": "N-5", "kind": "screen", "screen": "SCR-020", "state": "cancelled" },
    { "id": "N-ERR", "kind": "screen", "screen": "SCR-022", "state": "error_too_late" }
  ],
  "edges": [
    { "from": "N-START", "to": "N-1" },
    { "from": "N-1", "to": "N-2", "trigger": "tente d'annuler" },
    { "from": "N-2", "to": "N-3", "guard": "allowed" },
    { "from": "N-2", "to": "N-ERR", "guard": "too_late" },
    { "from": "N-3", "to": "N-4", "trigger": "confirme" },
    { "from": "N-3", "to": "N-1", "trigger": "annule la confirmation" },
    { "from": "N-4", "to": "N-5" }
  ]
}
```

### 5.3 Propriétés qui découlent du modèle

Un flow correctement typé rend possible des contrôles **déterministes** :

| Contrôle | Ce qui est détecté |
|---|---|
| Atteignabilité | Un nœud non atteignable depuis `start` |
| Terminaison | Un chemin sans `end` |
| États manquants | Un écran référencé sans état nommé défini |
| Règle orpheline | Une décision sans règle métier associée |
| Branche morte | Une décision dont une sortie mène nulle part |
| Cas d'usage non couvert | Un cas d'usage sans flow qui le réalise |
| État d'erreur absent | Une action système sans chemin `on_error` |

Ces sept contrôles valent plus, pour la qualité perçue, que n'importe quelle génération
« intelligente » d'écrans. Ils doivent être exécutés à chaque modification.

## 6. Journey, flow et tâche : la règle de séparation des trois niveaux

[PROPOSITION] Trois niveaux, trois artefacts, trois propriétaires :

| Niveau | Artefact | Question | Granularité | Variable de temps |
|---|---|---|---|---|
| Expérience | `journey` | Que vit la personne ? | Étapes | Jours, semaines |
| Tâche | `useCase` + `flow` | Comment accomplit-elle une intention ? | Nœuds | Minutes |
| Interaction | `screenState` + `interaction` | Que se passe-t-il à ce clic ? | Événements | Millisecondes |

Confondre les niveaux produit trois pathologies connues :

- un journey réduit à une suite d'écrans (perte du hors-produit) ;
- un flow qui décrit des émotions (perte de l'exécutabilité) ;
- un prototype qui prétend représenter l'expérience (surinterprétation des tests).

## 7. Format d'exécution des flows

Trois options examinées :

| Option | Avantages | Inconvénients |
|---|---|---|
| **Format propriétaire JSON** | Contrôle total, validation, génération, lisibilité | Aucune interopérabilité, sémantique à définir et à tester |
| **SCXML** | Norme W3C, sémantique complète | Peu d'outils, format verbeux, héritage XML |
| **XState** | Exécutable immédiatement, typé, écosystème JS | Modèle de l'outil, versionnage rapide, dépendance |

[PROPOSITION] Retenir un **format propriétaire JSON comme source de vérité**, avec un
**compilateur vers un exécutable** (XState ou interpréteur interne). Le format propriétaire reste
indépendant de la bibliothèque, ce qui permet de changer de runtime sans migrer les projets des
utilisateurs.

C'est la même logique que celle appliquée à tous les documents natifs par le corpus v1.7 : le
modèle MIRACraft possède, l'outil exécute.

[QUESTION] `RND-Q-032` : format d'exécution final à trancher avant le prototype runtime.

## 8. Couverture : prouver qu'un flux couvre un cas d'usage

[PROPOSITION] Un cas d'usage de niveau B déclare un scénario principal et des extensions. Chaque
extension doit correspondre à au moins un chemin du flow. Le contrôle est simple :

```text
pour chaque extension E du cas d'usage :
  exiger un chemin dans le flow dont la condition correspond à E.condition
sinon : signaler « extension non couverte »
```

Inversement, chaque branche `decision` du flow doit être justifiée par une règle métier ou une
extension. Une décision sans justification est une invention de l'agent et doit être signalée.

Ce double contrôle — couverture et justification — est ce qui empêche un agent de produire un flow
plausible mais faux. [QUESTION] `RND-Q-033`.

## 9. Ce que cette étude change par rapport au dossier v0.1

| Point | Dossier v0.1 | Cette étude |
|---|---|---|
| Architecture de l'information | « sitemap, navigation model » | Graphe à trois natures de nœuds ; sitemap comme projection |
| Journey | Mentionné comme livrable | Artefact de compréhension, interdit d'émotion non sourcée |
| Flow | « FlowNode / FlowEdge » génériques | Six types de nœuds fermés, états nommés, contrôles déterministes |
| Formats | Non traité | Propriétaire JSON + compilation vers runtime |

## 10. Critères vérifiables

| ID | Critère | Méthode |
|---|---|---|
| `RND-PD-03-C01` | Tout flow possède au moins un `start` et un `end` atteignable | Validation de graphe |
| `RND-PD-03-C02` | Tout nœud `decision` référence une règle métier ou une extension de cas d'usage | Validation de schéma |
| `RND-PD-03-C03` | Tout nœud `screen` référence un état d'écran défini | Validation de schéma |
| `RND-PD-03-C04` | Toute extension d'un cas d'usage de niveau B a un chemin correspondant | Rapport de couverture |
| `RND-PD-03-C05` | Aucune étape de journey ne contient d'émotion ou de citation sans source | Validation de schéma |
| `RND-PD-03-C06` | Toute vue de l'architecture d'information expose un objet, une collection ou une tâche | Validation de graphe |
| `RND-PD-03-C07` | Le sitemap est calculé depuis le graphe, jamais saisi séparément | Inspectation de l'implémentation |

## 11. Ce que cette étude ne prouve pas

- Aucun flow n'a été construit, exécuté ou testé.
- Les sept contrôles n'ont pas été implémentés ; leur coût est estimé, pas mesuré.
- La supériorité du graphe d'information sur le sitemap n'est pas démontrée (`RND-HYP-015`).
- La traduction flow → prototype n'est pas testée (`RND-HYP-016`).
- Aucun utilisateur n'a manipulé ces artefacts.

## 12. Questions ouvertes

`RND-Q-030`, `RND-Q-031`, `RND-Q-032`, `RND-Q-033`.

## 13. Recommandation

[PROPOSITION] Séparer journey, flow et interaction comme trois artefacts ; fermer la liste des types
de nœuds à six ; exiger des états d'écran nommés ; exécuter les sept contrôles déterministes à
chaque modification. Retenir un format propriétaire et compiler vers le runtime.

## 14. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Graphe d'information, journey sourcé, flow typé, contrôles de couverture. |
