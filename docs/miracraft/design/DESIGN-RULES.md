# Règles de design du studio — ce qui est mesuré, ce qui ne l'est pas

Une règle qui n'a pas de contrôle n'entre pas ici. Chaque ligne nomme le seuil, la commande qui le
vérifie et le fichier qui porte la décision. Portée actuelle : l'espace d'édition Graphic/Brand
(`src/workspace/`). Les studios historiques (`src/studio.css`, `src/styles.css`,
`src/product-studio/`) ne sont **pas** couverts — voir « Dette mesurée ».

## Contrôles bloquants

| Règle | Seuil | Commande | Porte dans le code |
|---|---|---|---|
| Contraste du texte | 4,5:1 (3:1 si ≥ 24 px, ou ≥ 18,66 px en gras) | `npm run audit:design` | `studio-workspace.css`, jetons `--mc-text*` |
| Cible tactile | ≥ 24 × 24 px (WCAG 2.5.8 AA) | `npm run audit:design` | `studio-workspace.css` |
| Texte tronqué | aucun texte coupé sans ellipse | `npm run audit:design` | `studio-workspace.css` |
| Échelle des rayons | 4 / 8 / 12 / 16 / 28 / 999 px, cercles 50 % | `npm run audit:design` | jetons `--mc-r-*` |
| Rendu du moteur dans un navigateur | aucune alerte de repli, zones de texte encrées | `npm run verify:artboard` | `src/studio/scene/` |
| Interaction | sélection, déplacement, redimensionnement, rotation, annulation | `npm run verify:interaction` | `src/studio/` |

`npm run audit:design` échoue si un texte passe sous son seuil, si une cible descend sous 24 px ou si
un rayon sort de l'échelle. Il écrit `artifacts/design/design-audit.json` avec chaque mesure.

## Échelle des rayons

| Jeton | Valeur | Usage |
|---|---|---|
| `--mc-r-1` | 4 px | vignettes, pastilles, indicateurs |
| `--mc-r-2` | 8 px | champs, lignes de liste, petits boutons |
| `--mc-r-3` | 12 px | boutons, panneaux, menus, onglets |
| `--mc-r-4` | 16 px | cartes flottantes, dialogues |
| `--mc-r-5` | 28 px | champ de l'agent (élément signature) |
| `--mc-r-pill` | 999 px | pastilles, interrupteurs, barres d'indicateur |
| `--mc-r-round` | 50 % | cercles : avatars, points d'état, bouton d'envoi |

Une nouvelle valeur de rayon est une régression : le contrôle la refuse.

## Typographie

Échelle tenue : **10 / 12 / 14 / 16 / 20 px**, plus les multiplicateurs d'accessibilité
`1.15em` / `1.3em`. Les 22 déclarations à 11 px et les 14 à 13 px ont été fusionnées vers 12 et 14.
`18px` ne subsiste que pour les glyphes d'icônes de zoom (`.mc-icon-button`), hors échelle
typographique. Le contrôle refuse une taille de texte d'interface hors échelle.

La **scène** (`.mc-artboard-svg`, `canvas`) est exclue du contrôle : sa typographie est du contenu de
document, décidé par l'utilisateur, pas par le système de design. Un texte d'affiche à 76 px n'est pas
une régression.

## Règles non négociables, non automatisées

- Un indicateur de focus doit rester visible : si l'`outline` d'un contrôle est retiré, le conteneur
  porte l'indicateur (anneau + halo), jamais rien.
- Une animation ne déplace pas la boîte qu'elle décore : animer une propriété enregistrée
  (`@property`), pas `transform` sur le pseudo-élément.
- Aucun texte ne dépend d'une police non épinglée dans le moteur : CanvasKit n'écrit rien sans
  `Typeface`, sans erreur.

## Dette mesurée (hors périmètre du contrôle)

| Fichier | Rayons distincts |
|---|---|
| `src/studio.css` | 8 |
| `src/styles.css` | 10 |
| `src/style.css` | 12 |
| `src/product-studio/product-studio.css` | 12 |
| `src/pages/engine-lab.css` | 2 |

Ces surfaces restent hors du contrôle tant qu'elles n'ont pas d'audit par route : les inclure
maintenant ferait échouer la porte sans qu'aucun correctif n'ait été vérifié à l'écran.
