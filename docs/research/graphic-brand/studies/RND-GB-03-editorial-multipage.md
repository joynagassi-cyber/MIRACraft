# RND-GB-03 — Composition éditoriale et documents multipages

**Document :** `RND-GB-03`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique et conceptuelle  
**Domaine :** Graphic & Brand Studio (`RND-GB`)  
**Études liées :** `RND-GB-01`, `RND-GB-04` (typographie), `RND-GB-12` (déclinaison), `RND-PD-12` (impact)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment modéliser un document de plusieurs pages — brochure, revue, rapport,
livret — de façon à ce que le contenu reste maître et la composition reste reproductible ?**

Cette étude fonde le « Graphic Studio multipages » demandé par le porteur du projet. Elle traite du
**modèle** et de la **topologie de composition**, pas du rendu (→ `RND-GB-08`, `RND-GB-14`), ni de la
typographie fine (→ `RND-GB-04`), ni du prépresse (→ `RND-GB-13`).

## 2. Le problème tel qu'il se pose réellement

[PRATIQUE] Dans un document multipage professionnel, trois choses différentes varient
indépendamment :

1. **Le contenu** : des textes, des images, des tableaux, organisés en une structure éditoriale
   (titres, sections, légendes, sources).
2. **La composition** : des pages, des gabarits, des grilles, des zones, des règles de flux.
3. **La sérialisation** : un même contenu composé pour un format imprimé et pour un format écran.

Les outils professionnels fusionnent souvent les trois dans un même fichier : en InDesign, le texte
est *dans* une chaîne de blocs *sur* une page. Conséquence : changer un gabarit casse le contenu, et
réutiliser le contenu ailleurs demande une extraction manuelle.

[PROPOSITION] MIRACraft doit conserver la séparation. C'est cohérent avec l'invariant de modèle de
`RND-PD-01` et avec la relation de déclinaison de `RND-GB-01`.

## 3. Les trois couches d'un document multipage

### 3.1 Le contenu éditorial (document)

[PROPOSITION]

```jsonc
{
  "id": "DOC-1",
  "kind": "editorial-document",
  "title": "Rapport annuel 2026",
  "blocks": [
    { "id": "B1",  "role": "heading",   "level": 1, "text": "Rapport annuel" },
    { "id": "B2",  "role": "paragraph", "text": "…", "ref": "SRC-1" },
    { "id": "B3",  "role": "figure",    "asset": "asset://fig-1", "caption": "…" },
    { "id": "B4",  "role": "section",   "children": ["B5", "B6"] }
  ],
  "outline": ["B1", "B4"]
}
```

Le contenu est **sans page et sans position**. Il possède une structure (niveaux, sections) et des
rôles. C'est ce qui permet de le recomposer autrement.

### 3.2 La composition (spread / page / frame)

[PROPOSITION]

| Objet | Définition | Ce qu'il porte |
|---|---|---|
| **Master** | Gabarit de page réutilisable | Grille, marges, zones, folio, éléments répétés |
| **Spread** | Une double page (ou une page seule) | Application d'un ou plusieurs masters |
| **Frame** | Zone de composition sur une page | Type (`text`, `image`, `table`, `decoration`), contraintes, ancrage |
| **Text chain** | Suite de frames reliés | Ordre de lecture, flux |
| **Article placement** | Affectation d'un contenu à une chaîne | Priorité, remplissage |

Le point essentiel est le **text chain** : c'est le mécanisme par lequel un texte long se répartit
sur plusieurs pages, avec des en-têtes de continuation et une pagination recalculée.

### 3.3 La sérialisation (format de sortie)

Un même document peut produire une version imprimée (A4, fonds perdus), une version écran
(une colonne, sans fonds perdus), et une version « extrait » (une section seule). La sérialisation ne
modifie jamais le contenu ; elle produit une **vue de composition**.

## 4. Faits techniques sur le flux de texte

[FAIT] Le placement du texte dans des blocs chaînés est un problème de **mise en page automatique**
connu depuis les systèmes de composition programmée (TeX, 1978-) et les formats de page structurés
(ISO 10196-1 PDF, XSL-FO). Il se décompose en : mesure des glyphes → coupure de lignes →
répartition des lignes entre blocs → gestion des titres orphelins/veufs.

[FAIT] Le standard du web pour placer du texte dans une fenêtre de taille contrainte est
**CSS Regions**, retiré des implémentations ; aucune solution native actuelle n'offre le flux de texte
multi-conteneurs. En pratique, le flux multipage est résolu par le moteur de composition lui-même.

[PROPOSITION] MIRACraft ne doit donc pas s'appuyer sur CSS pour le flux. Il doit disposer d'un
**moteur de composition déterministe** : mêmes entrées → mêmes coupures de lignes → mêmes pages. Ce
moteur peut tourner côté serveur ou dans un worker, mais son résultat doit être vérifiable et figé
par un identifiant de version de moteur.

## 5. Le problème des reprises : contenu → composition → contenu

Trois directions de modification coexistent, et chacune a une conséquence différente :

| Modification | Origine | Conséquence |
|---|---|---|
| **Contenu édité** | Auteur | Recomposition des pages concernées ; pagination recalculée |
| **Gabarit modifié** | Designer | Contenu conservé ; placement recalculé ; risques de débordement |
| **Page ajustée manuellement** | Designer | Override de placement, **local** et tracé |

[PROPOSITION] La troisième direction est la plus dangereuse : un designer déplace manuellement un
bloc sur une page. Ce geste doit être enregistré comme **override** (`RND-PD-07` utilise le même
concept pour les composants), avec trois propriétés :

- il est rattaché au contenu et à la page, pas à la position absolue ;
- il est invalidé explicitement si le contenu change de taille au-delà d'un seuil ;
- il apparaît dans le rapport d'impact de `RND-PD-12` quand un contenu lié change.

## 6. Pagination, folios et éléments répétés

[PRATIQUE] Un document multipage impose des éléments automatiques : numéro de page, titre courant,
section courante, mentions légales en pied, sommaire paginé.

[PROPOSITION] Ces éléments sont des **expressions dérivées**, pas du texte saisi :

| Élément | Expression | Recalcul |
|---|---|---|
| Folio | `page.number` | Automatique |
| Titre courant | `section.title(nearest)` | À chaque recomposition |
| Sommaire | `outline` + `page.of(block)` | Après composition complète |
| Mentions légales | `brand.legal` | À l'application d'un master |

Un sommaire saisi à la main est faux dès la deuxième recomposition. C'est un contrôle automatique
évident et souvent absent des outils non professionnels.

## 7. Ce que cette étude propose pour MIRACraft

[PROPOSITION] Un document Graphic est un **contenu éditorial + une composition + N sérialisations**,
et non un fichier de pages. Concrètement :

| Décision de conception | Justification |
|---|---|
| Contenu sans page | Permet la recomposition et la déclinaison |
| Composition séparée, référencée | Permet de changer de gabarit sans perdre le contenu |
| Flux de texte par moteur déterministe | CSS ne le fait pas, et un rendu non déterministe rend les contrôles impossibles |
| Override de placement tracé | Préserve la liberté du designer sans casser la reproductibilité |
| Éléments automatiques obligatoires | Supprime une classe entière d'erreurs |
| Sérialisations multiples d'un contenu | Répond au problème de déclinaison de `RND-GB-01` |

### 7.1 Ce que cela coûte

| Coût | Estimation qualitative |
|---|---|
| Moteur de composition à écrire ou composer | Élevé — c'est un composant critique |
| Recomposition à chaque édition de contenu | À borner : recomposer la page voisine, pas le document |
| Modèle de données plus abstrait que des pages | Risque de friction pour un utilisateur venant d'un logiciel de PAO |
| Débogage du flux | Difficile sans visualisation des coupures |

## 8. Ce que cette étude ne prouve pas

- Aucun prototype de moteur de composition n'a été écrit : la faisabilité est argumentée, pas mesurée.
- Aucune mesure de performance de recomposition.
- L'acceptation par un utilisateur habitué à des pages fixes n'est pas testée : venir d'un modèle
  « pages » vers un modèle « contenu + composition » peut être déroutant.
- Le niveau de qualité typographique atteignable par un moteur maison par rapport à un moteur
  professionnel n'est pas évalué ici (→ `RND-GB-04`).

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-GB-03-C01` | Un contenu éditorial est rendu sans page dans son modèle | Inspection de schéma |
| `RND-GB-03-C02` | Changer un master ne modifie aucune donnée de contenu | Test de non-régression |
| `RND-GB-03-C03` | La composition du même contenu avec le même moteur produit un résultat identique (hash) | Test de déterminisme |
| `RND-GB-03-C04` | Le sommaire et les folios sont dérivés, jamais saisis | Test fonctionnel |
| `RND-GB-03-C05` | Un override de placement est invalidé explicitement quand le contenu change au-delà du seuil | Test fonctionnel |
| `RND-GB-03-C06` | Une modification de contenu déclenche un rapport d'impact sur les pages concernées | Test fonctionnel |

## 10. Questions ouvertes

- `RND-Q-066` (format natif du document multipage) — cette étude propose une réponse partielle :
  contenu + composition + sérialisations, sérialisés en JSON et non en pages figées.
- Nouvelle `RND-Q-078` : **quel moteur de composition adopter ou écrire** — moteur maison,
  bibliothèque de composition existante, ou générateur de PDF programmatique ? Le choix engage la
  qualité typographique et la déterminabilité.

## 11. Recommandation

[PROPOSITION] Modéliser le document multipage en trois couches (contenu éditorial, composition,
sérialisations) ; traiter le flux de texte par un moteur déterministe identifié par version ; dériver
folios, titres courants et sommaire ; tracer les overrides de placement. Ne pas essayer de reproduire
le modèle « page fixe » d'InDesign.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Trois couches, flux déterministe, overrides de placement, éléments dérivés, coûts. |
