# RND-GB-11 — Composants de marque

**Document :** `RND-GB-11`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique et conceptuelle  
**Domaine :** Graphic & Brand Studio (`RND-GB`)  
**Études liées :** `RND-PD-07` (composants d'interface), `RND-GB-09` (signe), `RND-GB-10` (tokens), `RND-GB-12` (déclinaison)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **quels éléments sont des composants de marque plutôt que des composants d'interface, et
comment les définir une fois pour qu'ils s'appliquent à l'écran, au document imprimé et à la
présentation ?**

La difficulté n'est pas technique : c'est de distinguer ce qui doit être réutilisé avec contraintes
d'une part, et ce qui relève simplement d'une composition locale d'autre part. Un excès de
« composants de marque » transforme l'outil en usine à gaz ; un défaut laisse chaque document
réinventer son en-tête.

Hors périmètre : les composants d'interface (`RND-PD-07`), la déclinaison de formats (`RND-GB-12`).

## 2. Faits

[FAIT] **`RND-PD-07`** définit les composants d'interface avec quatre notions : définition / instance /
override déclaré / slot typé, contrats d'accessibilité obligatoires, variantes distinguées des états,
et conservation des overrides en cas de conflit. Ce mécanisme est réutilisable pour la marque.

[FAIT] **ADR-038** prévoit que le Brand System contient des composants, aux côtés des tokens et des
assets, consommés par référence avec trois modes de liaison.

[FAIT] **Une même marque s'exprime dans des supports de natures différentes** : page web, courriel,
document imprimé, présentation, facture, carte de visite, signature. Certains composants ont un
équivalent dans chaque support (en-tête) ; d'autres n'existent que dans un seul (pied de courriel).

## 3. Ce qui distingue un composant de marque

[PROPOSITION] Trois critères cumulatifs :

| Critère | Question | Exemple |
|---|---|---|
| **Récurrence** | Apparaît-il dans plusieurs supports ? | En-tête, pied de page |
| **Contrainte de marque** | Porte-t-il une règle vérifiable (zone, contraste, mention obligatoire) ? | Cartouche avec logo |
| **Non-décomposabilité utile** | Doit-il être modifié comme un tout ? | Mention légale |

Un élément qui ne satisfait pas les trois est une **composition libre**, pas un composant de marque.
Ce critère évite l'écueil de vouloir tout transformer en composant.

### 3.1 Inventaire proposé

[PROPOSITION]

| Composant | Supports | Contraintes portées |
|---|---|---|
| `BrandHeader` | Écran, document, présentation | Logo + zone + fond autorisé |
| `BrandFooter` | Écran, document | Mentions, liens légaux, contraste |
| `BrandLockup` | Document, présentation, carte | Nom + signe, calibration (`RND-GB-09`) |
| `LegalMention` | Document, courriel, facture | Contenu obligatoire, taille minimale |
| `EmailSignature` | Courriel | Texte seul, pas d'image lourde, liens |
| `BusinessCard` | Imprimé | Format, fonds perdus, deux faces |
| `CoverPage` | Document, présentation | Composition contrainte, déclinaison |
| `SectionOpener` | Document multipage | Folio, titre courant |
| `SocialCard` | Réseaux | Format, zone de sécurité, texte minimal |
| `Watermark` | Document | Position, opacité, non-obstruction |

## 4. Le problème des supports hétérogènes

[PROPOSITION] Un composant de marque doit pouvoir se projeter sur plusieurs média, avec des capacités
différentes :

| Capacité | Écran (DOM/SVG) | Document (PDF) | Courriel (HTML) | Présentation |
|---|---|---|---|---|
| Mise en page avancée | Oui (CSS) | Oui (visuel) | **Non** (tables, inline) | Oui |
| Polices personnalisées | Oui | Incorporées | **Non fiable** | Incorporées |
| Images | Oui | Oui | Oui (bloquées par défaut) | Oui |
| Interactivité | Oui | **Non** | Liens seulement | Limitée |
| Transparence | Oui | Oui | **Non** | Oui |

[PRATIQUE] Le courriel est le support le plus contraint et le plus souvent oublié. Un composant de
marque qui « fonctionne » à l'écran et échoue en courriel est un composant incomplet.

[PROPOSITION] Chaque composant déclare ses **capacités requises**. Si le support cible ne les
fournit pas, le système produit une **projection dégradée déclarée** — jamais un rendu silencieusement
cassé.

```jsonc
{
  "id": "brand.header",
  "requires": ["images", "custom-fonts", "layout"],
  "degradations": {
    "email": { "strategy": "table-layout", "fontFallback": "system-stack",
               "declared": true }
  }
}
```

## 5. Articulation avec les composants d'interface

[PROPOSITION] La règle de dépendance est à sens unique :

```text
Composant de marque  ──►  Tokens de marque        (jamais l'inverse)
Composant d'interface ──► Tokens d'interface + Tokens de marque
Composant d'interface ✗──► Composant de marque        (interdit : couplage inverse)
Composant de marque  ✗──► Composant d'interface       (interdit : inversion de niveau)
```

Un composant d'interface (bouton, champ) ne doit pas dépendre d'un composant de marque : sinon on ne
peut pas utiliser le design system sans le Brand System. En revanche, l'inverse est possible : un
en-tête de marque peut contenir un bouton si le support est écran.

C'est exactement la règle de précédence d'ADR-038, exprimée en termes de dépendance.

## 6. Ce que les composants ne doivent pas faire

[PROPOSITION] Trois pièges à éviter explicitement :

| Piège | Conséquence | Garde-fou |
|---|---|---|
| Composant qui encode une composition entière | Devient un gabarit rigide, impossible à adapter | Limiter la taille : un composant n'est pas une page |
| Composant sans contrat de contraintes | Redevient un simple groupe d'objets | `requires` + `degradations` obligatoires |
| Composant de marque utilisé pour l'interface | Verrouille la vente ou l'usage sans marque | Interdiction de dépendance inverse |

## 7. Versionnement et rupture

[PROPOSITION] Un composant de marque suit le versionnement de la release du Brand System
(`RND-GB-10`), avec deux cas de rupture :

| Changement | Effet |
|---|---|
| Ajout d'un composant | Mineur |
| Ajout d'un slot facultatif | Mineur |
| Modification de `requires` | **Signalé** — un support qui passait peut échouer |
| Suppression d'un slot ou d'un composant | Majeur |

Le cas « modification de `requires` » est traître : il ne casse aucun document existant, mais il peut
casser un export de courriel qui n'avait pas été testé. La déclaration doit être explicite.

## 8. Ce que cette étude ne prouve pas

- L'inventaire de la section 3.1 est proposé sans observation de projets réels ; il peut manquer des
  composants courants (bandeau de campagne, cartouche de facture).
- La faisabilité de rendre un composant de marque en HTML de courriel n'a pas été testée ; les
  contraintes du courriel sont documentées mais les clients de messagerie varient.
- Aucune mesure de l'effort de constitution d'une bibliothèque de composants.
- L'acceptation de la contrainte « trois critères cumulatifs » par un utilisateur n'est pas testée : elle
  peut être perçue comme arbitraire.

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-GB-11-C01` | Aucun composant d'interface ne dépend d'un composant de marque | Analyse de dépendances |
| `RND-GB-11-C02` | Chaque composant de marque déclare ses capacités requises et ses dégradations | Validation de schéma |
| `RND-GB-11-C03` | Une projection dans un support insuffisant est déclarée, jamais silencieuse | Test fonctionnel |
| `RND-GB-11-C04` | Une modification de `requires` est signalée dans la release | Test fonctionnel |
| `RND-GB-11-C05` | Un composant de marque ne contient pas de composition de page entière | Revue de conception |
| `RND-GB-11-C06` | La mention légale est un composant non décomposable, contenu vérifiable | Test fonctionnel |

## 10. Questions ouvertes

- `RND-Q-091` : faut-il un format de projection « courriel » de première classe (donc un sous-système
  de rendu dédié), ou une dégradation déclarée suffit-elle ?
- `RND-Q-092` : où s'arrête un composant de marque et où commence un gabarit de document
  (`RND-GB-12`) ?

## 11. Recommandation

[PROPOSITION] Ne retenir comme composants de marque que les éléments récurrents, contraints et non
décomposables ; déclarer leurs capacités requises et leurs dégradations ; imposer une dépendance à sens
unique (marque → interface possible, inverse interdit) ; refuser les composants qui encodent une page
entière.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Trois critères, inventaire, supports hétérogènes, dépendances, pièges. |
