# RND-PD-14 — Developer Handoff

**Document :** `RND-PD-14`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude de transmission au développement  
**Domaine :** Product Design Studio (`RND-PD`), transverse  
**Études liées :** `RND-PD-02`, `RND-PD-07`, `RND-PD-13`, `RND-PD-05`  
**Sources :** voir [`registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **que doit contenir un handoff pour qu'une équipe — ou un agent de développement — puisse
construire le produit sans deviner, et sans avoir besoin du designer ?**

Le handoff est le point de fuite habituel des outils de conception : on transmet des captures, un
lien, parfois du CSS généré. Ce qui manque est presque toujours la même chose : les **règles**, les
**états**, les **conditions**, les **critères d'acceptation** et **ce qui n'est pas décidé**.

Sous-questions :

- quel contenu minimal rend un handoff suffisant ;
- quel format pour un humain, quel format pour un agent ;
- comment garantir que le handoff ne prétend pas plus que ce qui est validé ;
- comment le maintenir à jour quand la conception change après transmission ;
- ce qu'il ne faut pas produire (HTML opaque, captures annotées seules, design system incomplet).

## 2. Faits

[FAIT] ISO/IEC/IEEE 29148 définit la **vérifiabilité** et la **traçabilité** comme caractéristiques
essentielles d'une exigence et d'un ensemble d'exigences (SRC-001). Un handoff qui ne permet pas de
vérifier le résultat manque l'essentiel.

[FAIT] INCOSE GtWR v4 exige qu'un énoncé soit vérifiable et qu'un ensemble soit complet et cohérent
(SRC-002). Le handoff hérite de ces contraintes.

[FAIT] WCAG 2.2 fournit des critères de succès testables ; l'APG fournit les contrats d'interaction
des composants (SRC-054). Un handoff d'accessibilité ne peut pas se réduire à « respecter WCAG ».

[PRATIQUE] Dev Mode de Figma et équivalents transmettent styles, mesures et exports de ressources ;
ils ne transmettent pas les règles métier ni les critères d'acceptation.

## 3. Ce qui manque dans un handoff classique

[PROPOSITION] Inventaire des manques constatés dans la pratique (lecture de retours de développeurs,
sans enquête formelle) :

| Manque | Conséquence en développement |
|---|---|
| Conditions d'affichage d'un composant | Le développeur improvise ; une règle métier finit dans le code d'affichage |
| États non dessinés (vide, erreur, chargement) | Ils sont inventés au moment du développement |
| Comportement responsive réel | Il est deviné, ou laissé au hasard de la mise en page |
| Comportement clavier | Il est omis et corrigé plus tard, ou jamais |
| Ce qui n'est pas décidé | Le développeur prend une décision produit sans le savoir |
| Priorité des exigences | Tout paraît également important |
| Message d'erreur exact | Il est improvisé, souvent incohérent avec le reste |

Ces manques sont précisément ce que le modèle de `RND-PD-01` à `RND-PD-13` conserve. Le handoff n'est
donc pas une production nouvelle : c'est une **projection** du modèle.

## 4. Proposition : le handoff comme package structuré

### 4.1 Contenu obligatoire

[PROPOSITION] Un handoff MIRACraft contient huit sections, dont l'absence est une erreur de
validation :

| Section | Contenu | Origine dans le modèle |
|---|---|---|
| 1. Périmètre | Ce qui est inclus, exclu, différé | Plan de projet, jalons |
| 2. Exigences | Exigences approuvées avec critères d'acceptation | `requirement` |
| 3. Règles métier | Règles exécutables et non exécutables | `businessRule` |
| 4. Parcours | Cas d'usage et flows approuvés, avec conditions | `useCase`, `flow` |
| 5. Écrans et états | Écrans, états, responsive, comportement clavier | `screen`, `screenState` |
| 6. Composants et tokens | Release du design system, contrats, propriétés | `component`, `token` |
| 7. Accessibilité | Critères applicables, contrats de composant, exigences de test | Contrats, WCAG |
| 8. Questions ouvertes | Décisions non prises, avec leur impact | `issue` type `decision_pending` |

La section 8 est celle qui fait la différence : un handoff qui prétend que tout est décidé ment. Un
handoff qui déclare les inconnues permet au développeur de poser la bonne question.

### 4.2 Les trois formats

[PROPOSITION] Trois formats, pour trois publics :

| Format | Public | Contenu |
|---|---|---|
| **Document lisible** (Markdown/PDF) | Équipe humaine | Les huit sections, en langage clair |
| **Package structuré** (JSON + assets) | Agent de développement | Le modèle projeté, schémas validés |
| **Spécification de test** (Given/When/Then) | QA et agents de test | Scénarios exécutables dérivés des critères |

Le format structuré n'est pas une API de production : c'est un **contrat de compréhension**.

### 4.3 Le package en détail

```text
handoff-v1.2.0/
├── manifest.json                # version, date, releases, empreintes
├── 01-scope.md                  # inclus / exclu / différé
├── 02-requirements.json         # exigences + critères d'acceptation
├── 02-requirements.md           # version lisible
├── 03-business-rules.json       # règles typées (exécutables ou non)
├── 04-flows.json                # cas d'usage + flows + états
├── 05-screens.json              # écrans, états, responsive, clavier
├── 05-screens.md                # description lisible
├── 06-design-system.json        # release, tokens résolus, contrats de composants
├── 06-tokens.css                # tokens résolus pour le web
├── 07-accessibility.md          # critères, contrats, points de test
├── 08-open-questions.md         # décisions en attente et impact
├── assets/                      # assets référencés, avec licence et provenance
└── tests/                       # scénarios Given/When/Then
```

### 4.4 La « déclaration de pertes »

[PROPOSITION] Tout export comporte un rapport de ce qu'il ne transporte pas. Exemples :

- « Les animations ne sont pas exportées ; les durées et courbes sont fournies en tokens. »
- « L'écran SCR-021 utilise un comportement hors vocabulaire ; il est décrit en prose. »
- « Les règles BR-020 et BR-021 ne sont pas exécutables dans ce package ; elles requièrent une
  implémentation métier. »
- « Aucun test d'accessibilité n'a été exécuté ; les contrats sont déclarés, pas vérifiés. »

Cette déclaration est le garant d'honnêteté du produit. Sans elle, un handoff laisse croire que tout
est spécifié et validé.

## 5. Ce qu'il ne faut pas livrer

[PROPOSITION] Exclusions explicites :

| À ne pas livrer | Pourquoi |
|---|---|
| HTML généré comme source de vérité | Perte du modèle, des règles et de l'éditabilité (VSN-009) |
| Captures annotées seules | Aucun comportement, aucun état, aucune règle |
| CSS non structuré « pour aller vite » | Diverge du design system et de la réalité |
| « Respecter WCAG AA » sans critères | Non vérifiable |
| Un design system partiel sans dire ce qui manque | Illusion de complétude |
| Un package sans questions ouvertes | Laisse croire que tout est décidé |

Le HTML peut être livré **en complément** d'un package structuré, par exemple comme référence de
rendu. Jamais à la place.

## 6. Tenir le handoff à jour

[PROPOSITION] Le handoff est une **release** au sens de `RND-PD-13` : immuable, versionnée, datée.

Quand la conception évolue après transmission :

- le système compare l'état actuel au package transmis ;
- il produit un **delta de handoff** : ce qui a changé depuis la version livrée ;
- le delta est adressable (par exigence, écran, règle) ;
- l'équipe de développement peut déclarer ce qu'elle a déjà implémenté.

C'est ce qui évite le scénario classique où le document de spécification devient faux au bout d'un
mois.

## 7. Le handoff à un agent de développement

[PROPOSITION] Le package structuré est conçu pour être consommé par un agent de code, ce qui impose
trois contraintes supplémentaires :

1. **Identifiants stables** : une exigence `REQ-0544` ne change pas d'identifiant entre deux
   releases.
2. **Machine-readable sans ambiguïté** : chaque critère d'acceptation est testable, chaque règle
   exécutable a une représentation explicite.
3. **Traçabilité bidirectionnelle** : chaque élément du package réfère son artefact source, et
   l'agent peut remonter à la décision ou à la preuve.

Cela permet à un agent de développement d'implémenter, de vérifier et de signaler les incohérences
plutôt que d'inventer.

## 8. Ce que cette étude ne résout pas

- Le format exact des fichiers et leur schéma JSON.
- L'outillage de comparaison de packages (diff de handoff).
- L'intégration avec des outils de gestion de tickets.
- La génération de code à partir du package (hors périmètre de la recherche : c'est un choix de
  produit).
- La projection vers des frameworks spécifiques.

## 9. Critères vérifiables

| ID | Critère | Méthode |
|---|---|---|
| `RND-PD-14-C01` | Un package généré contient les huit sections ou échoue explicitement | Validation de schéma |
| `RND-PD-14-C02` | Chaque section réfère ses artefacts sources par identifiant | Validation de schéma |
| `RND-PD-14-C03` | La déclaration de pertes existe et n'est jamais vide si un élément manque | Test fonctionnel |
| `RND-PD-14-C04` | Un package ne contient aucun HTML comme source de vérité | Inspection de contenu |
| `RND-PD-14-C05` | Chaque critère d'acceptation est traduit en scénario Given/When/Then | Test de conversion |
| `RND-PD-14-C06` | Un delta de handoff peut être produit entre deux releases | Test fonctionnel |
| `RND-PD-14-C07` | Les questions ouvertes sont présentes, datées et attribuées | Validation de schéma |
| `RND-PD-14-C08` | Aucune affirmation de conformité accessibilité n'est présente sans preuve | Test de contenu |

## 10. Questions ouvertes

`RND-Q-064` (nouvelle : quel niveau de détail de handoff un développeur considère comme utile plutôt
que comme du bruit ?), `RND-Q-065` (nouvelle : faut-il générer du code depuis le package, et à
quelles conditions de validation ?). Voir aussi `RND-Q-021`.

## 11. Recommandation

[PROPOSITION] Faire du handoff une projection du modèle en huit sections, en trois formats ; exiger
une déclaration de pertes ; livrer le handoff comme une release versionnée avec deltas ; refuser le
HTML comme source de vérité ; concevoir le package pour être directement consommable par un agent de
développement.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Huit sections, trois formats, déclaration de pertes, exclusions, deltas, consommation par agent. |
