# RND-PD-02 — Requirements Engineering, cas d'usage, user stories et règles métier

**Document :** `RND-PD-02`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude d'ingénierie des exigences  
**Domaine :** Product Design Studio (`RND-PD`)  
**Étude précédente :** `01-workflow-professionnel.md` (phase B, C)  
**Études liées :** `RND-PD-01`, `RND-PD-03`  
**Sources :** voir [`registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Cette étude répond à la question : **comment MIRACraft transforme-t-il une intention métier en
exigences, cas d'usage, user stories et règles métier qui soient vérifiables, compréhensibles par un
non-professionnel et exploitables par un agent de développement ?**

Elle couvre :

- la chaîne de dérivation des exigences et ce qui relie ses maillons ;
- les standards de rédaction d'exigences et leur pertinence pour un non-designer ;
- les cas d'usage (structure Cockburn, variantes, extensions) ;
- les user stories et leur place réelle dans un projet agentique ;
- les règles métier : typologie, formalisation et exécutabilité ;
- la traçabilité, la revue et la détection de défauts d'exigences.

Elle exclut le modèle de graphe global (→ `RND-PD-01`) et les flux/architecture d'information
(→ `RND-PD-03`).

## 2. Faits établis par les sources

### 2.1 Ce que normes et guides imposent ou recommandent

[FAIT] **ISO/IEC/IEEE 29148:2018** définit les *processus* d'ingénierie des exigences et le *contenu
informatif* attendu des livrables : finalité, portée, perspective produit, fonctions, caractéristiques
des utilisateurs, contraintes, hypothèses et dépendances, exigences détaillées, interfaces, qualité,
données, contraintes de conception, vérification (SRC-001). La norme **n'impose pas une structure de
document unique** : elle définit l'information nécessaire, laissant libre l'ordre, le niveau de
détail et le support (document, base de données, ensemble de fiches).

Cette liberté est structurante pour MIRACraft : **le modèle peut être un graphe d'artefacts, pas un
document**. Le respect de l'esprit de 29148 ne demande pas d'imiter un SRS.

[FAIT] **INCOSE GtWR v4** (SRC-002) distingue deux familles de critères :

- les caractéristiques d'un **énoncé** : nécessaire, approprié au niveau, non ambigu, complet,
  singulier, faisable, vérifiable, correct, conforme à un patron ;
- les caractéristiques d'un **ensemble** : complet, cohérent, faisable, compréhensible, validable,
  correct à l'échelle de l'ensemble.

Un énoncé peut être parfait et appartenir à un ensemble incohérent. Le produit doit donc valider
**les deux niveaux**.

[FAIT] **EARS** (Mavin et al., 2009, SRC-003) fixe cinq structures de phrase et un ordre temporel des
clauses :

| Patron | Forme | Usage |
|---|---|---|
| Ubiquitaire | *Le &lt;système&gt; doit &lt;réponse&gt;* | Invariant toujours vrai |
| Événementiel | *QUAND &lt;déclencheur&gt;, le &lt;système&gt; doit &lt;réponse&gt;* | Événement attendu |
| État | *PENDANT QUE &lt;état&gt;, le &lt;système&gt; doit &lt;réponse&gt;* | Comportement lié à un état |
| Option | *SI &lt;option&gt; est présente, le &lt;système&gt; doit &lt;réponse&gt;* | Variante de configuration |
| Comportement indésirable | *SI &lt;condition indésirable&gt;, ALORS le &lt;système&gt; doit &lt;réponse&gt;* | Erreur, panne, refus |
| Complexe | combinaison | Précondition + déclencheur |

Mavin reconnaît lui-même les limites : au-delà de trois préconditions, la phrase devient illisible ;
les formules mathématiques, tables de décision et diagrammes d'état valent mieux pour certains
comportements.

[FAIT] **SBVR 1.5** (SRC-004) formalise le vocabulaire métier et les règles : une règle est sous
*juridiction métier*. Le standard distingue les règles structurelles (ce qui doit être vrai), les
règles opérationnelles (ce qui doit être fait), et les règles de dérivation (calcul). Son annexe H
(*RuleSpeak*) fournit des formulations types.

[FAIT] **DMN 1.6** (SRC-005) modélise les décisions : graphe d'exigences de décision (DRG), tables
de décision, et langage FEEL avec sémantique formelle.

### 2.2 Ce que la pratique établit

[PRATIQUE] **Cockburn** (SRC-050) structure un cas d'usage complet par : nom, acteur principal,
portée, niveau, parties prenantes et intérêts, préconditions, garantie minimale, garantie de succès,
scénario principal, extensions numérotées, garanties de fin. Il hiérarchise la précision en quatre
niveaux, du simple nom + objectif jusqu'aux étapes de traitement des extensions.

Cette graduation est directement pertinente pour MIRACraft : **elle autorise un mode débutant**
(niveau 1–2) et un mode expert (niveau 3–4) sur le même artefact.

[PRATIQUE] Un cas d'usage doit exprimer **l'intention de l'acteur, pas les détails de l'interface**.
Une entorse fréquente en pratique est de décrire des clics dans un cas d'usage, ce qui fige une
solution et empêche la génération de plusieurs interfaces.

[PRATIQUE] Les user stories ne remplacent pas les exigences. Elles servent la **planification**
d'incréments et n'ont de valeur que complétées par des critères d'acceptation observables.

## 3. La chaîne de dérivation retenue

[PROPOSITION] MIRACraft matérialise six maillons distincts et un septième transverse :

```text
Besoin ──▶ Exigence ──▶ Cas d'usage ──▶ Flux ──▶ Écran ──▶ Test
  ▲             │              │
  │             └──────────────┴────────▶ Règle métier (contraint toute la chaîne)
  │
Preuve (source / observation / insight)
```

Chaque maillon a une **responsabilité de validation différente** :

| Maillon | Ce qu'il prouve | Ce qu'il ne prouve pas |
|---|---|---|
| Besoin | Qu'un résultat est recherché | Que la solution envisagée est bonne |
| Exigence | Qu'un comportement est attendu et vérifiable | Que le besoin est réel |
| Cas d'usage | Que le système a un comportement complet pour une intention | Que l'interface est utilisable |
| Flux | Qu'un chemin de tâche existe | Que toutes les branches sont couvertes |
| Écran | Qu'une structure permet la tâche | Que l'expérience est bonne |
| Test | Qu'une personne réussit ou échoue | Que le produit réussit sur le marché |

Cette séparation empêche l'erreur la plus courante : présenter un prototype réussi comme preuve de
valeur produit.

## 4. Rédaction d'exigences : ce que MIRACraft doit imposer et ce qu'il doit éviter

### 4.1 Le problème du non-designer

Un utilisateur cible n'écrit pas naturellement une exigence bien formée. Il écrit : « il faut un
bouton pour annuler ». C'est un choix de solution, pas une exigence.

[PROPOSITION] L'agent applique une **traduction en deux temps** :

1. extraire l'intention : « pouvoir revenir sur une réservation confirmée sans appeler le support » ;
2. proposer l'exigence structurée : *QUAND une réservation confirmée est annulée par le client,
   le système doit libérer le créneau et notifier l'hôte dans les 5 minutes.*

Et il **affiche toujours les deux formes** : l'intention en langage clair, l'exigence en forme
structurée. Le non-designer valide l'intention ; l'exigence est la traçabilité technique.

### 4.2 Structure retenue

[PROPOSITION] Une exigence porte :

- la forme EARS en langue naturelle (lisible) ;
- sa catégorie : fonctionnelle, non fonctionnelle, contrainte ;
- la source amont (besoin, observation, décision, texte réglementaire) ;
- les critères d'acceptation (Given/When/Then) ;
- la priorité (MoSCoW ou équivalent) **avec justification** ;
- le statut de vérification (non vérifiée, vérifiée par test, vérifiée par inspection) ;
- les règles métier associées.

### 4.3 Anti-patrons à détecter automatiquement

[PROPOSITION] Un analyseur statique peut détecter, sans IA générative, une partie des défauts :

| Défaut | Détection |
|---|---|
| Exigence composée (deux comportements) | Conjonction de deux verbes d'action distincts |
| Terme non mesurable | Liste de termes interdits (« rapide », « intuitif », « robuste ») sans seuil |
| Échappatoire | « si possible », « dans la mesure du possible », « autant que faire se peut » |
| Voix passive sans acteur | Absence de sujet responsable |
| Négation ambiguë | « ne doit pas être impossible de » |
| Référence non définie | Terme absent du glossaire projet |
| Exigence orpheline | Aucun lien vers un besoin ou une preuve |
| Exigence non vérifiable | Aucun critère d'acceptation |

Ces contrôles sont déterministes et rapides. Ils constituent le premier niveau de qualité, avant
toute revue par un modèle de langage. Le second niveau — cohérence sémantique, contradictions entre
exigences — est plus difficile et fait l'objet de `RND-Q-023`.

## 5. Cas d'usage : structure et adaptation au non-designers

### 5.1 Structure retenue

[PROPOSITION] Inspiration Cockburn, allégée pour un produit grand public :

| Section | Contenu | Obligatoire |
|---|---|---|
| Identifiant et titre | `UC-014` — Annuler une réservation | Oui |
| Acteur principal | Client | Oui |
| Portée | Application mobile | Oui |
| Niveau | Objectif utilisateur | Recommandé |
| Parties prenantes et intérêts | Client, hôte, plateforme | Recommandé |
| Préconditions | Réservation confirmée, délai non dépassé | Oui |
| Garantie de succès | Créneau libéré, hôte notifié, remboursement déclenché | Oui |
| Garantie minimale | Aucun créneau libéré sans trace | Recommandé |
| Scénario principal | 3 à 9 étapes | Oui |
| Extensions | Conditions et traitements numérotés `3a`, `3b` | Oui |
| Règles métier liées | `BR-008`, `BR-012` | Oui |
| Questions ouvertes | Décisions en attente | Recommandé |

### 5.2 Le mode progressif

[PROPOSITION] Trois niveaux d'exigence de complétude, pilotés par l'utilisateur et par le niveau de
risque du cas d'usage :

- **Niveau A (esquisse)** : titre, acteur, objectif, 3 étapes. Suffisant pour explorer.
- **Niveau B (standard)** : ajoute préconditions, garanties, extensions principales.
- **Niveau C (complet)** : extensions exhaustives, règles, critères, données de test.

L'agent **signale** ce qui manque pour passer au niveau supérieur, sans bloquer. Un cas d'usage de
niveau A n'est pas invalide ; il est seulement insuffisant pour générer un prototype testable.

### 5.3 Ce qu'un cas d'usage ne doit pas contenir

[PROPOSITION] Trois interdits, contrôlables :

1. **Aucune référence à un widget** (« cliquer sur le bouton bleu »). Le niveau d'abstraction est
   l'intention.
2. **Aucune règle métier dupliquée.** Le cas d'usage référence `BR-xxx`.
3. **Aucune étape d'implémentation technique** (« appeler l'API `/cancel` »).

## 6. Règles métier : typologie et exécutabilité

### 6.1 Typologie retenue

[PROPOSITION] Inspiration SBVR, simplifiée :

| Type | Nature | Exemple | Exécutable ? |
|---|---|---|---|
| **Structurelle** | Ce qui doit être vrai d'un état | « Une réservation a exactement un client » | Partiellement (contraintes de données) |
| **Opérationnelle** | Ce qui doit être fait dans un contexte | « Un hôte ne peut refuser une réservation qu'avant J-2 » | Oui, si condition explicite |
| **De dérivation** | Comment une valeur est calculée | « Le prix total = nuitées × tarif + frais » | Oui, en expression |
| **D'accès** | Qui peut faire quoi | « Seul le client propriétaire peut annuler » | Oui, en politique d'autorisation |
| **Temporelle** | Contraintes sur le temps | « Une annulation à moins de 24 h n'est pas remboursée » | Partiellement |

### 6.2 Un sous-ensemble exécutable, pas un langage de programmation

[PROPOSITION] MIRACraft ne doit **pas** exposer un langage de programmation. Il doit définir un
sous-ensemble exécutable couvrant les cas fréquents :

```jsonc
{
  "id": "BR-008",
  "kind": "operational",
  "scope": ["reservation"],
  "condition": { "all": [
    { "fact": "reservation.status", "op": "eq", "value": "confirmed" },
    { "fact": "now", "op": "<", "value": { "ref": "reservation.startAt", "offset": "-48h" } }
  ]},
  "effect": { "allow": ["cancel"] },
  "message": "L'annulation n'est plus possible à moins de 48 h du créneau.",
  "fallback": "Contacter l'hôte via la messagerie."
}
```

Ce qui est couvert : comparaisons, conjonction/disjonction, appartenance à une liste, dérivation
arithmétique simple, contrainte de domaine.

Ce qui n'est **pas** couvert : quantification sur des collections, agrégats temporels complexes,
effets de bord en chaîne. Ces règles restent en langage naturel, marquées `non_executable`, et sont
traitées par un humain ou par du code métier.

[QUESTION] `RND-HYP-014` : quelle part des règles réelles tombe dans le sous-ensemble ? À mesurer sur
100 règles avant d'en faire une promesse.

### 6.3 Séparation stricte des trois notions

C'est l'une des propositions les plus importantes de cette étude :

| Notion | Propriétaire | Exemple | Où elle vit |
|---|---|---|---|
| Règle métier | Domaine | « Un créneau ne peut être doublement réservé » | `businessRule` |
| Validation de saisie | Artefact d'écran | « Le champ e-mail doit contenir un @ » | `screenState` / schéma de données |
| Comportement d'interface | Objet d'interaction | « Au clic, le panneau se ferme » | interaction de prototype |

Les fusionner produit des modèles ingérables et des règles métier cachées dans des formulaires. La
plupart des outils de génération d'interface commettent cette confusion ; c'est une erreur à éviter
dès le schéma.

## 7. Revue d'exigences et qualité

[PROPOSITION] Quatre contrôles, à trois moments :

| Contrôle | Quand | Mécanisme | Coût |
|---|---|---|---|
| Conformité de forme | À la saisie | Analyseur déterministe (§4.3) | Négligeable |
| Complétude du cas d'usage | Avant génération de flux | Vérification des sections obligatoires du niveau visé | Faible |
| Cohérence de l'ensemble | Avant approbation | Détection de doublons, contradictions, orphelins | Moyen |
| Vérifiabilité | Avant handoff | Chaque exigence a un critère et un test prévu | Faible |

La cohérence de l'ensemble est le point dur : elle exige des modèles de langage et reste faillible.
`RND-Q-023` en fait une question de recherche ouverte.

## 8. Interopérabilité

[FAIT] ReqIF 1.2 échange des exigences entre outils via XML, avec objets, relations et attributs
typés (SRC-007). Aucune adoption constatée dans les outils de design produit grand public.

[PROPOSITION] ReqIF est **différé**. Il ne sert que pour des clients grands comptes ayant un outil
d'ingénierie des exigences (DOORS, Polarion, Codebeamer). L'effort est réel et l'usage non validé.
En revanche, le modèle doit pouvoir produire un **export lisible** (Markdown, CSV, XLSX) dès la V1,
car c'est ce qu'un client demande réellement.

## 9. Modèle d'exigence proposé (V1)

[PROPOSITION] Schéma minimal, à discuter avec `RND-PD-01` :

```jsonc
{
  "id": "uuid-v7",
  "type": "requirement",
  "title": "Annulation de réservation par le client",
  "statement": "QUAND une réservation confirmée est annulée par le client, le système doit libérer le créneau, notifier l'hôte et déclencher le remboursement selon BR-008.",
  "pattern": "event_driven",              // ubiquitous|event_driven|state|option|unwanted|complex
  "category": "functional",               // functional|non_functional|constraint
  "rationale": "Évite l'appel au support et libère de la capacité.",
  "derivedFrom": ["NEED-004"],
  "relatedRules": ["BR-008"],
  "acceptanceCriteria": [
    { "id": "AC-1", "given": "une réservation confirmée à J-5", "when": "le client annule", "then": "le créneau est de nouveau disponible en moins de 30 s" }
  ],
  "priority": { "level": "must", "justification": "Parcours principal de désistement" },
  "verification": "not_verified",         // not_verified|by_test|by_inspection|by_analysis
  "provenanceKind": "user_decision"
}
```

## 10. Critères vérifiables

| ID | Critère | Méthode |
|---|---|---|
| `RND-PD-02-C01` | Toute exigence approuvée possède un critère d'acceptation observable | Validation de schéma |
| `RND-PD-02-C02` | Aucune exigence approuvée ne contient un terme de la liste interdite sans seuil | Analyseur déterministe |
| `RND-PD-02-C03` | Toute exigence possède un lien vers un besoin, une preuve ou une décision | Requête de graphe |
| `RND-PD-02-C04` | Tout cas d'usage de niveau B ou C contient préconditions, garanties et extensions | Validation de schéma |
| `RND-PD-02-C05` | Aucun cas d'usage ne contient de référence directe à un widget ou à un appel technique | Analyse lexicale + revue |
| `RND-PD-02-C06` | Toute règle métier est référencée par au moins un cas d'usage ou une exigence, ou marquée « non utilisée » | Rapport de couverture |
| `RND-PD-02-C07` | Un utilisateur peut lire et reformuler l'intention d'une exigence sans jargon technique | Test utilisateur (non réalisé) |

## 11. Ce que cette étude ne prouve pas

- Aucune exigence n'a été produite ni évaluée sur un projet réel.
- La capacité d'un agent à produire des exigences conformes n'est pas testée (`RND-HYP-012`).
- La compréhension par un non-designer n'est pas testée (`RND-HYP-013`).
- La couverture du sous-ensemble exécutable de règles n'est pas mesurée (`RND-HYP-014`).
- Aucun outil n'a été comparé sur un corpus commun.

## 12. Questions ouvertes

`RND-Q-020`, `RND-Q-021`, `RND-Q-022`, `RND-Q-023`, `RND-Q-024`, plus `RND-Q-005` (projet sans
recherche primaire).

## 13. Recommandation

[PROPOSITION] Retenir la chaîne besoin → exigence → cas d'usage → flux → écran → test comme colonne
vertébrale du Product Design, avec trois exigences non négociables :

1. la **double présentation** (intention lisible + forme structurée) ;
2. la **séparation** règle métier / validation / comportement d'interface ;
3. la **détection déterministe** des défauts de forme avant toute revue par IA.

## 14. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Chaîne de dérivation, structure d'exigence et de cas d'usage, typologie de règles, contrôles de qualité. |
