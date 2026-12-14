# RND-PL-06 — Politique de vérification : trois états, et ce qu'on achète

**Document :** `RND-PL-06`  
**Version :** 0.1  
**Statut :** Étude de recherche — instruction de `RND-Q-094`, non décision  
**Date :** 2026-12-14  
**Type :** Étude transverse — politique de vérification et dépendances  
**Domaine :** Plateforme transverse (`RND-PL`)  
**Études liées :** `RND-GB-13`, `RND-AN-13`, `RND-PD-14`, `RND-PL-01`, `RND-PL-03`  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à `RND-Q-094` — la **décision n° 5** de la synthèse de programme : **faut-il intégrer un
validateur PDF/X (ou appeler un service) pour passer de « déclaré » à « vérifié », et à quel
coût ?**

La synthèse de programme l'avait rangée sous le titre « politique de vérification (trois états) »,
parce que les trois états — **conforme / non conforme / non vérifié** — sont apparus séparément dans
trois domaines (`RND-PD-14`, `RND-GB-13`, `RND-AN-13`). La question, prise au pied de la lettre, ne
parle que de PDF/X ; prise comme décision de programme, elle demande **ce que le produit a le droit
d'affirmer, et ce qu'il faut payer pour pouvoir en dire plus**.

Hors périmètre : le choix de l'écrivain PDF (`RND-Q-086`), le détail des contrôles prépresse
(`RND-GB-13`), la qualité typographique (`RND-GB-04`).

## 2. Ce que les trois domaines demandent déjà

[FAIT] `RND-GB-13` pose la troisième position de confiance — « vérifier et déclarer » — et exige
« que chaque contrôle ait trois états : conforme, non conforme, non vérifié » (`RND-GB-13-C02`),
qu'aucun export n'affirme une conformité non vérifiée (`RND-GB-13-C01`) et que le rapport d'export
soit versionné (`RND-GB-13-C04`). `RND-AN-13` utilise le champ `verifiedWith` pour un export validé
par un outil externe : `null` signifie « produit mais non vérifié » (`RND-AN-13-C02`). La spec 23
§9.2 définit **sept statuts de contrôle** (`pass`, `fail`, `warning`, `inconclusive`,
`not_applicable`, `skipped`, `error`) et pose `QAV-004` (les sept sont distincts) et `QAV-005`
(`error`, `inconclusive`, `skipped` ne sont jamais présentés comme `pass`).

[PROPOSITION] La politique de vérification **existe déjà dans le corpus** : c'est une règle de
représentation, pas un achat. La seule partie qui coûte quelque chose est de **faire passer un
contrôle de « non vérifié » à « vérifié »** — et c'est exactement là que la question PDF/X mord.

## 3. Ce que le code fait réellement des trois états

[FAIT] Relevé dans `src/` au 2026-12-14 (`126f28f`) :

- `ValidationCheckSchema.status` accepte **les sept statuts** de la spec 23
  (`src/product-studio/product-model.ts:318`) ; `ValidationRunSchema.status` accepte
  `passed`, `passed_with_warnings`, `blocked`, `inconclusive`, **`partial`** (l.329) ;
- mais `runProductValidation` (`src/product-studio/product-agent.ts:655–712`) n'émet, en littéral,
  que **quatre statuts** : `pass`, `fail`, `warning`, `inconclusive` ; **`skipped`, `error` et
  `not_applicable` ne sont jamais produits**, et `partial` n'est jamais produit — l'agrégation
  *teste* pourtant `error` et `skipped` sans qu'aucun contrôle ne les génère ;
- `AcceptanceCriterionSchema.status` porte pour sa part `unverified`, `verified`, `failed`,
  `inconclusive` (`product-model.ts:83`) ;
- `HandoffPackage.unverified` (`product-model.ts:364`) est un tableau de chaînes : il collecte les
  critères non `verified` et les contrôles ni `pass` ni `not_applicable`. **C'est là que le
  troisième état est réellement porté.**
- `src/` ne contient **aucune occurrence de PDF/X** ; et seule la chaîne `product-studio` exécute
  une validation (`runProductValidation`) : **Brand et Graphic n'ont aucun rapport de contrôle**.

[PROPOSITION] Le schéma déclare sept états ; le runtime en produit quatre. Le troisième état existe
**au niveau du handoff**, pas encore au niveau de l'export Graphic. C'est l'écart déjà relevé par
`RND-PL-01` (§4.6), et c'est le premier chantier de la décision 5 — **avant** toute question de
validateur externe.

## 4. Le validateur PDF/X existe-t-il ?

[FAIT] `veraPDF`, le validateur libre de référence du PDF Association, est dual-licencié
**GPLv3+ / MPLv2+**, écrit en Java ; il couvre **PDF/A-1 à 4, PDF/UA-1/2 et WTPDF 1.0**, et n'a
**aucun profil PDF/X** (SRC-079). Les suites de préflight qui valident véritablement PDF/X
(`callas pdfToolbox`, `Acrobat Preflight`, `Enfocus PitStop`) sont **commerciales**. Un contrôle
PDF/X « maison » ne couvre qu'une partie du standard : une issue publique du projet *mpdf* documente
qu'une politique veraPDF ne voit qu'une fraction des règles PDF/X-4 et que « rien n'est passé par
un vrai préflight ».

[PROPOSITION] Trois conséquences directes :

1. **Il n'existe pas de validateur PDF/X libre à intégrer.** La branche « intégrer un validateur »
   de `RND-Q-094` n'a pas de réponse libre — soit un service commercial, soit rien.
2. **veraPDF ne répond pas à la question posée** : il valide PDF/A et PDF/UA (archivage,
   accessibilité), pas l'impression PDF/X. Il serait utile pour une politique d'archivage, pas pour
   le prépresse. Sa licence GPLv3+/MPLv2+ le place, au mieux, en **processus externe** orchestré —
   pas en bibliothèque intégrée (même raisonnement que Blender, `RND-PL-03`).
3. **« Vérifié » sur PDF/X = preflight commercial ou rapport d'imprimeur.** Il n'y a pas de
   troisième voie gratuite.

## 5. Les options, chiffrées

| Option | Ce qu'elle donne | Coût | Couvre PDF/X ? |
|---|---|---|---|
| **A — Trois états purs, sans validateur externe** | rapports honnêtes : conforme / non conforme / non vérifié ; ce qui est contrôlable est contrôlé, le reste est déclaré | **zéro dépendance, zéro licence** | non — mais ne prétend rien |
| **B — Intégrer veraPDF** | validation PDF/A et PDF/UA | processus Java externe ; licence GPLv3+/MPLv2+ (orchestration seulement) | **non** (aucun profil PDF/X) |
| **C — Service de préflight commercial** | passe « déclaré » → « vérifié » sur PDF/X | licence ou API payante ; contrat, quotas, disponibilité | **oui** |
| **D — Rapport externe fourni par l'utilisateur** | l'imprimeur ou l'utilisateur téléverse un rapport (preflight, callas, Acrobat) ; il devient une **preuve** attachée à l'export | zéro licence ; coût de saisie et de confiance | **oui, preuve tierce** |

[PROPOSITION] L'option D est déjà esquissée par `RND-GB-13` (« permettre à l'utilisateur de
téléverser un rapport de contrôle pour compléter ») et par le `verifiedWith` de `RND-AN-13`. Elle
**donne le troisième état sans rien acheter** : l'export reste « non vérifié » jusqu'à ce qu'une
preuve tierce, datée et attribuée, dise le contraire. C'est cohérent avec la posture du programme
— « ce qui n'est pas mesuré est déclaré non mesuré ».

## 6. Ce que cette étude recommande

[PROPOSITION] **Option A comme politique, option D comme porte de sortie, ni B ni C par défaut.**

1. **Les trois états sont une règle de représentation** : conforme / non conforme / non vérifié.
   Aucun contrôle non exécuté n'est montré comme passé ; `error`, `inconclusive`, `skipped` ne sont
   jamais assimilés à `pass` (`QAV-005`). C'est gratuit et c'est la décision.
2. **Émettre réellement les sept statuts** : combler l'écart du §3 — `skipped`, `error`,
   `not_applicable` produits par le runtime, `partial` produit au niveau du run.
3. **Étendre le troisième état hors de Product** : Brand et Graphic n'ont aucun rapport de
   contrôle ; l'export Graphic doit porter un rapport versionné à trois états (`RND-GB-13-C04`).
4. **Ne pas intégrer de validateur PDF/X** : il n'en existe pas de libre ; un service commercial
   (option C) reste une décision déclenchée par un besoin démontré — un imprimeur client, une
   exigence contractuelle — pas par défaut.
5. **Prévoir la preuve tierce (`verifiedWith`)** : un champ qui attache un rapport externe — outil,
   version, date, auteur, empreinte du fichier validé — pour basculer un contrôle de « non vérifié »
   à « vérifié ». C'est l'option D, et elle répond à la question « à quel coût ? » : **zéro licence**.

C'est la réponse à `RND-Q-094` : **non, on n'intègre pas de validateur PDF/X — il n'en existe pas
de libre ; on tient la politique des trois états et on accepte la preuve tierce.**

## 7. Ce que cette étude ne prouve pas

- **Aucun préflight n'a été exécuté** : aucune affirmation sur la conformité d'un export réel.
- Les capacités de veraPDF et l'absence de profil PDF/X reposent sur sa documentation et des
  sources publiques (SRC-079), pas sur une installation testée.
- Aucun tarif de `callas pdfToolbox`, d'Acrobat Preflight ou d'un service en ligne n'a été relevé :
  l'option C n'est pas chiffrée en euros.
- La confiance qu'on peut accorder à un rapport téléversé par l'utilisateur n'est pas évaluée :
  c'est une preuve déclarée, pas une preuve vérifiée.
- Le besoin réel d'un utilisateur (imprimeur, étudiant, agence) n'a pas été consulté — dette
  générale du programme.

## 8. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-PL-06-C01` | Tout rapport de contrôle (Product, Graphic, export) porte trois états et aucun contrôle non exécuté n'est affiché comme conforme | Revue d'interface et inspection du rapport |
| `RND-PL-06-C02` | Les sept statuts de la spec 23 sont émis au moins une fois par le runtime (test de chaque statut) | Suite de tests |
| `RND-PL-06-C03` | Aucun validateur PDF/X n'est installé ni promis ; l'interface n'affiche jamais « PDF/X conforme » sans preuve | Revue de dépendances et d'interface |
| `RND-PL-06-C04` | Un rapport externe (`verifiedWith`) attache outil, version, date, auteur et empreinte du fichier | Test de schéma |

## 9. Questions ouvertes

- `RND-Q-094` — **instruite, pas tranchée** : la réponse recommandée est « trois états purs + preuve
  tierce, aucun validateur PDF/X intégré ». La décision reste au porteur.
- `RND-Q-131` (nouvelle) : quel canal pour la preuve tierce — téléversement d'un fichier dans le
  projet, saisie d'une référence, ou appel à un service ? Et qui peut la signer (utilisateur,
  imprimeur, organisation) ?
- `RND-Q-086` (écrivain PDF) et `RND-Q-079` (polices non vérifiées) restent ouvertes.

## 10. Journal des changements

| Date | Version | Changement |
|---|---|---|
| 2026-12-14 | 0.1 | Création. Instruction de `RND-Q-094` : aucun validateur PDF/X libre (veraPDF = PDF/A, PDF/UA, WTPDF, GPLv3+/MPLv2+) ; les trois états sont une règle de représentation ; recommandation « trois états + preuve tierce », sans validateur intégré. |
