# Synthèse de programme — v0.1

**Document :** `RND-PL-SYNTH`  
**Version :** 0.4  
**Statut :** Synthèse de programme — ne décide rien, expose et hiérarchise  
**Date :** 2026-12-12  
**Type :** Synthèse transversale  
**Domaine :** Plateforme transverse (`RND-PL`)  
**Portée :** `RND-PD` (14 études), `RND-GB` (14 études), `RND-AN` (14 études)

## 1. Ce que ce document est, et ce qu'il n'est pas

Il **compare** les trois domaines pour répondre à trois questions qu'aucune synthèse de domaine ne peut
poser seule :

1. les trois studios sont-ils **un produit** ou trois produits partageant une plateforme ?
2. qu'est-ce qui est **réellement commun**, et qu'est-ce qui ne l'est pas ?
3. quelles décisions le porteur du projet doit-il prendre **maintenant**, avant toute spécification ?

Il ne décide rien. Il **hiérarchise** ce qui est décidable, ce qui ne l'est pas, et l'ordre dans lequel
les décisions doivent être prises.

## 2. L'état du programme

| Domaine | Études | Synthèse | Statut |
|---|---|---|---|
| Product Design (`RND-PD`) | 14 sur 21 planifiées | `SYNTHESIS-v0.1` | Couvert au tronc principal ; 7 sujets restants identifiés |
| Graphic & Brand (`RND-GB`) | 14 sur 14 | `SYNTHESIS-v0.1` | Couvert |
| Animation (`RND-AN`) | 14 sur 14 | `SYNTHESIS-v0.1` | Couvert |
| Transverse (`RND-PL`) | 6 (`RND-PL-01` à `RND-PL-06`) + 4 registres, glossaire, vérificateur | ce document | **Les cinq décisions du programme sont instruites** (§5.1) |

| Registre | Volume |
|---|---|
| Sources | 67 entrées (SRC-001 à 079, numérotation avec trous sans référence) |
| Propositions | 155 (RND-PROP-001 à 155) |
| Hypothèses | 72 (RND-HYP-001 à 073, trous volontaires conservés) |
| Questions ouvertes | 113 (RND-Q-001 à 131) |
| Décisions validées par le porteur | 10 (RND-DEC-001 à 010) |
| Décisions de conduite de recherche | 5 (RND-DEC-100 à 104) |

**La mission de recherche n'a écrit aucun code applicatif**, conformément à `RND-DEC-001`. Depuis la
PR #8, une **V1 applicative existe** — livrée par un autre chantier (`BrandSystemV1`,
`GraphicDocumentV1`, `ProductProjectV1`). La recherche l'a confrontée au corpus : `RND-PL-01`
(2026-12-14) constate 11 éléments appliqués, 6 écarts et 4 tensions. Ce document se lit donc
désormais avec cette étude.

## 3. Question 1 — Un produit ou trois ?

### 3.1 Ce que les trois domaines ont construit séparément

Un fait remarquable : **les trois domaines ont convergé, sans se concerter, vers la même séparation**.

| Domaine | Objet | Contenu | Composition | Sérialisation |
|---|---|---|---|---|
| Product Design | Écran | Données et règles métier | Layout, composants | Rendu DOM, handoff |
| Graphic | Page | Contenu éditorial | Masters, frames, chaînes | Imprimé, écran, extrait |
| Animation | Plan | Script, assets | Layout, caméra, calques | Vidéo, Lottie, OTIO |

**C'est le résultat le plus important du programme.** Trois problèmes posés indépendamment ont produit
la même architecture en trois couches. Ce n'est pas une coïncidence de style : c'est la structure d'un
problème commun — **un modèle source, plusieurs projections**.

### 3.2 Ce qui est réellement commun

[PROPOSITION] Six mécanismes identiques dans les trois domaines :

| Mécanisme | Product Design | Graphic | Animation |
|---|---|---|---|
| **Enveloppe d'artefact** (id, type, version, provenance, confiance) | PD-01 | implicite | AN-01 |
| **Référence plutôt que copie** | PD-06, PD-07 | GB-03, GB-10 | AN-03, AN-04 |
| **Trois états : conforme / non conforme / non vérifié** | PD-14 | GB-13 | AN-13 |
| **Rapport d'impact avant application** | PD-12 | GB-12 | AN-01 |
| **Projection avec déclaration de perte** | PD-14 | GB-03, GB-07 | AN-02, AN-13 |
| **Validation humaine sur l'irréversible** | PD-13 | GB-02, GB-09 | AN-11 |

Ces six mécanismes ne sont pas trois implémentations d'une idée vague : ce sont **les mêmes règles
écrites trois fois avec des noms différents**. Elles constituent le socle de plateforme.

### 3.3 Ce qui n'est pas commun

[PROPOSITION] Quatre différences qui interdisent de fusionner les domaines en un seul objet :

| Différence | PD | GB | AN |
|---|---|---|---|
| **Unité de temps** | Aucune (états) | Aucune (pages) | **Rationnelle, quatre temps** |
| **Volume typique** | 10–200 écrans | 1–100 pages | **3–3 600 plans** |
| **Coût d'une erreur** | Modification | Réimpression | **Jours de production** |
| **Nature du livrable** | Rendu applicatif | Fichier imprimable | **Séquence temporelle** |

La plus structurante est le **temps**. Le Product Design et le Graphic n'ont pas de modèle temporel ;
l'Animation ne peut pas exister sans. Un modèle commun ne peut donc pas intégrer le temps au niveau
racine : il doit être une **extension du modèle d'animation**, pas une propriété de tous les artefacts.

### 3.4 La réponse

[PROPOSITION] **Un socle de plateforme, trois studios spécialisés.** Pas un produit unique : un produit
avec un noyau commun et trois modes de travail.

```text
┌──────────────────────────────────────────────┐
│ Socle : artefacts, provenance, versions,     │  ← commun aux trois
│ impact, projection, validation, registres    │
└──────────────────────────────────────────────┘
     │                │                │
┌────┴────┐      ┌────┴────┐      ┌────┴────┐
│Product  │      │Graphic  │      │Animation│  ← modèles spécialisés
│Design   │      │& Brand  │      │         │
└─────────┘      └─────────┘      └─────────┘
```

Cette réponse **respecte** la règle fixée par le porteur (Graphic et Brand partagent une interface) tout
en reconnaissant que l'Animation est un environnement autonome (`RND-DEC-006`).

[QUESTION] `RND-Q-122` : le socle commun doit-il être un **modèle** unique (un même schéma pour les
trois) ou une **bibliothèque de mécanismes** partagés avec des schémas distincts par studio ? La
première option est plus cohérente, la seconde plus réaliste.

## 4. Question 2 — Qu'est-ce qui est réellement commun ?

### 4.1 Les sept invariants du programme

[PROPOSITION] En croisant les trois synthèses, sept invariants reviennent dans les trois domaines.

| # | Invariant | Origine |
|---|---|---|
| 1 | **Le modèle est la source ; tout le reste est projection** | PD-01, GB-03, AN-06 |
| 2 | **L'agent propose, l'humain décide, le système vérifie** | PD-01, GB-02, AN-11 |
| 3 | **Ce qui n'est pas déclaré ne peut pas être vérifié** | PD-14, GB-13, AN-10 |
| 4 | **Rien d'inventé faute de données** | PD-11, GB-04, AN-12 |
| 5 | **L'irréversible exige une décision humaine explicite** | PD-13, GB-07, AN-11 |
| 6 | **Un livrable final n'est jamais un aller-retour** | PD-14, GB-07, AN-13 |
| 7 | **Ce qui n'est pas mesuré est déclaré non mesuré** | PD-11, GB-13, AN-12 |

Ces sept invariants ne sont pas des slogans : chacun a produit des critères vérifiables dans les trois
domaines. Ils constituent la **constitution** de la plateforme et devraient être formalisés avant toute
spécification.

### 4.2 Le socle de données

[PROPOSITION] Un seul modèle d'artefact, déjà défini dans `RND-PD-01`, peut couvrir les trois domaines :

| Champ | PD | GB | AN |
|---|---|---|---|
| `id` (UUIDv7) | écran | page | plan |
| `type` | 24 types | types Graphic | types Animation |
| `schemaVersion` | oui | oui | oui (figé avec moteur) |
| `revision` | verrou optimiste | idem | idem |
| `status` | statuts de revue | statuts de page | portes de contrôle |
| `provenance` | obligatoire | obligatoire | obligatoire |
| `confidence` | obligatoire | obligatoire | obligatoire |

Le seul ajout nécessaire pour l'Animation est le **temps** (`AN-06`), qui est une propriété des
**relations** et non des artefacts : un plan n'a pas de position temporelle en soi, il en a une dans une
séquence.

C'est une observation qui simplifie beaucoup : le socle de données n'a pas besoin de connaître le temps.

## 5. Question 3 — Que décider maintenant ?

### 5.1 Décisions à trancher avant toute spécification

[PROPOSITION] Cinq décisions conditionnent tout le reste. Elles sont ordonnées : chacune peut rendre les
suivantes triviales ou impossibles.

| Ordre | Décision | Question | Pourquoi en premier | Instruite par |
|---|---|---|---|---|
| **1** | Politique de licences | Q-095 | Détermine quelles briques existent ; certaines propositions deviennent inapplicables sinon | `RND-PL-03` — permissif strict |
| **2** | Socle : modèle unique ou bibliothèque | Q-122 | Détermine l'architecture de tout le produit | `RND-PL-02` — bibliothèque + enveloppe |
| **3** | Moteur temporel propre ou dépendance commerciale | Q-121 | Détermine la faisabilité de l'Animation | `RND-PL-04` — moteur propre, 0 dépendance |
| **4** | Moteur de composition / flux de texte | Q-078 | Détermine la faisabilité du Graphic multipage | `RND-PL-05` — moteur propre, S1 `harfbuzzjs` |
| **5** | Politique de vérification (trois états) | Q-094 | Détermine la promesse faite à l'utilisateur | `RND-PL-06` — trois états + preuve tierce |

[FAIT] Au 2026-12-14, **les cinq décisions sont instruites** (recommandation argumentée, question
mise à jour) mais **aucune n'est tranchée par le porteur** : `RND-Q-095`, `RND-Q-122`,
`RND-Q-121`, `RND-Q-078`, `RND-Q-094` restent au statut « Ouverte » dans le registre.

### 5.2 Décisions qui peuvent attendre

| Question | Pourquoi elle peut attendre |
|---|---|
| Q-076 similarité de signes | Aucun impact architectural, seulement juridique |
| Q-081 contraste imprimé | Aucun impact architectural |
| Q-090 le token `voice` | Notion non opérationnelle |
| Q-093 toutes les compositions ou un sous-ensemble | Optimisation, pas architecture |
| Q-118 doublage multilingue | Dépend du public |

### 5.3 Décisions qui ne peuvent pas être prises aujourd'hui

| Question | Ce qui manque |
|---|---|
| Q-111 orchestrer Blender | Avis juridique sur la GPL + test d'infrastructure |
| Q-112 qualité d'aperçu | Prototype de rendu |
| Q-116 seuil de boucle agentique | Données d'usage réelles |

## 6. La dette de recherche du programme

[PROPOSITION] Le programme a produit 43 études et 133 propositions **sans un seul utilisateur consulté,
sans un seul entretien, sans une seule mesure de performance**. C'est son état réel. (La V1 existe
depuis la PR #8, mais elle n'a été confrontée au corpus que statiquement par `RND-PL-01` : aucun test
d'usage n'en est sorti.)

| Dette | Ampleur | Risque |
|---|---|---|
| **Aucun test d'usage** | 63 hypothèses non instruites | Les modèles peuvent être élégants et inutilisables |
| **Aucun prototype** | 43 études argumentées ; une V1 existe, confrontée seulement en lecture (`RND-PL-01`) | Le risque le plus élevé porte sur la temporalité et la composition, non implémentées |
| **Aucune mesure** | Performances inconnues | Les volumes annoncés ne sont pas tenables peut-être |
| **Aucun entretien de terrain** | Aucune observation de studio | Les pipelines décrits viennent de la littérature |
| **Licences non auditées** | 62 sources, 0 fichier LICENSE lu | Risque juridique non quantifié |

**Ce n'est pas un échec** : c'est exactement ce qu'une phase de recherche documentaire produit. Mais
c'est une raison de ne pas ouvrir la phase de spécification avant d'avoir réduit cette dette.

## 7. Ce que le programme a établi solidement

Pour ne pas terminer sur les seules limites, voici ce qui résiste à l'examen :

| Acquis | Preuve de solidité |
|---|---|
| La séparation modèle / projection | Trois domaines l'ont dérivée indépendamment |
| La provenance obligatoire | Présente dans les trois, avec les mêmes champs |
| Les trois états de vérification | Apparus spontanément dans trois contextes différents |
| Le refus de l'aller-retour | Démontré par trois inventaires de formats |
| L'impossibilité du PDF/X avec les briques actuelles | Vérifié, documenté, non contourné |
| Le timecode n'est pas un modèle temporel | Démontré par la dérive NDF |
| La GPL empêche l'intégration, pas l'orchestration | Distinction juridique documentée |
| La brique la plus adaptée n'est pas libre | Vérifié pour GSAP et Remotion |

## 8. Ce que le programme n'a pas établi

| Non établi | Conséquence |
|---|---|
| Qu'un non-professionnel peut réellement utiliser ces modèles | Le public visé n'a jamais été consulté |
| Que les performances tiennent | Aucune mesure |
| Que les studios fonctionnent comme décrit | Aucune observation |
| Que les propositions sont cohérentes entre domaines | Croisement fait ici, mais non prototypé |
| Que le produit est viable économiquement | Aucune étude de coût |

## 9. Recommandation au porteur du projet

[PROPOSITION] Trois étapes, dans cet ordre, avant toute spécification :

1. **Trancher les cinq décisions de la section 5.1.** Elles sont documentées, argumentées, et chacune
   a une option par défaut proposée. Sans elles, toute spécification sera à refaire.
2. **Réduire la dette par le prototype, pas par l'étude.** Un prototype de modèle temporel sur cinq
   plans et un prototype de flux multipage sur trois pages instruiraient plus d'hypothèses que dix
   nouvelles études.
3. **Consulter.** Un studio de production, trois non-professionnels représentatifs, un imprimeur. Une
   journée de conversation vaut probablement plus que la totalité des soixante hypothèses ouvertes.

Le programme de recherche a rempli son objet documentaire. Le risque, désormais, n'est plus le manque
d'information : c'est de continuer à produire de la documentation là où il faudrait produire des
prototypes.

## 10. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Comparaison des trois domaines, sept invariants, socle commun, cinq décisions ordonnées, dette de recherche nommée. |
| 2026-12-14 | 0.2 | Après la fusion de la V1 (PR #8) : renvoi vers `RND-PL-01` (confrontation recherche ↔ implémentation), compteurs de registres remis à jour. |
| 2026-12-14 | 0.3 | `RND-PL-02` instruit `RND-Q-122` : recommandation « bibliothèque de mécanismes + enveloppe minimale ». |
| 2026-12-14 | 0.4 | Les cinq décisions du programme sont instruites (`RND-PL-02` à `RND-PL-06`) ; compteurs de registres mis à jour (SRC 65, PROP 155, HYP 65, Q 113). |
