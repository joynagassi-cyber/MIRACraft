---
name: interrogate-2
description: Use before merging a non-trivial change, when two agents with different models must find what the author cannot see. Read-only adversarial review with a fixed rubric and a reproduction bar.
---

# Revue adverse à deux modèles

Le signal vient de la diversité des modèles, pas d'un persona. Un modèle qui relit son propre travail
note sur une courbe : mêmes angles morts, même goût. Deux familles de modèles différentes se trompent
différemment.

Avec deux modèles, le consensus « 2 modèles sur 4 » est impossible. Le critère de remplacement est la
**reproduction** : une trouvaille vaut si elle cite `fichier:ligne` et une commande qui la montre, ou
un contre-exemple exécutable. Sans reproduction, la trouvaille est rejetée avec un motif écrit.

## Rôles

- **Auteur** : a écrit le diff, fournit l'intention et les artefacts de vérification.
- **Juge** : autre modèle, lecture seule, ne modifie rien, ne connaît pas la conversation de l'auteur.
- **Lead** : humain, tranche. Il a le contexte que le juge n'a pas (délais, décisions déjà prises).

## Entrée du juge

Un seul message, trois blocs :

1. L'intention en un paragraphe, et ce que le changement ne cherche pas à faire.
2. Le diff complet (`git diff <base>...HEAD`) et les chemins des artefacts produits.
3. La grille, identique à chaque passage :

| Critère | Question |
|---|---|
| Correction | Le code fait-il ce que l'intention dit, sur les chemins erreur, annulation, vide ? |
| Preuve | La sortie citée peut-elle être reproduite par une commande ? |
| Périmètre | Y a-t-il du code, une option ou une abstraction sans appelant ? |
| Structure | Une règle du dépôt est-elle contournée (types, lint, frontière entre modules) ? |
| Duplication | Deux chemins écrivent-ils la même chose sans garde ? |

## Sortie du juge

Une liste de trouvailles, chacune avec : sévérité, `fichier:ligne`, la commande ou le contre-exemple
qui la montre, et le correctif proposé. Puis un verdict en une ligne.

## Tri du lead

Quatre seaux, aucun autre : **À faire** (bloque la fusion), **À considérer** (juste mais hors du
moment), **Noté** (vrai, sans action), **Rejeté** (faux, hors sujet, ou sans reproduction).
Chaque rejet porte une raison d'une ligne. Un juge qui ne reçoit jamais de rejet motivé dérive vers le
bruit.

## Ce qu'il ne faut pas faire

- Donner au juge la conversation de l'auteur : il hérite des mêmes justifications.
- Demander au juge d'appliquer ses correctifs. Il propose, l'auteur corrige, la preuve repasse.
- Compter les trouvailles comme un score. Zéro trouvaille sur un diff risqué est un signal de juge
  trop mou, pas de code parfait.
