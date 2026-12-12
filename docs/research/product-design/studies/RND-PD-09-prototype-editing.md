# RND-PD-09 — Prototype Editing & Interaction Models

**Document :** `RND-PD-09`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude d'édition d'interactions  
**Domaine :** Product Design Studio (`RND-PD`)  
**Études liées :** `RND-PD-03`, `RND-PD-07`, `RND-PD-08`  
**Sources :** voir [`registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment une personne qui n'est pas designer ni développeur définit-elle le
comportement d'un prototype sans écrire de code, et sans produire un comportement incohérent ?**

C'est le point où les outils professionnels échouent le plus souvent auprès des non-experts : le
prototype interactif de Figma ou de Penpot suppose une pensée de graphe (frames, connexions,
triggers, animations) que peu de gens maîtrisent.

Cette étude cherche une **modélisation du comportement** qui soit :

- expressive pour les cas courants ;
- vérifiable (on peut dire si elle est complète et cohérente) ;
- éditable par un non-technicien ;
- compatible avec le runtime de `RND-PD-08`.

Hors périmètre : l'exécution (`RND-PD-08`), le test (`RND-PD-10`), l'animation avancée (`RND-AN`).

## 2. Le problème posé par les outils existants

[PRATIQUE] Dans les outils de prototypage professionnels, définir une interaction exige de :

1. créer une connexion entre deux frames ;
2. choisir un déclencheur (clic, survol, glisser, minuterie) ;
3. choisir une action (naviguer, ouvrir overlay, retour, changer d'état) ;
4. choisir une transition (animation, durée, easing) ;
5. répéter pour chaque cas, y compris les états d'erreur.

Pour un non-designer, cela produit trois effets observés en pratique :

- **Couverture partielle** : seuls le cas nominal et un cas d'erreur sont modélisés ;
- **Incohérence** : deux écrans équivalents se comportent différemment ;
- **Abandon** : le prototype reste une suite de captures cliquables, insuffisante pour tester.

## 3. Proposition : trois niveaux d'édition

[PROPOSITION] Séparer l'édition d'interaction en trois niveaux, du plus guidé au plus explicite.

| Niveau | Ce que l'utilisateur fait | Ce que le système déduit | Public |
|---|---|---|---|
| **1. Comportement par défaut** | Rien : le prototype fonctionne dès la génération | Navigation, états, retours, validations standards | Tous |
| **2. Ajustement de sens** | Il décrit en langage naturel ou choisit parmi des options (« après l'annulation, revenir au détail avec un message de confirmation ») | Traduction en opérations de graphe | Non-designer |
| **3. Édition explicite** | Il manipule le graphe d'interaction (connexions, conditions) | Aucune : vérification seulement | Utilisateur avancé |

Le niveau 1 est le plus important et le plus négligé : **un prototype généré doit déjà interagir
correctement** pour les comportements standards, sans édition.

### 3.1 Ce que le niveau 1 doit couvrir

[PROPOSITION] Comportements déduits sans édition :

- chaque action d'un écran mène à la destination prévue par le flow ;
- un formulaire valide ses champs requis et affiche les erreurs selon le schéma de données ;
- une action destructive demande confirmation ;
- un chargement affiche un état `loading` si la latence simulée existe ;
- un retour arrière restaure l'état précédent, y compris les données saisies ;
- une action soumise à une règle métier est désactivée avec explication.

Ces six comportements couvrent une large part de ce que les praticiens ajoutent manuellement, et
leur déduction est déterministe à partir du flow, du schéma de données et des règles.

### 3.2 Le niveau 2 : le langage naturel comme interface d'édition

[PROPOSITION] L'utilisateur formule une intention ; l'agent la traduit en **opérations de graphe
proposées**, affichées et validées.

```text
Utilisateur : « Si le client annule, il doit voir une confirmation avant, et ensuite
                revenir au détail avec un message vert. »

Proposition d'opérations :
  1. Ajouter un état confirm_dialog à SCR-020
  2. Ajouter une arête N-1 → confirm_dialog (trigger: tente d'annuler)
  3. Ajouter une arête confirm_dialog → N-4 (trigger: confirme)
  4. Ajouter un état success_toast sur SCR-020
  5. Ajouter une arête N-4 → SCR-020[success_toast]
  [Accepter] [Refuser] [Modifier]
```

Ce mode a deux avantages décisifs :

- il ne demande pas de comprendre la notion de graphe ;
- il produit une trace lisible, vérifiable et réversible (les opérations sont journalisées).

## 4. Le modèle d'interaction

[PROPOSITION] Une interaction est un objet typé, pas une propriété cachée d'un composant :

```jsonc
{
  "id": "INT-042",
  "on": { "component": "CMP-031", "instance": "ACT-1", "event": "click" },
  "when": { "all": [ { "fact": "reservation.status", "op": "eq", "value": "confirmed" } ] },
  "do": [
    { "kind": "open_overlay", "overlay": "confirm_cancel" }
  ],
  "else": [
    { "kind": "show_error", "message": "ref.cancel_too_late" }
  ],
  "transition": { "kind": "slide_up", "duration": "motion.2", "easing": "motion.ease_out" },
  "source": { "kind": "deduced", "from": "FLOW-012" }
}
```

Propriétés :

- **`source`** : une interaction peut être *déduite* (niveau 1), *demandée* (niveau 2) ou *explicite*
  (niveau 3). L'utilisateur voit d'où elle vient.
- **`when`** : la condition ne peut référencer que des faits du modèle de données et des règles
  déclarées. Aucune expression libre.
- **`do`** : un vocabulaire fermé d'actions. La liste s'étend par version de schéma, pas par projet.

## 5. Le vocabulaire d'actions

[PROPOSITION] Douze actions suffisent pour la V1 :

| Action | Effet | Vérification associée |
|---|---|---|
| `navigate` | Changer d'écran | La cible existe |
| `back` | Revenir en arrière | L'historique existe |
| `open_overlay` | Ouvrir une modale ou un panneau | L'overlay existe |
| `close_overlay` | Fermer | Un overlay est ouvert |
| `set_state` | Changer l'état d'un écran | L'état est déclaré |
| `set_value` | Écrire une valeur de démonstration | Le champ existe |
| `validate` | Déclencher la validation d'un formulaire | Un formulaire est présent |
| `show_message` | Afficher un message (succès, erreur, info) | La clé de message existe |
| `wait` | Simuler une attente | La durée est déclarée |
| `submit_mock` | Simuler l'envoi d'un formulaire | Un jeu de données couvre le résultat |
| `toggle` | Inverser un état simple | Le champ est booléen |
| `emit_test_event` | Signaler un événement de test au shell | L'événement est dans le schéma |

**Volontairement exclu en V1 :** `fetch`, `eval`, `run_script`, `redirect_external`. Ces actions
introduisent du réseau et du code arbitraire, donc du non-déterminisme et des risques de sécurité.

## 6. Vérification de cohérence des interactions

[PROPOSITION] Quatre contrôles par écran et quatre contrôles par prototype :

| Contrôle | Défaut détecté |
|---|---|
| Couverture d'action | Un contrôle interactif sans aucune interaction |
| Accessibilité d'action | Un contrôle qui n'est pas atteignable au clavier |
| Message manquant | Une action qui affiche une clé de message inexistante |
| Condition invalide | Une condition référençant un fait absent du schéma |
| Boucle non bornée | Un cycle d'actions sans sortie |
| Destination manquante | Une navigation vers un écran inexistant |
| État non atteignable | Un état déclaré qu'aucune interaction ne peut produire |
| Incohérence entre écrans | Deux interactions équivalentes avec des transitions différentes |

Le dernier contrôle est le moins évident et le plus utile : il maintient une cohérence perceptible
sans intervenir manuellement.

## 7. Édition directe et respect du modèle

[PROPOSITION] L'édition visuelle (déplacer un bloc, changer un libellé) et l'édition de
comportement doivent suivre la même règle que `RND-PD-01` §10 :

- une édition visuelle produit une **opération de composition** sur l'écran ;
- une édition de comportement produit une **opération d'interaction** ;
- les deux sont journalisées, réversibles, et regroupées en une révision nommée.

Aucune édition ne réécrit l'écran entier. C'est ce qui protège les ajustements de l'utilisateur
lorsqu'un agent reprend le document.

## 8. Ce que cette étude ne résout pas

- La charge cognitive réelle des trois niveaux pour un non-designer (`RND-HYP-026`).
- Le rendu des transitions et animations (voir `RND-AN`).
- La collaboration simultanée sur les interactions.
- La migration des interactions lors d'un changement de version de schéma.
- L'internationalisation des messages.

## 9. Critères vérifiables

| ID | Critère | Méthode |
|---|---|---|
| `RND-PD-09-C01` | Un prototype généré comporte des interactions déduites, sans édition préalable, sur six comportements au moins | Test fonctionnel |
| `RND-PD-09-C02` | Toute interaction possède une provenance (`deduced`, `requested`, `explicit`) | Validation de schéma |
| `RND-PD-09-C03` | Aucune interaction ne peut référencer une action hors du vocabulaire fermé | Validation de schéma |
| `RND-PD-09-C04` | Toute condition réfère un fait du schéma de données ou une règle déclarée | Test de validation |
| `RND-PD-09-C05` | Les huit contrôles de cohérence sont exécutés et signalés | Test fonctionnel |
| `RND-PD-09-C06` | Une intention exprimée en langage naturel produit un plan d'opérations réversible | Test de bout en bout |
| `RND-PD-09-C07` | Une édition visuelle ne modifie aucune autre propriété de l'écran | Test de non-régression |

## 10. Ce que cette étude ne prouve pas

- Aucune interface d'édition n'a été conçue ni testée.
- La compréhension des trois niveaux par un non-designer n'est pas vérifiée.
- Le vocabulaire de douze actions n'a pas été validé sur un corpus réel de prototypes.
- Le coût de génération et de vérification des interactions n'est pas mesuré.

## 11. Questions ouvertes

`RND-Q-055` (nouvelle) : quelles interactions un utilisateur veut-il vraiment modifier, et lesquelles
accepterait-il de voir déduites ? Voir aussi `RND-Q-050`, `RND-Q-051`.

## 12. Recommandation

[PROPOSITION] Faire fonctionner le prototype par défaut (niveau 1) avant de demander à l'utilisateur
d'éditer ; traduire les intentions en opérations proposées (niveau 2) ; réserver le graphe explicite
(niveau 3) aux utilisateurs avancés ; fermer le vocabulaire d'actions ; exécuter les huit contrôles
de cohérence à chaque modification.

## 13. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Trois niveaux d'édition, modèle d'interaction, vocabulaire fermé, contrôles de cohérence. |
