# RND-PD-04 — Wireframe Generation

**Document :** `RND-PD-04`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude de conception d'écrans (bas niveau de fidélité)  
**Domaine :** Product Design Studio (`RND-PD`)  
**Études précédentes :** `RND-PD-01`, `RND-PD-02`, `RND-PD-03`  
**Études liées :** `RND-PD-05` (UI Design), `RND-PD-06` (Design Systems), `RND-PD-18` (Content design), `RND-PD-19` (Data & form design)  
**Sources :** voir [`registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Cette étude répond à la question : **comment MIRACraft produit-il un wireframe qui sert réellement
la réflexion et la validation, plutôt qu'une image décorative présentée comme une maquette ?**

Elle couvre :

- la fonction du wireframe dans le processus professionnel ;
- le rapport entre wireframe, modèle d'exigence et flow ;
- les niveaux de fidélité et le niveau utile pour un non-designer ;
- la structure d'un modèle de wireframe éditable ;
- la génération par agent : ce qu'elle peut produire, ce qu'elle ne peut pas inventer ;
- les contrôles de qualité déterministes ;
- la question du contenu réel (UX writing) ;
- les états, l'accessibilité et le responsive au niveau structurel.

Hors périmètre : composition visuelle finale (`RND-PD-05`), composants réutilisables (`RND-PD-07`),
exécution interactive (`RND-PD-08`).

## 2. La fonction réelle du wireframe

[PRATIQUE] Un wireframe existe pour trois raisons, dans cet ordre :

1. **Tester une structure avant d'investir dans l'esthétique.** Changer une hiérarchie de contenu sur
   un wireframe coûte des minutes ; sur une interface finie, des jours.
2. **Rendre explicites les décisions de contenu et de priorité** : quoi montrer, dans quel ordre,
   avec quelle importance relative.
3. **Alimenter la conversation entre produits, UX et développement** sur ce qui doit exister, avant
   de discuter de l'apparence.

Ce n'est pas un préalable à la « vraie maquette ». C'est un poste de dépense d'attention. Un
wireframe de mauvaise qualité — des rectangles sans contenu — ne teste rien et ne convainc personne.

[PRATIQUE] Les wireframes professionnels contiennent des contenus représentatifs, des contraintes,
des annotations et des états. Le dossier v0.1 le dit déjà correctement (phase D).

## 3. Le problème posé par la génération automatique

Un agent peut générer un wireframe en quelques secondes. Il peut aussi :

- inventer des contenus qui n'existent dans aucun modèle ;
- produire une structure plausible pour un produit qui n'existe pas ;
- ignorer les états d'erreur, vides et hors ligne ;
- placer une action destructrice en action principale ;
- produire une hiérarchie visuelle contradictoire avec la priorité des besoins.

**Un wireframe généré sans traçabilité est un décor.** Le problème n'est donc pas de générer des
rectangles, mais de contraindre la génération à un modèle validé.

## 4. Proposition : le wireframe est une projection, pas un dessin

### 4.1 Principe

[PROPOSITION] Un wireframe MIRACraft est une **projection structurée** calculée à partir de :

| Entrée | Ce qu'elle fournit |
|---|---|
| Cas d'usage (`RND-PD-02`) | Les actions principales et les garanties attendues |
| Flow (`RND-PD-03`) | Les états de l'écran et les transitions |
| Architecture de l'information | Les objets exposés, les collections, les tâches accessibles |
| Exigences | Les champs, contraintes et règles |
| Contenus (UX writing) | Les libellés réels ou des marqueurs explicites de contenu manquant |

Le wireframe ne contient pas de décision qui ne soit traçable à l'une de ces sources. Si une
structure ne peut pas être justifiée, elle doit être marquée comme **proposition de l'agent**.

### 4.2 Modèle d'un wireframe

```jsonc
{
  "id": "WF-024",
  "screenRef": "SCR-020",
  "stateRef": "confirmed",
  "fidelity": "structural",          // sketch|structural|detailed
  "viewport": "mobile-390",
  "realizes": ["FLOW-012"],
  "blocks": [
    {
      "id": "BLK-1",
      "kind": "header",
      "content": { "title": "Votre réservation" },
      "priority": "primary"
    },
    {
      "id": "BLK-2",
      "kind": "summary",
      "bindsTo": ["reservation.startAt", "reservation.host", "reservation.price"],
      "content": "placeholder"       // contenu de démonstration marqué comme tel
    },
    {
      "id": "BLK-3",
      "kind": "action_group",
      "actions": [
        { "id": "ACT-1", "label": "Annuler la réservation", "enablesTask": "cancel",
          "ruleRef": "BR-008", "emphasis": "secondary", "confirm": true },
        { "id": "ACT-2", "label": "Contacter l'hôte", "enablesTask": "message",
          "emphasis": "primary" }
      ]
    }
  ],
  "annotations": [
    { "targetBlockId": "BLK-3", "kind": "rule", "text": "L'annulation peut être indisponible selon BR-008." }
  ],
  "missingContent": ["reservation.host"]  // données non définies dans le modèle
}
```

Trois propriétés importantes :

- **`missingContent`** : le système déclare ce qui manque au lieu d'inventer. Un champ non défini
  dans le modèle produit un bloc marqué, pas un faux contenu crédible.
- **`emphasis` est justifiée** : une action principale doit correspondre à une tâche du flow. Une
  action secondaire ne peut pas occuper le rôle principal sans justification.
- **`annotations`** sont des artefacts, pas des commentaires libres : elles ont une cible et un type.

### 4.3 Les trois niveaux de fidélité

| Niveau | Contenu | Usage | Généré par agent ? |
|---|---|---|---|
| **Sketch** | Zone libre, esquisse, intention | Exploration, atelier | Oui, avec latitude |
| **Structural** | Blocs typés, contenu réel ou marqué, actions, états | Réflexion et test rapide | Oui, sous contrainte du modèle |
| **Detailed** | Grille, espacements, hiérarchie visuelle, annotations | Base de la composition UI | Non : transition vers `RND-PD-05` |

[PROPOSITION] Le niveau par défaut pour un non-designer est **structural**, pas sketch. L'esquisse
libre paraît plus facile, mais elle n'aide pas un utilisateur qui ne sait pas dessiner ; elle
produit un dessin pauvre qu'il interprétera comme une interface pauvre.

Un mode `sketch` reste disponible pour un usage de facilitateur (atelier, brainstorming) et doit
être présenté comme tel.

## 5. Génération : ce que l'agent peut faire et ce qu'il doit demander

### 5.1 Ce qui peut être généré sans risque

- une structure de blocs à partir d'un cas d'usage et d'un flow ;
- des libellés proposés, marqués `draft`, révisables ;
- des états dérivés (vide, chargement, erreur) à partir de la description du flow ;
- des annotations reliées aux règles métier ;
- des variations de hiérarchie (deux ordres de blocs possibles) pour comparaison.

### 5.2 Ce qui doit être demandé ou signalé

| Élément | Raison |
|---|---|
| Contenu métier réel (prix, noms, textes légaux) | Ne peut pas être inventé ; dépend de l'utilisateur |
| Politique d'accès aux actions | Dépend des règles et du rôle |
| Priorité de l'action principale | Décision produit |
| Choix d'une structure parmi plusieurs | Décision de conception |
| Présence d'un formulaire complexe | Dépend d'une analyse de données (`RND-PD-19`) |

### 5.3 Une génération avec justification

[PROPOSITION] Chaque bloc généré porte une **justification de provenance** : `fromFlow`, `fromRule`,
`fromRequirement`, `agentProposal`. L'utilisateur peut filtrer l'affichage pour voir ce qui est
sourcé et ce qui est suggéré. C'est un mécanisme simple qui change la nature de la confiance : au
lieu de « l'agent a fait quelque chose », on lit **pourquoi**.

## 6. Contrôles déterministes du wireframe

Ces contrôles ne nécessitent aucune IA et doivent être exécutés à chaque génération ou modification.

| Contrôle | Défaut détecté | Gravité |
|---|---|---|
| Action sans cible | Un bouton qui ne déclenche aucune tâche du flow | Bloquante |
| Action principale absente | La tâche visée par l'écran n'est atteignable que par une action secondaire | Majeure |
| État manquant | L'écran n'a pas d'état vide, chargement ou erreur alors que le flow en prévoit | Majeure |
| Données non définies | Un bloc affiche un champ absent du modèle | Majeure |
| Action destructrice non confirmée | Suppression, annulation ou paiement sans étape de confirmation | Bloquante |
| Action inaccessible | Un contrôle sans nom accessible | Bloquante (accessibilité) |
| Contenu masqué | Un contenu principal absent en mobile sans équivalent | Majeure |
| Annotation orpheline | Une annotation sans cible valide | Mineure |

[PROPOSITION] Ces huit contrôles couvrent une grande partie des wireframes de mauvaise qualité
observés en pratique. Ils sont plus utiles qu'une génération plus « belle ».

## 7. Contenu réel et place de l'UX writing

[PRATIQUE] Un wireframe avec du « Lorem ipsum » teste la mise en page, pas la compréhension. Pour
tester la compréhension — qui est l'objectif d'un non-designer — il faut du contenu plausible.

[PROPOSITION] Trois règles :

1. **Contenu réel si disponible** dans le modèle produit.
2. **Contenu de démonstration marqué** comme tel, mais réaliste dans sa longueur et sa nature
   (un nom d'hôte, pas « texte »).
3. **Contenu manquant déclaré** : il apparaît comme une liste d'entrées `missingContent` à traiter.

L'étude dédiée au content design (`RND-PD-18`) traitera la génération de microcopie, les messages
d'erreur, les états vides et les libellés d'action.

## 8. États et responsive au niveau structurel

[PROPOSITION] Un écran n'a pas « un » wireframe : il a **un wireframe par état significatif**.

États obligatoires dérivés du flow et du type d'écran :

| État | Déclencheur de présence |
|---|---|
| `default` | Toujours |
| `loading` | Chargement asynchrone déclaré |
| `empty` | Collection pouvant être vide |
| `error` | Condition d'échec dans le flow |
| `disabled` | Action soumise à une règle |
| `success` | Confirmation d'une action |
| `expired` | Objet dont l'état change avec le temps (réservation, offre) |

Responsive structurel : les wireframes sont produits à deux viewports au minimum (mobile 390 et
desktop 1440), et la relation de contenu entre les deux doit être explicite : **mêmes contenus,
hiérarchie adaptée**, ou contenu retiré avec justification.

## 9. Ce que cette étude ne résout pas

- La structure exacte des blocs (taxonomie, nombre de types) reste ouverte.
- La qualité perçue d'un wireframe structural pour un non-designer n'est pas testée.
- La génération de wireframes à partir de captures ou de sites existants n'est pas traitée.
- L'édition directe du wireframe (déplacement, ajout de blocs) dépend du mode de synchronisation de
  `RND-PD-01` §10 et n'est pas spécifiée ici.

## 10. Critères vérifiables

| ID | Critère | Méthode |
|---|---|---|
| `RND-PD-04-C01` | Tout wireframe référence un écran, un état et un viewport | Validation de schéma |
| `RND-PD-04-C02` | Aucun bloc généré ne contient de contenu non marqué ni non tracé à une source | Validation de schéma + test de génération |
| `RND-PD-04-C03` | Les huit contrôles déterministes sont exécutés et leurs résultats visibles | Test fonctionnel |
| `RND-PD-04-C04` | Tout écran dont le flow prévoit une erreur possède un wireframe d'état `error` | Rapport de couverture |
| `RND-PD-04-C05` | Toute action principale correspond à une tâche atteignable du flow | Validation croisée |
| `RND-PD-04-C06` | Chaque annotation possède une cible existante et un type | Validation de schéma |
| `RND-PD-04-C07` | Un utilisateur peut identifier l'action principale d'un écran sans assistance | Test utilisateur (non réalisé) |

## 11. Questions ouvertes

Inscrites au registre : `RND-Q-041` (expressivité de mise en page), `RND-Q-043` (accessibilité
automatique), plus `RND-Q-010` (granularité).

## 12. Recommandation

[PROPOSITION] Retenir le wireframe **structurel** comme artefact par défaut et comme projection du
modèle ; exiger une justification de provenance par bloc ; exécuter les huit contrôles
déterministes ; déclarer les contenus manquants au lieu de les inventer.

## 13. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Projection structurée, trois fidélités, contrôles déterministes, contenu réel et états. |
