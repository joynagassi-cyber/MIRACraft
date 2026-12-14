# RND-PL-01 — Confrontation recherche ↔ implémentation V1

**Document :** `RND-PL-01`  
**Version :** 0.3  
**Statut :** Étude de recherche — constat, non approbation  
**Date :** 2026-12-14  
**Type :** Étude transverse — audit de réception  
**Domaine :** Plateforme transverse (`RND-PL`)  
**Études liées :** `RND-PD-01`, `RND-PD-06`, `RND-PD-12`, `RND-PD-13`, `RND-PD-14`, `RND-GB-10`, `RND-GB-13`  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **qu'est-ce que la V1 implémentée fait de ce que la recherche a proposé — et qu'est-ce
qu'elle ne fait pas ?**

Le corpus de recherche (42 études, 127 propositions avant cette confrontation) a été écrit **avant**
que la V1 existe. La V1
(`BrandSystemV1`, `GraphicDocumentV1`, `ProductProjectV1`, fusionnée par la PR #8) n'a donc jamais
été confrontée au corpus. C'est le chaînon manquant entre recherche et spécification :

- une proposition que le code **applique déjà** n'a plus à être défendue : il faut la **spécifier**
  pour qu'elle ne soit pas perdue au prochain changement ;
- une proposition que le code **contredit** est un choix d'implémentation à arbitrer ou à corriger ;
- une proposition que le code **ignore** est soit un reste à faire, soit une proposition à retirer.

Cette étude ne juge ni le code, ni l'expérience, ni la qualité créative. Elle mesure un écart.

## 2. Méthode

[FAIT] Lecture statique du code au 2026-12-14, révision `0071ee0` : schémas Zod de
`src/studio/brand-system.ts`, `src/studio/graphic-document.ts`, `src/product-studio/product-model.ts`
(37 schémas), validation et agent dans `src/product-studio/product-agent.ts`, conteneur dans
`src/engines/project.ts`, stockage d'assets dans `src/workspace/asset-store.ts`. Décompte mécanique :
25 fichiers de test, 171 déclarations `test()`.

[LIMITE] **Cette étude lit le code, elle ne l'exécute pas.** Aucun test n'a été lancé. « Absent du
code » signifie « aucune occurrence trouvée par recherche textuelle », pas « impossible à produire ».
Les valeurs d'énumération et les comportements décrits viennent de la lecture des schémas et des
fonctions, pas d'une exécution.

## 3. Ce que la V1 reprend de la recherche

[FAIT] Onze éléments de la recherche se **retrouvent dans le code** — plusieurs partiellement, deux
en écart assumé (provenance absente du visuel, règles stockées sans évaluateur).

| Élément de recherche | Implémentation V1 | État |
|---|---|---|
| `RND-PROP-004` — enveloppe d'artefact versionnée | `revision` + `REVISION_CONFLICT` (stockage) + `STALE` (proposition) | Appliquée, **sans UUIDv7** (§4.1) |
| `RND-PROP-004` — provenance obligatoire | `provenance` sur 29 des 37 schémas produit, 7 valeurs (`user_provided`, `ai_suggestion`…) | **Partielle** : absente des schémas Brand et Graphic (§4.2) |
| `RND-PROP-016` — releases immuables, empreinte | `BrandReleaseSchema` : `immutable: true`, `manifestSha256`, `verifyBrandRelease()` | **Appliquée fidèlement** |
| `RND-PROP-016` — rapport d'impact avant mise à jour | `brandReleaseImpact()` et affichage `mc-brand-impact` | Appliquée |
| `RND-PD-01-C02` — toute référence vise un artefact existant | `validateProductProject()` lève `BROKEN_REFERENCE` (source, nœud, écran, token) | **Appliquée, plus stricte que le critère** |
| `RND-PD-01-C01` — provenance non vide | `validateProductProject()` lève `PROVENANCE` sur observation sans source, critère validé sans preuve | Appliquée |
| `RND-PD-01-C05` — opération d'agent sur révision obsolète rejetée | `acceptProductProposal()` lève `STALE` | Appliquée |
| `RND-PD-13` — conflit de révision | `ProductStore` lève `REVISION_CONFLICT` | Appliquée |
| `RND-PD-14` §4.4 — déclaration de pertes dans le handoff | `HandoffPackageSchema.unverified: string[]`, alimenté par critères non vérifiés et contrôles non `pass` | **Partielle** : liste des non-vérifiés, pas des pertes de transport |
| `RND-PD-12` — impact avant application d'une proposition | `ProductProposal.impact: { created, updated, needsReview, notes }` | **Partielle** : diff par type d'action, sans les cinq classes (`RND-PROP-031`) |
| `RND-PROP-042` — règles de marque dans le schéma | `BrandRuleSchema` (scope, statement, `severity`) présent dans les releases | **Stockées, jamais évaluées** (§4.5) |

[PROPOSITION] Ces onze points montrent que **le corpus n'était pas hors-sol** : le code livré sans lire
la recherche en a retrouvé la méthode. Ils doivent maintenant passer de « proposition » à **exigence
de spécification** : un changement qui casse `manifestSha256`, `verifyBrandRelease` ou
`validateProductProject` est une régression de contrat, pas une refonte.

## 4. Ce que la V1 contredit ou laisse vide

### 4.1 Identifiants : `randomUUID` là où la recherche propose UUIDv7

[FAIT] Les identifiants internes sont produits par `makeId(prefix)` → `crypto.randomUUID()` (UUIDv4),
avec repli `Date.now()` (`src/workspace/model.ts:105`, `src/canvas/model.ts:100`). Les objets racines
portent un identifiant lisible préfixé : `product-<id>`, `brand-<id>`, `val-<révision>`,
`handoff-<révision>`. Le conteneur `.miracraft` exige un `projectId` au format `prj_<id>`
(`src/engines/project.ts:22`).

[PROPOSITION] `RND-PROP-004` demandait un **UUIDv7** (ordonné par le temps) pour que les identifiants
se trient et se paginent sans date séparée. Le code utilise de l'UUIDv4 (aléatoire). Ce n'est pas
forcément à corriger : deux formats coexistent (lisible pour la racine, UUID pour l'interne) et les
tests s'appuient dessus. Ce qui manque, c'est la **règle écrite** qui dit lequel s'applique à quoi.
Question ouverte `RND-Q-123`.

### 4.2 Provenance absente des documents Brand et Graphic

[FAIT] Le mot `provenance` est **absent** de `src/studio/brand-system.ts` et de
`src/studio/graphic-document.ts`. Il est présent dans 29 des 37 schémas de `product-model.ts` et sur
les assets du `asset-store`. Un token, une règle, un objet de canevas, une page Graphic ne portent donc
aucune provenance — seul le `BrandRelease` a une empreinte.

[PROPOSITION] C'est la contradiction la plus directe avec la synthèse de programme, qui a classé la
provenance obligatoire parmi ses **sept invariants** et l'a trouvée dans les trois domaines. En V1,
la provenance couvre le produit et les fichiers, **pas la conception visuelle**. Un token saisi par
un humain et un token suggéré par l'agent sont indiscernables. Même question que `confidence`
(§4.3) : soit l'ajouter, soit assumer par écrit que seul le produit est tracé.

### 4.3 Confiance : la dimension n'existe pas dans le code

[FAIT] Recherche textuelle dans tout `src/` : **zéro occurrence** de `confidence` ou `confiance`.
La provenance a 7 valeurs ; la confiance proposée par `RND-PD-01` (§4.2 — « `stated` / `inferred` /
`unknown` — jamais un score inventé ») n'existe nulle part dans le code.

[PROPOSITION] C'est un écart de fond, pas d'ergonomie. `RND-PD-01` disait que **provenance** (d'où ça
vient) et **confiance** (à quel point c'est affirmé) sont deux questions distinctes. La V1 a gardé la
première et perdu la seconde. **Recommandation** : ajouter `confidence` avec `unknown` par défaut —
sans migration destructive, aucun test ne casse.

### 4.4 Modes de liaison : trois déclarés, un seul nommé, aucun lu

[FAIT] `ADR-038` (actif, validation formelle en attente) définit trois modes de liaison et précise :
« la conception conserve les trois modes. La première implémentation se limite à `pinned` et à
l'application **explicite** d'une nouvelle release ; les modes `follow-latest` et `selective`
restent spécifiés mais sont différés après la V1 ». Le même texte est repris par `RND-PD-06` §5.1,
la spec 53 et le plan V1.

[FAIT] Dans le code, `BrandRefSchema.mode` accepte les trois valeurs dans trois fichiers
(`src/workspace/model.ts:37`, `product-model.ts:410`, `graphic-document.ts:46`). Tous les producteurs
écrivent `mode: 'pinned'`. Surtout, **aucun code ne lit jamais `mode`** : la résolution d'une page se
fait par `brandReleaseId` (`StudioWorkspace.tsx:133,323`), pas par le mode. Un document qui
déclarerait `follow-latest` se comporterait exactement comme un document `pinned`, **sans qu'aucun
message ne le signale**. Aucun test ne couvre `follow-latest` ni `selective`.

[PROPOSITION] L'écart n'est donc pas « le schéma accepte trop » — le schéma suit `ADR-038`, qui
garde les trois modes délibérément. L'écart est que **le runtime ne vérifie pas le mode qu'il
accepte**. Le correctif minimal ne coûte ni migration ni rupture de contrat : à la lecture d'un
document, si `mode !== 'pinned'`, émettre un avertissement explicite (« mode différé, traité comme
`pinned` ») plutôt que de l'ignorer. C'est l'application de `RND-PROP-071` : ce qui n'est pas exécuté
est **déclaré** comme non exécuté, jamais tu. Question ouverte `RND-Q-124` (reformulée).

### 4.5 Règles de marque : stockées, jamais évaluées

[FAIT] `BrandRuleSchema` porte un `severity: info | warning | error`. Or, hors `brand-system.ts`,
**aucun code n'évalue une règle** : `.rules` n'apparaît que dans le snapshot de release. Une règle
`severity: error` dans une release n'a aucun effet sur un document Graphic ou Product.

[PROPOSITION] `RND-PROP-042` demandait des règles « exprimées dans le schéma **et vérifiées
automatiquement** ; une règle non exprimée n'est pas appliquée ». Le code a fait la première moitié,
pas la seconde. Rejoindre la proposition : implémenter un évaluateur (au moins pour
token interdit, contraste, police non autorisée), ou renommer en `guidelines` qui existe déjà sans
sévérité. Aujourd'hui, deux champs se ressemblent et un seul promet quelque chose.

### 4.6 Statuts de contrôle : sept définis par la spec, quatre produits

[FAIT] `ValidationCheckSchema.status` a **7 valeurs** (`pass`, `fail`, `warning`, `inconclusive`,
`not_applicable`, `skipped`, `error`) et `ValidationRun.status` en a 5 (`passed`,
`passed_with_warnings`, `blocked`, `inconclusive`, `partial`). Ce ne sont pas des inventions du code :
la **spec 23 §9.2** (`23-quality-assurance-validation-foundation.md`, statut « Proposition
d'architecture à valider », critère `QAV-004`) définit exactement ces sept états « distincts » et
précise que « `inconclusive`, `skipped` et `error` ne sont jamais assimilés à `pass` ». Le résumé de
run (`§9.3`) définit les cinq états correspondants.

[FAIT] Or `runProductValidation()` ne produit que `pass`, `fail`, `warning`, `inconclusive` pour les
contrôles (4 sur 7), et `blocked`, `inconclusive`, `passed_with_warnings`, `passed` pour le run
(4 sur 5). **`partial`, `not_applicable`, `skipped`, `error` ne sont jamais produits** — `not_applicable`
est seulement lu, par le filtre de `buildHandoffPackage`. Le code antérieur à la spec 23 avait trois
états (c'est le principe de `RND-PROP-071`) ; la spec 23 en a fixé sept ; le runtime en produit quatre.

[PROPOSITION] Il ne s'agit pas de « retirer les statuts morts » — ils sont le contrat cible de la
spec 23. Le runtime V1 n'en implémente qu'une partie, et deux états de la spec ne sont jamais émis :
`error` (contrôle tenté qui échoue — or `runProductValidation` attrape toute exception de structure en
`fail`, jamais en `error`) et `skipped` (contrôle désactivé). Le manque utile à combler est donc
**`error`** : un contrôle qui plante aujourd'hui est compté `fail`, ce qui mélange « la règle est
violée » et « le contrôle n'a pas pu s'exécuter » — précisément ce que la spec 23 `§9.2` interdit
d'assimiler. `not_applicable`, `partial` et `skipped` peuvent rester réservés à des validateurs futurs
sans être du bruit : ils sont dans la spec.

## 5. Ce que la V1 ne fait pas encore

[FAIT] Ces manques sont déclarés par le plan V1 ; cette étude les relie à la recherche.

| Absent de la V1 | Prévu par | Nature |
|---|---|---|
| Operation Bus, agent généralisé | plan V1 §6 ; `RND-AN-11` | Structurel — l'agent reste scripté |
| Exports PNG/SVG/PDF, e2e Playwright | plan V1 §0 | Livraison |
| Isolation entre deux comptes authentifiés | `RND-PD-13`, `RND-PD-01` | Sécurité |
| Handoff en huit sections | `RND-PROP-035` | Le `HandoffPackage` a artefacts, dépendances, non-vérifiés — pas les huit sections |
| Jalons et espace d'exploration | `RND-PROP-033`, `RND-PROP-034` | Aucune occurrence de « jalon » dans `src/` |
| Indice de confiance du tracking | `RND-PROP-108` | Animation — hors V1 |

## 6. Les quatre tensions que la confrontation rend visibles

[PROPOSITION]

1. **L'architecture promet plus que le runtime ne tient — et ne le dit pas.** Les trois modes de
   liaison viennent d'`ADR-038` (différés après la V1), les sept statuts de la spec 23 (`QAV-004`).
   Ces documents sont la cible, pas une erreur du schéma. L'écart est que le runtime **accepte ce
   qu'il n'exécute pas sans le déclarer** : `mode` n'est jamais lu, `error` n'est jamais émis. La
   règle commune des trois domaines (`RND-PROP-071`) s'applique : ce qui n'est pas exécuté est
   déclaré non exécuté, jamais ignoré en silence. Les correctifs ne coûtent ni migration ni rupture
   de contrat.

2. **La recherche a deux dimensions que le code n'a pas : `confidence` et la provenance visuelle.**
   Ce sont les seuls écarts où le code est **en retard sur la recherche sans l'avoir décidé**.

3. **Deux formats d'identifiants existent, pour une bonne raison non écrite.** Lisible à la racine,
   UUID à l'intérieur. Ce n'est pas sale, c'est **non spécifié**.

4. **La V1 a retrouvé la méthode sans la lire.** Onze points communs sans consultation : le corpus
   est **validé par le produit** sur son tronc. Cela ne valide pas les 116 autres propositions — au
   contraire, cela rend plus important de dire ce qui est testé et ce qui ne l'est pas.

## 7. Ce que cette étude ne prouve pas

- Elle ne prouve **aucune** propriété du produit : lecture statique, aucune exécution.
- « Absent de `src/` » veut dire « non trouvé par recherche textuelle », pas « impossible ».
- Elle ne juge ni la qualité créative, ni l'ergonomie, ni la performance.
- La liste des « appliqués » est un constat à révision : certains peuvent l'être partiellement.
- Elle ne remplace pas un audit de conformité : c'est une confrontation, pas une certification.

## 8. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-PL-01-C01` | Un format d'identifiant par nature d'objet, et la règle est écrite | Lire `makeId`, `projectId`, les schémas |
| `RND-PL-01-C02` | `confidence` présent là où `provenance` l'est, ou absence assumée par écrit | Recherche `confidence` dans `src/` |
| `RND-PL-01-C03` | Provenance présente sur les objets de conception visuelle, ou absence assumée | Recherche `provenance` dans `brand-system.ts`, `graphic-document.ts` |
| `RND-PL-01-C04` | Tout `BrandRef.mode` non exécuté produit un avertissement explicite à la lecture, jamais un silence | Test : document `follow-latest` → message |
| `RND-PL-01-C05` | Un contrôle qui échoue à s'exécuter est `error`, jamais `fail` (spec 23 `QAV-005`) | Test : injecter une erreur dans un contrôle |
| `RND-PL-01-C06` | Chaque `BrandRule.severity` a un effet observable sur un validateur | Lecture des validateurs |
| `RND-PL-01-C07` | L'inventaire « appliqué / contredit / absent » est révisé à chaque fusion produit | Revue de changement |

## 9. Questions ouvertes

- `RND-Q-123` : un seul format d'identifiant, ou deux (racine lisible / interne UUIDv7) avec une
  règle écrite ?
- `RND-Q-124` : pour les modes de liaison différés après la V1 : déclarer le non-exécuté à la lecture, ou implémenter ?
- `RND-Q-125` : `confidence` et provenance visuelle — ajouter maintenant (défaut neutre) ou
  reporter après stabilisation du contrat ?

## 10. Recommandation

[PROPOSITION] Trois gestes avant la prochaine tranche de spécification :

1. **Déclarer ce que le runtime n'exécute pas, sans retirer la cible de l'architecture** :
   `ADR-038` garde les trois modes, la spec 23 garde les sept statuts — mais à la lecture d'un
   document, un mode différé est signalé, et un contrôle qui échoue produit `error` (spec 23
   `QAV-005`), pas `fail`. Deux petits changements de code, aucun changement de contrat.
2. **Trancher `confidence` et la provenance visuelle** — les deux seuls écarts où la recherche a
   raison contre le code sans que le code l'ait décidé.
3. **Faire de l'inventaire un réflexe** : cette confrontation est la première d'une série ; elle doit
   être rejouée à chaque fusion produit, tant que le corpus reste une référence.
