# Board GitHub — structure, vues et conventions

**Projet :** [MIRACraft — Développement](https://github.com/users/joynagassi-cyber/projects/4) (n°4)
**Dernière mise à jour :** 2026-12-05
**API :** GraphQL uniquement — l'API REST classique des Projects est retirée.

## 1. Champs

| Champ | Type | Rôle |
|---|---|---|
| **Status** | sélection | À faire / En cours / En revue / Terminé / Bloqué |
| **Vague** | sélection | V0–V12 + Transverse |
| **Nature** | sélection | Vague / Porte / Chantier / Tâche / Suivi |
| **Porte** | sélection | G1–G6 / Aucune |
| **Revue** | sélection | qui relit (Aucune, Code, Architecture, Code et architecture, Produit, Sécurité, Licences et droits) |
| **Validation** | sélection | qui accepte (Aucune, Architecture, Propriétaire produit, Porte GO/NO-GO, Sécurité) |
| **HITL** | sélection | Non / Oui — acceptation / Oui — porte / Oui — décision écrite |
| **Durée** | texte | estimation (« 2 sem. », « 0,5 j ») |
| **Preuve** | texte | critère vérifiable de sortie |
| **Cible** | date | fin visée de la vague ou de la porte |

Ne pas recréer de champ « Statut » : le champ natif **Status** est l'unique source. Le champ
« Type » est réservé par GitHub ; utiliser **Nature**.

## 2. Vues

| N° | Nom | Disposition | Filtre | Usage |
|---|---|---|---|---|
| 1 | Toutes les tâches | Table | — | vue de travail complète |
| 4 | Kanban — livraison | Board (groupé par Status) | — | flux quotidien |
| 5 | Revue — à relire | Board | `status:"En revue"` | file de relecture |
| 6 | HITL — validations humaines | Table | `hitl:"Oui — acceptation","Oui — porte","Oui — décision écrite"` | ce qui attend une décision humaine |
| 7 | Bloqués | Table | `status:Bloqué` | escalade |
| 8 | Roadmap des vagues | Roadmap | `nature:Vague` | calendrier par champ **Cible** |

Conventions :

- la vue Kanban se groupe par **Status** ; l'ordre des colonnes est celui du flux
  (À faire → En cours → En revue → Terminé), **Bloqué** restant visible ;
- la roadmap n'affiche que les vagues : les tâches héritent de leur vague, elles ne polluent pas le
  calendrier ;
- les filtres sont posés par l'API. Vérifier leur rendu à l'écran au premier usage : un filtre
  accepté mais mal interprété afficherait une vue vide, pas une erreur.

## 3. Conventions de titre

| Nature | Forme | Exemple |
|---|---|---|
| Vague | `V<n> — Résultat` | `V2 — Éditeur Graphic réel` |
| Porte | `G<n> — Sujet` | `G1 — Budgets FigCraft WASM` |
| Chantier | `Chantier — Sujet` | `Chantier — CI/qualité` |
| Tâche | verbe à l'infinitif + objet | `Créer mira-engine-figcraft-wasm` |
| Suivi | nom du pilotage | `Plan de développement MIRACraft — V0 à V12 (suivi)` |

Le classement Nature/Revue/Validation/HITL a été posé automatiquement à partir du titre : une tâche
renommée doit être reclassée à la main si son sujet change de nature.

## 4. Créer un item

```graphql
mutation($p:ID!,$t:String!){ addProjectV2DraftIssue(input:{projectId:$p,title:$t}){ projectItem{id} } }
```

Puis renseigner chaque champ :

```graphql
mutation($p:ID!,$i:ID!,$f:ID!,$v:String!){
  updateProjectV2ItemFieldValue(input:{projectId:$p,itemId:$i,fieldId:$f,
    value:{singleSelectOptionId:$v}}){ projectV2Item{id} } }
```

Pour une date : `value:{date:"2027-01-15"}`. Pour un texte : `value:{text:"2 sem."}`.

## 5. Créer une vue

```graphql
mutation($p:ID!,$n:String!,$l:ProjectV2ViewLayout!,$c:ProjectV2ViewConfigurationInput){
  createProjectV2View(input:{projectId:$p,name:$n,layout:$l,configuration:$c}){
    projectV2View{id number name layout} } }
```

Contraintes constatées :

- `layout` vaut `BOARD_LAYOUT`, `TABLE_LAYOUT` ou `ROADMAP_LAYOUT` ;
- `configuration` n'accepte que `visibleFieldIds` ;
- une vue **roadmap refuse** `visibleFieldIds` (« Roadmap views do not support visible fields ») ;
- le filtre se pose ensuite par `updateProjectV2View(input:{viewId:…,filter:"…"})` ;
- le groupement par colonne n'est pas exposé en entrée : le board se groupe par défaut sur Status.

## 6. Recréer le board de zéro

1. `createProjectV2(ownerId, title:"MIRACraft — Développement")` ;
2. créer les champs `Vague`, `Nature`, `Porte`, `Revue`, `Validation`, `HITL` (sélection), `Durée`,
   `Preuve` (texte), `Cible` (date) ;
3. importer les 13 vagues, 6 portes, 5 chantiers, puis les tâches de chaque vague ;
4. renseigner Statut/Vague/Nature/Porte/Revue/Validation/HITL/Durée/Preuve/Cible ;
5. créer les six vues du §2 et poser les filtres ;
6. rattacher l'issue #6 (`addProjectV2ItemById`) comme item de suivi.

Les valeurs de **Revue**, **Validation** et **HITL** par défaut sont données par
[REVUE-VALIDATION.md](REVUE-VALIDATION.md) §2 : c'est la table de référence, pas une préférence
locale.
