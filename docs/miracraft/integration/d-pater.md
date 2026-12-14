# D-PATER — moteur déterministe de composition d'affiches

**Statut :** Principe historique de l'option FigCraft (ADR-031, supersédé par ADR-037) ; hors chemin critique V1 ; implémentation non commencée
**Propriétaire :** MIRACraft
**Portée :** transformer un brief structuré en compositions éditables, les évaluer et les corriger. D-PATER ne génère ni images, ni texte libre, ni document aplati.

## 1. Principe

Une affiche professionnelle est le résultat d'un ensemble de décisions de composition mesurables, pas d'un échantillonnage de pixels. D-PATER produit un plan de composition déterministe, puis l'exécute comme une suite de commandes sur le document FigCraft.

Trois garanties :

1. **Déterminisme.** Même brief, mêmes assets, même graine et même version de recette produisent le même plan et la même suite de commandes.
2. **Éditabilité.** Chaque titre, sous-titre, date, lieu, appel à l'action, forme et image reste un objet distinct avec un rôle identifiable.
3. **Contrôle.** Un score et une porte qualité précèdent toute présentation à l'utilisateur ; une composition qui déborde ou échoue au contraste est rejetée, pas maquillée.

Un modèle de langage peut aider à interpréter un brief ou reformuler un texte. Il ne choisit pas la géométrie finale et ne produit jamais l'image de l'affiche.

## 2. Pipeline

```
Brief brut
  → BriefInterpreter        faits structurés, champs manquants
  → DesignRecipeEngine      famille de composition + recette
  → LayoutConstraintEngine  grille, marges, zones, hiérarchie
  → TypographyEngine        rôles, échelle, interlignage, approche
  → VisualAssetAnalyzer     zones focales, couleurs, résolution
  → CompositionVariantEngine variantes contrôlées
  → CompositionScorer       métriques par variante
  → DesignQualityGate       rejet des compositions invalides
  → Plan de commandes       exécution via MiraEngineGateway
```

Chaque étape est pure : entrée sérialisable, sortie sérialisable, aucune horloge, aucun accès réseau, aucun aléa non seedé.

## 3. Modules

| Module | Entrée | Sortie | Déterminisme |
|---|---|---|---|
| `BriefInterpreter` | texte, langue, assets fournis | `DesignBrief` avec champs présents/manquants | Règles + extraction ; aucune invention de fait |
| `DesignRecipeEngine` | `DesignBrief` | `DesignRecipe` (famille, grille, palette, ton) | Table de recettes versionnée |
| `LayoutConstraintEngine` | brief + recette | `LayoutPlan` (zones, marges, alignements, contraintes) | Solveur déterministe |
| `TypographyEngine` | plan + contenu | styles par rôle, échelle, sauts | Échelle modulaire + règles de hiérarchie |
| `VisualAssetAnalyzer` | assets + plan | zones focales, couleurs dominantes, résolution utile | Analyse locale, seuils fixes |
| `CompositionVariantEngine` | plan + graine | 2 à 6 `CompositionVariant` | PRNG seedé, ordre stable |
| `CompositionScorer` | variantes | `ScoreReport` par variante | Métriques calculées |
| `DesignQualityGate` | scores + variantes | accepté/rejeté + raisons | Seuils durs et mous |
| `CommandPlanner` | variante acceptée | suite de commandes gateway | Ordre stable, ids déterministes |

## 4. Données

### 4.1 Brief structuré

```json
{
  "language": "fr",
  "kind": "event-poster",
  "title": "Nuit des Cordes",
  "subtitle": "Musique de chambre",
  "date": "2026-12-12",
  "time": "20:30",
  "place": "Théâtre du Nord",
  "address": "Lille",
  "callToAction": "Billetterie en ligne",
  "audience": "grand public",
  "tone": ["élégant", "chaleureux"],
  "format": { "width": 210, "height": 297, "unit": "mm" },
  "assets": [{ "assetId": "asset_01", "role": "hero" }],
  "missing": []
}
```

Un fait absent reste absent. `missing` liste les champs nécessaires à la composition ; l'interface demande une clarification au lieu de fabriquer une date, un lieu ou un prix.

### 4.2 Recette et plan

```json
{
  "recipeId": "editorial-stack-v3",
  "family": "editorial",
  "grid": { "columns": 6, "gutter": 8, "margin": { "top": 28, "right": 24, "bottom": 28, "left": 24 } },
  "palette": { "background": "#f5f1e8", "ink": "#1d1a16", "accent": "#b03a2e" },
  "hierarchy": { "title": 0.38, "subtitle": 0.16, "date": 0.12, "place": 0.12, "cta": 0.10 },
  "safeArea": { "printBleedMm": 3, "safeMm": 8 }
}
```

Les unités du plan sont celles du document. Les valeurs typographiques sont dérivées de la largeur utile et de la hiérarchie, pas codées en dur.

### 4.3 Variante

```json
{
  "variantId": "v1-editorial-a",
  "recipeId": "editorial-stack-v3",
  "seed": 1042,
  "nodes": [
    { "role": "title", "x": 24, "y": 46, "width": 162, "height": 34, "text": "Nuit des Cordes" },
    { "role": "date", "x": 24, "y": 236, "width": 72, "height": 10, "text": "12 DÉC. 2026 · 20:30" }
  ],
  "score": { "contrast": 7.4, "overflow": 0, "density": 0.31, "alignment": 0.4, "balance": 0.06 }
}
```

## 5. Score et porte qualité

| Métrique | Mesure | Cible |
|---|---|---|
| `contrast` | ratio WCAG entre texte et fond effectif | ≥ 4.5 pour le texte courant, ≥ 3.0 pour les grands titres |
| `overflow` | pixels ou millimètres de texte hors cadre | 0 |
| `density` | surface occupée / surface utile | 0.20 – 0.55 selon la famille |
| `alignment` | écart maximal aux lignes de grille | ≤ 1 px à l'échelle de rendu |
| `balance` | distance du centre de masse visuel au centre optique | ≤ 8 % de la largeur |
| `hierarchy` | rapport de taille titre / texte secondaire | ≥ 1.6 |
| `safeArea` | violations de la zone de sécurité | 0 |
| `imageResolution` | DPI effectif de l'image placée | ≥ 200 DPI à la taille d'impression |
| `paletteDelta` | écart colorimétrique maximal à la palette | ≤ 8 ΔE2000 |
| `overlap` | chevauchement non intentionnel de textes | 0 |

La porte qualité est bloquante sur `overflow`, `safeArea`, `overlap`, `contrast` minimal, `hierarchy` minimal et `imageResolution`. Les autres métriques classent les variantes sans les rejeter.

## 6. Variantes

Une variante ne change qu'un axe contrôlé à la fois :

- famille de composition (editorial, centré, asymétrique) ;
- palette issue de la marque ou des assets ;
- échelle typographique ;
- traitement de l'image (plein cadre, bandeau, détouré) ;
- position relative du bloc d'information.

Le nombre de variantes est borné par le format et le budget de rendu. Chaque variante est un document FigCraft distinct ou une révision distincte clairement identifiée ; aucune variante n'écrase une autre.

## 7. Exécution et éditabilité

- Le `CommandPlanner` émet des commandes gateway typées : création de texte, de formes, placement d'image, styles, ordre d'empilement.
- Chaque objet reçoit un rôle stable (`title`, `subtitle`, `date`, `place`, `cta`, `hero`, `decoration`) conservé dans le nom du nœud et dans les métadonnées de projet.
- Aucune commande n'aplatit la composition, ne vectorise le texte ou ne fusionne les calques.
- Une correction utilisateur ou agent cible un rôle ou un identifiant, jamais une coordonnée brute.
- Le plan et la graine sont conservés pour reproduire ou expliquer une composition.

## 8. Formats de référence

| Scénario | Dimensions | Contraintes |
|---|---|---|
| A4 impression | 210 × 297 mm, 300 DPI, fond perdu 3 mm | texte ≥ 8 pt, marges de sécurité 8 mm, profil d'export déclaré |
| Social vertical | 1080 × 1350 px, sRGB | zones de sécurité pour les interfaces, texte lisible en vignette |

Les deux scénarios utilisent les mêmes modules ; seuls les profils, seuils et recettes changent.

## 9. Critères d'acceptation

| ID | Critère |
|---|---|
| DP-001 | Le même brief, les mêmes assets et la même graine produisent un plan identique octet pour octet. |
| DP-002 | Un brief incomplet produit une liste `missing` et aucune valeur inventée. |
| DP-003 | Toute variante présentée a `overflow = 0`, `overlap = 0` et `safeArea = 0`. |
| DP-004 | Le contraste du texte courant atteint au moins 4.5:1. |
| DP-005 | Chaque rôle du brief correspond à un objet distinct et nommé dans le document. |
| DP-006 | Aucun texte n'est aplati, vectorisé ou fusionné avec un autre calque. |
| DP-007 | Une image sous 200 DPI effectifs est signalée ou remplacée, jamais silencieusement acceptée. |
| DP-008 | Les variantes restent dans les limites de la famille et de la graine déclarées. |
| DP-009 | Le score et les raisons de rejet sont inspectables pour chaque variante. |
| DP-010 | Le plan A4 et le plan 1080 × 1350 passent la porte qualité avec les fixtures de référence. |
| DP-011 | Une correction ciblée par rôle ne modifie pas les autres objets. |
| DP-012 | Le pipeline ne fait aucun appel réseau et ne lit pas l'horloge système. |

## 10. Questions ouvertes

- **Recettes** : combien de familles pour la première version ? Recommandation : trois familles, deux palettes chacune, avant d'ouvrir la bibliothèque.
- **Polices** : jeu de polices embarquées et licences ; FigCraft possède un magasin de polices, MIRACraft doit fixer la liste autorisée.
- **Analyse d'assets** : détection de zone focale locale ou service externe ? La version 1 doit rester hors ligne et déterministe.
- **Seuils** : les valeurs du §5 sont des points de départ à calibrer sur des affiches réelles, pas des vérités mesurées.
- **Interaction agent** : D-PATER propose des variantes, mais qui décide de la correction après retour utilisateur ? Le journal doit distinguer décision humaine et proposition machine.
