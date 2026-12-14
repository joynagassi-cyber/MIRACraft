# RND-PD-12 — Impact & Synchronization Engine

**Document :** `RND-PD-12`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude de moteur d'impact et de propagation  
**Domaine :** Product Design Studio (`RND-PD`), transverse  
**Études liées :** `RND-PD-01`, `RND-PD-11`, `RND-PD-13`  
**Sources :** voir [`registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

C'est l'étude la plus importante du domaine. Le différenciateur de MIRACraft n'est pas de générer une
interface : c'est de **maintenir la cohérence d'un projet produit quand quelque chose change**.

Trois questions :

1. Comment calculer ce qu'un changement affecte, sans se tromper par excès ni par défaut ?
2. Comment propager un changement de manière sélective et réversible ?
3. Comment détecter qu'un artefact est devenu incohérent **sans** qu'on l'ait modifié ?

Le troisième point est le plus souvent oublié : la cohérence n'est pas seulement une question de
propagation, c'est aussi une question de **détection continue**.

Hors périmètre : le versionnement et les approbations (`RND-PD-13`), le handoff (`RND-PD-14`).

## 2. Faits et pratiques

[PRATIQUE] Dans l'ingénierie système, la **matrice de traçabilité** relie une exigence à sa source,
à sa conception et à ses tests. Elle répond à trois questions : construit-on tout ce qui est convenu ?
construit-on ce qui n'est pas nécessaire ? que faut-il retester si une exigence change ? (SRC-001
et pratique INCOSE).

[PRATIQUE] Les systèmes de contrôle de version de code utilisent trois mécanismes qui ont un
équivalent ici : le **diff** (quoi a changé), le **graphe de dépendances** (qui est concerné) et les
**tests de régression** (est-ce que quelque chose s'est cassé).

[FAIT] Le corpus v1.7 impose déjà la règle : « éviter la régénération globale par défaut ; préserver
les contenus approuvés » (`03-product-experience-graph.md`, `RND-PD-01`).

[FAIT] Un agent ne doit jamais écrire arbitrairement dans le document natif : toute mutation passe
par des opérations typées et validées (`03-operation-system.md`).

## 3. Pourquoi la « mise à jour automatique » échoue

[PROPOSITION] Quatre modes de défaillance observés dans les outils qui propagent automatiquement :

| Défaillance | Mécanisme | Conséquence |
|---|---|---|
| **Sur-propagation** | Toute modification déclenche la régénération de tous les descendants | L'utilisateur perd ses ajustements ; il désactive la fonction |
| **Sous-propagation** | Seuls les liens directs sont suivis | Les artefacts à deux niveaux de distance deviennent obsolètes |
| **Propagation aveugle** | L'agent réécrit un artefact approuvé | Décisions perdues, confiance détruite |
| **Faux positif** | Un lien « related » générique déclenche une alerte | Fatigue d'alerte ; les vraies alertes sont ignorées |

La conséquence la plus grave est la quatrième : **trop d'alertes tue les alertes**. Un moteur
d'impact qui signale tout ne sert à rien.

## 4. Proposition : quatre calculs distincts

[PROPOSITION] Le moteur ne fait pas « une analyse d'impact ». Il fait quatre calculs séparés, avec
des résultats et des usages différents.

### 4.1 Calcul 1 — Diff sémantique

Il ne s'agit pas d'un diff de texte, mais d'un diff de **structure** :

```text
Artefact REQ-0544 (requirement) — révision 6 → 7
  ~ statement      : « dans les 5 minutes » → « dans les 2 minutes »
  + acceptanceCriteria : AC-3 ajouté
  - relatedRules   : BR-012 retiré
  = status         : approved (inchangé)
```

Le diff doit être **typé** : ajout, retrait, modification, déplacement. Un diff de texte ne permet
pas de savoir si la modification touche une contrainte (propagation forte) ou une formulation
(propagation faible).

### 4.2 Calcul 2 — Fermeture de dépendances

À partir d'un artefact modifié, calculer l'ensemble des artefacts atteignables par les arêtes
sortantes, avec leur distance :

```text
REQ-0544  (distance 0)
 ├─ validates ◀── AC-3                (distance 1, ajouté)
 ├─ realizes ◀── FLOW-012             (distance 1)
 │                ├─ uses ▶ SCR-020   (distance 2)
 │                │           └─ uses ▶ CMP-031 (distance 3)
 │                └─ tests ◀ TEST-019 (distance 2)
 └─ specifies ▶ UC-014               (distance 1)
```

Deux règles :

- La fermeture est **bornée** en profondeur (3 par défaut) ; au-delà, le lien est affiché comme
  « éloigné » et n'est pas traité automatiquement.
- Le **sens** de l'arête compte : une preuve (`supports`) ne se propage pas de la même façon qu'un
  `uses`.

### 4.3 Calcul 3 — Classification de l'impact

Chaque artefact atteint reçoit une classe, selon le type de changement et la relation :

| Classe | Signification | Action proposée |
|---|---|---|
| **Bloquant** | L'artefact n'est plus valide (référence cassée, règle contredite) | Correction obligatoire avant approbation |
| **Fonctionnel** | Le comportement décrit n'est plus équivalent | Revue et mise à jour proposée |
| **Structurel** | La structure change sans changer le sens | Application possible avec validation |
| **Informationnel** | Le texte ou la référence change sans effet fonctionnel | Notification seulement |
| **Aucun** | L'artefact est atteignable mais insensible au changement | Rien |

La classification dépend du couple (type de changement, type de relation). Par exemple :

| Changement | Relation | Classe |
|---|---|---|
| Contrainte ajoutée à une exigence | `realizes` (flow) | Fonctionnel |
| Reformulation d'un libellé | `uses` (écran) | Informationnel |
| Suppression d'un état d'écran | `tests` (scénario) | Bloquant |
| Changement de priorité | `derived_from` (cas d'usage) | Aucun |

[PROPOSITION] Cette matrice est **configurable par projet** mais doit avoir un défaut explicite.
C'est ce qui empêche le moteur de décider à la place du produit.

### 4.4 Calcul 4 — Détection d'incohérence continue

C'est le calcul que la plupart des outils n'ont pas. Il ne dépend d'aucune modification : il
s'exécute périodiquement et à l'ouverture d'un projet.

| Règle | Incohérence détectée |
|---|---|
| `R-01` | Une exigence approuvée sans critère d'acceptation |
| `R-02` | Un cas d'usage sans flow qui le réalise |
| `R-03` | Un écran qui n'est atteignable par aucun flow |
| `R-04` | Une règle métier référencée par aucun artefact |
| `R-05` | Un état d'écran déclaré mais jamais produit |
| `R-06` | Une issue ouverte liée à un artefact approuvé |
| `R-07` | Une release de design system référencée mais absente |
| `R-08` | Un test qui ne couvre plus aucune exigence approuvée |
| `R-09` | Une preuve citée qui n'existe plus |
| `R-10` | Un composant instancié avec une propriété supprimée |

Ces dix règles produisent la **dette de cohérence** d'un projet. C'est un indicateur mesurable, qui
peut être affiché sans fausse précision (« 4 incohérences bloquantes, 11 mineures »).

## 5. Propagation : trois modes, jamais silencieux

[PROPOSITION] Le moteur propose, l'utilisateur dispose.

| Mode | Comportement | Cas d'usage |
|---|---|---|
| **Proposer** (défaut) | Le moteur produit un plan d'opérations ; rien n'est appliqué | Toute modification d'un artefact approuvé |
| **Appliquer avec validation** | Les opérations informationnelles sont appliquées si l'utilisateur valide en bloc | Lot de renommages |
| **Automatique borné** | Uniquement pour des impacts `Informationnel` et des références internes sûres (identifiants mis à jour) | Maintenance technique |

Dans tous les cas :

- le plan est un artefact, consultable et rejouable ;
- l'application produit une **révision groupée** (un seul point de restauration) ;
- les artefacts approuvés ne changent de statut que par action explicite.

### 5.1 Le plan de propagation

```jsonc
{
  "id": "PLAN-017",
  "trigger": { "artifact": "REQ-0544", "fromRevision": 6, "toRevision": 7 },
  "steps": [
    { "artifact": "AC-3", "impact": "blocking", "operation": "create",
      "reason": "Nouveau critère d'acceptation requis par le texte" },
    { "artifact": "FLOW-012", "impact": "functional", "operation": "update_state",
      "reason": "Le délai de 5 à 2 minutes change l'écran d'erreur affiché" },
    { "artifact": "TEST-019", "impact": "blocking", "operation": "invalidate",
      "reason": "Le scénario teste un délai qui n'existe plus" }
  ],
  "notAffected": 23,
  "requiresHumanDecision": true
}
```

Trois propriétés :

- **`reason` obligatoire** : un plan sans justification n'est pas vérifiable ;
- **`notAffected`** : indiquer ce qui n'est pas touché rassure et évite la sur-propagation ;
- **`requiresHumanDecision`** : rend explicite le besoin d'arbitrage.

## 6. Préserver les décisions approuvées

[PROPOSITION] Trois protections :

1. **Protection par statut** : un artefact `approved` n'est jamais modifié automatiquement.
2. **Protection par provenance** : un artefact `human_decision` ne peut être réécrit par une
   suggestion d'agent sans action explicite.
3. **Protection par verrou explicite** : l'utilisateur peut verrouiller un artefact (« ne touche pas
   à ça »), et le moteur signale alors les impacts qui le contournent.

Le troisième point est un besoin exprimé en pratique par les designers : certaines décisions sont
volontairement stables, même si elles divergent du reste.

## 7. Régression : qu'est-ce qu'une régression de conception ?

[PROPOSITION] Trois types, testables différemment :

| Type | Définition | Détection |
|---|---|---|
| **Référence cassée** | Un lien pointe vers un artefact absent | Validation de schéma |
| **Cohérence rompue** | Une règle `R-01` à `R-10` est violée | Exécution des règles |
| **Comportement modifié** | Le prototype ne correspond plus au flow | Test de parcours automatisé |

Le troisième exige un prototype exécutable (`RND-PD-08`). Les deux premiers sont possibles dès la
V1.

[PROPOSITION] Un projet doit pouvoir afficher un **rapport de régression** avant toute approbation,
comme un pipeline de tests avant un déploiement.

## 8. Ce que cette étude ne prouve pas

- Aucune matrice de classification n'a été validée sur un projet réel.
- Les dix règles de cohérence n'ont pas été implémentées ni mesurées.
- Le coût de la fermeture de dépendances à 5 000 artefacts n'est pas mesuré (`RND-HYP-011`).
- La tolérance des utilisateurs à la sur-propagation n'est pas évaluée (`RND-HYP-003`).
- La configuration par projet de la matrice n'a pas été testée en ergonomie.

## 9. Critères vérifiables

| ID | Critère | Méthode |
|---|---|---|
| `RND-PD-12-C01` | Tout changement produit un diff typé, lisible et réversible | Test fonctionnel |
| `RND-PD-12-C02` | La fermeture de dépendances est bornée et son périmètre est affiché | Test fonctionnel |
| `RND-PD-12-C03` | Chaque impact recevra l'une des cinq classes et une justification | Validation de schéma |
| `RND-PD-12-C04` | Aucun artefact `approved` n'est modifié automatiquement | Test de scénario |
| `RND-PD-12-C05` | Un verrou explicite empêche une modification automatique | Test fonctionnel |
| `RND-PD-12-C06` | Les dix règles de cohérence sont exécutables et produisent un rapport | Test fonctionnel |
| `RND-PD-12-C07` | Un plan de propagation est rejouable et produit une révision groupée unique | Test fonctionnel |
| `RND-PD-12-C08` | Un changement sans impact fonctionnel ne génère pas d'alerte bloquante | Test de non-sur-propagation |

## 10. Questions ouvertes

`RND-Q-061` (nouvelle : quelle est la matrice de classification par défaut, et qui la valide ?),
`RND-Q-062` (nouvelle : combien d'incohérences une interface peut-elle afficher sans être
ignorée ?). Voir aussi `RND-Q-013`, `RND-Q-014`.

## 11. Recommandation

[PROPOSITION] Décomposer le moteur en quatre calculs séparés (diff typé, fermeture bornée,
classification, détection continue) ; rendre les plans de propagation consultables, justifiés et
rejouables ; protéger par statut, provenance et verrou ; afficher un rapport de régression avant
chaque approbation.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Quatre calculs, cinq classes d'impact, dix règles de cohérence, trois modes de propagation, trois protections. |
