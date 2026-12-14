# Validation MVP — Brand, Graphic, Product Design

**Date :** 2026-12-11
**Branche :** `feat/mvp-validation`
**Statut :** validation technique des trois piliers ; ADR-037 et ADR-038 restent **actifs avec
validation formelle du propriétaire en attente**. Ce document ne prononce ni l'acceptation des ADR
ni l'acceptation fonctionnelle du Jalon 2.

## 1. Périmètre validé

La recette navigateur [`scripts/smoke/mvp-pillars-browser-smoke.mjs`](../../../scripts/smoke/mvp-pillars-browser-smoke.mjs)
(`npm run smoke:mvp-pillars`) démarre un serveur Vite, ouvre un projet neuf et vérifie de bout en
bout :

| Pilier | Vérifications effectuées |
|---|---|
| **Brand** | Création depuis une intention naturelle, proposition d'identité, acceptation, palette, typographie, persistance après rechargement, ajout d'une release sans réécriture de l'historique |
| **Graphic** | Création d'une affiche A4 depuis une intention, page structurée et épinglée à la release Brand, typographie Brand résolue dans le rendu, absence de chevauchement titre/accent, édition manuelle du texte, édition manuelle de la position et de la couleur d'un élément, modification ciblée du titre par l'agent, exports SVG et PNG |
| **Product Design** | Création d'un projet depuis une intention, exigences, cas d'usage, parcours, wireframes, écrans, composants, prototype déclaratif, validation liée à la révision courante, handoff, persistance après rechargement |

Le scénario utilise uniquement l'**agent simulé** et des opérations déterministes. Aucun fournisseur
LLM n'est requis pour M0–M2.

## 2. Résultats observés

- Brand : nom « Produits Naturels », palette `#2F6B4F` / `#7BAE7F` / `#D9C7A3` / `#F4EBDD` /
  `#1F2A24`, typographies `Fraunces` et `Inter` ; identité restaurée après rechargement.
- Graphic : affiche `2480 × 3508 px`, titre rendu en `Fraunces` depuis la release Brand épinglée,
  exports SVG (sans variable CSS résiduelle) et PNG (signature PNG valide) ; texte et élément
  graphique modifiables manuellement.
- Product Design : projet « Budget familial », 4 exigences, 3 écrans, 5 composants, prototype
  navigable, validation `r2` courante et `non conclusive`, handoff complet ; projet restauré après
  rechargement.

## 3. Corrections apportées pendant la validation

- **Brand, immuabilité des releases** : le store accepte désormais l'ajout d'une nouvelle release
  sans réécrire les précédentes ; la réécriture et la suppression d'une release existante restent
  refusées. Le test de non-régression couvre l'ajout.
- **Brand → Graphic, typographie** : `fontToken` est résolu à la release épinglée, comme les tokens
  de couleur. Un test vérifie qu'une release ancienne conserve l'ancienne police après publication
  d'une nouvelle release.
- **Graphic, mise en page** : le titre et l'accent de marque ne se chevauchent plus ; la taille et
  le retour à la ligne du titre sont adaptés aux formats affiche, social et flyer.
- **Graphic, édition manuelle** : modifier la couleur d'un objet lié à un token détache ce token,
  afin que la valeur choisie par l'utilisateur soit réellement appliquée.
- **Graphic, exports** : export SVG éditable et export PNG ajoutés à la boîte d'export.
- **Product Design, handoff** : clés React des dépendances rendues uniques pour éviter les
  avertissements de rendu.

## 4. Réserves explicites

- Aucun modèle LLM réel n'est utilisé ; la compréhension générale du langage reste à prouver à M3.
- L'export Graphic est livré en SVG et PNG ; l'export PDF n'est pas livré.
- L'export Product Design reste limité au handoff JSON ; les exports HTML/PNG/PDF ne sont pas livrés.
- Les e2e Playwright ne sont pas livrés ; la recette navigateur actuelle utilise Playwright Core et
  Chromium local.
- L'isolation entre deux comptes authentifiés et l'authentification dans l'interface ne sont pas
  prouvées.
- ADR-037 et ADR-038 ne sont pas déclarés « acceptés » : seule la validation explicite du
  propriétaire du produit peut le faire.

## 5. Commandes de vérification

| Commande | Résultat |
|---|---|
| `npm test` | **202 tests, 202 pass, 0 fail** |
| `npm run lint` | **exit 0** |
| `npm run build` | **exit 0**, 90 modules transformés, bundle `index-BdhHxO-1.js` 849,34 kB (gzip 262,31 kB) |
| `npm run check:registry` | **7 PASS** |
| `npm run smoke:mvp-pillars` | **ok: true, 0 échec** |
| `python3 docs/miracraft/architecture/v1.7/tools/verify_docs_v1_7.py` | **58 specs, 58 métadonnées complètes, 134 liens contrôlés, 0 lien cassé, 0 erreur** |

Rejeu :

```bash
npm test
npm run lint
npm run build
npm run check:registry
npm run smoke:mvp-pillars
python3 docs/miracraft/architecture/v1.7/tools/verify_docs_v1_7.py
```
