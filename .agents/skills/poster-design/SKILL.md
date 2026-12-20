---
name: poster-design
description: Use when the MIRACraft agent designs or revises a poster (affiche) — choosing a composition family, a visual direction, palette tokens and a typographic grid before producing the GraphicDocumentV1. Bundles four open-source, licence-audited design resources with provenance.
---

# Design d'affiche — ressources validées

Quatre jeux de ressources pour choisir la composition, la direction visuelle, les tokens et la
grille d'une affiche. Ils éclairent la décision ; le document reste `GraphicDocumentV1` et l'agent
reste déterministe (M0–M2) : aucune génération d'image, aucun appel réseau.

## Ressources

| Dossier | Source | Licence | Ce que l'agent y prend |
|---|---|---|---|
| `references/layout-350/` | nevertoday/350-layout-compositions | CC-BY-4.0 | taxonomie seule : 350 schémas, 8 catégories, 33 sous-thèmes → nommer et choisir une famille de composition |
| `references/poster-generator/` | howardz27/poster-generator-skill | MIT | 30 cartes de style (gènes verrouillés, variables, ancres) + méthode de sélection |
| `references/mono-color/` | yanliudesign/mono-color-skill | MIT (examples/ exclus) | design-system JSON : substrats, encres, palettes, rôles typo, compositions, supports, imperfections |
| `references/smart-grids/` | CarlJKurtz/smart-grids | BSD-3 | `grid-math.ts` : divisions entières, marge basse corrigée, gouttière, départ de grille |

## Règles

- **Ne pas embarquer ni régénérer les images** de layout-350 (857 Mo, CC-BY) ni les exemples de
  mono-color (ASSET-LICENSE, tous droits réservés). Notices dans `LICENSES/`.
- **Attribution obligatoire** : `PROVENANCE.md` accompagne toute copie ou adaptation (CC-BY-4.0).
- **Les ancres des cartes poster-generator sont écrites pour un modèle image** (matière, lumière,
  typo). Ne pas les recopier comme prompt : les traduire en champs du document (`palette`,
  `typographie`) ; ignorer ce que le moteur ne sait pas rendre (matière, photo).
- Une ressource ne remplace pas une décision produit : tout changement de schéma ou de capacité
  passe par un ADR.

## Marche à suivre (affiche)

1. **Brief** → extraire : texte visible exact, densité de copie, ratio, langue.
2. **Famille de composition** — lire `references/layout-350/taxonomy.json` (`category`,
   `subcategory`) ; choisir 1 à 3 familles compatibles du brief (ex. catégorie `构图逻辑` =
   logique de composition).
3. **Direction visuelle** — lire `references/poster-generator/style-index.md` (30 IDs) ; retenir
   1 à 4 candidats selon les 4 dimensions (densité, sujet, énergie, canal).
4. **Tokens** — si une direction « une ou deux encres, papier, typo sobre » convient, lire
   `references/mono-color/design-system/*.json` et fixer : substrat, 1–2 encres, palette, rôle
   typographique, composition, support, 0–2 imperfections.
5. **Grille** — calculer avec `grid-math.ts` (hauteur de page, marges, interlignage, hauteur de
   capitale de la police du document) ; n'utiliser que des `possibleDivisions`, sinon reporter
   `correctedBottomMargin` dans le document.
6. **Document** — produire `GraphicDocumentV1` via les opérations de l'agent (aucune écriture
   directe hors Operation System).
7. **Audit** — contraste AA, débordement, chevauchement (cf. PR #20 `auditPoster` une fois
   fusionnée), puis la checklist ci-dessous.

## Checklist de sortie

- [ ] Famille de composition nommée (id ou catégorie/sous-thème).
- [ ] Carte de style (ou palette mono-color) nommée et respectée (≤ 2 encres).
- [ ] Rangées de la grille dans `possibleDivisions` (ou marge corrigée enregistrée).
- [ ] Aucun texte inventé (date, lieu, prix, marque) ; texte du brief verbatim.
- [ ] `PROVENANCE.md` cité dans le commit / la PR.

## Limites connues (mesurées)

- `poster-generator` vise un backend image (img2img) → inutilisable tel quel ; seules les cartes
  sont réutilisées.
- `smart-grids` upstream dépend de PyQt5 (GPL-3.0) → non intégré ; seul le calcul (BSD-3) est porté.
- `layout-350` est en chinois ; la taxonomie n'est pas traduite (à faire si validée).
- Chiffres et méthode : `VERIFICATION.md`, `PROVENANCE.md`.
