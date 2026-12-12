# RND-PD-13 — Versioning & Change Management

**Document :** `RND-PD-13`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude de versionnement et de gestion du changement  
**Domaine :** Product Design Studio (`RND-PD`), transverse  
**Études liées :** `RND-PD-01`, `RND-PD-12`, `RND-PD-14`  
**Sources :** voir [`registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment un projet produit se versionne-t-il de manière compréhensible pour un
non-designer, auditable pour un professionnel, et exploitable par un agent qui doit reprendre un
travail des jours plus tard ?**

Sous-questions :

- quel objet versionner : artefact, projet, document, release ;
- qu'est-ce qu'une révision, un jalon, une branche ;
- comment un non-designer comprend-il « revenir à la version d'avant-hier » ;
- comment approuver, refuser, réviser ;
- comment migrer un projet quand le schéma change ;
- comment expliquer un historique sans jargon Git.

## 2. Faits

[FAIT] **SemVer 2.0.0** exige qu'une version publiée soit **immuable** : « une fois qu'une version a
été publiée, son contenu ne doit pas être modifié » (SRC-015). Il définit aussi les versions
pré-release et les métadonnées de build.

[FAIT] SemVer suppose une **API publique déclarée**. Pour un artefact de conception, l'équivalent
est son schéma (les propriétés qu'un consommateur peut lire). D'où la séparation
`schemaVersion` / `revision` proposée en `RND-PD-01`.

[FAIT] L'identification temporelle stable (UUIDv7, SRC-014) permet d'ordonner des révisions sans
dépendre d'une horloge locale ou d'un compteur central.

[PRATIQUE] Les systèmes professionnels de gestion de version de design (Figma, Sketch Cloud,
Penpot) proposent tous une notion d'**historique** et de **point de restauration**, mais rarement de
branche. La raison est simple : les branches sont un concept de développement, pas de conception.

## 3. Critères d'un bon modèle de versionnement

[PROPOSITION] Six critères, pour un utilisateur non-technicien :

| Critère | Signification |
|---|---|
| **Réversibilité** | On peut revenir à n'importe quel état antérieur sans perte |
| **Lisibilité** | L'historique raconte ce qui a changé et pourquoi, en langage humain |
| **Causalité** | Une révision est reliée à sa raison (retour de test, décision, modification manuelle) |
| **Granularité** | Une révision correspond à une intention, pas à chaque pixel |
| **Isolation** | Le travail non validé n'altère pas ce qui est approuvé |
| **Portabilité** | Le projet peut être exporté avec son historique |

## 4. Proposition : quatre niveaux de version

[PROPOSITION] Le modèle ne fait pas un seul « versionnement » mais quatre, avec des objets et des
règles distinctes :

| Niveau | Objet | Versionné par | Règle |
|---|---|---|---|
| **1. Révision d'artefact** | Un artefact | Incrément entier | Chaque mutation acceptée crée une révision immuable |
| **2. Jalon de projet** (`checkpoint`) | L'état complet du projet | Nommé et daté | Un jalon est créé à chaque étape franchie ou décision majeure |
| **3. Release de document** | Un livrable (handoff, prototype partagé) | SemVer | Immuable une fois publiée |
| **4. Version de schéma** | La forme des artefacts | SemVer | Migration outillée, compatibilité testée |

Un projet n'a donc **pas** un numéro de version unique : il a un état, des jalons et des releases.
Présenter un projet comme « v3.2 » est trompeur.

### 4.1 Les jalons (« checkpoints ») comme interface utilisateur

[PROPOSITION] C'est le seul niveau que le non-designer voit dans la navigation :

```text
Projet Réservation —
  ● Aujourd'hui, 14:32 — Après le test #3 (4 problèmes, 2 corrigés)
  ● Hier, 18:10 — Avant le test #3
  ● Hier, 11:04 — Validation des exigences d'annulation (par vous)
  ● 10 déc., 09:15 — Fin de la discovery
  ● 8 déc., 16:40 — Création du projet
```

Chaque jalon porte une **raison en langage clair**. L'utilisateur peut restaurer, comparer ou
repartir de là. Il n'a jamais besoin des termes « commit », « branche » ou « merge » pour le
comprendre.

### 4.2 Le travail non validé

[PROPOSITION] Pour isoler une exploration sans introduire de branches au sens Git, utiliser un
**espace d'exploration** :

- automatiquement créé lorsqu'un agent produit des propositions non acceptées ;
- visible comme un brouillon ;
- jetable en un clic ;
- fusionnable dans l'état principal par une action explicite ;
- jamais visible comme « l'état du projet ».

C'est l'équivalent de la branche, mais avec une métaphore compréhensible : **une zone de travail
provisoire**, pas une divergence.

## 5. Le cycle de vie d'une modification

[PROPOSITION]

```text
Intention (utilisateur ou agent)
   │
   ▼
Opération(s) proposée(s)  ────────▶ journal
   │
   ▼
Diff typé + analyse d'impact (RND-PD-12)
   │
   ▼
Validation humaine  ──── refus ──▶ l'opération reste dans le journal, non appliquée
   │
   ▼
Application → nouvelle révision (ou révision groupée)
   │
   ▼
Contrôles de cohérence + rapport de régression
   │
   ▼
Jalon éventuel
```

Règle structurante : **le refus est une donnée**. Un refus documente une intention rejetée, ce qui
évite qu'un agent propose à nouveau la même chose au tour suivant.

## 6. Approbation et statuts

[PROPOSITION] Le statut n'est pas seulement un champ : c'est un **processus** avec des acteurs.

| Statut | Qui peut l'atteindre | Signification opérationnelle |
|---|---|---|
| `draft` | Auteur, agent | Modifiable librement |
| `proposed` | Agent ou collaborateur | Soumis à validation |
| `approved` | Valideur désigné | Protégé de la modification automatique |
| `rejected` | Valideur | Conservé avec sa raison |
| `deprecated` | Auteur | Remplaçable, encore référençable |
| `superseded` | Système | Remplacé par un autre artefact lié |

Points importants :

- **L'agent peut proposer, jamais approuver.**
- Un artefact `rejected` n'est pas supprimé : il reste comme trace.
- Un artefact `approved` peut redevenir `proposed` si une modification est demandée, mais l'ancienne
  version reste approuvée et consultable.

## 7. Migration de schéma

[PROPOSITION] Trois règles :

1. **Aucune migration destructrice.** Une migration crée une nouvelle révision ; elle n'écrase pas
   l'historique.
2. **Chaque migration est outillée et testée** sur un corpus d'artefacts réels avant déploiement.
3. **Une migration non appliquée est visible** : l'artefact ancien continue à s'afficher, avec un
   indicateur « format ancien ».

Un projet peut donc survivre à plusieurs versions de schéma, ce qui est indispensable si le produit
sert des projets sur des années.

## 8. Ce que cette étude ne résout pas

- La collaboration simultanée et la fusion (`RND-Q-014`).
- Le versionnement des ressources binaires (assets) : voir `RND-GB-09`.
- Le verrouillage à granularité fine (par propriété).
- La signature ou la certification d'une révision.
- L'export de l'historique vers Git ou un autre système.

## 9. Critères vérifiables

| ID | Critère | Méthode |
|---|---|---|
| `RND-PD-13-C01` | Toute mutation acceptée crée une révision immuable consultable | Test fonctionnel |
| `RND-PD-13-C02` | Un jalon porte une raison en langage clair | Validation de schéma |
| `RND-PD-13-C03` | Restaurer un jalon ne supprime aucune révision ultérieure | Test d'historique |
| `RND-PD-13-C04` | Un artefact `approved` ne peut être modifié sans nouvelle validation | Test de permissions |
| `RND-PD-13-C05` | Un refus d'agent est conservé avec sa raison | Test fonctionnel |
| `RND-PD-13-C06` | Une release publiée est immuable | Test de tentative de modification |
| `RND-PD-13-C07` | Une migration conserve l'état antérieur et signale les artefacts non migrés | Test de migration |
| `RND-PD-13-C08` | Un utilisateur peut restaurer un état antérieur sans connaître les termes Git | Test utilisateur (non réalisé) |

## 10. Questions ouvertes

`RND-Q-063` (nouvelle : quelle granularité de révision est perçue comme utile par un non-designer —
par action, par session, par intention ?), plus `RND-Q-014`, `RND-Q-016`.

## 11. Recommandation

[PROPOSITION] Quatre niveaux de version distincts ; des jalons nommés comme unique interface ;
un espace d'exploration plutôt que des branches ; le refus comme donnée ; des migrations non
destructrices et outillées ; l'agent propose et n'approuve jamais.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Quatre niveaux, jalons, espace d'exploration, cycle de modification, statuts, migration. |
