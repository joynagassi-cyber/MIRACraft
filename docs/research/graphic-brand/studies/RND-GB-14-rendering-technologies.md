# RND-GB-14 — Technologies de rendu graphique

**Document :** `RND-GB-14`  
**Version :** 0.1  
**Statut :** Étude de recherche — inventaire technique, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique comparative  
**Domaine :** Graphic & Brand Studio (`RND-GB`)  
**Études liées :** `RND-GB-07` (vectoriel), `RND-GB-08` (rendu), `RND-GB-04` (polices), `RND-GB-05` (couleur)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **de quelles briques techniques dispose-t-on réellement en 2026 pour construire un studio
graphique, avec quelles versions, quelles licences et quelles limites ?**

Cette étude ne choisit pas : elle inventorie et compare. Le choix est une **décision d'architecture**
qui revient au porteur du projet, sur la base de ces comparaisons.

Toutes les versions et licences ci-dessous ont été relevées le **2026-12-12** via l'API npm. Elles
périment vite : toute décision doit être re-vérifiée au moment où elle est prise.

## 2. Modèle de scène vectoriel

| Bibliothèque | Version | Licence | Forces | Limites |
|---|---|---|---|---|
| `paper.js` | 0.17.0 | MIT | Courbes analytiques, booléens, modèle de scène propre | Modèle propriétaire, texte limité |
| `@svgdotjs/svg.js` | 3.2.9 | MIT | Manipulation SVG directe, léger | Pas de booléens, pas de modèle sémantique |
| `konva` | 10.14.0 | MIT | Canvas 2D, scènes, événements, performances | Pas vectoriel « vrai », rastérisation |
| `fabric` | 7.4.0 | MIT | Interaction canvas mature | Idem |
| `satori` | 0.64.3 | MPL-2.0 | HTML/CSS → SVG, utile pour générer des visuels | Sous-ensemble CSS limité ; MPL-2.0 (copyleft de fichier) |
| `@resvg/resvg-js` | 2.6.2 | MPL-2.0 | Rendu SVG → PNG rapide et fiable | Rendu seulement, pas d'édition ; MPL-2.0 |

[PROPOSITION] `RND-GB-07` recommande un modèle propriétaire rendu en SVG. La brique la plus proche de
ce besoin est `paper.js` (modèle + booléens), mais son modèle n'est **pas** celui décrit dans
`RND-GB-07` : il faudrait soit l'adapter, soit écrire un modèle mince et n'utiliser paper.js que pour la
géométrie.

## 3. Génération PDF

| Bibliothèque | Version | Licence | Forces | Limites |
|---|---|---|---|---|
| `pdf-lib` | 1.17.1 | MIT | Écriture et modification PDF, texte, images, incorporations | Pas de mise en page ; tons directs et PDF/X non pris en charge |
| `@react-pdf/renderer` | 4.9.2 | MIT | Modèle déclaratif → PDF, styles type CSS | Dépend de React ; contrôle limité sur objets PDF avancés |
| `pdfjs-dist` | 6.5.438 | Apache-2.0 | Lecture/rendu PDF (aperçu, extraction) | N'écrit pas |

[PROPOSITION] Aucune de ces briques ne produit du PDF/X. Le contrôle des tons directs, de la
surimpression et de l'`OutputIntent` exige soit une couche d'écriture supplémentaire, soit un service
externe. C'est une **limite dure** à assumer, cohérente avec la position de `RND-GB-13` (déclarer ce
qui n'est pas vérifié).

## 4. Polices

| Bibliothèque | Version | Licence | Usage |
|---|---|---|---|
| `fontkit` | 3.0.0 | MIT | Lecture, sous-ensembles, glyphes |
| `@pdf-lib/fontkit` | 1.1.1 | MIT | Intégration fontkit pour pdf-lib |
| `opentype.js` | 2.0.2 | MIT | Lecture/écriture OpenType, contours |
| `harfbuzzjs` | 1.6.4 | MIT | Mise en forme complexe (shaping) réelle — ligatures, scripts |
| `subset-font` | 2.10.0 | BSD-3-Clause | Sous-ensembles de polices |

[PROPOSITION] `harfbuzzjs` est la brique décisive pour une composition sérieuse : c'est le seul moyen
d'obtenir un **shaping** correct (ligatures, scripts non latins, crénage). Sans lui, la mesure de texte
est approximative et la césure fausse. Le coût est une dépendance WASM.

## 5. Traitement d'image

| Bibliothèque | Version | Licence | Contexte |
|---|---|---|---|
| `sharp` | 0.35.6 | Apache-2.0 | Serveur Node, très rapide (libvips) |
| `@napi-rs/canvas` | 1.2.1 | MIT | Canvas natif côté Node |
| `canvas` | 3.2.5 | MIT | Canvas natif (Cairo) |
| `html-to-image` | 1.11.13 | MIT | DOM → image côté navigateur |
| `dom-to-image-more` | 3.11.0 | MIT | Variante plus maintenue |

[PROPOSITION] Ces briques sont **serveur** pour la plupart : elles sont incompatibles avec un rendu
100 % navigateur. C'est un point qui relève de l'architecture globale (décision non prise).

## 6. Couleur

| Bibliothèque | Version | Licence | Usage |
|---|---|---|---|
| `culori` | 4.0.2 | MIT | Espaces colorimétriques, OKLCH, conversions |
| `colorjs.io` | 0.7.1 | MIT | CSS Color 4/5, très complet |
| `chroma-js` | 3.3.0 | BSD-3-Clause AND Apache-2.0 | Échelles, interpolation |
| `apca-w3` | 0.1.9 | **« Limited W3 License »** | Contraste APCA |

[PROPOSITION] `apca-w3` porte une licence **non standard, non reconnue comme open source** : c'est un
exemple typique de brique dont l'usage doit être vérifié avant adoption, même pour un simple calcul de
contraste. Comme APCA n'est pas normative (`RND-GB-05`), cette dépendance n'est pas nécessaire : une
implémentation propre de la formule, ou son omission, suffit.

## 7. XML et SVG

| Bibliothèque | Version | Licence | Usage |
|---|---|---|---|
| `fast-xml-parser` | 5.12.1 | MIT | Lecture/écriture XML performante |
| `@xmldom/xmldom` | 0.9.12 | MIT | DOM XML |
| `svgson` | 5.3.1 | MIT | SVG ↔ JSON |

[PROPOSITION] Pour l'export SVG, `fast-xml-parser` suffit. `@xmldom/xmldom` est utile si un DOM réel est
nécessaire (mais un DOM SVG est justement ce que `RND-GB-07` écarte comme source de vérité).

## 8. Ce que cet inventaire révèle

[PROPOSITION] Quatre constats qui pèsent sur l'architecture :

| Constat | Conséquence |
|---|---|
| Aucune brique ne produit PDF/X | L'export prépresse « certifié » n'est pas atteignable sans travail supplémentaire ou service |
| Le shaping correct exige HarfBuzz (WASM) | La qualité typographique impose une dépendance lourde, ou une qualité dégradée assumée |
| Le traitement d'image sérieux est serveur | Un rendu 100 % navigateur limite les capacités de retouche |
| Plusieurs briques utiles sont MPL-2.0 ou en licence non standard | La politique de licences doit être fixée avant l'adoption, pas après |

## 9. Tableau de décision (à trancher par le porteur du projet)

| Question | Options | Conséquence |
|---|---|---|
| Modèle vectoriel | paper.js adapté / modèle maison + paper.js pour la géométrie / modèle maison complet | Vitesse de démarrage vs maîtrise |
| Shaping | HarfBuzz WASM / shaping simplifié assumé | Qualité typographique vs poids |
| Écriture PDF | pdf-lib + couche custom / @react-pdf libéré de React / service externe | Contrôle vs effort |
| Rendu image | navigateur (Canvas/WebGL) / serveur (sharp) / hybride | Architecture de déploiement |
| Politique de licences | permissif strict (MIT/Apache/BSD) / accepter MPL-2.0 / cas par cas | Nombre de briques disponibles |

## 10. Ce que cette étude ne prouve pas

- Aucune bibliothèque n'a été testée en conditions réelles : uniquement des versions et des
  descriptions.
- Les performances ne sont pas comparées.
- Les licences ont été lues depuis les métadonnées npm, **pas** depuis les fichiers LICENSE : une
  vérification fiable exige de lire le texte de licence et, pour les cas ambigus, un avis juridique.
- La compatibilité entre briques (par exemple pdf-lib + harfbuzzjs) n'est pas testée.
- Les alternatives hors npm (services, moteurs natifs, Wasm non npm) ne sont pas inventoriées.

## 11. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-GB-14-C01` | Toute brique adoptée a sa licence vérifiée dans le fichier LICENSE, pas seulement dans npm | Revue |
| `RND-GB-14-C02` | L'absence de support PDF/X est documentée dans l'architecture | Revue documentaire |
| `RND-GB-14-C03` | Le choix de shaping est explicite (HarfBuzz ou dégradation assumée) | Revue d'architecture |
| `RND-GB-14-C04` | Toute dépendance à licence non standard est justifiée ou évitée | Revue de dépendances |
| `RND-GB-14-C05` | Les versions du tableau sont re-vérifiées à la date de la décision | Procédure |

## 12. Questions ouvertes

- `RND-Q-078` (moteur de composition), `RND-Q-084` (moteur géométrique) et `RND-Q-086` (écrivain PDF)
  reçoivent ici des éléments, sans réponse définitive.
- Nouvelle `RND-Q-095` : quelle **politique de licences** pour le produit — permissif strict ou
  acceptation ciblée du MPL-2.0 et des licences non standard ?

## 13. Recommandation

[PROPOSITION] Ne rien adopter avant d'avoir tranché les cinq questions de la section 9. En particulier :
vérifier les licences dans les fichiers et non dans npm ; ne pas dépendre d'une brique à licence non
standard pour une fonctionnalité non normative ; et assumer par écrit l'impossibilité de produire un
PDF/X certifié avec les briques actuelles.

## 14. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Inventaire versionné (vectoriel, PDF, polices, image, couleur, XML), quatre constats, tableau de décision. |
