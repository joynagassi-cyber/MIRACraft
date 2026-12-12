# RND-GB-02 — Workflows de branding et direction artistique

**Document :** `RND-GB-02`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude de compréhension métier  
**Domaine :** Graphic & Brand Studio (`RND-GB`)  
**Études liées :** `RND-GB-01`, `RND-GB-10` (tokens), `RND-GB-11` (composants), ADR-038  
**Sources :** voir [`../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment une identité de marque se construit-elle professionnellement, qu'est-ce qui
rend une marque cohérente et durable, et qu'est-ce qu'un outil peut réellement automatiser ?**

Cette étude fonde le Brand Studio. Elle est indispensable avant de parler de logo, de tokens ou de
charte : sans compréhension du processus de construction d'identité, un « Brand Studio » devient un
générateur de logos — exactement ce qu'ADR-038 écarte.

Hors périmètre : la déclinaison technique des tokens (`RND-GB-10`), les composants de marque
(`RND-GB-11`), l'export (`RND-GB-13`).

## 2. Faits

[FAIT] **ADR-038** (statut *Proposé*) définit la position du Brand System MIRACraft : définition
structurée et versionnée d'une identité, comprenant tokens, assets, composants, règles, guidelines et
releases, consommés par référence avec trois modes de liaison (`pinned`, `follow-latest`,
`selective`). Le Brand System n'est pas un tableau de logos.

[FAIT] **Canva Brand Kit** organise les ressources de marque en catégories : logos, couleurs,
polices, images, « brand voice ». Les **Brand Templates** contraignent la création. Les fonctionnalités
IA peuvent utiliser le contexte de marque pour produire des résultats « on-brand » (SRC-065).
C'est le modèle de référence grand public le plus abouti : **ressources en catégories + gabarits +
contexte de marque**. Il ne contient pas de notion de *règles* explicites, ni de *releases*.

[FAIT] Le corpus v1.7 (`15-design-system-component-management.md`) distingue déjà Brand Identity
System, User-Created Design System et Platform Design System, avec releases immuables et consommation
multi-documents. ADR-038 s'appuie sur cette base.

## 3. Ce qu'est une identité de marque

[PRATIQUE] Une identité de marque professionnelle se construit par couches, de l'abstrait au concret :

| Couche | Contenu | Livrable |
|---|---|---|
| **Stratégie** | Positionnement, promesse, personnalité, publics, concurrents | Plateforme de marque |
| **Territoire visuel** | Principes, atmosphère, références, parti pris | Moodboard, manifeste visuel |
| **Identité centrale** | Nom, logo/signe, typographie, couleurs, formes, iconographie | Signe + système |
| **Système** | Règles de composition, grilles, déclinaisons, usages | Guidelines |
| **Applications** | Supports, signalétique, numérique, éditorial | Déclinaisons |
| **Gouvernance** | Qui décide quoi, comment la marque évolue | Documentation, version |

[PRATIQUE] L'erreur la plus répandue chez les non-professionnels est de commencer par le logo. Le logo
est une **conclusion**, pas un point de départ : il synthétise une stratégie et un territoire déjà
choisis.

[PROPOSITION] Le Brand Studio doit donc imposer un ordre non contournable : **stratégie → territoire →
signe → système → application**. Contournable sur le mode expert, non contournable par défaut. C'est
la même logique que « comprendre avant de dessiner » du cadrage v0.1.

## 4. Ce qui rend une identité cohérente

[PRATIQUE] La cohérence n'est pas la répétition du même signe. Elle repose sur quatre mécanismes :

| Mécanisme | Description | Vérifiable ? |
|---|---|---|
| **Signature** | L'élément immédiatement reconnaissable (un signe, une couleur, une typographie) | Non |
| **Contraintes** | Ce qui est interdit ou limité (zones de protection, tailles minimales, fonds autorisés) | Oui |
| **Récurrence** | Ce qui apparaît dans toute application (proportions, grille, ton) | Partiellement |
| **Cohérence sémantique** | Les mêmes symboles désignent les mêmes réalités | Partiellement |

Les contraintes sont la partie la plus vérifiable et la moins présente dans les outils grand public.
Canva dispose de gabarits contraignants, mais pas de règles exprimées. Un Brand System sans règles
n'est pas un système : c'est une collection.

## 5. Ce qui distingue identité, charte et design system

Trois notions souvent confondues :

| Notion | Nature | Usage | Cycle de vie |
|---|---|---|---|
| **Identité** | Concept, stratégie, signe | Fondement | Décennies |
| **Charte / guidelines** | Règles et exemples documentés | Application humaine | Années |
| **Design system / Brand System** | Ressources exécutables et versionnées | Application par des outils | Mois (releases) |

[PROPOSITION] MIRACraft doit produire **les trois**, liés :

- l'identité comme document structuré (stratégie, territoire, décisions) ;
- la charte comme documentation générée et lisible ;
- le Brand System comme ressource exécutable, versionnée et consommée par les documents.

Une charte PDF seule ne permet pas l'application automatique ; un Brand System seul ne dit pas
pourquoi. L'un sans l'autre est incomplet.

## 6. La question du logo : ce qu'un outil peut et ne peut pas faire

[PROPOSITION] Le logo est le point le plus sensible du domaine. Il faut séparer quatre opérations :

| Opération | Automatisable ? | Risque |
|---|---|---|
| Explorer des directions de marque | Oui, comme facilitateur | Produire dix propositions creuses |
| Construire une forme de signe | Partiellement (outils vectoriels, génération) | Ressembler à une marque existante |
| Décliner un signe en variantes (monochrome, horizontal, favicon) | Oui | Aucun, c'est mécanique |
| Décider qu'un signe est le bon | **Non** | Décision humaine |

[PROPOSITION] MIRACraft peut générer des **explorations** de signes, jamais présenter un résultat
comme un logo final. Il doit :

- signaler la possibilité de similarité avec des marques existantes ;
- rappeler que l'usage commercial d'un signe généré ne garantit pas l'absence de droits tiers ;
- exiger une validation humaine explicite avant de déclarer un signe comme « identité ».

Ce dernier point n'est pas de la prudence excessive : un logo est un actif juridique.

[QUESTION] `RND-Q-076` : comment vérifier une similarité de signe sans disposer d'un accès aux
registres de marques, et que promet-on exactement à l'utilisateur ?

## 7. Le territoire visuel et la direction artistique

[PRATIQUE] La direction artistique s'exprime par des **choix de sens** plus que par des choix de
valeur : contrasté / doux, chaleureux / froid, dense / aéré, classique / contemporain, figuratif /
abstrait.

[PROPOSITION] MIRACraft représente un territoire visuel par un ensemble de dimensions binaires ou
graduées, plutôt que par un moodboard d'images non expliqué :

```jsonc
{
  "id": "TERR-1",
  "anchor": "artisanale mais précise",
  "axes": [
    { "axis": "densite", "value": 0.3 },
    { "axis": "chaleur", "value": 0.75 },
    { "axis": "contemporaneite", "value": 0.4 },
    { "axis": "contraste", "value": 0.6 }
  ],
  "references": ["asset://ref-1", "asset://ref-2"],
  "avoid": ["effets brillants", "icônes 3D"],
  "derivedFrom": ["STRAT-1"]
}
```

Deux avantages : les choix sont **expliqués** (une référence visuelle sans explication est
inutilisable par un agent), et ils sont **opposables** aux générations suivantes.

## 8. Ce que le Brand Studio doit être capable de vérifier

[PROPOSITION] Règles vérifiables automatiquement, dès lors qu'elles sont exprimées dans le Brand
System :

| Règle | Vérification |
|---|---|
| Taille minimale du logo | Pourcentage de la largeur, pixels |
| Zone de protection | Distances minimales aux autres éléments |
| Fonds autorisés | Liste de fonds, test de contraste |
| Combinaison logo/couleur interdite | Matrice de compatibilité |
| Contraste texte/fond | Calcul |
| Hiérarchie typographique | Échelle respectée |
| Ton rédactionnel | Partiellement (lexique, interdits) |
| Nombre de polices | Comptage |

Ce tableau est ce qui distingue un Brand System d'un dossier de logos. **Une règle non exprimée n'est
pas vérifiable ; une règle non vérifiée n'est pas appliquée.**

## 9. Ce que cette étude ne prouve pas

- Aucune observation de processus réel de branding n'a été conduite.
- Le modèle de territoire visuel en axes n'a pas été testé auprès de non-professionnels.
- L'acceptation de contraintes par les utilisateurs n'est pas mesurée : beaucoup voudront
  contourner les règles (`RND-HYP-020`).
- La capacité d'un outil à garantir l'absence de similarité de marques n'est pas démontrée.

## 10. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-GB-02-C01` | Le Brand Studio guide la séquence stratégie → territoire → signe → système | Revue de parcours |
| `RND-GB-02-C02` | Un signe ne peut être marqué « identité » sans validation humaine explicite | Test fonctionnel |
| `RND-GB-02-C03` | Les règles de la section 8 sont exprimables dans le schéma et vérifiables | Validation de schéma |
| `RND-GB-02-C04` | Une charte lisible est générée depuis le Brand System, sans ressaisie | Test de génération |
| `RND-GB-02-C05` | Une dérogation à une règle est signalée et tracée avec justification | Test fonctionnel |

## 11. Questions ouvertes

`RND-Q-076` (similarité de signes), `RND-Q-067` (propagation d'un Brand System), `RND-Q-077`
(nouvelle : quelle place pour la stratégie de marque quand l'utilisateur n'en a pas formulé ?).

## 12. Recommandation

[PROPOSITION] Construire le Brand Studio autour des six couches de l'identité ; imposer la séquence
stratégie → territoire → signe → système ; distinguer identité, charte et Brand System en les liant ;
traiter le logo comme un actif juridique à valider humainement ; exprimer les règles pour les rendre
vérifiables.

## 13. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Couches d'identité, cohérence, identité/charte/système, limites sur le logo, territoire en axes, règles vérifiables. |
