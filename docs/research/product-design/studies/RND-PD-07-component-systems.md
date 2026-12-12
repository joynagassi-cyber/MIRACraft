# RND-PD-07 — Component Systems

**Document :** `RND-PD-07`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude de modèle de composants  
**Domaine :** Product Design Studio (`RND-PD`)  
**Études liées :** `RND-PD-05`, `RND-PD-06`, `RND-PD-08` (runtime), ADR-038  
**Sources :** voir [`registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment MIRACraft modélise-t-il un composant, ses variantes, ses états et ses
instances, de façon à ce qu'un changement de définition soit propagé de manière contrôlée et
qu'un non-designer puisse l'utiliser sans en casser la structure ?**

C'est le sujet le plus technique du Product Design après le modèle de graphe. Il conditionne :

- la cohérence visuelle entre écrans ;
- la capacité d'un agent à modifier un composant sans réécrire les écrans ;
- l'effort de handoff pour le développement ;
- la faisabilité du design system (`RND-PD-06`).

## 2. État de l'art : ce que font les outils professionnels

[PRATIQUE] Les outils professionnels convergent sur un modèle commun, malgré des vocabularies
différents :

| Concept | Figma | Sketch | Penpot |
|---|---|---|---|
| Définition réutilisable | Component | Symbol | Component |
| Occurrence | Instance | Instance | Instance |
| Variation déclarée | Variant (propriétés) | Symbol override + variantes | Variant |
| Surcharge locale | Override | Override | Override |
| État interactif | Variant + prototype | Variant + prototype | Variant + interaction |
| Contenu substituable | Slot (component property) | Override de texte | Slot |

[PRATIQUE] Le modèle dominant est donc : **définition → instance → override**. Toute la difficulté
réside dans la troisième notion : que peut-on surcharger, et que se passe-t-il quand la définition
change ?

[PRATIQUE] Les outils professionnels ont historiquement mal géré deux cas :

1. **Le conflit d'override** : la définition change sur une propriété que l'instance a surchargée.
2. **La variante manquante** : une instance référence une variante supprimée.

Ces deux cas sont la cause principale de désynchronisation dans les bibliothèques partagées.

## 3. Proposition : séparer quatre notions

[PROPOSITION] MIRACraft distingue rigoureusement quatre notions que les outils mélangent souvent :

| Notion | Définition | Modifiable par l'utilisateur ? |
|---|---|---|
| **Définition** | Le composant lui-même : propriétés, structure interne, variantes déclarées | Oui, dans le système de design |
| **Instance** | Une occurrence dans un écran, référençant la définition et une variante | Non (créée, supprimée) |
| **Override** | Surcharge explicite et déclarée d'une propriété autorisée | Oui, dans les limites déclarées |
| **Slot** | Zone de contenu substituable, typée | Oui, avec contenu autorisé |

### 3.1 Le contrat d'override

[PROPOSITION] Un composant déclare **explicitement** ce qui peut être surchargé. Une propriété non
déclarée n'est pas surchargeable — et l'interface ne doit pas laisser croire qu'elle l'est.

```jsonc
{
  "id": "CMP-031",
  "name": "ActionButton",
  "props": [
    { "name": "label",     "type": "string",  "required": true,  "overridable": true },
    { "name": "variant",   "type": "enum",    "values": ["primary","secondary","ghost"], "overridable": true },
    { "name": "icon",      "type": "iconRef", "overridable": true },
    { "name": "density",   "type": "enum",    "values": ["compact","comfortable"], "overridable": false }
  ],
  "slots": [],
  "states": ["default","hover","focus","active","disabled","loading"],
  "a11y": {
    "role": "button",
    "accessibleName": "from:label",
    "keyboard": ["Enter", "Space"],
    "focusVisible": true,
    "minTargetSize": "24px"
  },
  "tokens": {
    "background": "{color.action.primary}",
    "foreground": "{color.text.onPrimary}",
    "radius": "{radius.control}"
  },
  "apgPattern": "button"
}
```

Deux champs méritent attention :

- **`density: overridable: false`** : la densité est décidée au niveau du système, pas de l'écran.
  C'est ce qui empêche un écran généré de dériver visuellement.
- **`a11y` fait partie de la définition**, pas de l'usage. Un composant sans contrat d'accessibilité
  ne peut pas être publié dans une release.

### 3.2 Les états ne sont pas des variantes

[PROPOSITION] Distinguer soigneusement :

| Catégorie | Exemple | Nature |
|---|---|---|
| **Variante** | `primary`, `secondary` | Choix sémantique de conception |
| **État d'interaction** | `hover`, `focus`, `pressed` | Transitoire, piloté par l'utilisateur |
| **État de données** | `loading`, `error`, `empty` | Piloté par les données |
| **État de disponibilité** | `disabled`, `readonly` | Piloté par une règle métier |

Les outils professionnels tendent à tout modéliser comme des variantes, ce qui produit des
explosions combinatoires (3 variantes × 6 états × 2 densités = 36 cas). Une distinction explicite
permet au système de générer automatiquement les états d'interaction à partir du contrat, et de
réserver les variantes déclarées aux choix de conception.

## 4. Propagation des changements

[PROPOSITION] Le scénario redouté : la définition change, des instances existent avec des overrides.
Quatre cas, traités différemment :

| Situation | Traitement | Visibilité |
|---|---|---|
| Propriété modifiée non surchargée | Application automatique | Discrète |
| Propriété modifiée **et** surchargée | Conflit : l'override est conservé, un avertissement est créé | Explicite |
| Variante utilisée supprimée | Erreur de validation bloquante | Bloquante |
| Slot typé modifié | Contenu incompatible → validation en erreur | Bloquante |

Le point clé : **un override est toujours conservé par défaut**. Il représente une décision locale,
pas une erreur. Le conflit est signalé, jamais résolu silencieusement dans un sens ou dans l'autre.

[PROPOSITION] Un rapport d'impact liste, pour chaque instance : ce qui changera, ce qui est en
conflit, ce qui est cassé. L'utilisateur décide.

## 5. Le problème du contenu substituable

[PRATIQUE] Les slots sont la fonctionnalité la plus mal comprise des non-designers. « Je mets une
image ici » suppose que le slot accepte une image.

[PROPOSITION] Un slot est **typé** :

```jsonc
"slots": [
  { "name": "leadingIcon", "accepts": ["iconRef"], "max": 1 },
  { "name": "content", "accepts": ["text", "richText"], "required": true },
  { "name": "actions", "accepts": ["buttonInstance"], "max": 3 }
]
```

Un slot typé rend l'erreur impossible à l'édition : on ne peut pas déposer un bouton dans un slot
d'icône. Cela réduit le besoin de validation a posteriori, et donc le coût.

## 6. Composants et accessibilité

[PROPOSITION] Le contrat d'accessibilité du composant est dérivé de l'APG (SRC-054) et déclaré dans
la définition :

- rôle attendu ;
- nom accessible calculé (`from:label`, ou obligatoire) ;
- interaction clavier garantie ;
- taille minimale de cible ;
- gestion du focus (piège, restitution) pour les composants complexes (dialog, menu, combobox).

Un composant dont le contrat est incomplet est **rejeté à la publication**. C'est la seule manière
de garantir qu'un écran généré ne sera pas inutilisable au clavier.

Attention : l'APG n'est pas normatif (SRC-054). Il est une **source d'implémentation fidèle de
WAI-ARIA**, qui l'est. Le contrat de composant doit citer la version de l'APG consultée, car ses
recommandations évoluent.

## 7. Ce que cette étude ne traite pas

- La structure interne visuelle d'un composant (auto-layout, contraintes) : `RND-PD-17`.
- L'exécution des états dans un prototype : `RND-PD-08`.
- L'édition des composants par agent : `RND-PD-09`.
- Les composants de données complexes (tables, arbres, grilles) : `RND-PD-19`.

## 8. Critères vérifiables

| ID | Critère | Méthode |
|---|---|---|
| `RND-PD-07-C01` | Toute instance référence une définition et une variante existantes dans la release déclarée | Validation de schéma |
| `RND-PD-07-C02` | Une propriété non `overridable` ne peut pas être surchargée | Test de validation |
| `RND-PD-07-C03` | Un conflit d'override produit un avertissement conservant l'override | Test de scénario |
| `RND-PD-07-C04` | Une variante supprimée produit une erreur bloquante, pas un rendu par défaut | Test de scénario |
| `RND-PD-07-C05` | Tout composant publié possède un contrat d'accessibilité complet | Validation de schéma |
| `RND-PD-07-C06` | Un slot typé refuse un contenu non autorisé | Test fonctionnel |
| `RND-PD-07-C07` | Les états d'interaction ne sont pas modélisés en variantes déclarées | Inspection du modèle |

## 9. Ce que cette étude ne prouve pas

- Aucun composant n'a été modélisé ni rendu.
- Le comportement des utilisateurs non-designers face aux slots typés n'est pas testé.
- Le coût computationnel de la propagation d'impact sur un système de 200 composants n'est pas
  mesuré.
- L'adéquation des contrats APG pour les composants de données complexes reste à vérifier.

## 10. Questions ouvertes

`RND-Q-048` (nouvelle) : comment représenter les composants de données (table, treegrid, grille de
données) sans imposer une complexité de variantes ingérable ? Voir aussi `RND-Q-043`.

## 11. Recommandation

[PROPOSITION] Séparer définition, instance, override et slot ; rendre les overrides **déclarés** et
non implicites ; distinguer variantes et états ; conserver les overrides en cas de conflit avec
avertissement ; typer les slots ; intégrer le contrat d'accessibilité dans la définition et le
rendre obligatoire à la publication.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Quatre notions, contrat d'override, propagation, slots typés, accessibilité obligatoire. |
