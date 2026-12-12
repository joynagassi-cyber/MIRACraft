# RND-PD-06 — Design Systems Engineering

**Document :** `RND-PD-06`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude de système de design  
**Domaine :** Product Design Studio (`RND-PD`), transverse avec Graphic & Brand  
**Études liées :** `RND-PD-05`, `RND-PD-07`, `RND-PD-16`, `RND-GB-10` (tokens de marque), ADR-038  
**Sources :** voir [`registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment MIRACraft représente-t-il un système de design de façon assez rigoureuse
pour garantir la cohérence, assez simple pour être compris par un non-designer, et assez versionnée
pour évoluer sans casser les documents qui l'utilisent ?**

Cette étude traite :

- les trois systèmes distincts et leur frontière ;
- la structure d'un système : tokens, composants, patterns, règles, documentation ;
- les releases immuables et les modes de consommation ;
- la résolution des tokens (build vs exécution) ;
- la migration quand une release change ;
- ce qu'un non-designer doit voir, et ce qu'il ne doit jamais manipuler.

Elle ne traite pas le modèle détaillé d'un composant (`RND-PD-07`) ni les tokens d'identité de
marque, qui appartiennent au Brand System (ADR-038, `RND-GB-10`).

## 2. Faits

[FAIT] Le format **DTCG Design Tokens 2025.10** est un rapport de groupe communautaire publié le
28 octobre 2025. Il définit une structure JSON d'échange de tokens, avec typage, références et
groupes. **Il n'est pas sur le Standards Track W3C** et **ne définit pas le modèle de composants**
(SRC-017 ; déjà au registre industrie v1.7). Le citer comme une norme W3C serait faux.

[FAIT] **Style Dictionary 5.8.0** (Apache-2.0) transforme des tokens en artefacts de plateforme
(SRC-038). C'est un outil de build.

[FAIT] Le corpus v1.7 distingue déjà **trois systèmes** : Platform Design System (interface
MIRACraft), User-Created Design System (produits des utilisateurs) et Brand Identity System
(`15-design-system-component-management.md`). ADR-038 ajoute que le Brand System est une ressource
transversale consommée par les autres studios, avec modes `pinned` / `follow-latest` / `selective`.

[FAIT] **Storybook 11.0.5** (MIT) est un atelier de développement de composants isolés (SRC-039) ;
il suppose un rendu réel des composants, ce qui n'est pas acquis dans un modèle abstrait.

## 3. Le piège à éviter

Trois erreurs fréquentes, observées dans les outils de design system :

1. **Confondre tokens et système.** Une palette et une échelle typographique ne font pas un système.
2. **Confondre composant et pattern.** Un bouton n'est pas un formulaire multi-étapes.
3. **Publier une mise à jour sans mécanisme d'impact.** Le système devient une source d'instabilité.

La conséquence la plus coûteuse : un non-designer modifie un token « pour voir », et cinquante
écrans changent de contraste sans prévenir. Le système doit rendre ce scénario impossible ou
explicite.

## 4. Proposition : structure à cinq niveaux

### 4.1 Les cinq niveaux

[PROPOSITION]

| Niveau | Contenu | Qui le crée | Qui le consomme |
|---|---|---|---|
| **1. Primitives** | Valeurs brutes nommées (`color.blue.600`, `space.4`) | Système ou designer | Tokens sémantiques |
| **2. Tokens sémantiques** | Rôles (`color.text.primary`, `surface.raised`) | Système | Composants et écrans |
| **3. Composants** | Définitions, propriétés, variantes, états | Système | Écrans |
| **4. Patterns** | Assemblages récurrents documentés | Système | Écrans et templates |
| **5. Règles et guidelines** | Usages, interdits, accessibilité, ton | Système | Agents et humains |

Un écran ne référence **jamais** une primitive : il référence un token sémantique. C'est la règle
qui permet de changer de palette sans toucher aux écrans.

```jsonc
// Niveau 1 — primitive
{ "color": { "blue": { "600": { "$type": "color", "$value": "#1f5eff" } } } }

// Niveau 2 — sémantique, par référence
{ "color": { "action": { "primary": {
    "$type": "color", "$value": "{color.blue.600}"
} } } }

// Niveau 3 — composant qui consomme le sémantique
{ "component": "ActionButton", "props": { "background": "{color.action.primary}" } }
```

### 4.2 Deux modes de résolution

[PROPOSITION] Résoudre les tokens de deux façons, selon l'usage :

| Mode | Quand | Mécanisme | Risque |
|---|---|---|---|
| **Build** | Export, handoff, production | Style Dictionary génère CSS/JSON plats | La résolution fige la version |
| **Exécution** | Édition, aperçu, agent | Résolution à la volée par le moteur | Coût de calcul, complexité |

Le mode build est nécessaire pour l'export (le handoff doit contenir des valeurs résolues) ; le mode
exécution est nécessaire pour que l'édition reste dynamique. [QUESTION] `RND-Q-042`.

## 5. Releases, versions et modes de consommation

[PROPOSITION] Un système de design est publié par **releases immuables**, identifiées en SemVer
(SRC-015), avec un manifeste :

```jsonc
{
  "systemId": "DS-1",
  "release": "1.4.0",
  "publishedAt": "2026-12-01",
  "tokens": 214,
  "components": 38,
  "breakingChanges": [
    { "kind": "token_removed", "id": "color.surface.muted", "replacement": "color.surface.subtle" }
  ],
  "changelog": "Renommage des surfaces ; ajout du composant Select ; contraste AA corrigé sur les textes secondaires."
}
```

Une release ne se modifie jamais. Une correction produit `1.4.1`.

### 5.1 Modes de liaison

Les trois modes d'ADR-038 s'appliquent ici tels quels :

| Mode | Comportement | Cas d'usage |
|---|---|---|
| `pinned` | Figé sur la release déclarée | Projet livré, client stable |
| `follow-latest` | Suit, mais **propose** la mise à jour | Projet en cours de développement |
| `selective` | L'utilisateur choisit token par token | Migration progressive |

Aucun mode ne modifie silencieusement un document. C'est une règle de conception, vérifiable par
test.

### 5.2 Le rapport d'impact

[PROPOSITION] Quand une nouvelle release est publiée, le système produit un rapport par document :

```text
Document « Onboarding v3 » — impact de la release DS-1 1.4.0
  12 écrans utilisent le système
  3 écrans utilisent color.surface.muted (supprimé en 1.4.0)
    → remplacement automatique proposé : color.surface.subtle (contraste vérifié)
  1 composant « Select » remplace « Dropdown » sur 2 écrans
    → migration optionnelle, comportement clavier différent (APG)
  Aucun changement pour 7 écrans
```

L'utilisateur peut appliquer tout, partie, ou refuser. Le refus est enregistré.

## 6. Ce que le non-designer voit

[PROPOSITION] Trois surfaces seulement :

| Surface | Contenu | Ce qui est masqué |
|---|---|---|
| **Identité visuelle** | Couleur principale, secondaire, typographies, ton | Primitives, ratios, échelles |
| **Densité et forme** | Compact / confortable, angles arrondis / nets | Espacements numériques |
| **Composants disponibles** | Catalogue avec aperçu et description d'usage | Code, props, variantes internes |

Tout réglage qui exige de comprendre une échelle de 8 px ou un ratio de contraste doit être
présenté comme un **choix de sens**, pas comme un champ numérique.

## 7. Documentation d'un système

[PROPOSITION] Un système de design sans documentation n'est pas réutilisable par un agent. Chaque
composant et chaque token porte :

- une **intention** : quand l'utiliser, quand ne pas l'utiliser ;
- un ou plusieurs **exemples** corrects ;
- un ou plusieurs **contre-exemples** ;
- les **règles d'accessibilité** (nom accessible obligatoire, contraste minimal, focus visible) ;
- les **patterns associés** ;
- les **changements récents**.

Ces champs sont structurés, pas du texte libre : l'agent doit pouvoir les interroger.

## 8. Gouvernance et multi-système

[PROPOSITION] Deux questions de gouvernance :

1. **Qui modifie un système ?** Un utilisateur peut avoir le droit de créer ses composants mais pas
   de modifier le Brand System consommé par plusieurs documents. Les rôles doivent être distincts.
2. **Combien de systèmes simultanément ?** Un projet peut consommer le Brand System (identité) et
   un User DS (composants). Risque de conflit de tokens : il faut une **précédence explicite** —
   l'identité de marque l'emporte sur les tokens de confort visuel, jamais l'inverse.

[QUESTION] `RND-Q-047` : règles de précédence et de fusion entre Brand System et User Design System
quand les deux définissent `color.text.primary`.

## 9. Interopérabilité

| Standard / outil | Usage possible | Limite |
|---|---|---|
| DTCG 2025.10 (SRC-017) | Échange de tokens | Ne couvre ni composants ni règles |
| Style Dictionary (SRC-038) | Génération CSS/iOS/Android | Build, pas gestion de versions |
| Storybook (SRC-039) | Documentation de composants | Suppose un rendu de composants réels |
| CSS custom properties | Cible d'implémentation | Portée limitée au navigateur |

[PROPOSITION] Produire dès la V1 un **export DTCG** des tokens et un **export CSS** ; ne pas
prétendre à une compatibilité complète avec un outil externe sans POC.

## 10. Critères vérifiables

| ID | Critère | Méthode |
|---|---|---|
| `RND-PD-06-C01` | Aucun écran ne référence une primitive au lieu d'un token sémantique | Analyse de références |
| `RND-PD-06-C02` | Une release publiée est immuable | Test de tentative de modification |
| `RND-PD-06-C03` | Aucune mise à jour de release n'altère un document sans action explicite | Test de scénario d'impact |
| `RND-PD-06-C04` | Un rapport d'impact liste les documents, éléments et remplacements proposés | Test fonctionnel |
| `RND-PD-06-C05` | Tout composant possède intention, exemple et règles d'accessibilité | Validation de schéma |
| `RND-PD-06-C06` | L'export DTCG est valide | Validation de schéma |
| `RND-PD-06-C07` | Un token retiré produit une erreur de validation, pas un rendu silencieusement dégradé | Test de validation |

## 11. Ce que cette étude ne prouve pas

- Aucun système de design n'a été construit ni testé.
- La lisibilité d'un système par un non-designer n'est pas testée.
- Le coût de résolution des tokens à l'exécution n'est pas mesuré.
- La précédence multi-systèmes n'est pas spécifiée (`RND-Q-047`).
- L'interopérabilité DTCG n'est vérifiée que sur la spécification, pas sur un import réel.

## 12. Questions ouvertes

`RND-Q-042`, `RND-Q-047`, plus `RND-Q-040`.

## 13. Recommandation

[PROPOSITION] Structurer le système en cinq niveaux, interdire la référence aux primitives depuis
les écrans, publier par releases immuables avec rapport d'impact obligatoire, exposer au
non-designer trois surfaces de sens, et documenter chaque composant de façon structurée et
interrogeable.

## 14. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Cinq niveaux, releases immuables, modes de liaison, rapport d'impact, gouvernance. |
