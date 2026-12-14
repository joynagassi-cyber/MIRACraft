# Domaine R&D — Plateforme transverse (`RND-PL`)

**Version :** 1.5 — **Date :** 2026-12-14 — **Statut :** ouvert par `RND-PL-01`, instruit les cinq décisions du programme (`RND-Q-122`, `RND-Q-095`, `RND-Q-121`, `RND-Q-078`, `RND-Q-094`)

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
| [`RND-PL-03`](studies/RND-PL-03-license-policy.md) | [Politique de licences](studies/RND-PL-03-license-policy.md) | Instruit `RND-Q-095` sur le lockfile réel : permissif strict, SBOM à corriger, licence du produit à trancher | Publiée v0.1 |
| [`RND-PL-04`](studies/RND-PL-04-temporal-engine-decision.md) | [Moteur temporel : écrire ou louer](studies/RND-PL-04-temporal-engine-decision.md) | Instruit `RND-Q-121` : aucune brique libre ne satisfait le modèle exigé ; moteur propre en 3 lots, zéro dépendance | Publiée v0.1 |
| [`RND-PL-05`](studies/RND-PL-05-composition-engine-decision.md) | [Moteur de composition : qui coupe la ligne](studies/RND-PL-05-composition-engine-decision.md) | Instruit `RND-Q-078` : S1–S4, briques complètes écartées, moteur de flux propre sur briques MIT étroites | Publiée v0.1 |
| [`RND-PL-06`](studies/RND-PL-06-verification-policy-decision.md) | [Politique de vérification : trois états, et ce qu'on achète](studies/RND-PL-06-verification-policy-decision.md) | Instruit `RND-Q-094` : sept statuts pour quatre émis ; aucun validateur PDF/X libre ; trois états + preuve tierce | Publiée v0.1 |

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
| `RND-Q-127` | Licence du produit MIRACraft lui-même (dépôt public sans LICENSE) | Licence |
| `RND-Q-128` | `khroma` sans licence déclarée : lire ou documenter | Licence |
| `RND-Q-129` | Le lot T1 (arithmétique rationnelle) est-il partagé par les trois studios ou privé à l'Animation ? | Moteur temporel |
| `RND-Q-130` | `harfbuzzjs` : quelles polices embarquer pour le shaping, et à quel poids ? | Composition |
| `RND-Q-131` | Preuve tierce (`verifiedWith`) : quel canal, qui peut la signer ? | Vérification |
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

## 6. Ce que `RND-PL-03` a établi

[FAIT] Relevé sur le dépôt et le lockfile au 2026-12-14 (SRC-075, SRC-076) :

- le dépôt est **public sans aucun fichier LICENSE** (ni champ `license` dans `package.json`, ni dans
  les `Cargo.toml`) : par défaut, tous droits réservés ;
- le lockfile compte **1 408 paquets**, **aucune MPL-2.0 en production** (les 12 sont des dev-deps),
  et **un paquet de production sans licence déclarée** (`khroma` 2.1.0, transitif de `mermaid`) ;
- le script SBOM **ne détecte pas MPL** : son expression copyleft ne le couvre pas, il affiche
  « aucune licence copyleft » alors que son propre rapport en contient 13 ;
- les textes de GSAP, Remotion et tldraw sont **non libres** (licence « no charge », paliers
  commerciaux, licence propre).

[PROPOSITION] Recommandation : **politique permissive stricte** (elle formalise l'existant sans rien
casser), corriger le SBOM, inscrire les 15 dépendances directes dans `THIRD_PARTY_NOTICES.md`.
La licence du **produit** lui-même (`RND-Q-127`) est une décision séparée.

## 7. Ce que `RND-PL-04` a établi

[FAIT] Au 2026-12-14 (SRC-077) : `src/` ne contient **aucun code d'animation** (aucune timeline,
aucun keyframe, aucun `BigInt`) ; aucune brique temporelle n'est installée (`three` seul). Seule
`@theatre/core` (Apache-2.0) offre une timeline sérialisable — **gelée depuis mai 2024** — et son
éditeur `@theatre/studio` est **AGPL-3.0-only**. `motion` et `animejs` (MIT, actifs) n'exposent pas
de modèle temporel.

[PROPOSITION] Écrire un **moteur temporel propre** en trois lots — arithmétique rationnelle, schéma
`TimelineV1`, évaluation pure — **sans aucune dépendance nouvelle** : ~550–800 lignes et ~90 tests
pour satisfaire les critères `RND-AN-06-C01…C08`. GSAP est exclu par `RND-PL-03` ; il n'apporterait
de toute façon ni temps rationnel ni les quatre temps.

## 8. Ce que `RND-PL-05` a établi

[FAIT] Le modèle `GraphicDocumentV1` est en **pages fixes** (objet `text` : `text`, `fontSize`,
rien sur la largeur de bloc, la césure ou les chaînes) ; le gateway FigCraft **refuse l'export
multipage** (une page à la fois) ; **ADR-037 a suspendu FigCraft** ; une seule police est embarquée
(DejaVu sous-ensemblée, 34 780 octets).

[PROPOSITION] La question se décompose en S1 shaping, S2 coupure, S3 pagination, S4 PDF. Les
briques « complètes » sont écartées (`pagedjs` stable 2023 et navigateur, `typst` langage propre,
`weasyprint` Python, `@react-pdf/renderer` React, `@vivliostyle/core` AGPL). Recommandation :
**moteur de flux propre** — S1 `harfbuzzjs` (MIT), S2 `linebreak`+`hypher`, S3 selon `RND-GB-03` ;
S4 hors de ce moteur (`RND-Q-086`).

## 9. Ce que `RND-PL-06` a établi

[FAIT] Le schéma accepte **sept** statuts de contrôle ; `runProductValidation` n'en émet que
**quatre** (`skipped`, `error`, `not_applicable` jamais produits, `partial` jamais produit). Le
troisième état n'existe qu'au niveau du `HandoffPackage.unverified`. Brand et Graphic n'ont aucun
rapport de contrôle. Aucun validateur PDF/X libre n'existe : `veraPDF` (GPLv3+/MPLv2+) valide
PDF/A, PDF/UA et WTPDF, pas PDF/X ; les validateurs PDF/X sont commerciaux.

[PROPOSITION] La politique de vérification est une **règle de représentation** — trois états,
sept statuts réellement émis — et non un achat. Recommandation : trois états purs + **preuve tierce**
(`verifiedWith`), aucun validateur PDF/X intégré par défaut.
