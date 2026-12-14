# Domaine R&D — Plateforme transverse (`RND-PL`)

**Version :** 1.1 — **Date :** 2026-12-14 — **Statut :** ouvert par `RND-PL-01`, instruit `RND-Q-122`

Le domaine transverse porte ce qui ne se décide dans aucun studio isolé : socle de données commun,
identifiants, provenance, confiance, orchestration d'agents, performance, coût, sécurité — et la
**relation entre le corpus de recherche et le produit réellement implémenté**.

## 1. Documents du domaine

### 1.1 Synthèses de programme (à la racine de `docs/research/`)

| Document | Rôle |
|---|---|
| [`PROGRAM-SYNTHESIS-v0.1.md`](../PROGRAM-SYNTHESIS-v0.1.md) | Comparaison des trois studios : ce qui est commun, ce qui ne l'est pas, les cinq décisions à trancher |
| [`INDEX.md`](../INDEX.md) | Carte de navigation du corpus |

### 1.2 Études publiées

| ID | Titre | Sujet | Statut |
|---|---|---|---|
| [`RND-PL-01`](studies/RND-PL-01-research-to-implementation.md) | [Confrontation recherche ↔ implémentation V1](studies/RND-PL-01-research-to-implementation.md) | Ce que la V1 applique, contredit ou ignore du corpus ; 4 tensions | Publiée v0.2 |
| [`RND-PL-02`](studies/RND-PL-02-common-core-decision.md) | [Socle commun : modèle unique ou bibliothèque de mécanismes](studies/RND-PL-02-common-core-decision.md) | Instruit `RND-Q-122` sur les trois documents réels : bibliothèque de mécanismes + enveloppe minimale | Publiée v0.1 |

## 2. Ce que `RND-PL-01` a établi

[FAIT] Lecture statique du code de la V1 au 2026-12-14 (révision `0071ee0`, PR #8) :

- **11 éléments de la recherche se retrouvent dans le code**, dont plusieurs partiellement — ainsi le
  rapport d'impact avant application,
  la déclaration des non-vérifiés dans le handoff, le rejet des références brisées, les releases
  immuables à empreinte.
- **6 écarts** : identifiants UUIDv4 au lieu d'UUIDv7 ; provenance absente des documents Brand et
  Graphic ; `confidence` absente de tout `src/` ; `BrandRef.mode` accepté mais jamais lu (trois modes
  déclarés, aucun consulté) ; règles de marque à sévérité jamais évaluées ; quatre statuts de
  contrôle produits sur les sept de la spec 23, dont `error` jamais émis.
- **4 tensions**, dont la principale : **l'architecture promet plus que le runtime ne tient — et ne
  le dit pas**. Les trois modes viennent d'`ADR-038` (différés après la V1), les sept statuts de la
  spec 23 (`QAV-004`) : le schéma suit la cible. L'écart est que le runtime accepte ce qu'il
  n'exécute pas sans le déclarer.

[PROPOSITION] Recommandation principale : **déclarer ce que le runtime n'exécute pas** sans retirer
la cible de l'architecture (un mode différé signalé à la lecture ; un contrôle qui échoue produit
`error`, jamais `fail` per spec 23 `QAV-005`), puis trancher les deux seuls écarts où la recherche a
raison contre le code sans que celui-ci l'ait décidé (`confidence`, provenance visuelle).

## 3. Questions ouvertes du domaine

| ID | Question | Sujet |
|---|---|---|
| `RND-Q-122` | Socle : modèle unique ou bibliothèque de mécanismes ? — **instruite par `RND-PL-02`** (réponse recommandée : bibliothèque + enveloppe minimale) | Architecture de programme |
| `RND-Q-123` | Un format d'identifiant ou deux, avec règle écrite ? | Identifiants |
| `RND-Q-126` | `name` (Brand) vs `title` (Graphic, Product) : unifier ou assumer ? | Enveloppe commune |
| `RND-Q-124` | Modes différés (ADR-038) : déclarer le non-exécuté à la lecture, ou implémenter ? | Contrat |
| `RND-Q-125` | `confidence` et provenance visuelle : maintenant ou après ? | Contrat |

## 4. Méthode des études `RND-PL`

Une étude `RND-PL` ne choisit pas à la place des domaines. Elle **relit** ce qui a été décidé dans
les trois domaines et **le confronte** à ce qui existe (le code, les registres, les autres études).
Elle produit des constats vérifiables et des questions, pas des architectures.

Une confrontation statique ne prouve rien sur l'exécution : elle dit ce que le code **déclare**, pas
ce qu'il **fait**. La limite est écrite dans chaque étude (§7 de `RND-PL-01`).

## 5. Ce que `RND-PL-02` a établi

[FAIT] Comparaison des trois racines (`BrandSystemV1`, `GraphicDocumentV1`, `ProductProjectV1`) :
7 champs communs ou presque, mais —

- `revision` **n'a pas le même sens** dans les trois (numéro de release Brand, contrôle optimiste
  Product, entier doublé d'un SHA-256 canonique Graphic) ;
- `ADR-038` **interdit de fusionner** les modèles métier : « passent les composants d'édition, pas
  le modèle de document » ;
- les rythmes d'évolution diffèrent (Product bouge le plus vite).

[PROPOSITION] Ni modèle unique, ni schémas isolés : **bibliothèque de mécanismes partagés**
(identité, hachage canonique, codes d'erreur) **+ enveloppe d'identité minimale** (`schema`, `id`,
`title`, `revision`, `updatedAt`). Le schéma métier de chacun reste intact.
