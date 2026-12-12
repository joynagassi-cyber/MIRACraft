# RND-PD-01 — Product Modeling & Product Experience Graph

**Document :** `RND-PD-01`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude de modélisation produit  
**Domaine :** Product Design Studio (`RND-PD`)  
**Remplace :** ne remplace pas `03-product-experience-graph.md` ; l'approfondit et le corrige  
**Étude précédente :** `03-product-experience-graph.md` (dossier v0.1)  
**Études liées :** `RND-PD-02`, `RND-PD-03`  
**Sources :** voir [`registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Cette étude répond à une question précise : **quel modèle de données permet à MIRACraft de garder
un projet produit cohérent, traçable et éditable lorsque les exigences, les parcours, les écrans et
les tests évoluent ?**

Elle traite :

- l'unité de base du modèle (l'artefact et son enveloppe) ;
- les couches du modèle et pourquoi elles ne doivent pas être fusionnées ;
- les types d'artefacts et le registre des relations ;
- les identifiants, versions et statuts ;
- les stratégies de stockage réalistes ;
- la synchronisation entre édition visuelle et modèle.

Elle ne traite **pas** :

- le format précis des exigences (→ `RND-PD-02`) ;
- le modèle des flux et de l'architecture d'information (→ `RND-PD-03`) ;
- le format natif des écrans et des composants (→ `RND-PD-06`, `RND-PD-07`) ;
- la collaboration temps réel et les conflits (question ouverte `RND-Q-014`).

## 2. Ce que dit le dossier v0.1 et ce qu'il ne dit pas

Le dossier d'origine posait correctement le problème : éviter que « le HTML exporté » devienne la
source de vérité d'un projet dont les exigences ont été perdues. Il proposait quatre modèles
(Product, UX, Design, Runtime) et une liste initiale d'artefacts et de relations.

**Ce qu'il établit solidement :**

- les quatre couches sont distinctes et doivent rester reliées [FAIT interne au dossier] ;
- la régénération globale est dangereuse ; l'impact doit être calculé [PRATIQUE cohérente avec la
  littérature sur la traçabilité] ;
- JSON + JSON Schema est une base d'échange raisonnable [SRC-016].

**Ce qu'il laisse ouvert ou inexact :**

1. Il ne définit **aucune enveloppe commune** : chaque type d'artefact est décrit séparément, sans
   socle d'identité partagé. C'est le principal manque.
2. Il envisage une base graphe « à justifier » sans vérifier sa disponibilité réelle dans la stack
   retenue.
3. Il ne traite pas le **versionnement sémantique d'un contenu éditorial**, seulement un champ
   `version: 3`.
4. Il ne dit pas comment un artefact réfère un autre artefact **qui n'existe pas encore** (cas
   fréquent : un écran pointe vers un composant à créer).
5. Il mélange provenance de recherche et provenance d'artefact.

## 3. Faits vérifiés utiles à la décision

| Fait | Source | Conséquence pour le modèle |
|---|---|---|
| ISO/IEC/IEEE 29148 définit le contenu informatif attendu d'une spécification d'exigences et leur traçabilité, sans imposer une structure de stockage | SRC-001 | Le modèle doit porter les informations de traçabilité, pas un format de document |
| INCOSE GtWR v4 distingue caractéristiques d'un **énoncé** et d'un **ensemble** | SRC-002 | Le modèle doit permettre de valider un artefact isolé **et** un ensemble cohérent |
| Les exigences SysML v2 ont un métamodèle normalisé et une sérialisation JSON publiée | SRC-006 | Un précédent existe ; mais SysML est un langage d'ingénierie système, pas un modèle produit grand public |
| ReqIF échange des objets d'exigence et des relations typées entre outils | SRC-007 | L'idée de relation typée et d'attribut extensible est éprouvée en industrie |
| ISO/IEC 39075 (GQL) est publié, mais PostgreSQL n'expose ni GQL ni SQL/PGQ dans ses versions 18 et 19 | SRC-011, SRC-012, SRC-013 | Une traversée de graphe doit être réalisée en SQL applicatif ou externalisée ; ne pas parier sur un moteur graphe intégré |
| RFC 9562 définit UUIDv7, ordonnable dans le temps | SRC-014 | Identifiants adaptés à des index B-tree sans fragmentation majeure |
| SemVer exige une API publique déclarée et un contenu immuable par version | SRC-015 | Applicable aux **schémas** et aux **releases**, pas au contenu éditorial en cours d'édition |
| Schema.org, C2PA, PROV-O définissent des modèles de provenance | déjà au registre v1.7 | La provenance a des modèles éprouvés ; on peut s'en inspirer sans adopter RDF |

## 4. Proposition : l'artefact est l'unité atomique

### 4.1 Principe

[PROPOSITION] Tout ce qu'un projet produit contient de significatif est un **artefact** : une unité
identifiée, typée, versionnée, dotée d'une provenance et insérable dans un graphe de relations.

Un artefact n'est **pas** un fichier. Le fichier est une représentation. Un écran, une exigence, un
scénario de test, un token de design, une décision sont des artefacts. Une image importée est une
**ressource**, pas un artefact de conception : elle est référencée par un artefact asset.

### 4.2 Enveloppe commune

[PROPOSITION] Tous les artefacts partagent la même enveloppe. C'est ce qui rend l'impact, la
traçabilité et l'audit réalisables sans code spécifique par type.

```jsonc
{
  "id": "uuid-v7",                   // stable, jamais réutilisé
  "type": "requirement",             // discriminant du schéma métier
  "schemaVersion": "1.0.0",          // version du schéma, pas du contenu
  "projectId": "uuid-v7",
  "tenantId": "uuid-v7",
  "revision": 7,                     // incrément à chaque mutation acceptée
  "status": "approved",              // draft|review|approved|deprecated|superseded
  "provenance": {
    "kind": "human_decision",         // user_input|source_extract|observation|hypothesis|human_decision|agent_suggestion
    "sourceRefs": ["SRC-0xx"],
    "confidence": "stated"            // stated|inferred|unknown — jamais un score inventé
  },
  "createdAt": "2026-12-12T10:00:00Z",
  "updatedAt": "2026-12-12T11:30:00Z",
  "createdBy": { "kind": "user", "id": "..." },
  "updatedBy": { "kind": "agent", "id": "product-modeler", "runId": "..." },
  "labels": ["onboarding"],
  "content": { /* schéma propre au type */ }
}
```

Points de conception :

- **`schemaVersion` séparé de `revision`.** Le premier décrit la forme ; le second décrit
  l'historique. Les confondre rend toute migration impossible.
- **`provenance.kind` est obligatoire**, y compris pour un artefact créé par un agent. C'est la
  garantie anti-hallucination du dossier v0.1, rendue structurelle plutôt que déclarative.
- **`confidence` n'est jamais un pourcentage arbitraire.** Trois états suffisent ; un score serait
  une fausse précision.
- **`status` est un cycle de vie**, pas un booléen approuvé/non approuvé.

### 4.3 Quatre couches, avec des frontières nettes

| Couche | Question à laquelle elle répond | Artefacts | Ne contient jamais |
|---|---|---|---|
| **Product** | Que devons-nous construire et pourquoi ? | Brief, objectif, acteur, besoin, exigence, règle métier, contrainte | Mise en page, couleur, état d'écran |
| **Experience** | Comment l'utilisateur accomplit-il ses tâches ? | Journey, information architecture, flow, cas d'usage, état, transition | Pixels, composants, tokens |
| **Design** | Quelle forme visuelle et quelle structure réutilisable ? | Écran, layout, composant, variante, token, pattern | Règles métier, conditions de flux |
| **Execution** | Que se passe-t-il quand on exécute ? | Route, interaction, binding de données, mock, animation, session de test | Vérité produit |

[PROPOSITION] Une **cinquième couche transverse** est nécessaire, absente du dossier v0.1 : la
couche **Preuve** (evidence). Elle contient sources, observations, insights, décisions. Sans elle,
la provenance est un champ texte, pas un graphe vérifiable.

### 4.4 Conséquence : la règle des trois représentations

[PROPOSITION] Un même écran peut exister sous trois formes, et le système doit dire laquelle il
montre :

1. **modèle** (arbre de composants et contraintes, sans pixels) ;
2. **rendu** (le DOM ou le canvas produit à partir du modèle) ;
3. **export** (HTML autonome, PDF, capture).

Un export n'est jamais la source de vérité. La maquette visuelle n'est jamais la source de vérité.
Le modèle l'est. C'est exactement l'inverse de la pratique de la plupart des outils de génération
par IA, qui produisent du code et le considèrent comme l'artefact.

## 5. Registre des types d'artefacts (V1 candidate)

[PROPOSITION] Liste **fermée pour la V1**, extensible par version de schéma. Chaque type doit
justifier son existence par un besoin de décision, de validation ou de traçabilité.

| Famille | Type | Rôle | Justification |
|---|---|---|---|
| Preuve | `source` | Document, page, entretien, donnée externe | Traçabilité |
| Preuve | `observation` | Ce qui a été vu, entendu, mesuré | Base factuelle |
| Preuve | `insight` | Interprétation d'observations | Décision produit |
| Preuve | `decision` | Arbitrage humain avec justification | Historique |
| Produit | `brief` | Problème, objectifs, contraintes | Cadrage |
| Produit | `actor` | Rôle ou système interagissant | Cas d'usage |
| Produit | `need` | Résultat recherché sans solution | Anti-solutionnisme |
| Produit | `requirement` | Obligation vérifiable | Construction et test |
| Produit | `businessRule` | Contrainte ou dérivation du domaine | Cohérence métier |
| Produit | `acceptanceCriterion` | Condition observable de satisfaction | Vérification |
| Expérience | `journey` | Expérience dans le temps | Compréhension |
| Expérience | `informationArchitecture` | Contenus, catégories, tâches | Navigation |
| Expérience | `useCase` | Comportement attendu du système | Spécification |
| Expérience | `flow` | Chemin de tâche | Navigation et prototype |
| Expérience | `screenState` | État nommé d'un écran | Cas limites |
| Design | `screen` | Structure d'un écran | Composition |
| Design | `component` | Définition réutilisable | Cohérence |
| Design | `token` | Valeur de design nommée | Marque et thème |
| Design | `pattern` | Assemblage récurrent | Réutilisation |
| Exécution | `prototype` | Configuration d'exécution | Test |
| Exécution | `testScenario` | Tâche à faire exécuter | Validation |
| Test | `testSession` | Session réalisée | Preuve de validation |
| Test | `issue` | Problème constaté | Itération |
| Test | `revision` | Changement accepté | Historique |

**Ce qui n'est volontairement pas un artefact en V1 :** un pixel, un calque, une ligne de texte,
une police, une image. Ce sont des propriétés de ressources ou de composants. Les ériger en
artefacts ferait exploser le graphe et rendrait l'impact illisible — c'est la leçon des modèles de
scène qu'il faut garder dans le moteur, pas dans le graphe produit.

## 6. Registre des relations

[PROPOSITION] Les arêtes sont **typées, orientées et datées**. Une arête non typée est une
dette : elle empêche l'analyse d'impact de dire *pourquoi* un artefact dépend d'un autre.

| Relation | Source → Cible | Sémantique | Effet sur l'impact |
|---|---|---|---|
| `derived_from` | artefact → artefact | Créé à partir de | Descendant |
| `satisfies` | exigence/écran → besoin | Répond au besoin | Ascendant |
| `realizes` | flow/screen → cas d'usage | Met en œuvre | Ascendant |
| `specifies` | exigence → cas d'usage | Précise le comportement | Descendant |
| `validates` | critère/test → exigence | Vérifie | Ascendant |
| `tests` | scénario → cas d'usage/flow | Exerce | Ascendant |
| `uses` | écran → composant | Instancie | Descendant |
| `styled_by` | écran/composant → token | Consomme | Descendant |
| `supports` | observation → insight | Étaye | Ascendant |
| `contradicts` | observation → insight/exigence | Réfute | **Alerte** |
| `supersedes` | artefact → artefact | Remplace | Historique |
| `blocks` | artefact → artefact | Empêche l'avancement | **Blocage** |
| `depends_on` | artefact → décision/ressource | Dépend d'un tiers | Descendant |

Règles :

1. **Pas d'arête `related` générique.** Elle est pratique et inutile : on ne peut rien en déduire.
2. Une arête vers un artefact inexistant est **interdite**. Il faut une **référence pendante
   explicite** (`pendingRef` avec type attendu) traitée comme un état d'erreur visible.
3. `contradicts` et `blocks` sont des arêtes d'**alerte** : elles ne sont jamais propagées
   silencieusement, elles sont remontées à l'utilisateur.

## 7. Chaîne de traçabilité exigée

[PROPOSITION] Une exigence approuvée sans chemin vers une preuve est un signal de risque, pas une
erreur fatale. Le système doit pouvoir afficher cette chaîne :

```text
source ──supports──▶ observation ──supports──▶ insight
                                              │
                                              ▼ derived_from
need ──satisfies──◀── requirement ──specifies──▶ useCase
                          │                        │
                          ▼ validates               ▼ realizes
                    acceptanceCriterion            flow
                                                    │
                                                    ▼ uses
                                                  screen ──uses──▶ component
                                                    │                │
                                                    ▼ tests          ▼ styled_by
                                              testScenario          token
```

Cette chaîne est **le produit différenciant réel**. Aucun outil grand public consulté ne permet
d'afficher, pour un écran donné, l'ensemble des preuves et des décisions qui l'ont produit.

## 8. Stockage : ce que l'on peut réellement construire

### 8.1 Constat technique

[FAIT] PostgreSQL 18 et 19 ne fournissent pas SQL/PGQ, et GQL n'est pas proposé par le moteur
hébergé retenu (SRC-013). Une base graphe séparée (Neo4j, Memgraph) ajouterait un système à
exploiter, à sauvegarder et à sécuriser, pour un volume initial de l'ordre de quelques dizaines de
milliers d'artefacts par organisation.

### 8.2 Proposition

[PROPOSITION] Trois tables suffisent pour porter le graphe :

```sql
-- 1. L'artefact et son enveloppe
create table artifact (
  id            uuid primary key,
  tenant_id     uuid not null,
  project_id    uuid not null,
  type          text not null,
  schema_version text not null,
  revision      integer not null default 0,
  status        text not null,
  provenance_kind text not null,
  content       jsonb not null,
  search        tsvector generated always as (to_tsvector('french', coalesce(content->>'title',''))) stored,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- 2. L'arête typée
create table artifact_edge (
  id          uuid primary key,
  tenant_id   uuid not null,
  project_id  uuid not null,
  src_id      uuid not null references artifact(id) on delete cascade,
  dst_id      uuid not null references artifact(id) on delete cascade,
  relation    text not null,
  created_at  timestamptz not null default now(),
  unique (src_id, dst_id, relation)
);

-- 3. La révision immuable (journal)
create table artifact_revision (
  artifact_id uuid not null references artifact(id) on delete cascade,
  revision    integer not null,
  content     jsonb not null,
  author_kind text not null,
  author_id   text,
  created_at  timestamptz not null default now(),
  primary key (artifact_id, revision)
);
```

Traversée : une requête récursive (`WITH RECURSIVE`) bornée par profondeur. Pour un impact à
profondeur 3 dans un projet de 5 000 artefacts, c'est un coût négligeable en lecture indexée. La
question `RND-HYP-011` fixe le seuil à mesurer.

### 8.3 Ce que ce choix coûte et rapporte

| Avantage | Coût |
|---|---|
| Un seul système à exploiter, sauvegarder, sécuriser | Pas de requêtes de graphe riches |
| Transactions ACID avec l'identité et les permissions existantes | La traversée doit être écrite et testée à la main |
| RLS applicable sur chaque table | Les requêtes récursives doivent être bornées pour éviter les explosions |
| Migration de schéma outillée | Aucun standard de requête (pas de GQL) : verrouillage applicatif |

[QUESTION] `RND-Q-013` : si un jour le volume ou les requêtes l'exigent, l'extraction vers un
moteur graphe est possible car le modèle reste un property graph standard. Ce choix n'est pas
irréversible.

## 9. Versionnement et cycle de vie

[PROPOSITION] Trois niveaux distincts, souvent confondus :

| Niveau | Quoi | Mécanisme |
|---|---|---|
| **Révision** | Modification d'un artefact | `revision` incrémentée, ligne immuable dans `artifact_revision` |
| **Version de schéma** | Forme du contenu d'un type | `schemaVersion`, migration outillée, compatibilité ascendante testée |
| **Release** | Ensemble publié et figé (ex. : package de handoff, Brand System) | SemVer [SRC-015], contenu immuable |

Le statut suit un cycle de vie explicite :

```text
draft ──▶ review ──▶ approved ──▶ superseded
  ▲          │            │
  └──────────┘            └──▶ deprecated
```

Règles :

- une modification d'un artefact `approved` crée une nouvelle révision en `review` ; elle
  n'écrase pas l'approbation précédente ;
- un artefact `superseded` reste consultable et lié à son remplaçant ;
- **aucune suppression physique** d'un artefact approuvé ; seuls les brouillons peuvent l'être.

## 10. Synchronisation entre édition directe et modèle

C'est le point le plus fragile de toute architecture de ce type, et le dossier v0.1 le reconnaît
sans le résoudre.

[PROPOSITION] Trois règles, dans cet ordre :

1. **Le modèle est propriétaire de la sémantique ; le rendu est propriétaire de la géométrie
   fine.** Déplacer une boîte de 3 px n'est pas un changement d'exigence. Renommer une action
   « Réserver » en « Payer » est un changement de modèle.
2. **Toute mutation passe par une opération typée** (voir `03-operation-system.md` de la baseline).
   Aucun agent, aucun éditeur ne réécrit un document entier. C'est déjà la règle du corpus v1.7.
3. **Les opérations sont sérialisées dans un journal** ; l'état est une projection. Cela prépare
   la collaboration et rend le débogage possible.

Ce qui reste ouvert : la granularité de l'opération. Une opération « changer le texte d'un bouton »
et une opération « changer l'action d'un bouton » n'ont pas le même impact. La première est
cosmétique, la seconde peut invalider un flow. [QUESTION] `RND-Q-010`.

## 11. Concurrence humain / agent

[PROPOSITION] Ni verrou global, ni fusion automatique aveugle.

- Un agent travaille sur un **plan d'opérations proposé**, jamais appliqué dans le dos de
  l'utilisateur.
- Si l'utilisateur modifie un artefact entre-temps, la proposition est **réévaluée contre la
  nouvelle révision** ; si elle ne s'applique plus, elle est rejetée avec explication.
- Verrouillage optimiste par `revision` : une écriture qui ne correspond pas à la révision attendue
  échoue explicitement.

C'est simple, prévisible et suffisant tant que l'édition simultanée n'est pas un besoin validé. Un
CRDT (Yjs, Automerge, Loro — SRC-032 à 034) est une option si la collaboration en temps réel
devient centrale, mais il **change le modèle de mutation** et n'est pas compatible avec un journal
d'opérations métier lisible. [QUESTION] `RND-Q-014`.

## 12. Critères vérifiables de la proposition

Ces critères décrivent ce que la proposition devrait permettre ; ils ne sont **pas** des preuves de
réalisation.

| ID | Critère | Méthode de vérification |
|---|---|---|
| `RND-PD-01-C01` | Tout artefact possède une enveloppe conforme et une provenance non vide | Validation de schéma sur 100 % des artefacts d'un projet de test |
| `RND-PD-01-C02` | Toute arête référence deux artefacts existants et une relation du registre fermé | Contrainte de base + test de contrat |
| `RND-PD-01-C03` | Une exigence approuvée peut afficher le chemin complet jusqu'à au moins une source ou une décision | Test fonctionnel sur un projet de référence |
| `RND-PD-01-C04` | Modifier une exigence approuvée produit une analyse d'impact listant les artefacts dépendants sans les altérer | Scénario de modification instrumenté |
| `RND-PD-01-C05` | Une opération d'agent sur une révision obsolète est rejetée avec un message explicite | Test de concurrence |
| `RND-PD-01-C06` | Un artefact `superseded` reste consultable et lié à son remplaçant | Test d'historique |
| `RND-PD-01-C07` | La traversée d'impact à profondeur 3 reste sous un budget fixé sur un projet de 5 000 artefacts | Mesure de performance |
| `RND-PD-01-C08` | Aucun artefact ne peut avoir une provenance `agent_suggestion` présentée comme `observation` | Contrainte de validation et test |

## 13. Ce que cette étude ne prouve pas

- Aucun prototype n'a été construit ; le schéma SQL est illustratif.
- Aucune mesure de performance n'a été faite ; `RND-HYP-011` reste non testée.
- La granularité des opérations n'est pas résolue.
- Le comportement du modèle face à 50 000 artefacts et à des traversées profondes n'est pas connu.
- L'adéquation du modèle pour un non-designer n'a pas été testée : c'est `RND-HYP-013`.

## 14. Questions ouvertes issues de cette étude

Toutes sont inscrites au registre : `RND-Q-010`, `RND-Q-012`, `RND-Q-013`, `RND-Q-014`,
`RND-Q-015`, `RND-Q-016`.

## 15. Recommandation

[PROPOSITION] Adopter l'enveloppe d'artefact et le registre de relations comme **base de discussion
des schémas V1**, et conditionner leur validation à trois preuves :

1. un prototype de persistance avec 5 000 artefacts et les requêtes d'impact ;
2. un test de compréhension auprès de trois non-designers ;
3. une clarification par le porteur du produit de la frontière exigence / règle métier
   (`RND-Q-021`).

## 16. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Proposition d'enveloppe, de registre d'artefacts et d'arêtes, de stockage relationnel, de versionnement et de synchronisation. |
