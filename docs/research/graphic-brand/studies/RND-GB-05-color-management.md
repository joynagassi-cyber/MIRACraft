# RND-GB-05 — Couleur et gestion colorimétrique

**Document :** `RND-GB-05`  
**Version :** 0.1  
**Statut :** Étude de recherche — proposition conceptuelle, non approuvée  
**Date :** 2026-12-12  
**Type :** Étude technique  
**Domaine :** Graphic & Brand Studio (`RND-GB`)  
**Études liées :** `RND-GB-02` (territoire visuel), `RND-GB-10` (tokens), `RND-GB-13` (export), `RND-PD-05` (a11y)  
**Sources :** voir [`../../registers/SOURCE-REGISTER.md`](../../registers/SOURCE-REGISTER.md)

## 1. But et périmètre

Répondre à : **comment garantir qu'une couleur reste la même — et lisible — de l'écran à
l'impression, sans imposer à un non-professionnel le vocabulaire du technicien couleur ?**

La couleur est le domaine où l'écart entre l'aperçu et le résultat final est le plus visible et le
plus coûteux. Elle est aussi le point de jonction entre l'identité de marque, l'accessibilité et la
production.

Hors périmètre : la sélection esthétique des palettes (relève du territoire, `RND-GB-02`), le moteur de
rendu (`RND-GB-08`), la conversion effective d'export (`RND-GB-13`).

## 2. Faits

[FAIT] **Les espaces colorimétriques ne sont pas interchangeables.** Le sRGB est l'espace de
référence du web ; Display P3 couvre une gamme plus large, supportée par la majorité des écrans
récents ; Adobe RGB et ProPhoto RGB sont des espaces de travail photo ; CIE Lab et OKLab sont des
espaces perceptuels utilisés pour l'interpolation.

[FAIT] **CSS Color Level 4** (W3C) normalise `oklch()`, `lab()`, `lch()`, `color()` et
`color-mix()`, avec gestion des espaces et de la gamme. L'interpolation en OKLab est perceptuellement
plus régulière que l'interpolation en sRGB (qui produit des gris sales entre deux couleurs opposées).
Spécification en évolution ; la vérification directe du niveau de stabilisation reste à refaire depuis
un poste ayant accès à w3.org (SRC-064).

[FAIT] **L'impression professionnelle exige un profil de sortie et une conversion maîtrisée.** PDF/X-4
(ISO 15930-7:2010) est le niveau d'échange standard actuel pour l'impression avec transparence vivante ;
PDF/X-6 (ISO 15930-9:2020) est la génération PDF 2.0. PDF/X-1a interdit la transparence et impose
CMJN + tons directs. **Une déclaration de conformité n'est pas une vérification** : elle exige un
validateur (SRC-062).

[FAIT] **Le contraste est normatif, pas esthétique.** WCAG 2.2 définit des ratios minimaux (4,5:1 pour
le texte courant, 3:1 pour le grand texte et les composants d'interface). APCA (Accessible Perceptual
Contrast Algorithm) propose une métrique perceptuelle différente, non normative à ce jour. Les deux
donnent des résultats discordants sur certaines paires : choisir l'une, c'est choisir un public et une
jurisprudence.

[FAIT] **La conversion RVB → CMJN n'est pas une formule mais une décision.** Elle dépend du profil de
sortie (papier, encre, presse), de l'intention de rendu et du point noir. Deux imprimeurs différents
donnent deux résultats différents pour la même valeur RVB.

## 3. Le problème du vocabulaire

[PRATIQUE] Un non-professionnel dit « un bleu un peu plus vert ». Un technicien dit « #1E4E8C, gamut
sRGB, ΔE00 = 2,3 par rapport à la référence ». Les deux parlent de la même chose.

[PROPOSITION] Trois niveaux d'accès à la couleur, avec la même source :

| Niveau | Représentation | Usage |
|---|---|---|
| **Nommé** | « Bleu MIRACraft », description en langage courant | Choix, conversation, brief |
| **Perceptuel** | OKLCH (teinte, clarté, chroma) | Réglage fin, interpolation, variations |
| **Technique** | Hex, sRGB, CMJN + profil, tons directs | Export, impression, échange |

La clé est que ces trois niveaux désignent **la même valeur stockée**, pas trois valeurs séparées.
Un token de couleur doit contenir une définition de référence et ses projections.

## 4. Proposition : le jeton de couleur à trois faces

[PROPOSITION]

```jsonc
{
  "id": "COL-brand-primary",
  "name": "Bleu MIRACraft",
  "reference": { "space": "oklch", "l": 0.42, "c": 0.11, "h": 258 },
  "projections": {
    "srgb":  { "hex": "#1E4E8C", "inGamut": true },
    "p3":    { "hex": "#1C518F", "inGamut": true },
    "cmyk":  { "profile": "PSOcoated_v3", "c": 92, "m": 70, "y": 10, "k": 5,
               "intent": "relative-colorimetric" }
  },
  "contrast": { "onWhite": 7.8, "onBlack": 2.7 }
}
```

Points importants :

- la **référence est perceptuelle** (OKLCH), ce qui rend les variations cohérentes ;
- les projections sont **calculées et vérifiables**, non saisies à la main ;
- la projection CMJN nomme un **profil**, sans quoi elle n'a aucun sens ;
- une projection hors gamme est marquée `inGamut: false`, ce qui doit déclencher une alerte à l'export
  et non une correction silencieuse.

## 5. Contraste : mesurer sans mentir

[PROPOSITION] MIRACraft doit calculer le contraste selon **WCAG 2.2** (référence normative pour
l'accessibilité web) et afficher, en complément, la valeur APCA avec sa réserve de non-normativité. Il
ne doit jamais présenter un score unique de « lisibilité ».

| Situation | Exigence WCAG 2.2 | Ce que le produit fait |
|---|---|---|
| Texte courant | 4,5:1 | Bloque le statut « conforme » |
| Grand texte (≥ 24 px ou ≥ 19 px gras) | 3:1 | Autorise avec mention |
| Composant d'interface, bordure, icône | 3:1 | Signale |
| Texte sur image | Variable selon luminance locale | Calcule sur la zone la plus défavorable |

Le dernier cas est le plus souvent oublié : un texte sur une photo peut être lisible au centre et
illisible au bord. Le contrôle doit porter sur la **pire zone**, pas sur la moyenne.

## 6. Interpolation et génération de palettes

[PRATIQUE] Une palette se construit souvent par variation d'une teinte : plus clair, plus sombre, plus
saturé. L'interpolation naïve en sRGB entre deux couleurs produit des transitions ternes. L'OKLab
donne des transitions plus régulières.

[PROPOSITION] Générer les variantes dans l'espace perceptuel avec des **courbes nommées** :

| Courbe | Effet | Usage |
|---|---|---|
| `tint(n)` | Augmente la clarté, réduit le chroma | Fond, survol, états désactivés |
| `shade(n)` | Réduit la clarté | États actifs, ombres |
| `saturate(n)` | Augmente le chroma | Accent, focus |
| `alpha(n)` | Ajoute une transparence | Superposition |

Chaque variante générée reste **reliée à sa source**, donc recalculable si la source change — même
principe de traçabilité que partout ailleurs dans MIRACraft. Une variante « cassée à la main » reste
possible, mais elle est marquée comme telle.

## 7. Le problème du RVB écran d'abord

[PRATIQUE] La plupart des non-professionnels conçoivent à l'écran et doivent ensuite imprimer. Les
couleurs vives (verts saturés, bleus électriques, oranges vifs) sont souvent **hors gamme CMJN**.
Découvrir l'écart au moment de l'impression est une source classique de déception.

[PROPOSITION] Un **avertissement de gamut précoce**, dès la sélection de la couleur, avec une
simulation de rendu CMJN. Pas de correction automatique : un aperçu qui « corrige » sans le dire
produit exactement le mal qu'il prétend éviter.

| Moment | Comportement |
|---|---|
| Sélection d'une couleur | Indiquer si elle est hors gamme pour le profil cible |
| Composition | Proposer une variante dans la gamme, jamais l'imposer |
| Avant export | Rapport consolidé des couleurs hors gamme et des tons directs |
| Export | Projection avec profil nommé, intentions de rendu déclarées |

## 8. Tons directs et couleurs de marque

[PRATIQUE] Les couleurs d'identité sont souvent des **tons directs** (Pantone ou équivalents) et non
des quadri. Un bleu de marque en CMJN n'est pas le bleu de marque.

[PROPOSITION] Le jeton de couleur doit pouvoir déclarer une **équivalence de ton direct** et sa
projection de repli :

```jsonc
"spot": { "system": "PMS", "reference": "286 C", "verified": false }
```

`verified: false` par défaut, car une correspondance Pantone ne se déclare pas sans vérification sur
un nuancier physique. Là encore, ne pas prétendre à une exactitude qu'on ne peut pas garantir.

## 9. Ce que cette étude ne prouve pas

- Aucun rendu n'a été comparé entre un écran calibré et une épreuve imprimée.
- L'exactitude des conversions OKLCH → sRGB dépend d'implémentations qui n'ont pas été testées ici.
- Le niveau de stabilisation de CSS Color 4 n'a pas pu être vérifié directement (accès w3.org
  indisponible depuis l'environnement le 2026-12-12).
- APCA est mentionné sans validation de sa pertinence pour les documents imprimés.
- Aucun profil ICC n'a été inspecté : le choix des profils par défaut reste à faire.

## 10. Critères vérifiables pour la suite

| ID | Critère | Méthode |
|---|---|---|
| `RND-GB-05-C01` | Un jeton de couleur possède une référence perceptuelle et des projections calculées | Validation de schéma |
| `RND-GB-05-C02` | Une projection CMJN sans profil nommé est invalide | Validation de schéma |
| `RND-GB-05-C03` | Une couleur hors gamme est signalée au moment de la sélection, pas seulement à l'export | Test fonctionnel |
| `RND-GB-05-C04` | Le contraste WCAG 2.2 est calculé sur la pire zone d'un texte sur image | Test fonctionnel |
| `RND-GB-05-C05` | Aucune variante générée n'est présentée comme une nouvelle couleur de source | Test fonctionnel |
| `RND-GB-05-C06` | Un ton direct non vérifié est marqué comme tel dans le rapport d'export | Test fonctionnel |

## 11. Questions ouvertes

- `RND-Q-080` : quel profil de sortie par défaut proposer (impression offset européenne, numérique,
  écran), et faut-il un profil par projet ou par organisation ?
- `RND-Q-081` : quelle métrique de contraste retenir comme référence dans les documents imprimés, où
  WCAG ne s'applique pas directement ?

## 12. Recommandation

[PROPOSITION] Stocker la couleur en référence perceptuelle (OKLCH) avec des projections calculées,
dont une projection CMJN toujours liée à un profil nommé. Signaler le hors-gamme au moment du choix.
Calculer le contraste selon WCAG 2.2 sur la pire zone, et présenter APCA en complément non normatif.
Déclarer les tons directs comme non vérifiés par défaut.

## 13. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Création. Trois niveaux de vocabulaire, jeton à trois faces, contraste sur pire zone, interpolation perceptuelle, alerte de gamut, tons directs. |
