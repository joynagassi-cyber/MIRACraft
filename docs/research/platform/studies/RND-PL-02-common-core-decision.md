# RND-PL-02 — Socle commun : modèle unique ou bibliothèque de mécanismes

**Document :** `RND-PL-02`  
**Version :** 0.1  
**Statut :** Étude de recherche — instruction d'une question ouverte, non décision  
**Date :** 2026-12-14  
**Type :** Étude transverse — décision d'architecture  
**Domaine :** Plateforme transverse (`RND-PL`)  
**Études liées :** `RND-PL-01`, `RND-PD-01`, `RND-PD-06`, `RND-PD-13`, `RND-GB-10`  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à `RND-Q-122`, posée par la synthèse de programme : **le socle commun aux trois studios
doit-il être un modèle unique (même schéma) ou une bibliothèque de mécanismes partagés avec des
schémas distincts par studio ?**

La synthèse de programme avait écrit : « la première option est plus cohérente, la seconde plus
réaliste ». Cette étude instruit la question **sur les trois documents réels** (`BrandSystemV1`,
`GraphicDocumentV1`, `ProductProjectV1`) — elle ne l'aurait pas pu la veille de leur livraison.

Hors périmètre : les documents futurs (Animation n'existe pas en V1), le stockage Supabase.

## 2. Les trois racines comparées

[FAIT] Relevé des champs de premier niveau des trois schémas Zod au 2026-12-14 (`0071ee0` puis
`2e387a0`).

| Champ | `BrandSystemV1` | `GraphicDocumentV1` | `ProductProjectV1` |
|---|---|---|---|
| `schema` | `miracraft.brand/1` | `miracraft.graphic/1` | `miracraft.product/1` |
| `id` | oui | oui | oui |
| titre | `name` | `title` | `title` |
| `revision` | `int ≥ 0` | `int ≥ 1` | `int ≥ 1` |
| `createdAt` | oui | **non** | **non** |
| `updatedAt` | oui | oui | oui |
| lien Brand | natif (`currentReleaseId`) | `brand` (objet copié) + `brandRef` par page | `brandRef` au niveau projet |
| corps | tokens, assets, rules, guidelines, releases | pages, objects | 20+ collections |

[FAIT] Trois formats d'identifiants coexistent : `id` plafonné à 120 caractères dans
`brand-system.ts` (schéma) contre 160 dans les deux autres ; les identifiants de racine sont
littéraux (`brand-<projet>`, `product-<projet>`, `page-…`, `val-<révision>`), pas des UUIDv7.

[FAIT] Les trois schémas ne partagent aucun code de validation : chacun définit sa propre constante
`id`, ses propres messages, son propre type d'erreur : `BrandSystemError` (5 codes),
`ProductModelError` (3), `ProductStoreError` (3), `ProductProposalError` (2) ; Graphic n'a aucune
classe d'erreur propre hors Zod. `canonicalJson` est importé par deux sur
trois (`brand-system.ts`, `product-model.ts`) ; `graphic-document.ts` ne l'importe pas.

[FAIT] Les trois racines ont des cycles de vie différents : `BrandSystemV1` porte des **releases
immuables** (`immutable: true`, `manifestSha256`) ; `GraphicDocument` est un document édité en place
avec un journal de snapshots externe (`revision-store.ts`, CAS sur SHA-256) ; `ProductProjectV1`
porte sa propre révision vérifiée à la sauvegarde (`REVISION_CONFLICT`).

## 3. Ce qui rend le modèle unique attirant

[PROPOSITION] Un schéma `DocumentV1` commun — `{ schema, id, title, revision, createdAt, updatedAt,
brandRef }` — est séduisant :

- un seul schéma à versionner, une seule migration ;
- une enveloppe commune pour le stockage, la corbeille, l'historique, la recherche ;
- les trois documents sont **déjà à 7 champs communs ou presque** (le tableau §2) ;
- sans enveloppe commune, chaque nouveau champ transverse (droits, tenant, provenance, contexte)
  doit être ajouté trois fois — et l'expérience de `RND-PL-01` montre que `provenance` n'a été
  ajoutée qu'à un seul des trois.

## 4. Ce qui le déconseille

[FAIT] Trois faits tirés du code et de l'architecture :

1. **Les champs portent la même lettre et pas le même sens.** `revision` n'est pas la même chose
   dans les trois : pour Brand, c'est le numéro de point de sauvegarde qui déclenche la prochaine
   release (`brand-release-<version>-<revision+1>`) ; pour Product, c'est le contrôle optimiste
   validé au CAS ; pour Graphic, c'est un entier du document que le journal externe double par un
   SHA-256 canonique. Un schéma unique les fusionnerait sous un nom unique — et rendrait le CAS
   impossible à raisonner.

2. **ADR-038 dit l'inverse explicitement** : « Brand et Graphic partagent les composants d'édition
   pas le modèle de document. […] Les modèles métier restent distincts (`BrandSystemV1`,
   `GraphicDocumentV1`). » Un `DocumentV1` commun contredirait une décision d'architecture active.

3. **Les documents évoluent à des rythmes différents.** Brand a des releases (format immuable,
   migration lourde) ; Graphic est en `v1` avec des pages et objets ; Product en est à sa première
   version avec 20 collections. Un schéma unique les marierait : toute évolution d'un champ commun
   deviendrait une migration des trois — et une évolution de Product (le plus mouvant) forcerait
   Brand et Graphic.

## 5. La troisième voie : enveloppe minimale + mécanismes partagés

[PROPOSITION] Une lecture stricte de la question (`RND-Q-122`) présente deux options. Le code en
montre une troisième : **un socle fait de mécanismes partagés, pas de schémas partagés**. Ce qui est
commun ne vit pas dans un type « Document » mais dans des **fonctions** et une **enveloppe d'identité
minimale**.

| Mécanisme partagé | État actuel dans le code | Ce qu'il faudrait |
|---|---|---|
| Identité | 3 formats d'`id`, 2 plafonds (120 / 160) | une fonction `newId(prefix)` unique |
| Sérialisation canonique | `canonicalJson` importé par 2 documents sur 3 | un module commun, utilisé par les 3 |
| Empreinte | `manifestSha256` (Brand), SHA-256 du document (Graphic), SHA-256 de sauvegarde (Product) | même fonction `hashDocument(doc)` |
| Erreurs | 4 classes (`BrandSystemError` 5 codes, `ProductModelError` 3, `ProductStoreError` 3, `ProductProposalError` 2), vocabulaire différent | un enum de codes partagé (`INVALID`, `CONFLICT`, `BROKEN_REFERENCE`, `PROVENANCE`, …) |
| `schema` + version | 3 valeurs `miracraft.*` cohérentes | rien à faire : c'est déjà le bon motif |
| Lien Brand | `brand` (copie), `brandRef` (référence), `currentReleaseId` | `brandRef` partout, la copie Graphic disparaît |
| `provenance` | produit seulement | mécanisme partagé, présent ou absent explicitement par document |

[PROPOSITION] C'est le **socle de plateforme** dont parlait la synthèse de programme, réalisé sans
toucher aux schémas métier : une petite bibliothèque (`socle/`) qui ne connaît aucun des trois
documents et que les trois importent.

## 6. Vérification : ce que l'on perdrait sans enveloppe commune

[QUESTION] Deux opérations transverses n'ont aujourd'hui aucune enveloppe commune :

- **l'export de tout un projet** (Brand + Graphic + Product ensemble) : il faut connaître les trois
  schémas ;
- **la recherche et le renommage** dans l'espace de travail : impossible sans lire le titre sous
  trois noms différents (`name`, `title`, `title`).

[PROPOSITION] L'enveloppe minimale — `schema`, `id`, `title`, `revision`, `updatedAt` — reste utile
**comme contrat de stockage**, pas comme schéma de contenu. C'est exactement ce que fait un dossier
de documents : tous ont une fiche, aucun n'a le même contenu.

## 7. Ce que cette étude recommande

[PROPOSITION] **Ni modèle unique, ni schémas isolés : un socle de mécanismes + une fiche d'identité
minimale.**

1. **Écrire le socle** (`socle/`) : `newId`, `hashDocument`, `canonicalJson` réexporté, enum de
   codes d'erreur, schéma `DocumentHeader` minimal ; **aucun des trois documents ne change de
   forme**.
2. **Aligner `title`** : Brand conserve `name` pour la compatibilité, ou le schéma accepte les deux
   — décision à prendre dans la même passe.
3. **Faire de `brandRef` la seule référence** : Graphic garde aujourd'hui un objet `brand` copié
   (brief, palette, typographie, `releaseId`) **en plus** du `brandRef` par page — deux sources pour
   la même marque. Le `brandRef` existe déjà sur les pages Graphic ; c'est la copie `brand` qui reste
   à traiter (compatibilité de lecture, puis retrait).

C'est la réponse réaliste à `RND-Q-122` : *bibliothèque de mécanismes*, pas modèle unique — mais
avec une enveloppe d'identité commune que la question ne prévoyait pas.

## 8. Ce que cette étude ne prouve pas

- Lecture statique : aucun test exécuté.
- Elle ne compte pas les coûts d'une migration de `brand` vers `brandRef` dans Graphic.
- Elle ne juge pas les documents futurs : Animation n'existe pas en V1 et pourrait déplacer la
  réponse (le temps n'est pas modélisable de la même façon).

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-PL-02-C01` | Les trois documents importent un même module d'identité et de hachage | Import dans les 3 fichiers |
| `RND-PL-02-C02` | Un enum de codes d'erreur commun remplace les trois listes locales | Littéral commun aux 3 |
| `RND-PL-02-C03` | Aucun des trois schémas métier n'a été fusionné dans un `DocumentV1` | Lecture des trois schémas |
| `RND-PL-02-C04` | `title` est lisible sous un seul nom dans l'espace de travail | Recherche `name`/`title` |

## 10. Questions ouvertes

- `RND-Q-122` — **instruite, pas tranchée** : la réponse recommandée est « bibliothèque de
  mécanismes + enveloppe minimale ». La décision reste au porteur.
- `RND-Q-126` (nouvelle) : `BrandSystemV1.name` et `title` des deux autres doivent-ils être unifiés,
  ou l'écart est-il assumé ?
