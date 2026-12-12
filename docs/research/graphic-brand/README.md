# Domaine R&D — Graphic & Brand Studio (`RND-GB`)

**Version :** 1.1 — **Date :** 2026-12-12 — **Statut :** plan initial couvert, 14 études + synthèse

Ce domaine couvre le **Graphic Studio** (composition graphique multipage) et le **Brand Studio**
(ressources, règles et tokens de marque). Il applique une règle de vision déjà établie : **les deux
partagent la même interface de travail**. Ce n'est pas un choix d'ergonomie, c'est une contrainte
produit : une marque se manifeste en s'appliquant, et l'application se fait dans le studio graphique.

## 1. Périmètre

| Inclus | Exclu (autres domaines) |
|---|---|
| Composition graphique (print et écran), multipage | Mouvement et vidéo (→ `RND-AN`) |
| Identité de marque, territoire, charte, Brand System | Design systems d'interface (→ `RND-PD`, spec 15) |
| Typographie, couleur, image, grilles | Moteur de rendu interne (→ `RND-GB-14`) |
| Déclinaison multi-format, export et prépresse | Implémentation (→ specs v1.7) |

## 2. Synthèse du domaine

[`SYNTHESIS-v0.1.md`](SYNTHESIS-v0.1.md) — les quatorze études assemblées : une seule interface pour
Graphic et Brand, sept couches, cinq invariants, quatre résultats contre-intuitifs, six tensions non
résolues, dix-sept propositions prêtes à trancher, dette de recherche. **À lire en premier.**

## 3. Études

| ID | Titre | Statut | Sujet |
|---|---|---|---|
| `RND-GB-01` | [Workflows des studios graphiques](studies/RND-GB-01-professional-workflows.md) | Publiée | Rôles, déroulé métier, déclinaison, critères de qualité |
| `RND-GB-02` | [Branding et direction artistique](studies/RND-GB-02-branding-art-direction.md) | Publiée | Couches d'identité, cohérence, charte vs système, limites du logo |
| `RND-GB-03` | [Composition éditoriale et multipage](studies/RND-GB-03-editorial-multipage.md) | Publiée | Trois couches, flux déterministe, overrides, éléments dérivés |
| `RND-GB-04` | [Typographie professionnelle](studies/RND-GB-04-professional-typography.md) | Publiée | Compétences, licences, substitution déclarée, contrôles |
| `RND-GB-05` | [Couleur et gestion colorimétrique](studies/RND-GB-05-color-management.md) | Publiée | OKLCH, projections, profils, hors-gamme, contraste |
| `RND-GB-06` | [Image matricielle et retouche](studies/RND-GB-06-raster-image-retouching.md) | Publiée | Pile d'opérations, régimes, formats, contrôles |
| `RND-GB-07` | [Vectoriel et illustration](studies/RND-GB-07-vector-illustration.md) | Publiée | Modèle vs DOM, booléens, courbes, accessibilité |
| `RND-GB-08` | [Composition et moteur de rendu](studies/RND-GB-08-composition-rendering.md) | Publiée | Deux chemins un modèle, contrat de rendu, banc de parité |
| `RND-GB-09` | [Logos et systèmes de marque](studies/RND-GB-09-logo-brand-systems.md) | Publiée | Master + variantes, zone, matrice, verrouillage calibré |
| `RND-GB-10` | [Tokens de marque](studies/RND-GB-10-brand-tokens.md) | Publiée | Mécanisme unique, familles, DTCG, résolution par cible |
| `RND-GB-11` | [Composants de marque](studies/RND-GB-11-brand-components.md) | Publiée | Trois critères, capacités, dégradations, dépendance unique |
| `RND-GB-12` | [Déclinaison multi-format](studies/RND-GB-12-multi-format-declension.md) | Publiée | Mapping contenu→formats, dégradations, rapport d'impact |
| `RND-GB-13` | [Export, impression et prépresse](studies/RND-GB-13-export-prepress.md) | Publiée | Trois états de contrôle, profil d'imprimeur, rapport versionné |
| `RND-GB-14` | [Technologies de rendu graphique](studies/RND-GB-14-rendering-technologies.md) | Publiée | Inventaire versionné, constats, décisions à trancher |

Les quatorze études du plan initial sont publiées. Aucune étude nouvelle ne sera ouverte avant les
trois étapes de vérification pratique nommées dans la synthèse (§12).

### 3.1 Plan des études restantes

| ID | Titre prévu | Priorité |
|---|---|---|

## 4. Registres transverses

[Registre des sources](../registers/SOURCE-REGISTER.md) ·
[Décisions et propositions](../registers/DECISION-REGISTER.md) ·
[Hypothèses](../registers/HYPOTHESIS-REGISTER.md) ·
[Questions ouvertes](../registers/OPEN-QUESTIONS.md)

## 5. Journal des changements

| Date | Version | Changement |
| --- | --- | --- |
| 2026-12-12 | 0.1 | Ouverture du domaine. Publication de `RND-GB-01` et `RND-GB-02`. |
| 2026-12-12 | 0.2 | Publication de `RND-GB-03`. |
| 2026-12-12 | 0.3 | Publication de `RND-GB-04`. |
| 2026-12-12 | 0.4 | Publication de `RND-GB-05`. |
| 2026-12-12 | 0.5 | Publication de `RND-GB-06`. |
| 2026-12-12 | 0.6 | Publication de `RND-GB-07`. |
| 2026-12-12 | 0.7 | Publication de `RND-GB-08`. |
| 2026-12-12 | 0.8 | Publication de `RND-GB-09`. |
| 2026-12-12 | 0.9 | Publication de `RND-GB-10`. |
| 2026-12-12 | 0.10 | Publication de `RND-GB-11`. |
| 2026-12-12 | 0.11 | Publication de `RND-GB-12`. |
| 2026-12-12 | 0.12 | Publication de `RND-GB-13`. |
| 2026-12-12 | 1.0 | Publication de `RND-GB-14`. Les quatorze études du plan initial sont publiées ; la synthèse du domaine reste à écrire. |
| 2026-12-12 | 1.1 | Publication de `SYNTHESIS-v0.1.md`. |
