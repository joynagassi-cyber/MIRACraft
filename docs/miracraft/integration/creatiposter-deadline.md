# Deadline : niveau CreatiPoster, avec un simple LLM aux commandes

Décision de calendrier au 2026-12-19. Ce document fixe une date, la définit par des scénarios
mesurables, et dit ce qui la ferait glisser. Il ne promet pas l'esthétique d'un modèle de diffusion :
il promet la **forme** — un document éditable produit par un LLM générique, rendu par le moteur, sur
les cinq usages qui définissent CreatiPoster.

## 1. Ce que « niveau CreatiPoster » veut dire ici

CreatiPoster (arXiv 2506.10890, dépôt `graphic-design-ai/creatiposter`) est un cadre de recherche :
un modèle de protocole produit un **JSON de calques éditables** (texte et assets, géométrie, style,
ordre), un moteur le rend, un modèle de fond complète l'image. Cinq usages en découlent. Voici leur
traduction chez nous, avec la porte de sortie de chacun.

| # | Usage CreatiPoster | Chez nous | Gate mesurable |
|---|---|---|---|
| 1 | Prompt seul → composition | un brief texte, un LLM appelle nos outils, produit un document v2 | 10 briefs → 10 documents, 0 champ hors schéma, rendu non vide |
| 2 | Asset + texte (text overlay) | photo importée, texte posé dessus, recadrage et masque | 5 photos → titre lisible, contraste ≥ 4,5:1, aucun débordement de cadre |
| 3 | Canvas mode (champs figés, retouches) | verrouiller un calque, demander une modification, le reste ne bouge pas | 5 tours : seuls les objets visés changent (diff d'identifiants stables) |
| 4 | Re-layout multi-formats | un document → 5 formats, contenu et style conservés | même contenu, aucun texte hors cadre, ratio de parité inchangé |
| 5 | Multilingue | textes accentués et CJK rendus par le moteur | parité texte sur « É », « ß », « 漢 » ; pas de glyphe manquant |
| 6 | Affiche animée | hors périmètre : demande un modèle vidéo | — (déclaré non-objectif) |
| 7 | Fond génératif | remplacé par dégradés, motifs et palettes issues de `brand-system` | fond déterministe, même entrée → même sortie (SHA-256 identique) |

**La différence assumée.** CreatiPoster obtient son rendu d'un VLM fine-tuné et son fond d'un modèle de
diffusion. Nous avons un LLM générique et aucun modèle de fond. La forme éditable est atteignable ;
l'aisance visuelle d'un modèle de diffusion ne l'est pas par les mêmes moyens. La compensation tient
en trois choses déjà présentes ou proches : `brand-system.ts` pour les palettes, le moteur CanvasKit
pour un rendu identique partout, et des règles typographiques mesurées (ajustement, interligne,
contraste) qui remplacent le goût appris du modèle.

## 2. La vitesse, mesurée avant d'être promise

| Mesure | Valeur | Source |
|---|---|---|
| Commits fusionnés | 188 sur 11 jours actifs, ≈ 17 par jour | `git log --since=2026-12-05` |
| Capacités prouvées | 12 → 15 entre le 2026-12-12 et le 2026-12-18 | historique de `current-state.md` |
| Capacités ciblées | 1 par 1,5 jour ouvré quand le travail les vise | P2.1 → P2.3, trois en quatre jours |
| Tests | 401, 0 échec | `npm run verify:agent` |
| Capacités restantes | 15 ouvertes, dont 8 en P0, 3 bloquées par une décision humaine | `npm run backlog` |

Le chiffre utile n'est pas le nombre de commits : c'est **1,5 jour ouvré par capacité prouvée**, quand
la capacité est la cible du travail. Les journées à 30 commits qui n'ajoutent aucune capacité sont des
journées de correction — elles comptaient, mais elles ne se planifient pas comme du neuf.

## 3. Le calcul de la date

| Poste | Jours ouvrés | Base |
|---|---|---|
| 12 capacités actionnables (15 − 3 bloquées) | 18 | 1,5 jour chacune |
| Surface d'outils pour un LLM générique | 3 | 8 outils manquants, un par capacité |
| Écrivain PDF | 4 | fond perdu, repères, polices sous-ensemblées |
| Harnais d'eval, 20 briefs | 3 | script + relecture des sorties |
| Panneaux calques et masque | 4 | **reportables**, non bloquants pour un LLM |
| **Total** | **28 (32 avec panneaux)** | ≈ 5,6 semaines à 5 jours |

Recalculé le 2026-12-19 après `type.fit` et `type.paragraph` (17/32, 8 P0 ouvertes) : les trois
jours gagnés sont de la marge, la date ferme ne bouge pas — un plan qui se raccourcit parce qu'on a
avancé ne se rallonge pas.

**Date ferme : vendredi 2027-01-29.** **Date de repli : vendredi 2027-02-12**, si deux décisions
humaines sur cinq restent ouvertes au 2027-01-09.

## 4. Les trois jalons

### M1 — vendredi 2027-01-02 : le LLM produit un post complet

- typographie P0 : `type.paragraph`, `type.fit` (mesure réelle des glyphes), `type.embed` ;
- la surface d'outils couvre création, édition, verrouillage et export d'un document ;
- harnais d'eval v0 : 10 briefs, exécutés par un LLM générique, sans intervention humaine.

**Gate** : 10/10 documents valides au schéma, 8/10 passent les portes typographiques (aucun texte hors
cadre, contraste ≥ 4,5:1, hiérarchie respectée), parité texte mesurée avant/après.

### M2 — vendredi 2027-01-16 : images, masques et re-layout

- image P0 : `pixel.import`, `pixel.crop`, `pixel.adjust`, `pixel.mask` ;
- `out.multisize` : un document → 5 formats, contenu conservé ;
- `vector.blend` (P2.4), sans lequel l'alpha des masques n'existe pas.

**Gate** : 5 photos avec texte posé, contraste mesuré ; 1 document → 5 formats, 0 débordement ;
`verify:artboard` et `verify:interaction` verts sur les cinq presets.

### M3 — vendredi 2027-01-29 : impression, export, parité tenue

- sortie P0 : `out.print` (fond perdu, marges, repères), `out.dpi-guard`, écrivain PDF ;
- eval complète : 20 briefs, 5 formats, 3 langues ;
- dette de parité texte tranchée : assumée ou corrigée, avec le chiffre.

**Gate** : le masque, le dégradé et le chemin survivent à l'export PNG **et** PDF, vérifiés sur le
binaire ; 16/20 briefs passent toutes les portes ; parité texte ≤ 3,044 % et documentée.

## 5. Ce qui ferait glisser la date, et le plan B

| Risque | Effet | Parade |
|---|---|---|
| Les 5 décisions humaines restent ouvertes | 3 capacités bloquées, l'axe impression et `pixel.cutout` s'arrêtent | plan B au 2027-01-09 : sortir `pixel.cmyk`, `pixel.cutout`, `pixel.filters` du jalon M3 |
| L'écrivain PDF dépasse 4 jours (polices, transparence, masques) | M3 glisse d'une semaine | livrer d'abord PDF sans transparence, documenté comme tel |
| Un LLM générique n'atteint pas 8/10 sur la typographie | M1 recule, tout recule | ajouter un gabarit par format (5 gabarits) : le LLM remplit, il ne compose plus de zéro |
| Le rayon `pixel.*` demande la pile P4 (rastérisation) | M2 glisse | commencer M2 par `pixel.import` + `pixel.crop`, qui n'en dépendent pas |

Le plan B ne réduit jamais une porte : il retire un usage du jalon et le date plus tard. Un jalon qui
passe en baissant son seuil n'est pas un jalon.

## 6. Ce que la deadline n'inclut pas

- **L'affiche animée** (usage 6) : elle demande un modèle image-vers-vidéo, hors de portée d'un simple
  LLM et hors de ce dépôt.
- **Un modèle de protocole fine-tuné** : nous gardons un LLM générique, donc la qualité dépendra du
  prompt système, des outils et des gabarits, pas d'un entraînement.
- **Le registre des 26 formats** : 5 presets suffisent à la démonstration ; le catalogue est un
  programme séparé.
- **Les panneaux d'interface** : utiles, reportés après M3 si la date tient sans eux.

## 7. Ce qui se mesure chaque semaine

Trois chiffres, publiés dans `current-state.md` le vendredi : capacités prouvées (sur 32), briefs qui
passent les portes (sur 20), jours de dérive sur le jalon courant. Si la dérive dépasse trois jours
ouvrés deux semaines de suite, la date de repli s'applique sans discussion supplémentaire.
