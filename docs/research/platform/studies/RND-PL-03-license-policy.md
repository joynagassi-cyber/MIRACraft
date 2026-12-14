# RND-PL-03 — Politique de licences : ce que le dépôt contient réellement

**Document :** `RND-PL-03`  
**Version :** 0.1  
**Statut :** Étude de recherche — instruction de `RND-Q-095`, non décision  
**Date :** 2026-12-14  
**Type :** Étude transverse — conformité et dépendances  
**Domaine :** Plateforme transverse (`RND-PL`)  
**Études liées :** `RND-GB-14`, `RND-AN-14`, `RND-PL-01`  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à `RND-Q-095` — la **décision n° 1** de la synthèse de programme, celle qui conditionne les
décisions 3 et 4 : **quelle politique de licences pour le produit ?**

La synthèse de programme recommandait de trancher celle-ci d'abord « parce qu'elle détermine quelles
briques existent ». Les études `RND-GB-14` et `RND-AN-14` avaient relevé les licences **dans les
métadonnées npm** et posé la question. Cette étude la reprend sur ce que le dépôt contient
réellement, et sur les trois textes de licence des briques qui ont fait débat.

Hors périmètre : les avis juridiques (aucun juriste n'a été consulté) ; les licences des contenus
produits par l'utilisateur (→ `RND-GB-04` polices, spec 41).

## 2. Ce que le dépôt déclare sur lui-même

[FAIT] Le dépôt GitHub `joynagassi-cyber/MIRACraft` est **public** (vérifié : `isPrivate: false`).
Au 2026-12-14 :

- **aucun fichier `LICENSE`** à la racine ;
- **aucun champ `license`** dans `package.json` (`private: true`, `miracraft@0.2.0`) ;
- **aucune licence** dans les `Cargo.toml` des deux crates (`mira-engine-figcraft`,
  `mira-engine-figcraft-wasm`, tous deux `publish = false`) ;
- `THIRD_PARTY_NOTICES.md` existe mais ne couvre que **3 entrées** (Grida, `@xmldom/xmldom`, les
  catalogues distants) sur 1 408 paquets du lockfile.

[PROPOSITION] C'est le premier fait de la politique : **un dépôt public sans licence n'est pas
open source**. Par défaut, tous droits réservés — personne n'a le droit de l'utiliser, de le
modifier ou de le redistribuer, sauf autorisation. Ce n'est pas un détail administratif : c'est la
première question que pose un utilisateur ou un employeur avant d'utiliser le code.

## 3. Ce que contient le lockfile

[FAIT] Relevé sur `package-lock.json` au 2026-12-14 (1 408 paquets : 1 180 en production,
228 en développement) (SRC-075) :

| Licence | Production (1 180) | Total (1 408) |
|---|---|---|
| MIT | 1 060 | 1 229 |
| ISC | 50 | 59 |
| Apache-2.0 | 40 | 61 |
| BSD-3-Clause | 18 | 20 |
| BSD-2-Clause | 5 | 11 |
| 0BSD, Unlicense | 2 | 7 |
| `(MPL-2.0 OR Apache-2.0)` | 1 | 1 |
| `(Apache-2.0 AND BSD-3-Clause)` | 1 | 1 |
| `(AFL-2.1 OR BSD-3-Clause)` | 1 | 1 |
| `MIT AND ISC AND BSD-3-Clause` | 1 | 1 |
| **aucune licence déclarée** | **1** | **1** |
| MPL-2.0 pur (dont lightningcss ×12) | **0 en production** | 12 (tous en dev) |
| Dev seulement : BlueOak-1.0.0, Python-2.0, CC-BY-4.0 | — | 4 (2 + 1 + 1) |

Trois faits qui comptent :

1. **Le produit ne dépend d'aucun MPL-2.0 pur en production.** Les 12 paquets MPL-2.0 du lockfile sont
   tous des dépendances de développement (les binaires `lightningcss` de Vite). Le seul paquet
   production « copyleft » est `dompurify` 3.5.0, déclaré **`(MPL-2.0 OR Apache-2.0)`** : on peut
   choisir Apache-2.0, donc il ne pose pas de question. Il tire de `mermaid` ← `streamdown` ←
   `@copilotkit/react-core`.
2. **Un paquet de production n'a aucune licence déclarée** : `khroma` 2.1.0, tiré par `mermaid`.
   Aucun champ `license` dans npm, ni dans GitHub. C'est le seul paquet dont on **ne sait pas** la
   licence sans lire son code. Nombre de ses usages : aucun directement dans `src/` — il est
   transitif.
3. **Le script SBOM ne voit pas ce qui n'est pas GPL.** `scripts/sbom.mjs` détecte le copyleft avec
   l'expression `/^(A?GPL|LGPL|SSPL|CC-BY-(NC|SA)|OSL|EPL)/i` : elle **ne couvre pas `MPL`**. Le
   script affiche « Aucune licence copyleft détectée » alors que le SBOM lui-même contient
   13 occurrences de MPL-2.0.

[PROPOSITION] Le point 3 est une correction de code, sans débat de politique : ajouter `MPL` à
l'expression du script. Il aurait signalé les 12 paquets dev — ce qui est mieux que de les taire.

## 4. Les trois textes qui font débat

[FAIT] Lecture des textes (archive npm du paquet, pas la métadonnée du registre) le 2026-12-14
(SRC-076) :

| Paquet | Ce que dit le texte | Statut pour un produit distribué |
|---|---|---|
| **GSAP** 3.15.1 | « Standard 'no charge' license » (lien gsap.com) ; le tarball npm **ne contient aucun fichier de licence**, ni sur GitHub (pas de `LICENSE` à la racine du dépôt) | **Non open source.** Usage gratuit conditionné, pas un droit de distribuer un produit |
| **Remotion** 4.0.549 | Licence **à deux paliers** : gratuit pour un particulier, une association, une entreprise de ≤ 3 salariés, ou une évaluation ; **licence payante** au-delà pour une entreprise à but lucratif ; interdiction de vendre un dérivé | **Non libre.** Ce n'est pas « SEE LICENSE » : c'est un modèle commercial explicite par taille |
| **tldraw** 5.7.0 | « This code is licensed under the tldraw license » + lien ; conditions de watermark et d'usage commercial | **Non libre.** À lire avant tout usage |

[PROPOSITION] Ces trois briques sont **écartées par la politique permissive** — et cela coûte :
`RND-AN-14` avait noté que GSAP est « la timeline la plus adaptée » et que Remotion est lié à React.
Le coût de la rigueur est un moteur temporel à écrire (→ `RND-Q-121`).

## 5. Les trois options, chiffrées

[PROPOSITION] Trois politiques possibles, chacune avec un prix :

| Politique | Ce qu'elle accepte | Ce qu'elle coûte | Effet sur les décisions 3 et 4 |
|---|---|---|---|
| **A — Permissif strict** | MIT, ISC, Apache-2.0, BSD, 0BSD, Unlicense | GSAP, Remotion, tldraw, tous les MPL écartés | Moteur temporel propre obligatoire (`RND-Q-121` → propre) ; HarfBuzz MIT acceptable ; `satori` (MPL) écarté → moteur de composition propre (`RND-Q-078`) |
| **B — Permissif + MPL-2.0 ciblé** | A + MPL-2.0 (copyleft *de fichier*) | Charge de publier les modifications des fichiers MPL modifiés | `satori`, `@resvg/resvg-js`, `axe-core` utilisables ; moteur de composition toujours à écrire (MPL ne donne pas de moteur de flux multipage) |
| **C — Cas par cas, y compris commercial** | Tout, avec une décision écrite par brique | Contrats, seuils de chiffre d'affaires, risque de retrait de licence | GSAP et Remotion deviennent possibles ; la politique n'est plus une règle automatique |

[PROPOSITION] **La politique A est celle qui correspond à ce que le produit est déjà.** Le lockfile
ne contient aucune MPL-2.0 en production (§3), et le code livré n'utilise ni GSAP, ni Remotion, ni
tldraw. Choisir A **formalise** une situation de fait et ne casse rien. Choisir B ouvre `satori`
et `resvg` : utile pour la génération PDF mais **ne résout pas** la question du moteur de flux
(`RND-Q-078`), qui reste à écrire dans les trois cas.

## 6. Ce que « politique de licences » ne règle pas

[FAIT] Deux questions séparées tombent souvent dans le même seau :

- **la licence du produit MIRACraft** (§2) : ce n'est pas une politique de dépendances, c'est le
  choix de ce que le propriétaire concède sur son propre code ;
- **la licence de la GPL de Blender** (`RND-Q-111`) : elle ne concerne pas une bibliothèque importée
  mais un moteur orchestré en ligne de commande — politique distincte (proposition `RND-PROP-126`).

[PROPOSITION] Les trois relèvent du même arbitrage mais de décisions différentes. La politique de
dépendances (sections 3–5) peut être tranchée seule ; la licence du produit et le régime de Blender
attendent chacun leur décision.

## 7. Ce que cette étude recommande

[PROPOSITION]

1. **Trancher la politique A (permissif strict)** en règle par défaut pour toute dépendance
   distribuée dans le produit ; accepter `dompurify` par son choix Apache-2.0 (c'est déjà le cas).
2. **Corriger le script SBOM** (`scripts/sbom.mjs`) : ajouter `MPL` à l'expression copyleft, et
   faire échouer sur toute licence **inconnue** (`khroma` aujourd'hui).
3. **Résoudre la licence inconnue de `khroma`** : lire son texte, ou documenter que c'est un
   transitif d'un outil de rendu Markdown non utilisé dans `src/`.
4. **Écrire une « fiche de brique »** avant toute adoption : nom, version, licence lue dans le
   texte, décision. `THIRD_PARTY_NOTICES.md` en porte déjà 3 sur 1 408 — le reste du lockfile
   non plus n'a pas à être nominatif, mais les **dépendances directes** (15 en production) doivent y
   être.
5. **Séparer la licence du produit** (§2) : libre, ou tous droits réservés — c'est une décision du
   propriétaire, hors de cette étude.

## 8. Ce que cette étude ne prouve pas

- Aucun avis juridique : lecture des textes, sans interprétation d'un juriste.
- `khroma` n'a toujours pas de licence connue (§7.3).
- Les licences des **contenus** (polices, icônes) ne sont pas traitées ici.
- Le relevé est daté : toute licence peut changer au prochain `npm update`.

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-PL-03-C01` | `scripts/sbom.mjs` signale tout paquet MPL et toute licence inconnue | Lancer `npm run sbom` sur le lockfile actuel |
| `RND-PL-03-C02` | Aucune dépendance de production sans licence déclarée, ou dérogation écrite | Lecture du lockfile |
| `RND-PL-03-C03` | Toute dépendance directe figure dans `THIRD_PARTY_NOTICES.md` | Revue des `dependencies` |
| `RND-PL-03-C04` | Aucune brique GSAP/Remotion/tldraw n'entre dans `package.json` sous politique A | Revue de dépendances |

## 10. Questions ouvertes

- `RND-Q-095` — **instruite** : quatre options chiffrées ; recommandation A. La décision reste au
  porteur.
- `RND-Q-127` (nouvelle) : quelle **licence du produit MIRACraft lui-même** ? Aujourd'hui aucune
  n'est déclarée sur un dépôt public.
- `RND-Q-128` (nouvelle) : `khroma` et les licences inconnues — lire et trancher, ou accepter un
  transitif non distribué ?
