# RND-GB-10 — Tokens de marque

**Document :** `RND-GB-10`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique  
**Domaine :** Graphic & Brand Studio (`RND-GB`)  
**Études liées :** `RND-PD-06` (design systems), `RND-GB-05` (couleur), `RND-GB-11` (composants), ADR-038  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment exprimer les décisions de marque sous forme de tokens versionnés, résolus
différemment selon la plateforme, sans dupliquer le mécanisme de design system déjà proposé dans
`RND-PD-06` ni créer deux vocabulaires concurrents ?**

Le risque principal de cette étude est architectural : deux systèmes de tokens (interface vs marque)
qui divergent produisent un produit incohérent. L'objectif est de **réutiliser la mécanique** et de
n'en différencier que la nature et les consommateurs.

Hors périmètre : les composants de marque (`RND-GB-11`), la déclinaison multi-format (`RND-GB-12`).

## 2. Faits

[FAIT] **ADR-038** prévoit que le Brand System contient des tokens et que les documents le
consomment par référence, avec trois modes de liaison (`pinned`, `follow-latest`, `selective`) et
releases versionnées. La question du format de ces tokens n'y est pas tranchée.

[FAIT] **Le format DTCG Design Tokens 2025.10** (Design Tokens Community Group) est le format d'échange
le plus répandu pour les tokens de design : structure `$value` / `$type` / `$description`, groupes
imbriqués, références par alias. Il est publié comme **rapport communautaire**, **pas comme
Recommandation W3C** (SRC-017, établi dans `RND-PD-06`) — fait important pour ne pas le présenter
comme une norme.

[FAIT] **`RND-PD-06`** propose cinq niveaux (primitives → tokens sémantiques → composants → patterns →
règles), une résolution à la compilation ou à l'exécution, des releases SemVer immuables et une
précédence Brand sur le design system d'interface.

[FAIT] **Les valeurs de token ne sont pas toujours des scalaires.** Une couleur a une projection
multiple (`RND-GB-05`) ; une typographie combine famille, taille, interligne, interlettrage,
fonctionnalités OpenType, casse ; un ombrage combine décalage, flou, couleur, opacité ; un espacement
peut dépendre de la taille de police (rythme vertical).

## 3. Ce qui distingue un token de marque d'un token d'interface

[PROPOSITION] La mécanique est la même ; quatre différences justifient un type distinct :

| Différence | Token d'interface | Token de marque |
|---|---|---|
| **Source d'autorité** | Design system interne au produit | Identité de marque (ADR-038) |
| **Précédence** | Dépend du contexte | Gagne sur le design system d'interface |
| **Support** | Écran (CSS, application) | Écran **et** impression **et** documents |
| **Contrainte légale** | Aucune | Polices, tons directs, mentions |

La différence la plus structurante est le **support** : un token de marque doit être résolu pour
l'écran (CSS/SVG) et pour l'impression (CMJN, ton direct, profil), alors qu'un token d'interface ne vit
qu'à l'écran.

## 4. Proposition : un mécanisme, deux familles

[PROPOSITION]

```text
                    ┌── Tokens primitifs (valeurs brutes, non exposées)
Mécanique commune ──┼── Tokens sémantiques (intention : « couleur d'accent »)
                    │        ├── Famille interface (écran uniquement)
                    │        └── Famille marque (+ projections impression)
                    └── Résolution par contexte (cible : web | print | document)
```

Une seule bibliothèque de résolution, un seul format de sérialisation, **deux familles de tokens**, un
attribut `family` explicite.

### 4.1 Le token de couleur, rappel de `RND-GB-05`

```jsonc
{
  "$id": "brand.color.accent",
  "$type": "color",
  "$family": "brand",
  "$value": {
    "reference": { "space": "oklch", "l": 0.42, "c": 0.11, "h": 258 },
    "projections": {
      "srgb": "#1E4E8C",
      "cmyk": { "profile": "PSOcoated_v3", "c": 92, "m": 70, "y": 10, "k": 5 }
    },
    "spot": { "system": "PMS", "reference": "286 C", "verified": false }
  },
  "$description": "Bleu MIRACraft, couleur d'accent principale"
}
```

Le format est **compatible DTCG pour les champs communs** (`$id`, `$type`, `$value`, `$description`,
groupes, alias) et **étendu** pour les champs qui n'y existent pas (projections, `$family`,
provenance). Cette compatibilité partielle est délibérée : elle permet l'export vers l'écosystème sans
s'y enfermer.

## 5. Les types de tokens utiles à une marque

[PROPOSITION]

| Type | Composition | Exemple d'usage |
|---|---|---|
| `color` | Référence + projections | Accent, fond, texte |
| `typography` | Famille, taille, interligne, interlettrage, OpenType, casse | Titre, corps, légende |
| `space` | Dimension, éventuellement relative au corps | Rythme vertical |
| `radius` | Dimension | Arrondi de composant |
| `shadow` | Décalage, flou, couleur, opacité | Élévation |
| `stroke` | Épaisseur, extrémités, jointures, pointillés | Filet, cadre |
| `grid` | Colonnes, gouttières, marges | Composition |
| `motion` | Durée, courbe | Transition de logo, animation d'interface |
| `voice` | Exemples, interdits, registre | Ton rédactionnel |

Le type `motion` est celui qui fait le pont avec l'Animation Studio (`RND-AN`) : sans lui, un logo
animé et une interface animée ne partageront pas de constantes.

## 6. Résolution : quand et comment

[PROPOSITION] Trois moments de résolution, avec des conséquences distinctes :

| Moment | Description | Avantage | Risque |
|---|---|---|---|
| **Compilation** | Les valeurs sont figées dans les artefacts produits | Performance, prévisibilité | Perte du lien vivant au système |
| **Exécution** | Le document interroge le système au chargement | Mise à jour automatique | Divergence si la version change |
| **Hybride** | Valeurs figées + empreinte de release | Contrôle explicite | Complexité |

C'est exactement le choix de `RND-PD-06`, et il doit rester le **même** : un document fige la
résolution avec l'empreinte de la release utilisée, et signale quand la release a changé.

### 6.1 Le cas de l'impression

Un token de couleur doit être résolu différemment pour l'impression. Deux stratégies :

| Stratégie | Résultat | Limite |
|---|---|---|
| Convertir à l'export | Le document reste en RVB, la conversion est tardive | Le designer ne voit pas la CMJN |
| Résoudre selon la cible | Le document porte les deux projections | Alourdit le modèle, mais l'aperçu CMJN devient possible |

[PROPOSITION] Résoudre **selon la cible** (seconde option), en gardant une projection
d'affichage et une projection d'impression. C'est cohérent avec `RND-GB-05` et évite la
désillusion de l'export.

## 7. Versionnement et compatibilité

[PROPOSITION] Réutiliser SemVer comme dans `RND-PD-06`, avec la même règle :

| Changement | Incrément | `breakingChanges` |
|---|---|---|
| Nouveau token | mineur | Non |
| Valeur modifiée d'un token existant | **mineur** mais **signalé** | Oui si l'écart est perceptible |
| Renommage ou suppression | majeur | Oui |
| Nouveau type de token | mineur | Non |

Le cas litigieux est la **modification de valeur sans renommage** : elle ne casse rien techniquement,
mais elle change tous les documents qui consomment le token. C'est un changement majeur du point de vue
de la marque. `breakingChanges` doit l'indiquer même si le numéro de version reste mineur.

C'est la même tension que dans `RND-PD-13` : la version technique et l'effet perçu ne coïncident pas.

## 8. Ce que cette étude ne prouve pas

- La compatibilité effective avec les outils de l'écosystème DTCG n'a pas été testée.
- Aucun export réel vers Style Dictionary ou équivalent n'a été produit.
- Le coût d'un modèle de token multi-projection (taille, complexité de l'interface de saisie) n'est
  pas évalué.
- Le type `voice` est proposé sans définition opérationnelle : il reste à instruire.
- L'absence de Recommandation W3C pour DTCG provient de la vérification faite pour `RND-PD-06`
  (SRC-017) ; elle devra être re-vérifiée au moment de la décision, le statut du groupe pouvant
  évoluer.

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-GB-10-C01` | Un token de marque et un token d'interface partagent le même mécanisme de résolution | Revue d'architecture |
| `RND-GB-10-C02` | Chaque token porte sa famille (`interface` ou `brand`) | Validation de schéma |
| `RND-GB-10-C03` | Un token de couleur porte ses projections et son profil d'impression | Validation de schéma |
| `RND-GB-10-C04` | Une modification de valeur perceptible est signalée dans `breakingChanges` | Test fonctionnel |
| `RND-GB-10-C05` | Un document fige l'empreinte de release des tokens qu'il consomme | Inspection de données |
| `RND-GB-10-C06` | L'export DTCG 2025.10 est valide pour les champs communs (même critère que `RND-PD-06-C06`) | Validation de schéma |

## 10. Questions ouvertes

- `RND-Q-089` : quels champs propres à MIRACraft dans le format de token, et comment préserver la
  compatibilité DTCG lors des évolutions ?
- `RND-Q-090` : un token `voice` (ton rédactionnel) est-il réellement un token, ou un artefact
  documentaire distinct ?

## 11. Recommandation

[PROPOSITION] Un mécanisme de résolution unique, deux familles explicites (interface / marque),
format compatible DTCG pour les champs communs et étendu pour les projections, résolution par cible
(écran / impression), versionnement SemVer réutilisé avec la mention `breakingChanges` pour les
changements de valeur perceptibles.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Mécanisme unique, deux familles, format DTCG-compatible, résolution par cible, versionnement. |
