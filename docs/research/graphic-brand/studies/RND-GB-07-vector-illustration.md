# RND-GB-07 — Vectoriel et illustration

**Document :** `RND-GB-07`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique  
**Domaine :** Graphic & Brand Studio (`RND-GB`)  
**Études liées :** `RND-GB-02` (signes), `RND-GB-09` (logos), `RND-GB-14` (rendu), `RND-PD-05` (DOM)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **quel modèle d'objet vectoriel faut-il pour produire des logos, pictogrammes, schémas
et illustrations exploitables, sans reconstruire un outil de dessin complet ?**

Le vectoriel est le format naturel de l'identité : un logo se doit d'être redimensionnable, éditable
et exportable proprement. Mais un « outil de dessin vectoriel » est un produit à part entière, avec
des décennies d'itérations sur l'ergonomie du trait.

Hors périmètre : les polices (`RND-GB-04`), le rendu (`RND-GB-14`), la génération d'images.

## 2. Faits

[FAIT] **SVG 2** est en **Candidate Recommendation Snapshot du 6 octobre 2026** (CR-SVG2-20261006),
avec passage en Recommendation attendu au plus tôt le 1er décembre 2026 et trois fonctionnalités
déclarées « at risk » (titres/descriptions multiples, liens imbriqués, `vector-effect` étendu)
(SRC-061). **Ce n'est pas encore une Recommendation** : concevoir un format interne égal à « SVG 2 »
serait fonder le produit sur un brouillon.

[FAIT] **SVG-in-OpenType n'est pas implémenté par Chromium** et COLRv1 n'est pas supporté par Safari
(état septembre 2026, SRC-063). Un logo exporté en police couleur n'est pas portable.

[FAIT] **Les opérations booléennes sur chemins** (union, différence, intersection, exclusion) ne sont
pas une primitive de SVG : elles doivent être calculées par un moteur géométrique. Le rendu SVG ne les
effectue pas.

[FAIT] **Les bibliothèques JavaScript de dessin vectoriel** existent et sont matures : `paper.js`
0.17.0 (MIT) fournit un modèle de scène, des opérations booléennes et des courbes ; `@svgdotjs/svg.js`
3.2.9 (MIT) fournit une API de manipulation DOM SVG ; `konva` 10.14.0 (MIT) vise plutôt le canvas.
Elles diffèrent sur le point crucial : **modèle de scène propriétaire** (paper.js) ou **DOM SVG**
(svg.js).

## 3. Le choix structurant : modèle de scène ou DOM

[PROPOSITION] C'est la décision la plus lourde du domaine, et elle conditionne tout le reste.

| Critère | Modèle de scène propriétaire | DOM SVG |
|---|---|---|
| Opérations booléennes | Natives ou proches | À calculer séparément |
| Précision géométrique | Élevée (courbes analytiques) | Dépend des chemins produits |
| Sous-éditeur de texte | À réimplémenter | Fourni par le navigateur |
| Accessibilité | À réimplémenter | Fournie par le DOM |
| Export SVG | Traduction | Direct |
| Édition par un agent | Modèle clair, sérialisable | Manipulation DOM fragile |
| Poids de conception | Élevé | Plus faible |

[PROPOSITION] Pour MIRACraft, la réponse est **un modèle de document propriétaire, rendu en SVG**
— et non « du SVG comme source de vérité » (même raisonnement que `RND-PD-05` pour le DOM et
`RND-GB-03` pour le multipage). Le SVG est une **projection d'export**, pas le modèle.

Raison décisive : un agent doit pouvoir produire et modifier une illustration par opérations
typées. Manipuler un arbre DOM SVG hétérogène (transformations imbriquées, styles en cascade, `<use>`
indirects) rend cette opération fragile et non vérifiable.

### 3.1 Ce que le modèle doit contenir

[PROPOSITION]

| Niveau | Objet | Rôle |
|---|---|---|
| Document | `artboard` | Plan de travail, dimensions, fonds perdus |
| Structure | `group`, `layer` | Organisation, visibilité, verrou |
| Forme | `path`, `rect`, `ellipse`, `line`, `polygon` | Géométrie |
| Texte | `text` (référence à un style typographique) | Contenu éditable |
| Apparence | `fill`, `stroke`, `effects` | Couleur, épaisseur, ombres |
| Composition | `clip`, `mask`, `opacity`, `blend` | Découpe et mélange |
| Réutilisation | `symbol` instancié | Pictogrammes répétés |
| Provenance | sur chaque nœud | Origine et confiance |

Les **symboles** sont l'équivalent vectoriel des composants de `RND-PD-07` : définition unique,
instances avec overrides. Réutiliser le concept évite de réinventer des règles de conflit.

## 4. Le problème de la géométrie booléenne

[PRATIQUE] Construire un pictogramme demande souvent de soustraire une forme d'une autre. Trois
approches :

| Approche | Avantage | Limite |
|---|---|---|
| Calculer les booléens et figer un chemin | Résultat simple, portable | Perte de l'intention (on ne sait plus que c'était une soustraction) |
| Conserver l'opération comme nœud (`difference`) | Intention préservée, modifiable | Rendu dépendant du moteur, exporté figé |
| Les deux (nœud + cache du résultat) | Intention et performance | Complexité, risque d'incohérence de cache |

[PROPOSITION] Conserver l'opération comme nœud, avec un **résultat mis en cache et daté** (même
principe que les masques d'image de `RND-GB-06`). L'export produit un chemin figé et note la perte de
l'opération dans le rapport d'export.

## 5. Les opérations d'édition

[PROPOSITION] Liste fermée, par ordre de nécessité :

| Opération | Nécessaire pour | Complexité |
|---|---|---|
| Créer une forme primitive | Tout | Faible |
| Transformer (déplacer, tourner, redimensionner, incliner) | Tout | Moyenne (origines, contraintes) |
| Éditer des nœuds et des poignées de Bézier | Illustration, logo | Élevée (ergonomie) |
| Joindre / couper un chemin | Illustration | Moyenne |
| Booléen (union, différence, intersection, exclusion) | Pictogrammes, logos | Élevée |
| Aligner / distribuer | Composition | Faible |
| Dégradé (linéaire, radial, conique) | Identité | Moyenne |
| Tracé de contour (offset, « contour ») | Textes en logo | Élevée |
| Vectoriser une image | Import de logo fourni en PNG | Élevée, résultat imparfait |

[PRATIQUE] La **vectorisation automatique** d'une image est une demande fréquente : un utilisateur
fournit un logo en JPEG et veut un SVG. Le résultat est toujours approximatif — contours bruités,
couleurs aplaties, typographie perdue. Un outil honnête ne doit pas présenter ce résultat comme une
restauration : il produit une **approximation tracée**, utilisable pour reproduction mais pas pour
édition.

## 6. Le tracé de texte

[PRATIQUE] Un logo composé d'un texte doit souvent être converti en courbes pour garantir le rendu sans
la police. C'est **irréversible** et fait perdre l'accessibilité et la correction du texte.

[PROPOSITION] Traiter la conversion en courbes comme une **opération explicite et nommée**, jamais
automatique, et conserver le texte source dans le document :

```jsonc
{ "op": "outline", "target": "TXT-1", "reason": "export", "preserveSource": true }
```

À l'export, le texte est converti ; dans le document, il reste du texte. Cette séparation évite le
scénario classique : un logo dont le texte n'est plus modifiable et dont personne ne se souvient du
contenu exact.

## 7. Accessibilité d'une illustration

[PROPOSITION] Une illustration porte du sens ou n'en porte pas :

| Cas | Exigence |
|---|---|
| Illustration décorative | `aria-hidden`, aucune description |
| Illustration informative | Nom accessible + description |
| Schéma complexe | Description longue, éventuellement tableau de données |
| Pictogramme dans un bouton | Nom accessible porté par le bouton, pas par l'icône |
| Logo | Nom accessible = nom de la marque, une fois par page |

Une illustration sans décision explicite doit être **signalée**, pas silencieusement décorative.

## 8. Ce que cette étude ne prouve pas

- Aucune évaluation comparative de paper.js, svg.js ou d'un moteur maison n'a été conduite.
- Les performances d'édition sur une illustration de plusieurs milliers de nœuds ne sont pas mesurées.
- L'ergonomie de l'édition de Bézier par un non-professionnel n'est pas testée : c'est probablement la
  partie la plus difficile, et elle n'est pas résolue ici.
- La qualité de la vectorisation automatique n'a pas été évaluée sur des cas réels.

## 9. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-GB-07-C01` | Le document vectoriel est un modèle propriétaire ; le SVG est une projection d'export | Inspection de schéma |
| `RND-GB-07-C02` | Une opération booléenne est conservée comme nœud, avec résultat en cache daté | Inspection de données |
| `RND-GB-07-C03` | La conversion de texte en courbes est explicite, nommée et conserve la source | Test fonctionnel |
| `RND-GB-07-C04` | Une illustration sans décision d'accessibilité est signalée | Test fonctionnel |
| `RND-GB-07-C05` | Une vectorisation automatique est étiquetée comme approximation | Revue de l'interface |
| `RND-GB-07-C06` | L'export SVG déclare les fonctionnalités non standard utilisées | Inspection de l'export |

## 10. Questions ouvertes

- `RND-Q-084` : quel moteur géométrique retenir pour les opérations booléennes et les courbes
  (bibliothèque existante, moteur maison, ou service) ?
- `RND-Q-085` : jusqu'où faut-il aller dans l'édition de nœuds de Bézier pour un utilisateur non
  professionnel — édition complète, édition guidée, ou aucune ?

## 11. Recommandation

[PROPOSITION] Modèle documentaire propriétaire rendu en SVG ; opérations d'édition fermées et
typées ; booléens conservés avec cache ; conversion de texte en courbes explicite et réversible dans
le document ; vectorisation automatique annoncée comme approximation ; accessibilité décidée
explicitement pour chaque illustration. Ne pas prétendre refaire Illustrator : viser logo,
pictogramme et schéma.

## 12. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Modèle vs DOM, modèle d'objet, booléens, opérations d'édition, texte en courbes, accessibilité. |
